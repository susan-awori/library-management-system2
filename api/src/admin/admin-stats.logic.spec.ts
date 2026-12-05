import { calculateSpaceHoursBooked } from './admin-stats.logic';

describe('calculateSpaceHoursBooked', () => {
  it('sums the hours from confirmed reservations and rounds to one decimal place', () => {
    expect(calculateSpaceHoursBooked([
      { startTime: '09:00', endTime: '10:30' },
      { startTime: '11:00', endTime: '12:00' }
    ])).toBe(2.5);
  });

  it('returns zero when no reservations are confirmed', () => {
    expect(calculateSpaceHoursBooked([])).toBe(0);
  });
});
