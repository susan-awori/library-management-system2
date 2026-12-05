import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { assertValidTimeRange, parseBookingDate } from './booking.logic';
import { CreateBookingDto } from './dto/create-booking.dto';

const bookingInclude = {
  space: true,
  user: { select: { id: true, name: true, email: true } }
} satisfies Prisma.BookingInclude;

function isSerializationConflict(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034';
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBookingDto) {
    assertValidTimeRange(dto.startTime, dto.endTime);
    const date = parseBookingDate(dto.date);

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        return await this.prisma.$transaction(
          async (transaction) => {
            const space = await transaction.space.findFirst({
              where: { id: dto.spaceId, isActive: true },
              select: { id: true }
            });
            if (!space) {
              throw new NotFoundException('Active study space not found');
            }

            const conflict = await transaction.booking.findFirst({
              where: {
                spaceId: dto.spaceId,
                date,
                status: BookingStatus.CONFIRMED,
                startTime: { lt: dto.endTime },
                endTime: { gt: dto.startTime }
              },
              select: { id: true }
            });
            if (conflict) {
              throw new ConflictException('This study space already has a booking during that time');
            }

            return transaction.booking.create({
              data: {
                userId,
                spaceId: dto.spaceId,
                date,
                startTime: dto.startTime,
                endTime: dto.endTime
              },
              include: bookingInclude
            });
          },
          { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
        );
      } catch (error: unknown) {
        if (!isSerializationConflict(error)) {
          throw error;
        }
        if (attempt === 1) {
          throw new ConflictException('The study space availability changed; please check the time and try again');
        }
      }
    }

    throw new ConflictException('Unable to confirm this study space booking');
  }

  findMine(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }]
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: bookingInclude,
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }]
    });
  }

  async cancel(userId: string, id: string) {
    const update = await this.prisma.booking.updateMany({
      where: { id, userId, status: BookingStatus.CONFIRMED },
      data: { status: BookingStatus.CANCELLED }
    });
    if (update.count === 1) {
      return this.prisma.booking.findUniqueOrThrow({
        where: { id },
        include: { space: true }
      });
    }

    const ownedBooking = await this.prisma.booking.findFirst({
      where: { id, userId },
      select: { status: true }
    });
    if (!ownedBooking) {
      throw new NotFoundException('Booking not found');
    }
    throw new ConflictException('This booking is already cancelled');
  }
}
