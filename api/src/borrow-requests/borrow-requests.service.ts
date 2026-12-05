import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { WaitlistService } from '../waitlist/waitlist.service';
import { assertBorrowTransition, calculateFine } from './borrow-requests.logic';

const borrowRequestInclude = {
  book: { include: { genre: true } },
  user: { select: { id: true, name: true, email: true } }
} satisfies Prisma.BorrowRequestInclude;

@Injectable()
export class BorrowRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly waitlistService: WaitlistService
  ) {}

  async create(userId: string, bookId: string) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
      select: { id: true, copiesAvailable: true }
    });
    if (!book) {
      throw new NotFoundException('Book not found');
    }
    if (book.copiesAvailable < 1) {
      throw new ConflictException('No copies are currently available for this book');
    }
    const activeRequest = await this.prisma.borrowRequest.findFirst({
      where: { userId, bookId, status: { in: [BorrowStatus.REQUESTED, BorrowStatus.APPROVED, BorrowStatus.BORROWED] } }
    });
    if (activeRequest) {
      throw new ConflictException('You already have an active request for this book');
    }

    return this.prisma.borrowRequest.create({
      data: { userId, bookId },
      include: borrowRequestInclude
    });
  }

  findMine(userId: string) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: borrowRequestInclude,
      orderBy: { requestedAt: 'desc' }
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: borrowRequestInclude,
      orderBy: { requestedAt: 'desc' }
    });
  }

  approve(id: string) {
    return this.transition(id, BorrowStatus.APPROVED);
  }

  reject(id: string) {
    return this.transition(id, BorrowStatus.REJECTED);
  }

  async markBorrowed(id: string) {
    const now = new Date();
    const dueDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    return this.prisma.$transaction(async (transaction) => {
      const request = await transaction.borrowRequest.findUnique({ where: { id } });
      if (!request) {
        throw new NotFoundException('Borrow request not found');
      }
      assertBorrowTransition(request.status, BorrowStatus.BORROWED);

      const inventoryUpdate = await transaction.book.updateMany({
        where: { id: request.bookId, copiesAvailable: { gt: 0 } },
        data: { copiesAvailable: { decrement: 1 } }
      });
      if (inventoryUpdate.count !== 1) {
        throw new ConflictException('No copies are currently available for this book');
      }

      const requestUpdate = await transaction.borrowRequest.updateMany({
        where: { id, status: BorrowStatus.APPROVED },
        data: { status: BorrowStatus.BORROWED, borrowedAt: now, dueDate }
      });
      if (requestUpdate.count !== 1) {
        throw new ConflictException('This borrow request has already changed');
      }
      await this.waitlistService.fulfillNotified(transaction, request.userId, request.bookId);
      return transaction.borrowRequest.findUniqueOrThrow({
        where: { id },
        include: borrowRequestInclude
      });
    });
  }

  async markReturned(id: string) {
    return this.prisma.$transaction(async (transaction) => {
      const request = await transaction.borrowRequest.findUnique({ where: { id } });
      if (!request) {
        throw new NotFoundException('Borrow request not found');
      }
      assertBorrowTransition(request.status, BorrowStatus.RETURNED);

      const returnedAt = new Date();
      const fineAmount = calculateFine(request.dueDate ?? returnedAt, returnedAt);
      const book = await transaction.book.findUnique({
        where: { id: request.bookId },
        select: { copiesTotal: true }
      });
      if (!book) {
        throw new NotFoundException('Book inventory record not found');
      }
      const inventoryUpdate = await transaction.book.updateMany({
        where: { id: request.bookId, copiesAvailable: { lt: book.copiesTotal } },
        data: { copiesAvailable: { increment: 1 } }
      });
      if (inventoryUpdate.count !== 1) {
        throw new ConflictException('Book inventory already shows all copies available');
      }

      const requestUpdate = await transaction.borrowRequest.updateMany({
        where: { id, status: BorrowStatus.BORROWED },
        data: { status: BorrowStatus.RETURNED, returnedAt, fineAmount }
      });
      if (requestUpdate.count !== 1) {
        throw new ConflictException('This borrow request has already changed');
      }
      await this.waitlistService.notifyNext(transaction, request.bookId);
      return transaction.borrowRequest.findUniqueOrThrow({
        where: { id },
        include: borrowRequestInclude
      });
    });
  }

  private async transition(
    id: string,
    to: typeof BorrowStatus.APPROVED | typeof BorrowStatus.REJECTED
  ) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) {
      throw new NotFoundException('Borrow request not found');
    }
    assertBorrowTransition(request.status, to);
    const updated = await this.prisma.borrowRequest.updateMany({
      where: { id, status: BorrowStatus.REQUESTED },
      data: {
        status: to,
        ...(to === BorrowStatus.APPROVED ? { approvedAt: new Date() } : {})
      }
    });
    if (updated.count !== 1) {
      throw new ConflictException('This borrow request has already changed');
    }
    return this.prisma.borrowRequest.findUniqueOrThrow({
      where: { id },
      include: borrowRequestInclude
    });
  }
}
