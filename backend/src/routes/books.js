const router = require('express').Router();
const prisma = require('../prisma');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', async (req, res) => {
  const { q } = req.query;
  const where = q
    ? {
        OR: [
          { title: { contains: q } },
          { author: { contains: q } },
          { isbn: { contains: q } },
        ],
      }
    : {};
  const books = await prisma.book.findMany({ where, include: { loans: { where: { returnDate: null } } } });
  res.json(books);
});

router.get('/:id', async (req, res) => {
  const book = await prisma.book.findUnique({
    where: { id: Number(req.params.id) },
    include: { loans: { where: { returnDate: null }, include: { member: true } }, reservations: { where: { status: 'pending' }, include: { member: true } } },
  });
  if (!book) return res.status(404).json({ error: 'Not found' });
  res.json(book);
});

router.post('/', verifyToken, requireRole('admin', 'librarian'), async (req, res) => {
  try {
    const { title, author, isbn } = req.body;
    if (!title || !author || !isbn) return res.status(400).json({ error: 'Title, author, and ISBN required' });
    const book = await prisma.book.create({
      data: { title, author, isbn, totalCopies: req.body.totalCopies || 1, availableCopies: req.body.availableCopies || req.body.totalCopies || 1 },
    });
    res.status(201).json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', verifyToken, requireRole('admin', 'librarian'), async (req, res) => {
  try {
    const { title, author, isbn } = req.body;
    if (!title || !author || !isbn) return res.status(400).json({ error: 'Title, author, and ISBN required' });
    const book = await prisma.book.update({
      where: { id: Number(req.params.id) },
      data: { title, author, isbn, totalCopies: req.body.totalCopies, availableCopies: req.body.availableCopies },
    });
    res.json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  await prisma.book.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: 'Deleted' });
});

module.exports = router;
