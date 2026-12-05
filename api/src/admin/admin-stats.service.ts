import { Injectable } from '@nestjs/common';
import { BookingStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { calculateSpaceHoursBooked } from './admin-stats.logic';

@Injectable()
export class AdminStatsService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const [booksBorrowed, activePatrons, bookings] = await Promise.all([
      this.prisma.borrowRequest.count({ where: { borrowedAt: { not: null } } }),
      this.prisma.user.count({ where: { role: UserRole.PATRON } }),
      this.prisma.booking.findMany({
        where: { status: BookingStatus.CONFIRMED },
        select: { startTime: true, endTime: true }
      })
    ]);

    return {
      booksBorrowed,
      activePatrons,
      spaceHoursBooked: calculateSpaceHoursBooked(bookings)
    };
  }
}
