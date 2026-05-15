const router = require('express').Router();
const prisma = require('../prisma');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole('admin', 'librarian'), async (req, res) => {
  const { q } = req.query;
  const where = q
    ? {
        OR: [
          { fullName: { contains: q } },
          { email: { contains: q } },
          { phone: { contains: q } },
        ],
      }
    : {};
  const members = await prisma.member.findMany({ where, include: { loans: true } });
  res.json(members);
});

router.get('/:id', verifyToken, async (req, res) => {
  const member = await prisma.member.findUnique({
    where: { id: Number(req.params.id) },
    include: { loans: { include: { book: true, fine: true } }, reservations: true },
  });
  if (!member) return res.status(404).json({ error: 'Not found' });
  res.json(member);
});

router.post('/', verifyToken, requireRole('admin', 'librarian'), async (req, res) => {
  try {
    const { fullName, email } = req.body;
    if (!fullName || !email) return res.status(400).json({ error: 'Full name and email required' });
    const member = await prisma.member.create({ data: { fullName, email, phone: req.body.phone, membershipType: req.body.membershipType || 'Student' } });
    res.status(201).json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', verifyToken, requireRole('admin', 'librarian'), async (req, res) => {
  try {
    const { fullName, email } = req.body;
    if (!fullName || !email) return res.status(400).json({ error: 'Full name and email required' });
    const member = await prisma.member.update({
      where: { id: Number(req.params.id) },
      data: { fullName, email, phone: req.body.phone, membershipType: req.body.membershipType },
    });
    res.json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  const loans = await prisma.loan.findFirst({ where: { memberId: Number(req.params.id), returnDate: null } });
  if (loans) return res.status(400).json({ error: 'Member has unreturned books' });
  await prisma.member.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: 'Deleted' });
});

module.exports = router;
