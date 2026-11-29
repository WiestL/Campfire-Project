import { test, expect } from '@playwright/test'

// Workflow: a Member updates their profile and password from Account
// Settings, and is rejected when they get the current password wrong.
// Covers REQ-010 end to end. No Stripe dependency: this only exercises the
// Profile/Password sections, not Payment Methods or Subscription, which
// need a real card and are covered separately in payment-methods.spec.ts
// and subscription-checkout.spec.ts.

test('a Member can update their profile and password, and a wrong current password is rejected', async ({ page }) => {
  const ts = Date.now()
  const email = `account-settings-${ts}@example.com`

  await page.goto('/register')
  await page.locator('label:has-text("Display name") input').fill('Settings Member')
  await page.locator('label:has-text("Email") input').fill(email)
  await page.locator('label:has-text("Password") input').fill('password123')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/')

  await page.click('text=Settings Member')
  await expect(page).toHaveURL('/account')

  // wrong current password is rejected
  const profileForm = page.locator('form', { has: page.locator('h2:has-text("Profile")') })
  await profileForm.locator('label:has-text("Display name") input').fill('Updated Member Name')
  await profileForm.locator('label:has-text("Current password") input').fill('not-the-right-password')
  await profileForm.locator('button:has-text("Save changes")').click()
  await expect(profileForm.locator('.auth-error')).toBeVisible()

  // correct current password succeeds
  await profileForm.locator('label:has-text("Current password") input').fill('password123')
  await profileForm.locator('button:has-text("Save changes")').click()
  await expect(profileForm.locator('text=Profile updated.')).toBeVisible()
  await page.reload()
  await expect(page.locator('text=Updated Member Name')).toBeVisible()

  // change password, then confirm the old password no longer logs in
  const passwordForm = page.locator('form', { has: page.locator('h2:has-text("Password")') })
  await passwordForm.locator('label:has-text("Current password") input').fill('password123')
  await passwordForm.locator('label:has-text("New password") input').fill('a-new-password-456')
  await passwordForm.locator('button:has-text("Change password")').click()
  await expect(passwordForm.locator('text=Password changed.')).toBeVisible()

  await page.click('text=Log out')
  await page.goto('/login')
  await page.locator('label:has-text("Email") input').fill(email)
  await page.locator('label:has-text("Password") input').fill('password123')
  await page.click('button[type="submit"]')
  await expect(page.locator('.auth-error')).toBeVisible()

  await page.locator('label:has-text("Password") input').fill('a-new-password-456')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/')
})
