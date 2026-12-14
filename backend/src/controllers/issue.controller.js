import { z } from 'zod';
import prisma from '../config/db.js';

export const createIssueSchema = z.object({
  machineId: z.string().nullable().optional(),
  category: z.string().min(2, 'Category is required'),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  urgency: z.enum(['low', 'medium', 'high']).default('medium')
});

export const updateIssueSchema = z.object({
  status: z.enum(['Reported', 'In Progress', 'Resolved']).optional(),
  adminNote: z.string().nullable().optional()
});

export const getIssues = async (req, res, next) => {
  try {
    const issues = await prisma.issue.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            roomNumber: true,
            phone: true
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
      orderBy: { createdAt: 'desc' }
    });

    const formatted = issues.map((iss) => ({
      id: iss.id,
      machineId: iss.machineId,
      machineName: iss.machine
        ? `${iss.machine.name} (${iss.machine.location})`
        : 'General Laundry Facility',
      category: iss.category,
      title: iss.title,
      description: iss.description,
      reportedBy: iss.user ? iss.user.name : 'Resident',
      roomNumber: iss.user ? iss.user.roomNumber : 'N/A',
      phone: iss.user ? iss.user.phone : '',
      date: new Date(iss.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      urgency: iss.urgency,
      status: iss.status,
      adminNote: iss.adminNote,
      createdAt: iss.createdAt
    }));

    res.status(200).json(formatted);
  } catch (error) {
    next(error);
  }
};

export const createIssue = async (req, res, next) => {
  try {
    const { machineId, category, title, description, urgency } = req.body;
    const targetMachineId = machineId && machineId !== 'general' ? machineId : null;

    const issue = await prisma.$transaction(async (tx) => {
      // If a specific machine is specified, increment its issue counter
      if (targetMachineId) {
        await tx.machine.update({
          where: { id: targetMachineId },
          data: { issues: { increment: 1 } }
        });
      }

      return tx.issue.create({
        data: {
          machineId: targetMachineId,
          userId: req.user.id,
          category,
          title,
          description,
          urgency: urgency || 'medium',
          status: 'Reported',
          adminNote: 'Waiting for Warden review.'
        },
        include: {
          user: {
            select: { name: true, roomNumber: true, phone: true }
          },
          machine: {
            select: { name: true, location: true }
          }
        }
      });
    });

    const formatted = {
      id: issue.id,
      machineId: issue.machineId,
      machineName: issue.machine
        ? `${issue.machine.name} (${issue.machine.location})`
        : 'General Laundry Facility',
      category: issue.category,
      title: issue.title,
      description: issue.description,
      reportedBy: issue.user.name,
      roomNumber: issue.user.roomNumber,
      phone: issue.user.phone,
      date: 'Just now',
      urgency: issue.urgency,
      status: issue.status,
      adminNote: issue.adminNote,
      createdAt: issue.createdAt
    };

    res.status(201).json(formatted);
  } catch (error) {
    next(error);
  }
};

export const updateIssue = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body;

    const existing = await prisma.issue.findUnique({
      where: { id }
    });

    if (!existing) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Issue ticket with ID ${id} was not found.`
      });
    }

    const updated = await prisma.issue.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(adminNote !== undefined && { adminNote })
      },
      include: {
        user: { select: { name: true, roomNumber: true, phone: true } },
        machine: { select: { name: true, location: true } }
      }
    });

    const formatted = {
      id: updated.id,
      machineId: updated.machineId,
      machineName: updated.machine
        ? `${updated.machine.name} (${updated.machine.location})`
        : 'General Laundry Facility',
      category: updated.category,
      title: updated.title,
      description: updated.description,
      reportedBy: updated.user.name,
      roomNumber: updated.user.roomNumber,
      phone: updated.user.phone,
      date: 'Updated recently',
      urgency: updated.urgency,
      status: updated.status,
      adminNote: updated.adminNote,
      createdAt: updated.createdAt
    };

    res.status(200).json(formatted);
  } catch (error) {
    next(error);
  }
};
