import type { RecurringAvailability } from '@/types';

/**
 * Starting weekly availability, one set per teacher. Times are local
 * wall-clock hours in each teacher's own IANA timezone (see
 * src/data/instructors.ts); teachers change these in their Teaching Studio.
 * Days not listed are unavailable (e.g. Dan has no Monday rule, which the
 * seed uses for a one-off "extra hours" slot).
 */
export const demoRecurringAvailability: RecurringAvailability[] = [
  // Amy — Asia/Shanghai
  { id: 'amy-mon', instructorId: 'amy', dayOfWeek: 1, startTime: '09:00', endTime: '12:00' },
  { id: 'amy-tue', instructorId: 'amy', dayOfWeek: 2, startTime: '19:00', endTime: '22:00' },
  { id: 'amy-thu', instructorId: 'amy', dayOfWeek: 4, startTime: '19:00', endTime: '22:00' },
  { id: 'amy-sat', instructorId: 'amy', dayOfWeek: 6, startTime: '09:00', endTime: '12:00' },

  // Dan — Asia/Shanghai
  { id: 'dan-tue', instructorId: 'dan', dayOfWeek: 2, startTime: '08:00', endTime: '11:00' },
  { id: 'dan-wed', instructorId: 'dan', dayOfWeek: 3, startTime: '19:00', endTime: '22:00' },
  { id: 'dan-fri', instructorId: 'dan', dayOfWeek: 5, startTime: '19:00', endTime: '22:00' },
  { id: 'dan-sun', instructorId: 'dan', dayOfWeek: 0, startTime: '09:00', endTime: '12:00' },

  // Nora — Asia/Shanghai
  { id: 'nora-mon', instructorId: 'nora', dayOfWeek: 1, startTime: '19:00', endTime: '22:00' },
  { id: 'nora-wed', instructorId: 'nora', dayOfWeek: 3, startTime: '09:00', endTime: '12:00' },
  { id: 'nora-thu', instructorId: 'nora', dayOfWeek: 4, startTime: '09:00', endTime: '12:00' },
  { id: 'nora-sat', instructorId: 'nora', dayOfWeek: 6, startTime: '14:00', endTime: '17:00' },
];
