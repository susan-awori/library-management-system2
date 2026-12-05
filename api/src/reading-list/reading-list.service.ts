import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReadingListService {
  constructor(private readonly prisma: PrismaService) {}

  findMine(userId: string) {
    return this.prisma.readingListItem.findMany({
      where: { userId },
      include: { book: { include: { genre: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async add(userId: string, bookId: string) {
    const [book, existing] = await Promise.all([
      this.prisma.book.findUnique({ where: { id: bookId }, select: { id: true } }),
      this.prisma.readingListItem.findUnique({ where: { userId_bookId: { userId, bookId } } })
    ]);
    if (!book) {
      throw new NotFoundException('Book not found');
    }
    if (existing) {
      throw new ConflictException('This book is already on your reading list');
    }
    try {
      return await this.prisma.readingListItem.create({
        data: { userId, bookId },
        include: { book: { include: { genre: true } } }
      });
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('This book is already on your reading list');
      }
      throw error;
    }
  }

  async remove(userId: string, bookId: string): Promise<void> {
    const item = await this.prisma.readingListItem.findUnique({
      where: { userId_bookId: { userId, bookId } }
    });
    if (!item) {
      throw new NotFoundException('Book is not on your reading list');
    }
    await this.prisma.readingListItem.delete({
      where: { userId_bookId: { userId, bookId } }
    });
  }
}
