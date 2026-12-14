import { Router } from 'express';
import { getBookings, getMyBookings, createBooking, cancelBooking, createBookingSchema } from '../controllers/booking.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

router.get('/', getBookings);
router.get('/mine', requireAuth, getMyBookings);
router.post('/', requireAuth, validateBody(createBookingSchema), createBooking);
router.patch('/:id/cancel', requireAuth, cancelBooking);

export default router;
