import type { Instructor } from '@/types';

const ALL_COURSES = ['trial-lesson', 'lesson-25', 'package-4x25', 'package-8x25'];
const ALL_SESSION_TYPES = ['trial-25', 'lesson-25'];

/** Photos live in public/instructors and are served under the app's base path (GitHub Pages serves it from a subfolder). */
const photo = (file: string) => `${import.meta.env.BASE_URL}instructors/${file}`;

/**
 * ClearOrigin's teachers. Names and photos are real and were provided by
 * ClearOrigin. Bios are kept deliberately short and generic until each
 * teacher's own profile copy (qualifications, approach, Chinese name, intro
 * video) is supplied — nothing about them is invented here. The timezone and
 * weekly schedule (data/availability.ts) are starting values that each
 * teacher can change in their Teaching Studio.
 */
export const demoInstructors: Instructor[] = [
  {
    id: 'amy',
    email: 'amy@instructors.example.com',
    name: 'Amy',
    title: 'Mandarin Teacher',
    avatarInitials: 'A',
    avatarColorClass: 'bg-co-sage-dark',
    photoUrl: photo('amy.jpg'),
    avatarUrl: photo('amy-avatar.jpg'),
    photoPosition: '50% 30%',
    languages: ['Mandarin', 'English'],
    specialties: ['One-on-one Mandarin'],
    bio: 'Amy teaches one-on-one 25-minute Mandarin lessons online. A full profile is coming soon.',
    timezone: 'Asia/Shanghai',
    courseIds: ALL_COURSES,
    sessionTypeIds: ALL_SESSION_TYPES,
    isDemo: false,
  },
  {
    id: 'dan',
    email: 'dan@instructors.example.com',
    name: 'Dan',
    title: 'Mandarin Teacher',
    avatarInitials: 'D',
    avatarColorClass: 'bg-co-clay',
    photoUrl: photo('dan.jpg'),
    avatarUrl: photo('dan-avatar.jpg'),
    photoPosition: '45% 28%',
    languages: ['Mandarin', 'English'],
    specialties: ['One-on-one Mandarin'],
    bio: 'Dan teaches one-on-one 25-minute Mandarin lessons online. A full profile is coming soon.',
    timezone: 'Asia/Shanghai',
    courseIds: ALL_COURSES,
    sessionTypeIds: ALL_SESSION_TYPES,
    isDemo: false,
  },
  {
    id: 'nora',
    email: 'nora@instructors.example.com',
    name: 'Nora',
    title: 'Mandarin Teacher',
    avatarInitials: 'N',
    avatarColorClass: 'bg-co-orange-dark',
    photoUrl: photo('nora.jpg'),
    avatarUrl: photo('nora-avatar.jpg'),
    photoPosition: '50% 35%',
    languages: ['Mandarin', 'English'],
    specialties: ['One-on-one Mandarin'],
    bio: 'Nora teaches one-on-one 25-minute Mandarin lessons online. A full profile is coming soon.',
    timezone: 'Asia/Shanghai',
    courseIds: ALL_COURSES,
    sessionTypeIds: ALL_SESSION_TYPES,
    isDemo: false,
  },
];

export const getInstructorById = (id: string): Instructor | undefined =>
  demoInstructors.find((instructor) => instructor.id === id);
