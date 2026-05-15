const router = require('express').Router();
const prisma = require('../prisma');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole('admin', 'librarian'), async (req, res) => {
  const loans = await prisma.loan.findMany({
    include: { member: true, book: true, fine: true },
    orderBy: { issueDate: 'desc' },
  });
  res.json(loans);
});

router.post('/issue', verifyToken, requireRole('admin', 'librarian'), async (req, res) => {
  const memberId = Number(req.body.memberId);
  const bookId = Number(req.body.bookId);
  if (!memberId || !bookId) return res.status(400).json({ error: 'Member and book required' });

  const book = await prisma.book.findUnique({ where: { id: bookId } });

  if (!book || book.availableCopies < 1) {
    return res.status(400).json({ error: 'No copies available' });
  }

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 14);

  const loan = await prisma.$transaction(async (tx) => {
    await tx.book.update({
      where: { id: bookId },
      data: { availableCopies: { decrement: 1 } },
    });
    return tx.loan.create({
      data: { memberId, bookId, dueDate },
      include: { member: true, book: true },
    });
  });

  res.status(201).json(loan);
});

router.post('/return', verifyToken, requireRole('admin', 'librarian'), async (req, res) => {
  const { loanId } = req.body;
  if (!loanId) return res.status(400).json({ error: 'Loan ID required' });

  const loan = await prisma.loan.findUnique({
    where: { id: loanId },
    include: { book: true },
  });

  if (!loan || loan.returnDate) {
    return res.status(400).json({ error: 'Invalid loan or already returned' });
  }

  const returnDate = new Date();
  const diffDays = Math.ceil((returnDate - new Date(loan.dueDate)) / (1000 * 60 * 60 * 24));
  const fineAmount = diffDays > 0 ? diffDays * 0.5 : 0;

  await prisma.$transaction(async (tx) => {
    await tx.loan.update({
      where: { id: loanId },
      data: { returnDate },
    });
    await tx.book.update({
      where: { id: loan.bookId },
      data: { availableCopies: { increment: 1 } },
    });
    if (fineAmount > 0) {
      await tx.fine.create({
        data: { loanId, amount: fineAmount },
      });
    }
  });

  res.json({ message: 'Returned', fine: fineAmount });
});

module.exports = router;
