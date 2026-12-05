import { BadRequestException } from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { assertValidTimeRange, conflictsWithBooking, hasTimeOverlap, parseBookingDate } from './booking.logic';

describe('Booking logic', () => {
  describe('time overlap', () => {
    it('detects partial, nested, and identical overlaps', () => {
      expect(hasTimeOverlap('09:00', '10:00', '09:30', '10:30')).toBe(true);
      expect(hasTimeOverlap('09:00', '12:00', '10:00', '11:00')).toBe(true);
      expect(hasTimeOverlap('09:00', '10:00', '09:00', '10:00')).toBe(true);
    });

    it('allows adjacent slots', () => {
      expect(hasTimeOverlap('09:00', '10:00', '10:00', '11:00')).toBe(false);
    });

    it('does not conflict with a booking on another space', () => {
      const existing = {
        spaceId: 'space-b',
        date: '2026-03-05',
        startTime: '09:00',
        endTime: '10:00',
        status: BookingStatus.CONFIRMED
      };
      const requested = {
        ...existing,
        spaceId: 'space-a'
      };
      expect(conflictsWithBooking(existing, requested)).toBe(false);
    });

    it('ignores a cancelled booking in the same slot', () => {
      const existing = {
        spaceId: 'space-a',
        date: '2026-03-05',
        startTime: '09:00',
        endTime: '10:00',
        status: BookingStatus.CANCELLED
      };
      expect(conflictsWithBooking(existing, { ...existing, status: BookingStatus.CONFIRMED })).toBe(false);
    });
  });

  describe('time range validation', () => {
    it('rejects end times before or equal to start times', () => {
      expect(() => assertValidTimeRange('11:00', '10:00')).toThrow(BadRequestException);
      expect(() => assertValidTimeRange('10:00', '10:00')).toThrow(BadRequestException);
    });

    it('accepts a positive time range', () => {
      expect(() => assertValidTimeRange('09:00', '10:00')).not.toThrow();
    });
  });

  describe('booking date parsing', () => {
    it('accepts a real ISO calendar date', () => {
      expect(parseBookingDate('2026-03-05').toISOString()).toBe('2026-03-05T00:00:00.000Z');
    });

    it('rejects impossible calendar dates', () => {
      expect(() => parseBookingDate('2026-02-31')).toThrow(BadRequestException);
    });
  });
});
