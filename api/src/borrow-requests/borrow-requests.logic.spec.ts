import { BadRequestException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { assertBorrowTransition, calculateFine } from './borrow-requests.logic';

describe('Borrow request logic', () => {
  describe('calculateFine', () => {
    const dueDate = new Date('2026-01-15T12:00:00.000Z');

    it('does not charge for a return on or before the due date', () => {
      expect(calculateFine(dueDate, dueDate).toNumber()).toBe(0);
      expect(calculateFine(dueDate, new Date('2026-01-14T12:00:00.000Z')).toNumber()).toBe(0);
    });

    it('charges KES 20 for one overdue day', () => {
      expect(calculateFine(dueDate, new Date('2026-01-16T12:00:00.000Z')).toNumber()).toBe(20);
    });

    it('charges KES 20 for each overdue day', () => {
      expect(calculateFine(dueDate, new Date('2026-01-22T12:00:00.000Z')).toNumber()).toBe(140);
    });
  });

  describe('assertBorrowTransition', () => {
    it('allows only the expected lifecycle transitions', () => {
      expect(() => assertBorrowTransition(BorrowStatus.REQUESTED, BorrowStatus.APPROVED)).not.toThrow();
      expect(() => assertBorrowTransition(BorrowStatus.REQUESTED, BorrowStatus.REJECTED)).not.toThrow();
      expect(() => assertBorrowTransition(BorrowStatus.APPROVED, BorrowStatus.BORROWED)).not.toThrow();
      expect(() => assertBorrowTransition(BorrowStatus.BORROWED, BorrowStatus.RETURNED)).not.toThrow();
    });

    it('rejects invalid and repeated transitions', () => {
      expect(() => assertBorrowTransition(BorrowStatus.REQUESTED, BorrowStatus.BORROWED))
        .toThrow(BadRequestException);
      expect(() => assertBorrowTransition(BorrowStatus.RETURNED, BorrowStatus.BORROWED))
        .toThrow(BadRequestException);
    });
  });
});
