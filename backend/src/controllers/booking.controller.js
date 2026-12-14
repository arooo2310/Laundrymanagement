import { z } from 'zod';
import prisma from '../config/db.js';

export const WASH_CONFIG = {
  quick: { name: 'Quick Wash', duration: 30, price: 15 },
  normal: { name: 'Normal Wash', duration: 45, price: 20 },
  heavy: { name: 'Heavy Wash', duration: 60, price: 25 }
};

export const createBookingSchema = z.object({
  machineId: z.string().min(1, 'Machine ID is required'),
  washType: z.enum(['quick', 'normal', 'heavy'], {
    errorMap: () => ({ message: 'Wash type must be quick, normal, or heavy' })
  }),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Start time must be in HH:mm 24-hour format')
});

const timeToMinutes = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

const minutesToTime = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const getBookings = async (req, res, next) => {
  try {
    const { date, machineId } = req.query;

    const where = {
      ...(date && { date }),
      ...(machineId && { machineId })
    };

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            roomNumber: true
          }
        },
        machine: {
          select: {
            id: true,
            name: true,
            location: true
          }
        }
      },
      orderBy: [
        { date: 'asc' },
        { startTime: 'asc' }
      ]
    });

    // Format output with residentName and roomNumber for backwards UI compatibility
    const formatted = bookings.map((b) => ({
      id: b.id,
      machineId: b.machineId,
      userId: b.userId,
      residentName: b.user ? b.user.name : 'Unknown Resident',
      roomNumber: b.user ? b.user.roomNumber : 'N/A',
      washType: b.washType,
      startTime: b.startTime,
      endTime: b.endTime,
      status: b.status,
      date: b.date,
      paidAmount: b.paidAmount,
      createdAt: b.createdAt
    }));

    res.status(200).json(formatted);
  } catch (error) {
    next(error);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      include: {
        machine: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = bookings.map((b) => ({
      id: b.id,
      machineId: b.machineId,
      userId: b.userId,
      residentName: req.user.name,
      roomNumber: req.user.roomNumber,
      washType: b.washType,
      startTime: b.startTime,
      endTime: b.endTime,
      status: b.status,
      date: b.date,
      paidAmount: b.paidAmount,
      createdAt: b.createdAt
    }));

    res.status(200).json(formatted);
  } catch (error) {
    next(error);
  }
};

export const createBooking = async (req, res, next) => {
  try {
    const { machineId, washType, date, startTime } = req.body;
    const config = WASH_CONFIG[washType];

    const startMin = timeToMinutes(startTime);
    const endMin = startMin + config.duration;
    const endTime = minutesToTime(endMin);

    // Rule 3: Operating hours are 06:00 to 23:00
    const openMin = timeToMinutes('06:00');
    const closeMin = timeToMinutes('23:00');

    if (startMin < openMin || endMin > closeMin) {
      return res.status(400).json({
        error: 'Bad Request',
        message: `Laundry room hours are 06:00 AM to 11:00 PM. A ${config.name} (${config.duration} mins) starting at ${startTime} finishes at ${endTime}, which is outside operational hours.`
      });
    }

    // Rule 5: Reject past dates and times
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    if (date < todayStr) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Cannot make bookings for past dates.'
      });
    }

    if (date === todayStr && startMin < currentMinutes - 5) {
      return res.status(400).json({
        error: 'Bad Request',
        message: `Cannot book a slot in the past (${startTime}). Please select an upcoming time slot.`
      });
    }

    // Run inside database transaction
    const result = await prisma.$transaction(async (tx) => {
      // Rule 1: Machine exists and not out_of_order
      const machine = await tx.machine.findUnique({
        where: { id: machineId }
      });

      if (!machine) {
        const err = new Error(`Washing machine ${machineId} does not exist.`);
        err.statusCode = 400;
        err.error = 'Bad Request';
        throw err;
      }

      if (machine.status === 'out_of_order') {
        const err = new Error(
          `Cannot book ${machine.name}: It is currently OUT OF ORDER (${machine.issueNote || 'Maintenance pending'}).`
        );
        err.statusCode = 400;
        err.error = 'Bad Request';
        throw err;
      }

      // Rule 4: Overlap prevention
      const existingBookings = await tx.booking.findMany({
        where: {
          machineId,
          date,
          status: { not: 'cancelled' }
        },
        include: {
          user: {
            select: { name: true, roomNumber: true }
          }
        }
      });

      for (const b of existingBookings) {
        const bStart = timeToMinutes(b.startTime);
        const bEnd = timeToMinutes(b.endTime);

        // Conflict condition: startA < endB && endA > startB
        if (startMin < bEnd && endMin > bStart) {
          const conflictError = new Error(
            `Slot Conflict! ${machine.name} is already booked from ${b.startTime} to ${b.endTime} by ${b.user ? b.user.name : 'another resident'} (${b.user ? b.user.roomNumber : ''}). Please pick another time or machine.`
          );
          conflictError.statusCode = 409;
          conflictError.error = 'Conflict';
          throw conflictError;
        }
      }

      // Deduct 1 token if user has tokens
      await tx.user.update({
        where: { id: req.user.id },
        data: {
          tokens: req.user.tokens > 0 ? { decrement: 1 } : undefined
        }
      });

      // Create booking
      const newBooking = await tx.booking.create({
        data: {
          machineId,
          userId: req.user.id,
          washType,
          date,
          startTime,
          endTime,
          paidAmount: config.price,
          status: 'confirmed'
        },
        include: {
          machine: true,
          user: {
            select: { id: true, name: true, roomNumber: true }
          }
        }
      });

      return newBooking;
    });

    const formatted = {
      id: result.id,
      machineId: result.machineId,
      userId: result.userId,
      residentName: result.user.name,
      roomNumber: result.user.roomNumber,
      washType: result.washType,
      startTime: result.startTime,
      endTime: result.endTime,
      status: result.status,
      date: result.date,
      paidAmount: result.paidAmount,
      createdAt: result.createdAt
    };

    res.status(201).json({
      message: `Slot booked successfully for ${result.machine.name} (${startTime} - ${endTime})!`,
      booking: formatted
    });
  } catch (error) {
    next(error);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { machine: true }
    });

    if (!booking) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Booking with ID ${id} was not found.`
      });
    }

    // Rule 7: Only owner or admin can cancel
    if (booking.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only cancel your own bookings.'
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'This booking has already been cancelled.'
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Refund token to the resident
      await tx.user.update({
        where: { id: booking.userId },
        data: { tokens: { increment: 1 } }
      });

      return tx.booking.update({
        where: { id },
        data: { status: 'cancelled' }
      });
    });

    res.status(200).json({
      message: 'Booking cancelled successfully. Token refunded.',
      booking: updated
    });
  } catch (error) {
    next(error);
  }
};
