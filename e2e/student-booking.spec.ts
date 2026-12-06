import { test, expect } from '@playwright/test';
import { fillSelfDetails, pickFirstTime, scheduleWith } from './helpers';

test.describe('Student booking flow', () => {
  test('home -> trial lesson -> schedule -> details -> simulated payment -> confirmation', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /make chinese part of your everyday conversations/i })).toBeVisible();

    await page.getByRole('link', { name: 'Book a Trial Lesson' }).first().click();
    await expect(page).toHaveURL(/\/book\?course=trial-lesson/);
    await expect(page.getByRole('heading', { name: 'Choose an instructor and time' })).toBeVisible();

    await scheduleWith(page, 'Amy');
    await fillSelfDetails(page);
    await page.getByRole('button', { name: 'Continue to payment' }).click();

    await expect(page).toHaveURL(/\/book\/checkout\//);
    await expect(page.getByText('Your meeting link will be available after confirmation.')).toBeVisible();
    await expect(page.getByText('Card payment — Demo')).toBeVisible();
    await page.getByRole('button', { name: /Pay \$3\.99 USD \(simulated\)/ }).click();

    await expect(page).toHaveURL(/\/booking\/success\//);
    await expect(page.getByRole('heading', { name: "You're all set." })).toBeVisible();
    await expect(page.getByText(/^CO-[A-Z0-9]{6}$/)).toBeVisible();
    await expect(page.getByText('Paid (simulated)')).toBeVisible();
    await expect(page.getByText('Link not created (demo)')).toBeVisible();
    await expect(page.getByRole('button', { name: /add to calendar/i })).toBeVisible();

    await page.getByRole('link', { name: 'View my bookings' }).click();
    await expect(page).toHaveURL(/\/bookings$/);
    await expect(page.getByRole('heading', { name: 'My Learning Space' })).toBeVisible();
    await expect(page.getByText('Trial Lesson with Amy')).toBeVisible();
  });

  test('instructor profile -> course & time -> details', async ({ page }) => {
    await page.goto('/instructors');
    await expect(page.getByRole('heading', { name: 'Find your conversation partner.' })).toBeVisible();

    await page.getByRole('link', { name: /view profile & book/i }).first().click();
    await expect(page.getByRole('heading', { level: 2, name: '1. Choose a course' })).toBeVisible();
    await expect(page.getByRole('img', { name: 'Amy' })).toBeVisible(); // the real photo
    await expect(page.getByText('Intro video placeholder')).toBeVisible();

    await page.getByRole('button', { name: /Single Lesson/ }).click();
    await pickFirstTime(page);
    await page.getByRole('button', { name: 'Continue to details' }).click();

    await expect(page).toHaveURL(/\/book\?.*course=lesson-25.*step=details/);
    await expect(page.getByRole('heading', { name: 'Tell us about the learner' })).toBeVisible();
  });

  test('details step validates required learner information', async ({ page }) => {
    await page.goto('/book?course=lesson-25');
    await scheduleWith(page, 'Amy');
    await page.getByLabel('Full name').fill('');
    await page.getByRole('button', { name: 'Continue to payment' }).click();
    await expect(page.getByText('Please enter your full name.')).toBeVisible();
    await expect(page.getByText('Please choose a current Chinese level.')).toBeVisible();
    await expect(page.getByText('Please choose a primary learning goal.')).toBeVisible();
    await expect(page).toHaveURL(/step=details/);
  });

  test('lists the three teachers with their photos, and the language filter works', async ({ page }) => {
    await page.goto('/instructors');
    await expect(page.getByText('3 teachers available')).toBeVisible();
    for (const name of ['Amy', 'Dan', 'Nora']) {
      const img = page.getByRole('img', { name, exact: true });
      await expect(img).toBeVisible();
      expect(await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    }
    await page.getByLabel('Language', { exact: true }).selectOption('Mandarin');
    await expect(page.getByText('3 teachers available')).toBeVisible();
    // No teacher has learner-group profile data yet, so that filter is hidden.
    await expect(page.getByLabel('Learner')).toHaveCount(0);
  });
});
