import { test, expect } from '@playwright/test'

// Workflow: a Creator's Analytics panel reflects their real subscriber
// count, revenue, and post count. Covers REQ-003 against the live stack. No
// Stripe dependency: this only exercises the zero-subscriber starting state
// and the post count, which don't require a real payment; the paid-and-
// subscribed state is already covered end to end by subscription-checkout.spec.ts.

test('a new Creator sees zero subscribers/revenue and an accurate post count in Analytics', async ({ page }) => {
  const ts = Date.now()

  await page.goto('/register')
  await page.locator('label:has-text("Display name") input').fill('Analytics Creator')
  await page.locator('label:has-text("Email") input').fill(`analytics-creator-${ts}@example.com`)
  await page.locator('label:has-text("Password") input').fill('password123')
  await page.locator('label:has-text("I am a") select').selectOption('Creator')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/')

  const panel = page.locator('.analytics-panel')
  await expect(panel.locator('.stat-tile', { hasText: 'Active subscribers' }).locator('.stat-value')).toHaveText('0')
  await expect(panel.locator('.stat-tile', { hasText: 'Monthly recurring revenue' }).locator('.stat-value')).toHaveText('$0.00')
  await expect(panel.locator('.stat-tile', { hasText: 'Posts published' }).locator('.stat-value')).toHaveText('0')

  await page.click('text=New post')
  await page.locator('label:has-text("Title") input').fill(`Analytics System Test Post ${ts}`)
  await page.locator('label:has-text("Body") textarea').fill('Post used to verify the Analytics post count.')
  await page.click('button:has-text("Publish")')
  await expect(page).toHaveURL('/')

  await expect(panel.locator('.stat-tile', { hasText: 'Posts published' }).locator('.stat-value')).toHaveText('1')
})
