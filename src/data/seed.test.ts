import { describe, expect, it } from 'vitest';
import { createSeedData } from './seed';
import { generateAvailableSlots } from '@/lib/scheduling/index';
import { localDateString } from '@/lib/scheduling/timezone';

describe('createSeedData', () => {
  const referenceDate = new Date('2026-11-04T12:00:00Z');

  it('is deterministic for a fixed reference date', () => {
    const a = createSeedData(referenceDate);
    const b = createSeedData(referenceDate);
    expect(a.bookings.map((bk) => [bk.instructorId, bk.startAtUtc, bk.status])).toEqual(
      b.bookings.map((bk) => [bk.instructorId, bk.startAtUtc, bk.status]),
    );
  });

  it('seeds the three ClearOrigin teachers with photos, several session types, and at least one blocked date', () => {
    const data = createSeedData(referenceDate);
    expect(data.instructors.map((i) => i.name)).toEqual(['Amy', 'Dan', 'Nora']);
    expect(data.instructors.every((i) => i.photoUrl?.endsWith(`instructors/${i.id}.jpg`) && !i.isDemo)).toBe(true);
    expect(data.sessionTypes.length).toBeGreaterThanOrEqual(3);
    expect(data.availabilityExceptions.some((e) => e.type === 'blocked_day')).toBe(true);
  });

  it('seeds confirmed, cancelled, and completed bookings', () => {
    const data = createSeedData(referenceDate);
    const statuses = new Set(data.bookings.map((b) => b.status));
    expect(statuses.has('confirmed')).toBe(true);
    expect(statuses.has('cancelled')).toBe(true);
    expect(statuses.has('completed')).toBe(true);
  });

  it('produces at least one fully booked slot: the extra-hours exception leaves zero openings', () => {
    const data = createSeedData(referenceDate);
    const dan = data.instructors.find((i) => i.id === 'dan')!;
    const lesson25 = data.sessionTypes.find((s) => s.id === 'lesson-25')!;
    const extraHoursException = data.availabilityExceptions.find(
      (e) => e.instructorId === 'dan' && e.type === 'extra_hours',
    )!;
    expect(extraHoursException).toBeDefined();

    const slots = generateAvailableSlots({
      instructor: dan,
      sessionType: lesson25,
      recurringRules: data.recurringAvailability,
      exceptions: data.availabilityExceptions,
      existingBookings: data.bookings,
      now: referenceDate,
    });

    const slotsOnExceptionDate = slots.filter(
      (slot) => localDateString(new Date(slot.startUtc), dan.timezone) === extraHoursException.date,
    );
    expect(slotsOnExceptionDate.length).toBe(0);
  });

  it('does not generate any slot during the blocked_day exception for Amy', () => {
    const data = createSeedData(referenceDate);
    const amy = data.instructors.find((i) => i.id === 'amy')!;
    const blockedDay = data.availabilityExceptions.find((e) => e.instructorId === 'amy' && e.type === 'blocked_day')!;

    const slots = generateAvailableSlots({
      instructor: amy,
      sessionType: data.sessionTypes[0],
      recurringRules: data.recurringAvailability,
      exceptions: data.availabilityExceptions,
      existingBookings: data.bookings,
      now: referenceDate,
    });

    const slotsOnBlockedDate = slots.filter(
      (slot) => localDateString(new Date(slot.startUtc), amy.timezone) === blockedDay.date,
    );
    expect(slotsOnBlockedDate.length).toBe(0);
  });
});
