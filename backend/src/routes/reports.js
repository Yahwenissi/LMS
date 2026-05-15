const router = require('express').Router();
const prisma = require('../prisma');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/summary', verifyToken, requireRole('admin', 'librarian'), async (req, res) => {
  const { start, end } = req.query;
  const dateFilter = start && end ? { gte: new Date(start), lte: new Date(end) } : {};

  const [totalBooks, totalMembers, activeLoans, overdueLoans, totalFines, paidFines] = await Promise.all([
    prisma.book.count(),
    prisma.member.count(),
    prisma.loan.count({ where: { returnDate: null, ...(dateFilter.gte ? { issueDate: dateFilter } : {}) } }),
    prisma.loan.count({ where: { returnDate: null, dueDate: { lt: new Date() }, ...(dateFilter.gte ? { issueDate: dateFilter } : {}) } }),
    prisma.fine.aggregate({ _sum: { amount: true } }),
    prisma.fine.count({ where: { paid: true } }),
  ]);

  res.json({
    totalBooks,
    totalMembers,
    activeLoans,
    overdueLoans,
    totalFines: totalFines._sum.amount || 0,
    paidFines,
  });
});

router.get('/loans', verifyToken, requireRole('admin', 'librarian'), async (req, res) => {
  const { start, end } = req.query;
  const dateFilter = start && end ? { issueDate: { gte: new Date(start), lte: new Date(end) } } : {};
  const loans = await prisma.loan.findMany({
    where: dateFilter,
    include: { member: true, book: true, fine: true },
    orderBy: { issueDate: 'desc' },
  });
  res.json(loans);
});

module.exports = router;
