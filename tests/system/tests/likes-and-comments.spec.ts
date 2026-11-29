import { test, expect } from '@playwright/test'

// Workflow: a Member likes and comments on a public post, replies to their
// own comment, and the Creator moderates by hiding one reply. Covers REQ-008
// (like & comment) and REQ-004 (moderate comments) end to end against the
// live stack. No Stripe dependency: the post is public, so no subscription
// is needed to reach it.

test('a Member can like a post, comment, reply, and the Creator can hide a reply', async ({ page }) => {
  const ts = Date.now()
  const postTitle = `Engagement System Test Post ${ts}`

  // Creator publishes a public post
  await page.goto('/register')
  await page.locator('label:has-text("Display name") input').fill('Engagement Creator')
  await page.locator('label:has-text("Email") input').fill(`engagement-creator-${ts}@example.com`)
  await page.locator('label:has-text("Password") input').fill('password123')
  await page.locator('label:has-text("I am a") select').selectOption('Creator')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/')

  await page.click('text=New post')
  await page.locator('label:has-text("Title") input').fill(postTitle)
  await page.locator('label:has-text("Body") textarea').fill('Public post for the engagement system test.')
  await page.click('button:has-text("Publish")')
  await expect(page).toHaveURL('/')
  await page.click('text=Log out')

  // Member likes, comments, and replies to their own comment
  await page.goto('/register')
  await page.locator('label:has-text("Display name") input').fill('Engagement Member')
  await page.locator('label:has-text("Email") input').fill(`engagement-member-${ts}@example.com`)
  await page.locator('label:has-text("Password") input').fill('password123')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/')

  const card = page.locator('.feed-item', { hasText: postTitle })
  await expect(card).toBeVisible()

  const likeButton = card.locator('.like-button')
  await expect(likeButton).toHaveText('Like · 0')
  await likeButton.click()
  await expect(likeButton).toHaveText('Liked · 1')

  await card.locator('.comment-toggle').click()
  const commentText = `Top-level comment ${ts}`
  await card.locator('.comment-form input').fill(commentText)
  await card.locator('.comment-form button:has-text("Post")').click()
  await expect(card.locator('.comment-row', { hasText: commentText })).toBeVisible()

  await card.locator('.reply-toggle').click()
  const replyText = `Reply ${ts}`
  await card.locator('.reply-form input').fill(replyText)
  await card.locator('.reply-form button:has-text("Reply")').click()
  await expect(card.locator('.comment-list.replies .comment-row', { hasText: replyText })).toBeVisible()

  // a reply to a reply is not offered in the UI at all: the reply row has no
  // further "Reply" control of its own, only the top-level comment does
  await expect(card.locator('.comment-list.replies .reply-toggle')).toHaveCount(0)

  await page.click('text=Log out')

  // Creator hides the reply; it should disappear for an unrelated member but
  // stay visible (marked Hidden) to the creator and the reply's own author
  await page.goto('/login')
  await page.locator('label:has-text("Email") input').fill(`engagement-creator-${ts}@example.com`)
  await page.locator('label:has-text("Password") input').fill('password123')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/')

  const creatorCard = page.locator('.feed-item', { hasText: postTitle })
  await creatorCard.locator('.comment-toggle').click()
  const replyRow = creatorCard.locator('.comment-row', { hasText: replyText })
  await replyRow.locator('button:has-text("Hide")').click()
  await expect(replyRow.locator('text=Hidden')).toBeVisible()
  await page.click('text=Log out')

  // a different, unrelated member should not see the hidden reply's body
  await page.goto('/register')
  await page.locator('label:has-text("Display name") input').fill('Bystander Member')
  await page.locator('label:has-text("Email") input').fill(`bystander-member-${ts}@example.com`)
  await page.locator('label:has-text("Password") input').fill('password123')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/')

  const bystanderCard = page.locator('.feed-item', { hasText: postTitle })
  await bystanderCard.locator('.comment-toggle').click()
  await expect(bystanderCard.locator('.comment-row', { hasText: commentText })).toBeVisible()
  await expect(page.locator('body')).not.toContainText(replyText)
})
