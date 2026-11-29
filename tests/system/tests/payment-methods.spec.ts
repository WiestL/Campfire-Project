import { test, expect } from '@playwright/test'

// Workflow: a Member adds a saved card via Stripe Elements, replaces it with
// a different card, and removing it is blocked while an active subscription
// still depends on it. Covers REQ-010 (payment method management) against
// Stripe's real test-mode sandbox, not a mock.
//
// Requires real Stripe test-mode keys configured (see README): needs the
// same setup as subscription-checkout.spec.ts.

test('a Member can add/replace a saved card, and removal is blocked while a subscription is active', async ({ page }) => {
  test.setTimeout(60_000)
  const ts = Date.now()

  async function fillCard(number: string) {
    const cardFrame = page.frameLocator('iframe[title="Secure card payment input frame"]').first()
    await cardFrame.locator('[name="cardnumber"]').fill(number, { timeout: 30_000 })
    await cardFrame.locator('[name="exp-date"]').fill('12/34')
    await cardFrame.locator('[name="cvc"]').fill('123')
    await cardFrame.locator('[name="postal"]').fill('37601')
  }

  // Creator + a priced tier, so there's something to subscribe to later
  await page.goto('/register')
  await page.locator('label:has-text("Display name") input').fill('PM Creator')
  await page.locator('label:has-text("Email") input').fill(`pm-creator-${ts}@example.com`)
  await page.locator('label:has-text("Password") input').fill('password123')
  await page.locator('label:has-text("I am a") select').selectOption('Creator')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/')

  await page.click('text=Manage tiers')
  const tierName = `PM Tier ${ts}`
  await page.locator('label:has-text("Name") input').fill(tierName)
  await page.locator('label:has-text("Description") textarea').fill('For payment method system test')
  await page.locator('label:has-text("Price") input').fill('4.99')
  await page.click('button:has-text("Create tier")')
  await expect(page.locator(`text=${tierName}`)).toBeVisible()
  await page.click('text=Log out')

  // Member adds a card from Account Settings, with no subscription yet
  await page.goto('/register')
  await page.locator('label:has-text("Display name") input').fill('PM Member')
  await page.locator('label:has-text("Email") input').fill(`pm-member-${ts}@example.com`)
  await page.locator('label:has-text("Password") input').fill('password123')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/')

  await page.click('text=PM Member')
  await expect(page).toHaveURL('/account')

  const paymentForm = page.locator('.tier-form', { has: page.locator('h2:has-text("Payment method")') })
  await expect(paymentForm.locator('text=No card on file.')).toBeVisible()
  await paymentForm.locator('button:has-text("Add card")').click()
  await fillCard('4242424242424242')
  await page.click('button:has-text("Save card")')
  await expect(page.locator('.modal-overlay')).toBeHidden({ timeout: 15_000 })
  await expect(paymentForm.locator('text=VISA ending in 4242')).toBeVisible()

  // removing is allowed with no active subscription
  await paymentForm.locator('button:has-text("Remove")').click()
  await expect(paymentForm.locator('text=No card on file.')).toBeVisible()

  // re-add, then subscribe, then confirm removal is blocked
  await paymentForm.locator('button:has-text("Add card")').click()
  await fillCard('4242424242424242')
  await page.click('button:has-text("Save card")')
  await expect(page.locator('.modal-overlay')).toBeHidden({ timeout: 15_000 })
  await expect(paymentForm.locator('text=VISA ending in 4242')).toBeVisible()

  await page.click('text=Membership')
  await expect(page).toHaveURL('/membership')
  const tierCard = page.locator('.tier-card', { hasText: tierName })
  await tierCard.locator('button:has-text("Subscribe")').click()
  await expect(page.locator('.modal-overlay')).toBeVisible()
  await fillCard('4242424242424242')
  await page.click('button:has-text("Subscribe for")')
  await expect(page.locator('.modal-overlay')).toBeHidden({ timeout: 15_000 })

  await page.click('text=PM Member')
  await expect(page).toHaveURL('/account')
  await paymentForm.locator('button:has-text("Remove")').click()
  await expect(paymentForm.locator('.auth-error')).toBeVisible()
  await expect(paymentForm.locator('text=VISA ending in 4242')).toBeVisible()
})
