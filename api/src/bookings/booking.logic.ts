import { BadRequestException } from '@nestjs/common';
import { BookingStatus } from '@prisma/client';

export interface BookingSlot {
  spaceId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
}

export function assertValidTimeRange(startTime: string, endTime: string): void {
  if (endTime <= startTime) {
    throw new BadRequestException('End time must be later than start time');
  }
}

export function hasTimeOverlap(
  existingStart: string,
  existingEnd: string,
  requestedStart: string,
  requestedEnd: string
): boolean {
  return existingStart < requestedEnd && existingEnd > requestedStart;
}

export function conflictsWithBooking(existing: BookingSlot, requested: BookingSlot): boolean {
  return existing.spaceId === requested.spaceId
    && existing.date === requested.date
    && existing.status === BookingStatus.CONFIRMED
    && hasTimeOverlap(existing.startTime, existing.endTime, requested.startTime, requested.endTime);
}

export function parseBookingDate(date: string): Date {
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new BadRequestException('Booking date must be a valid calendar date in YYYY-MM-DD format');
  }
  return parsed;
}
