import { test, expect } from '@playwright/test'

// Workflow: the seeded Admin account can see every tier-gated post in full,
// regardless of subscription, and Admin can never be self-registered through
// the public form. Covers REQ-007's admin bypass and the Admin-seeding model
// end to end. Found via a gap in the Acceptance test pass: the backend
// already granted Admin full visibility (HasAccess short-circuits true for
// Admin in ContentController.GetFeed), but AdminDashboard never rendered a
// feed at all, so there was no actual page where this could be exercised.
// Fixed alongside this spec.

test('a Creator or Member cannot self-register as Admin', async ({ page }) => {
  await page.goto('/register')
  const roleOptions = await page.locator('label:has-text("I am a") select option').allTextContents()
  expect(roleOptions).toEqual(['Member', 'Creator'])
})

test('the seeded Admin sees a tier-gated post fully unlocked in their dashboard feed', async ({ page }) => {
  const ts = Date.now()
  const tierName = `Admin Visibility Tier ${ts}`
  const postTitle = `Admin Visibility Post ${ts}`
  const secretBody = `SECRET-BODY-${ts}-admin-should-see-this`

  await page.goto('/register')
  await page.locator('label:has-text("Display name") input').fill('Admin Visibility Creator')
  await page.locator('label:has-text("Email") input').fill(`admin-visibility-creator-${ts}@example.com`)
  await page.locator('label:has-text("Password") input').fill('password123')
  await page.locator('label:has-text("I am a") select').selectOption('Creator')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/')

  await page.click('text=Manage tiers')
  await page.locator('label:has-text("Name") input').fill(tierName)
  await page.locator('label:has-text("Description") textarea').fill('Tier for admin visibility system test')
  await page.locator('label:has-text("Price") input').fill('9.99')
  await page.click('button:has-text("Create tier")')
  await expect(page.locator(`text=${tierName}`)).toBeVisible()

  await page.click('text=New post')
  await page.locator('label:has-text("Title") input').fill(postTitle)
  await page.locator('label:has-text("Body") textarea').fill(secretBody)
  await page.locator('label:has-text("Visibility") select').selectOption({ label: `${tierName} and above` })
  await page.click('button:has-text("Publish")')
  await expect(page).toHaveURL('/')
  await page.click('text=Log out')

  // this relies on the dev-only seeded Admin account from appsettings.Development.json
  await page.goto('/login')
  await page.locator('label:has-text("Email") input').fill('admin@campfire.local')
  await page.locator('label:has-text("Password") input').fill('dev-only-admin-password-change-me')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/')
  await expect(page.locator('text=Admin Dashboard')).toBeVisible()

  const card = page.locator('.feed-item', { hasText: postTitle })
  await expect(card).toBeVisible()
  await expect(card.locator('.feed-lock-badge')).toHaveCount(0)
  await expect(card.locator(`text=${secretBody}`)).toBeVisible()
})
