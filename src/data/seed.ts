import type {
  AppData,
  AvailabilityException,
  Booking,
  LearnerProfile,
  MeetingConfiguration,
  MeetingProvider,
  Order,
  PackageCreditBalance,
  Payment,
  Student,
} from '@/types';
import { SCHEMA_VERSION } from '@/types';
import { demoInstructors, getInstructorById } from './instructors';
import { demoSessionTypes, getSessionTypeById } from './sessionTypes';
import { demoCourses } from './courses';
import { demoRecurringAvailability } from './availability';
import { confirmBooking, generateAvailableSlots } from '@/lib/scheduling/index';
import { addCalendarDays, localDateString, localWeekday, zonedWallTimeToUtc } from '@/lib/scheduling/timezone';

/** Find the next date (>= `minDaysOut` days from `referenceDate`) that falls on `targetWeekday` in `timezone`. */
function nextLocalDateForWeekday(
  referenceDate: Date,
  timezone: string,
  targetWeekday: number,
  minDaysOut: number,
): string {
  const startDate = localDateString(referenceDate, timezone);
  for (let offset = minDaysOut; offset < minDaysOut + 14; offset += 1) {
    const dateStr = addCalendarDays(startDate, offset);
    const noonUtc = zonedWallTimeToUtc(dateStr, '12:00', timezone);
    if (localWeekday(noonUtc, timezone) === targetWeekday) return dateStr;
  }
  throw new Error(`No matching weekday found within range for ${timezone}`);
}

const demoStudents: Student[] = [
  { id: 'student-alex', fullName: 'Alex Johnson', email: 'alex.johnson@example.com' },
  // Jordan is a parent booking lessons for a child, so the learner profile carries only a first name.
  // Jordan signed up with Alex's referral code, so Alex earns a voucher once Jordan has spent $100.
  { id: 'student-jordan', fullName: 'Jordan Lee', email: 'jordan.lee@example.com', referredByStudentId: 'student-alex' },
];

export const demoMeetingConfigurations: MeetingConfiguration[] = [
  { instructorId: 'amy', provider: 'zoom' },
  { instructorId: 'dan', provider: 'google_meet' },
  { instructorId: 'nora', provider: 'zoom' },
];

const alexLearner: LearnerProfile = { name: 'Alex Johnson', bookedByGuardian: false, level: 'beginner', goal: 'everyday_conversation' };
const miaLearner: LearnerProfile = { name: 'Mia', bookedByGuardian: true, level: 'heritage', goal: 'heritage_connection' };

const DAY_MS = 24 * 60 * 60 * 1000;

/** Upcoming demo lessons start at least this far out, so they stay inside the reschedule/cancel notice window. */
const MIN_LEAD_MS = 2 * DAY_MS;

/** V3 fields for a seeded booking (orders/credits are attached separately). */
function v3Fields(
  courseId: string,
  provider: MeetingProvider,
  learner: LearnerProfile,
  confirmedAt: string,
): Pick<Booking, 'courseId' | 'meeting' | 'learner' | 'confirmedAt'> {
  return { courseId, meeting: { provider, status: 'pending_creation', url: null }, learner, confirmedAt };
}

function paidOrder(id: string, reference: string, studentId: string, courseId: string, bookingId: string, amountMinor: number, at: string, kind: Order['kind'] = 'lesson'): Order {
  return {
    id,
    reference,
    studentId,
    courseId,
    bookingId,
    kind,
    amount: { amountMinor, currency: 'USD' },
    status: 'paid',
    attemptCount: 1,
    createdAt: at,
    updatedAt: at,
  };
}

function succeededPayment(order: Order): Payment {
  return {
    id: `pay-${order.id}`,
    orderId: order.id,
    method: 'card_demo',
    amount: order.amount,
    status: 'succeeded',
    idempotencyKey: `${order.id}:1`,
    providerRef: `demo_seed_${order.id.slice(-6)}`,
    simulated: true,
    createdAt: order.createdAt,
    updatedAt: order.createdAt,
  };
}

/**
 * Build a fresh, deterministic set of demo data anchored to `referenceDate`.
 * Deterministic given a fixed `referenceDate` (no randomness), so tests can
 * pass a fixed date and get reproducible results, while the running app
 * calls this with "now" so the demo always has believable near-term
 * bookings and exceptions instead of data that silently expires.
 */
export function createSeedData(referenceDate: Date = new Date()): AppData {
  const amy = getInstructorById('amy')!;
  const dan = getInstructorById('dan')!;
  const nora = getInstructorById('nora')!;

  const lesson25 = getSessionTypeById('lesson-25')!;
  const trial25 = getSessionTypeById('trial-25')!;

  // --- Availability exceptions -------------------------------------------------
  const amyBlockedDate = nextLocalDateForWeekday(referenceDate, amy.timezone, 4, 9); // a future Thursday
  const noraBlockedRangeDate = nextLocalDateForWeekday(referenceDate, nora.timezone, 3, 3); // a future Wednesday
  const danFullyBookedDate = nextLocalDateForWeekday(referenceDate, dan.timezone, 1, 5); // a future Monday (no recurring rule)

  const availabilityExceptions: AvailabilityException[] = [
    {
      id: 'exc-amy-blocked-day',
      instructorId: amy.id,
      date: amyBlockedDate,
      type: 'blocked_day',
      note: 'Out of office (demo exception).',
    },
    {
      id: 'exc-nora-blocked-range',
      instructorId: nora.id,
      date: noraBlockedRangeDate,
      type: 'blocked_range',
      startTime: '10:00',
      endTime: '11:00',
      note: 'Holding this hour for admin work (demo exception).',
    },
    {
      id: 'exc-dan-extra-hours',
      instructorId: dan.id,
      date: danFullyBookedDate,
      type: 'extra_hours',
      startTime: '19:00',
      endTime: '19:25',
      note: 'One-off evening slot (demo exception).',
    },
  ];

  const bookings: Booking[] = [];
  const orders: Order[] = [];
  const payments: Payment[] = [];
  const nowIso = referenceDate.toISOString();

  const upcomingSlots = (instructor: typeof amy, sessionType: typeof lesson25) =>
    generateAvailableSlots({
      instructor,
      sessionType,
      recurringRules: demoRecurringAvailability,
      exceptions: availabilityExceptions,
      existingBookings: bookings,
      now: referenceDate,
    }).filter((slot) => new Date(slot.startUtc).getTime() >= referenceDate.getTime() + MIN_LEAD_MS);

  // --- Upcoming booking #1: Amy / 25-minute lesson, paid with a package credit ---
  const amySlots = upcomingSlots(amy, lesson25);
  if (amySlots[2]) {
    const result = confirmBooking({
      instructor: amy,
      sessionType: lesson25,
      recurringRules: demoRecurringAvailability,
      exceptions: availabilityExceptions,
      existingBookings: bookings,
      slot: amySlots[2],
      studentId: 'student-alex',
      meetingProvider: 'zoom',
      studentNotes: 'Would like to practice ordering food and small talk.',
      now: referenceDate,
    });
    if (result.ok) {
      bookings.push({
        ...result.booking,
        ...v3Fields('lesson-25', 'zoom', alexLearner, nowIso),
        paymentMode: 'package_credit',
        packageBalanceId: 'balance-alex-4x25',
      });
    }
  }

  // --- Upcoming booking #2: Nora / 25-minute lesson, paid (booked by a parent) ---
  const noraSlots = upcomingSlots(nora, lesson25);
  if (noraSlots[1]) {
    const result = confirmBooking({
      instructor: nora,
      sessionType: lesson25,
      recurringRules: demoRecurringAvailability,
      exceptions: availabilityExceptions,
      existingBookings: bookings,
      slot: noraSlots[1],
      studentId: 'student-jordan',
      meetingProvider: 'zoom',
      studentNotes: 'Mia is preparing for her school Chinese speaking test.',
      now: referenceDate,
    });
    if (result.ok) {
      const order = paidOrder('order-jordan-nora', 'CO-JN0001', 'student-jordan', 'lesson-25', result.booking.id, 1499, nowIso);
      orders.push(order);
      payments.push(succeededPayment(order));
      bookings.push({ ...result.booking, ...v3Fields('lesson-25', 'zoom', miaLearner, nowIso), paymentMode: 'paid', orderId: order.id });
    }
  }

  // --- Cancelled booking: Nora / Trial lesson, refund under review -------------
  // Alex's trial was confirmed and then cancelled, so Alex has used the one trial allowed.
  const trialSlots = generateAvailableSlots({
    instructor: nora,
    sessionType: trial25,
    recurringRules: demoRecurringAvailability,
    exceptions: availabilityExceptions,
    existingBookings: bookings,
    now: referenceDate,
  });
  if (trialSlots[0]) {
    const result = confirmBooking({
      instructor: nora,
      sessionType: trial25,
      recurringRules: demoRecurringAvailability,
      exceptions: availabilityExceptions,
      existingBookings: bookings,
      slot: trialSlots[0],
      studentId: 'student-alex',
      meetingProvider: 'zoom',
      now: referenceDate,
    });
    if (result.ok) {
      const order = { ...paidOrder('order-alex-trial', 'CO-AT0001', 'student-alex', 'trial-lesson', result.booking.id, 399, nowIso), status: 'refund_pending' as const };
      orders.push(order);
      payments.push(succeededPayment(order));
      bookings.push({
        ...result.booking,
        ...v3Fields('trial-lesson', 'zoom', alexLearner, nowIso),
        paymentMode: 'paid',
        orderId: order.id,
        status: 'cancelled',
        cancelledAt: nowIso,
        updatedAt: nowIso,
      });
    }
  }

  // --- Fully-booked demo slot: Dan's one-off Monday evening window ------------
  const danSlots = generateAvailableSlots({
    instructor: dan,
    sessionType: lesson25,
    recurringRules: demoRecurringAvailability,
    exceptions: availabilityExceptions,
    existingBookings: bookings,
    now: referenceDate,
  });
  // The extra-hours window is exactly one lesson long, so it yields exactly one slot.
  const danTargetSlot = danSlots.find((slot) => {
    return new Date(slot.startUtc).getTime() === zonedWallTimeToUtc(danFullyBookedDate, '19:00', dan.timezone).getTime();
  });
  if (danTargetSlot) {
    const result = confirmBooking({
      instructor: dan,
      sessionType: lesson25,
      recurringRules: demoRecurringAvailability,
      exceptions: availabilityExceptions,
      existingBookings: bookings,
      slot: danTargetSlot,
      studentId: 'student-jordan',
      meetingProvider: 'google_meet',
      now: referenceDate,
    });
    if (result.ok) {
      const order = paidOrder('order-jordan-dan', 'CO-JD0001', 'student-jordan', 'lesson-25', result.booking.id, 1499, nowIso);
      orders.push(order);
      payments.push(succeededPayment(order));
      bookings.push({ ...result.booking, ...v3Fields('lesson-25', 'google_meet', miaLearner, nowIso), paymentMode: 'paid', orderId: order.id });
    }
  }

  // --- Completed (past) booking: Dan / 25-minute lesson with a package credit ---
  const pastStart = new Date(referenceDate.getTime() - 4 * DAY_MS);
  const pastEnd = new Date(pastStart.getTime() + lesson25.durationMinutes * 60 * 1000);
  bookings.push({
    id: 'booking-past-dan',
    instructorId: dan.id,
    studentId: 'student-alex',
    sessionTypeId: lesson25.id,
    startAtUtc: pastStart.toISOString(),
    endAtUtc: pastEnd.toISOString(),
    status: 'completed',
    meetingProvider: 'google_meet',
    meetingUrl: null,
    studentNotes: 'Reviewed travel vocabulary.',
    ...v3Fields('lesson-25', 'google_meet', alexLearner, pastStart.toISOString()),
    paymentMode: 'package_credit',
    packageBalanceId: 'balance-alex-4x25',
    createdAt: pastStart.toISOString(),
    updatedAt: pastStart.toISOString(),
  });

  // --- Alex's 4-lesson package: bought 10 days ago, two credits used ----------------
  const purchasedAt = new Date(referenceDate.getTime() - 10 * DAY_MS).toISOString();
  const packageOrder = paidOrder('order-alex-package', 'CO-AP0001', 'student-alex', 'package-4x25', 'booking-past-dan', 5599, purchasedAt, 'package');
  orders.push(packageOrder);
  payments.push(succeededPayment(packageOrder));
  const packageBalances: PackageCreditBalance[] = [
    {
      id: 'balance-alex-4x25',
      studentId: 'student-alex',
      packageCourseId: 'package-4x25',
      orderId: packageOrder.id,
      source: 'purchase',
      totalCredits: 4,
      redemptions: bookings
        .filter((b) => b.packageBalanceId === 'balance-alex-4x25')
        .map((b) => ({ bookingId: b.id, status: 'consumed' as const, at: b.createdAt })),
      purchasedAt,
    },
  ];

  return {
    schemaVersion: SCHEMA_VERSION,
    instructors: demoInstructors,
    sessionTypes: demoSessionTypes,
    courses: demoCourses,
    recurringAvailability: demoRecurringAvailability,
    availabilityExceptions,
    bookings,
    students: demoStudents,
    orders,
    payments,
    packageBalances,
    meetingConfigurations: demoMeetingConfigurations,
  };
}
