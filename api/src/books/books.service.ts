import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { BookQueryDto } from './dto/book-query.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: BookQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const search = query.search?.trim();
    const where: Prisma.BookWhereInput = {
      ...(query.genreId ? { genreId: query.genreId } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { author: { contains: search, mode: 'insensitive' } }
            ]
          }
        : {})
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where,
        include: { genre: true },
        orderBy: [{ title: 'asc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit
      }),
      this.prisma.book.count({ where })
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const book = await this.prisma.book.findUnique({ where: { id }, include: { genre: true } });
    if (!book) {
      throw new NotFoundException('Book not found');
    }
    return book;
  }

  async create(dto: CreateBookDto) {
    const genre = await this.prisma.genre.findUnique({ where: { id: dto.genreId }, select: { id: true } });
    if (!genre) {
      throw new NotFoundException('Genre not found');
    }
    try {
      return await this.prisma.book.create({
        data: { ...dto, copiesAvailable: dto.copiesTotal }
      });
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A book with this ISBN already exists');
      }
      throw error;
    }
  }

  async update(id: string, dto: UpdateBookDto) {
    const current = await this.findOne(id);
    if (dto.genreId) {
      const genre = await this.prisma.genre.findUnique({ where: { id: dto.genreId }, select: { id: true } });
      if (!genre) {
        throw new NotFoundException('Genre not found');
      }
    }
    const copiesAvailable = dto.copiesTotal === undefined
      ? undefined
      : dto.copiesTotal - (current.copiesTotal - current.copiesAvailable);
    if (copiesAvailable !== undefined && copiesAvailable < 0) {
      throw new ConflictException('Total copies cannot be lower than the number currently borrowed');
    }
    try {
      return await this.prisma.book.update({
        where: { id },
        data: { ...dto, ...(copiesAvailable === undefined ? {} : { copiesAvailable }) }
      });
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A book with this ISBN already exists');
      }
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    try {
      await this.prisma.book.delete({ where: { id } });
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new ConflictException('This book has library history and cannot be deleted');
      }
      throw error;
    }
  }
}
