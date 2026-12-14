import { z } from 'zod';
import prisma from '../config/db.js';

export const updateMachineSchema = z.object({
  status: z.enum(['active', 'out_of_order', 'clothes_inside']).optional(),
  issueNote: z.string().nullable().optional()
});

export const getMachines = async (req, res, next) => {
  try {
    const machines = await prisma.machine.findMany({
      orderBy: { id: 'asc' }
    });
    res.status(200).json(machines);
  } catch (error) {
    next(error);
  }
};

export const updateMachine = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, issueNote } = req.body;

    const existing = await prisma.machine.findUnique({
      where: { id }
    });

    if (!existing) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Machine with ID ${id} was not found.`
      });
    }

    const updated = await prisma.machine.update({
      where: { id },
      data: {
        ...(status !== undefined && { status }),
        ...(issueNote !== undefined && { issueNote })
      }
    });

    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};
