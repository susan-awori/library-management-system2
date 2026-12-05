import { BadRequestException } from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';

const transitions: Record<BorrowStatus, readonly BorrowStatus[]> = {
  [BorrowStatus.REQUESTED]: [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
  [BorrowStatus.APPROVED]: [BorrowStatus.BORROWED],
  [BorrowStatus.REJECTED]: [],
  [BorrowStatus.BORROWED]: [BorrowStatus.RETURNED],
  [BorrowStatus.RETURNED]: []
};

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function assertBorrowTransition(from: BorrowStatus, to: BorrowStatus): void {
  if (!transitions[from].includes(to)) {
    throw new BadRequestException(`Cannot change a borrow request from ${from} to ${to}`);
  }
}

export function calculateFine(dueDate: Date, returnedAt: Date): Prisma.Decimal {
  const overdueMilliseconds = returnedAt.getTime() - dueDate.getTime();
  const overdueDays = Math.max(0, Math.ceil(overdueMilliseconds / MILLISECONDS_PER_DAY));
  return new Prisma.Decimal(overdueDays * 20);
}
