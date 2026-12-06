import type { Course } from '@/types';

/**
 * Course catalog. Every lesson is 25 minutes, one-on-one. Prices are
 * ClearOrigin's list prices in USD, configured in minor units (cents); a
 * currency without a configured price is simply not offered (the app never
 * converts between currencies).
 *
 *   Trial lesson   $3.99   (once per student)
 *   Single lesson  $14.99
 *   4 lessons      $55.99
 *   8 lessons      $107.99
 *
 * Rewards (a free lesson for every $100 spent, referral vouchers) live in
 * config/rewardsPolicy.ts.
 */
export const demoCourses: Course[] = [
  {
    id: 'trial-lesson',
    category: 'trial',
    title: 'Trial Lesson',
    description:
      'Meet a teacher, talk through your goals, and experience a real 25-minute lesson before you commit. Limited to one per student.',
    durationMinutes: 25,
    sessionTypeId: 'trial-25',
    prices: { USD: 399 },
    suitableFor: ['young_learners', 'teenagers', 'adult_beginners', 'heritage', 'conversational'],
    includes: ['A friendly level check', 'A taste of guided conversation', 'A suggested learning path'],
    limitOnePerStudent: true,
    status: 'confirmed',
  },
  {
    id: 'lesson-25',
    category: 'single',
    title: 'Single Lesson',
    description: 'One focused 25-minute one-on-one lesson — book whenever it suits your week.',
    durationMinutes: 25,
    sessionTypeId: 'lesson-25',
    prices: { USD: 1499 },
    suitableFor: ['young_learners', 'teenagers', 'adult_beginners', 'heritage', 'conversational'],
    includes: ['One-on-one with your teacher', 'Short practice note afterwards'],
    status: 'confirmed',
  },
  {
    id: 'package-4x25',
    category: 'package',
    title: '4-Lesson Package',
    description: 'Four 25-minute lessons to build a steady weekly rhythm with the same teacher or a few.',
    durationMinutes: 25,
    sessionTypeId: 'lesson-25',
    prices: { USD: 5599 },
    suitableFor: ['young_learners', 'teenagers', 'adult_beginners', 'heritage', 'conversational'],
    includes: ['4 lesson credits (25 min each)', 'Your first lesson booked at checkout', 'Book the rest any time'],
    sessionCount: 4,
    redeemsCourseIds: ['lesson-25'],
    terms: [
      'Credits are used only when a lesson is confirmed.',
      'Cancelling with enough notice returns the credit to your balance (draft term).',
      'Credits cannot be exchanged for cash or transferred to another person.',
    ],
    status: 'confirmed',
  },
  {
    id: 'package-8x25',
    category: 'package',
    title: '8-Lesson Package',
    description: 'Eight 25-minute lessons for learners ready to make Chinese a regular part of their week.',
    durationMinutes: 25,
    sessionTypeId: 'lesson-25',
    prices: { USD: 10799 },
    suitableFor: ['young_learners', 'teenagers', 'adult_beginners', 'heritage', 'conversational'],
    includes: ['8 lesson credits (25 min each)', 'Your first lesson booked at checkout', 'Book the rest any time'],
    sessionCount: 8,
    redeemsCourseIds: ['lesson-25'],
    terms: [
      'Credits are used only when a lesson is confirmed.',
      'Cancelling with enough notice returns the credit to your balance (draft term).',
      'Credits cannot be exchanged for cash or transferred to another person.',
    ],
    status: 'confirmed',
  },
];

export const getCourseById = (id: string): Course | undefined => demoCourses.find((course) => course.id === id);
