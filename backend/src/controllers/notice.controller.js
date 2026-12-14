import { z } from 'zod';
import prisma from '../config/db.js';

export const createNoticeSchema = z.object({
  title: z.string().min(3, 'Notice title must be at least 3 characters'),
  message: z.string().min(5, 'Message must be at least 5 characters'),
  priority: z.enum(['urgent', 'high', 'normal', 'info']).default('normal'),
  badge: z.string().min(2, 'Badge label is required').default('Hostel Notice')
});

export const getNotices = async (req, res, next) => {
  try {
    const notices = await prisma.notice.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            role: true
          }
        }
      }
    });

    // Format for frontend compatibility
    const formatted = notices.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      priority: n.priority,
      badge: n.badge,
      author: n.author ? n.author.name : 'Warden Office',
      date: new Date(n.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      createdAt: n.createdAt
    }));

    res.status(200).json(formatted);
  } catch (error) {
    next(error);
  }
};

export const createNotice = async (req, res, next) => {
  try {
    const { title, message, priority, badge } = req.body;

    const notice = await prisma.notice.create({
      data: {
        title,
        message,
        priority: priority || 'normal',
        badge: badge || 'Hostel Notice',
        authorId: req.user.id
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            role: true
          }
        }
      }
    });

    const formatted = {
      id: notice.id,
      title: notice.title,
      message: notice.message,
      priority: notice.priority,
      badge: notice.badge,
      author: notice.author.name,
      date: 'Just now',
      createdAt: notice.createdAt
    };

    res.status(201).json(formatted);
  } catch (error) {
    next(error);
  }
};

export const deleteNotice = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.notice.findUnique({
      where: { id }
    });

    if (!existing) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Notice with ID ${id} was not found.`
      });
    }

    await prisma.notice.delete({
      where: { id }
    });

    res.status(200).json({ message: 'Notice removed successfully.' });
  } catch (error) {
    next(error);
  }
};
