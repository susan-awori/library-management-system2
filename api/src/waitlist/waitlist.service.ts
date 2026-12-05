import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, WaitlistStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const waitlistInclude = {
  book: { include: { genre: true } },
  user: { select: { id: true, name: true, email: true } }
} satisfies Prisma.WaitlistEntryInclude;

@Injectable()
export class WaitlistService {
  constructor(private readonly prisma: PrismaService) {}

  async join(userId: string, bookId: string) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
      select: { id: true, copiesAvailable: true }
    });
    if (!book) {
      throw new NotFoundException('Book not found');
    }
    if (book.copiesAvailable > 0) {
      throw new ConflictException('Copies are currently available; submit a borrow request instead');
    }

    const activeEntry = await this.prisma.waitlistEntry.findFirst({
      where: { userId, bookId, status: { in: [WaitlistStatus.WAITING, WaitlistStatus.NOTIFIED] } }
    });
    if (activeEntry) {
      throw new ConflictException('You are already on this book’s waitlist');
    }

    try {
      const entry = await this.prisma.waitlistEntry.create({
        data: { userId, bookId },
        include: waitlistInclude
      });
      return { ...entry, position: await this.positionOf(bookId, entry.id) };
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('You are already on this book’s waitlist');
      }
      throw error;
    }
  }

  async cancel(userId: string, bookId: string): Promise<void> {
    const result = await this.prisma.waitlistEntry.updateMany({
      where: {
        userId,
        bookId,
        status: { in: [WaitlistStatus.WAITING, WaitlistStatus.NOTIFIED] }
      },
      data: { status: WaitlistStatus.CANCELLED }
    });
    if (result.count === 1) {
      return;
    }

    const entry = await this.prisma.waitlistEntry.findFirst({ where: { userId, bookId } });
    if (!entry) {
      throw new NotFoundException('Waitlist entry not found');
    }
    throw new ConflictException('This waitlist entry is no longer active');
  }

  async findMine(userId: string) {
    const entries = await this.prisma.waitlistEntry.findMany({
      where: { userId },
      include: waitlistInclude,
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }]
    });
    return this.withPositions(entries);
  }

  async findAll() {
    const entries = await this.prisma.waitlistEntry.findMany({
      include: waitlistInclude,
      orderBy: [{ bookId: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }]
    });
    return this.withPositions(entries);
  }

  async notifyNext(
    transaction: Prisma.TransactionClient,
    bookId: string
  ): Promise<void> {
    const next = await transaction.waitlistEntry.findFirst({
      where: { bookId, status: WaitlistStatus.WAITING },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }]
    });
    if (!next) {
      return;
    }
    await transaction.waitlistEntry.updateMany({
      where: { id: next.id, status: WaitlistStatus.WAITING },
      data: { status: WaitlistStatus.NOTIFIED }
    });
  }

  async fulfillNotified(
    transaction: Prisma.TransactionClient,
    userId: string,
    bookId: string
  ): Promise<void> {
    await transaction.waitlistEntry.updateMany({
      where: { userId, bookId, status: WaitlistStatus.NOTIFIED },
      data: { status: WaitlistStatus.FULFILLED }
    });
  }

  private async withPositions<T extends { id: string; bookId: string; status: WaitlistStatus }>(
    entries: T[]
  ) {
    const bookIds = [...new Set(entries.filter((entry) => entry.status === WaitlistStatus.WAITING).map((entry) => entry.bookId))];
    if (!bookIds.length) {
      return entries.map((entry) => ({ ...entry, position: null }));
    }

    const waitingEntries = await this.prisma.waitlistEntry.findMany({
      where: { bookId: { in: bookIds }, status: WaitlistStatus.WAITING },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      select: { id: true, bookId: true }
    });
    const positions = new Map<string, number>();
    const bookPositions = new Map<string, number>();
    waitingEntries.forEach((entry) => {
      const position = (bookPositions.get(entry.bookId) ?? 0) + 1;
      bookPositions.set(entry.bookId, position);
      positions.set(entry.id, position);
    });
    return entries.map((entry) => ({
      ...entry,
      position: entry.status === WaitlistStatus.WAITING ? positions.get(entry.id) ?? null : null
    }));
  }

  private async positionOf(bookId: string, entryId: string): Promise<number | null> {
    const waitingEntries = await this.prisma.waitlistEntry.findMany({
      where: { bookId, status: WaitlistStatus.WAITING },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      select: { id: true }
    });
    const index = waitingEntries.findIndex((entry) => entry.id === entryId);
    return index >= 0 ? index + 1 : null;
  }
}
