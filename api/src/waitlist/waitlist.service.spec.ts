import { ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Prisma, WaitlistStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { WaitlistService } from './waitlist.service';

describe('WaitlistService', () => {
  const prismaMock = {
    book: { findUnique: jest.fn() },
    waitlistEntry: {
      findFirst: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn()
    }
  };
  let service: WaitlistService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [WaitlistService, { provide: PrismaService, useValue: prismaMock }]
    }).compile();
    service = moduleRef.get(WaitlistService);
  });

  it('adds a patron to the waitlist when the book has no copies', async () => {
    prismaMock.book.findUnique.mockResolvedValue({ id: 'book-1', copiesAvailable: 0 });
    prismaMock.waitlistEntry.findFirst.mockResolvedValue(null);
    prismaMock.waitlistEntry.create.mockResolvedValue({
      id: 'entry-1',
      bookId: 'book-1',
      status: WaitlistStatus.WAITING
    });
    prismaMock.waitlistEntry.findMany.mockResolvedValue([{ id: 'entry-1' }]);

    await expect(service.join('patron-1', 'book-1')).resolves.toMatchObject({
      id: 'entry-1',
      position: 1
    });
  });

  it('rejects duplicate active waitlist entries', async () => {
    prismaMock.book.findUnique.mockResolvedValue({ id: 'book-1', copiesAvailable: 0 });
    prismaMock.waitlistEntry.findFirst.mockResolvedValue({ id: 'entry-1' });

    await expect(service.join('patron-1', 'book-1')).rejects.toThrow(ConflictException);
    expect(prismaMock.waitlistEntry.create).not.toHaveBeenCalled();
  });

  it('calculates independent positions for each book', async () => {
    prismaMock.waitlistEntry.findMany
      .mockResolvedValueOnce([
        { id: 'a-first', bookId: 'book-a', status: WaitlistStatus.WAITING },
        { id: 'b-first', bookId: 'book-b', status: WaitlistStatus.WAITING }
      ])
      .mockResolvedValueOnce([
        { id: 'a-first', bookId: 'book-a' },
        { id: 'a-second', bookId: 'book-a' },
        { id: 'b-first', bookId: 'book-b' }
      ]);

    await expect(service.findMine('patron-1')).resolves.toMatchObject([
      { id: 'a-first', position: 1 },
      { id: 'b-first', position: 1 }
    ]);
  });

  it('notifies the earliest waiting patron when a copy is returned', async () => {
    const findFirst = jest.fn().mockResolvedValue({ id: 'entry-first' });
    const updateMany = jest.fn().mockResolvedValue({ count: 1 });
    const transaction = {
      waitlistEntry: { findFirst, updateMany }
    } as unknown as Prisma.TransactionClient;

    await service.notifyNext(transaction, 'book-1');

    expect(findFirst).toHaveBeenCalledWith({
      where: { bookId: 'book-1', status: WaitlistStatus.WAITING },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }]
    });
    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'entry-first', status: WaitlistStatus.WAITING },
      data: { status: WaitlistStatus.NOTIFIED }
    });
  });
});
