import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import prisma from '../config/db.js';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(6, 'Valid phone number is required'),
  email: z.string().email('Invalid email address format'),
  roomNumber: z.string().min(2, 'Room number is required (e.g. C-102)'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

export const loginSchema = z.object({
  identifier: z.string().optional(),
  email: z.string().optional(),
  roomNumber: z.string().optional(),
  password: z.string().min(1, 'Password is required')
}).refine((data) => data.identifier || data.email || data.roomNumber, {
  message: 'Room number or email is required'
});

const generateToken = (user) => {
  const secret = process.env.JWT_SECRET || 'super-secret-rinseflow-jwt-key-change-in-production';
  return jwt.sign({ id: user.id, role: user.role }, secret, { expiresIn: '7d' });
};

export const register = async (req, res, next) => {
  try {
    const { name, phone, email, roomNumber, password } = req.body;
    const cleanEmail = email.toLowerCase().trim();
    const cleanRoom = roomNumber.toUpperCase().trim();

    // Check if user already exists with email
    const existing = await prisma.user.findUnique({
      where: { email: cleanEmail }
    });

    if (existing) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'A resident with this email address is already registered.'
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name: name.trim(),
        phone: phone.trim(),
        email: cleanEmail,
        roomNumber: cleanRoom,
        passwordHash,
        role: 'student',
        tokens: 3 // 3 starter tokens
      },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        roomNumber: true,
        role: true,
        tokens: true,
        createdAt: true
      }
    });

    const token = generateToken(newUser);

    res.status(201).json({
      token,
      user: newUser
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const rawIdentifier = (req.body.identifier || req.body.email || req.body.roomNumber || '').trim();
    const password = req.body.password;

    // Search by email or room number (case insensitive match)
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: rawIdentifier.toLowerCase() },
          { roomNumber: rawIdentifier.toUpperCase() },
          { roomNumber: rawIdentifier }
        ]
      }
    });

    if (!user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid credentials. Check room number / email and password.'
      });
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid credentials. Check room number / email and password.'
      });
    }

    const token = generateToken(user);

    const sanitizedUser = {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      roomNumber: user.roomNumber,
      role: user.role,
      tokens: user.tokens,
      createdAt: user.createdAt
    };

    res.status(200).json({
      token,
      user: sanitizedUser
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.status(200).json({
    user: req.user
  });
};
