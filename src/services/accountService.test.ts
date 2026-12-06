import { describe, expect, it } from 'vitest';
import { createSeedData } from '@/data/seed';
import { referralCodeFor } from '@/lib/checkout';
import { findInstructorByEmail, signInOrRegisterStudent, updateStudentProfile } from './accountService';

const data = createSeedData(new Date('2026-11-04T12:00:00Z'));

describe('accountService', () => {
  it('signs an existing student in by email, case-insensitively, without creating a duplicate', () => {
    const result = signInOrRegisterStudent(data, { email: '  Alex.Johnson@Example.com ' });
    expect(result.ok && result.studentId).toBe('student-alex');
    expect(result.ok && result.created).toBe(false);
    expect(result.ok && result.data.students).toHaveLength(data.students.length);
  });

  it('registers a new student for a new email', () => {
    const result = signInOrRegisterStudent(data, { email: 'new@example.com', fullName: 'New Learner' });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.created).toBe(true);
    expect(result.data.students.find((s) => s.id === result.studentId)).toMatchObject({ email: 'new@example.com', fullName: 'New Learner' });
  });

  it('rejects an invalid email', () => {
    expect(signInOrRegisterStudent(data, { email: 'nope' }).ok).toBe(false);
  });

  it('only matches pre-provisioned instructor accounts', () => {
    expect(findInstructorByEmail(data, 'AMY@instructors.example.com')?.id).toBe('amy');
    expect(findInstructorByEmail(data, 'alex.johnson@example.com')).toBeUndefined();
  });

  it('links a new account to a referrer whose code is active', () => {
    const code = referralCodeFor('student-alex'); // Alex has a paid purchase
    const result = signInOrRegisterStudent(data, { email: 'friend@example.com', referralCode: code.toLowerCase() });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.students.find((s) => s.id === result.studentId)?.referredByStudentId).toBe('student-alex');
  });

  it('rejects unknown codes and codes whose owner has not made a paid purchase', () => {
    expect(signInOrRegisterStudent(data, { email: 'a@example.com', referralCode: 'CO-NOPE00' }).ok).toBe(false);
    const withNewcomer = signInOrRegisterStudent(data, { email: 'newcomer@example.com' });
    if (!withNewcomer.ok) throw new Error('setup');
    const inactive = signInOrRegisterStudent(withNewcomer.data, { email: 'b@example.com', referralCode: referralCodeFor(withNewcomer.studentId) });
    expect(inactive.ok).toBe(false);
    if (!inactive.ok) expect(inactive.reason).toMatch(/not active yet/);
  });

  it('ignores a referral code when signing in to an existing account', () => {
    const result = signInOrRegisterStudent(data, { email: 'jordan.lee@example.com', referralCode: 'CO-NOPE00' });
    expect(result.ok && result.created).toBe(false);
  });

  it('updates a profile but refuses an email used by another account', () => {
    const ok = updateStudentProfile(data, 'student-alex', { fullName: 'Alex J.', email: 'alex.new@example.com' });
    expect(ok.ok && ok.data.students.find((s) => s.id === 'student-alex')?.email).toBe('alex.new@example.com');
    const clash = updateStudentProfile(data, 'student-alex', { fullName: 'Alex', email: 'jordan.lee@example.com' });
    expect(clash.ok).toBe(false);
  });
});
