export interface BookingDuration {
  startTime: string;
  endTime: string;
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function calculateSpaceHoursBooked(bookings: BookingDuration[]): number {
  const totalMinutes = bookings.reduce(
    (total, booking) => total + Math.max(0, toMinutes(booking.endTime) - toMinutes(booking.startTime)),
    0
  );
  return Math.round((totalMinutes / 60) * 10) / 10;
}
