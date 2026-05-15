const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('admin123', 10);
  const librarianPassword = await bcrypt.hash('librarian123', 10);
  const memberPassword = await bcrypt.hash('member123', 10);

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: { username: 'admin', password: adminPassword, role: 'admin' },
  });

  const librarian = await prisma.user.upsert({
    where: { username: 'librarian' },
    update: {},
    create: { username: 'librarian', password: librarianPassword, role: 'librarian' },
  });

  const member = await prisma.member.upsert({
    where: { email: 'alice@email.com' },
    update: {},
    create: { fullName: 'Alice Wonder', email: 'alice@email.com', phone: '123456789', membershipType: 'Student' },
  });

  await prisma.user.upsert({
    where: { username: 'alice' },
    update: {},
    create: { username: 'alice', password: memberPassword, role: 'member', memberId: member.id },
  });

  const books = [
    { title: 'Introduction to Algorithms', author: 'Thomas Cormen', isbn: '9780262033848', totalCopies: 3, availableCopies: 3 },
    { title: 'Clean Code', author: 'Robert Martin', isbn: '9780132350884', totalCopies: 2, availableCopies: 2 },
    { title: 'The Pragmatic Programmer', author: 'David Thomas', isbn: '9780135957059', totalCopies: 2, availableCopies: 2 },
    { title: 'Design Patterns', author: 'Gang of Four', isbn: '9780201633610', totalCopies: 1, availableCopies: 1 },
    { title: 'You Don\'t Know JS', author: 'Kyle Simpson', isbn: '9781491904244', totalCopies: 2, availableCopies: 2 },
  ];

  for (const book of books) {
    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {},
      create: book,
    });
  }

  // Demo overdue loan with fine
  const aliceMember = await prisma.member.findUnique({ where: { email: 'alice@email.com' } });
  const algoBook = await prisma.book.findUnique({ where: { isbn: '9780262033848' } });

  if (aliceMember && algoBook) {
    const existingLoan = await prisma.loan.findFirst({
      where: { memberId: aliceMember.id, bookId: algoBook.id, returnDate: null },
    });
    if (!existingLoan) {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 10);
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() - 5);

      const loan = await prisma.loan.create({
        data: { memberId: aliceMember.id, bookId: algoBook.id, issueDate: pastDate, dueDate },
      });

      await prisma.fine.create({
        data: { loanId: loan.id, amount: 2.50, paid: false },
      });

      await prisma.book.update({
        where: { id: algoBook.id },
        data: { availableCopies: { decrement: 1 } },
      });
    }
  }

  console.log('Seed data created successfully');
}

main().catch(console.error).finally(() => prisma.$disconnect());
