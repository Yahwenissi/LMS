const router = require('express').Router();
const prisma = require('../prisma');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole('admin', 'librarian'), async (req, res) => {
  const reservations = await prisma.reservation.findMany({
    include: { book: true, member: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(reservations);
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const memberId = Number(req.body.memberId);
    const bookId = Number(req.body.bookId);
    if (!memberId || !bookId) return res.status(400).json({ error: 'Member and book required' });
    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) return res.status(404).json({ error: 'Book not found' });

    const existing = await prisma.reservation.findFirst({
      where: { bookId, memberId, status: 'pending' },
    });
    if (existing) return res.status(400).json({ error: 'Already reserved' });

    const reservation = await prisma.reservation.create({
      data: { memberId, bookId },
    });
    res.status(201).json(reservation);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/:memberId', verifyToken, async (req, res) => {
  const reservations = await prisma.reservation.findMany({
    where: { memberId: Number(req.params.memberId) },
    include: { book: true },
  });
  res.json(reservations);
});

router.put('/:id/fulfill', verifyToken, async (req, res) => {
  const reservation = await prisma.reservation.update({
    where: { id: Number(req.params.id) },
    data: { status: 'fulfilled' },
  });
  res.json(reservation);
});

module.exports = router;
