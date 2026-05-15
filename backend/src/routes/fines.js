const router = require('express').Router();
const prisma = require('../prisma');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole('admin', 'librarian'), async (req, res) => {
  const fines = await prisma.fine.findMany({
    include: { loan: { include: { member: true, book: true } } },
    orderBy: { id: 'desc' },
  });
  res.json(fines);
});

router.get('/unpaid-count', verifyToken, requireRole('admin', 'librarian'), async (req, res) => {
  const count = await prisma.fine.count({ where: { paid: false } });
  res.json({ count });
});

router.put('/:id/pay', verifyToken, requireRole('admin', 'librarian'), async (req, res) => {
  const fine = await prisma.fine.update({
    where: { id: Number(req.params.id) },
    data: { paid: true },
  });
  res.json(fine);
});

module.exports = router;
