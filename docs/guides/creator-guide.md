# Campfire: Creator Guide

This guide covers everything a Creator can do on Campfire today.

## Getting started

1. Go to the registration page and sign up, choosing **Creator** as your account type.
2. You'll land on your Creator Dashboard right after registering.

## Setting up membership tiers

Before you can gate any content, you need at least one membership tier.

1. From your dashboard, open **Manage tiers**.
2. Create a tier with a name, description, monthly price, and a **level**
   (a plain number — higher levels represent "more access"). Levels matter
   because a member subscribed at a higher level automatically has access to
   everything gated at an equal or lower level too.
3. You can edit a tier's details or delete it later from the same page.

## Publishing content

1. From your dashboard, open **New post**.
2. Choose a type: **Text**, **Video**, or **Audio**. Video and audio posts
   upload through the CDN; text posts are just written directly.
3. Pick a **Visibility**: either **Public** (everyone can see it, even
   visitors who aren't subscribed) or a specific tier ("Gold and above," for
   example). Picking a tier means only members subscribed at that tier level
   or higher can see the full content — everyone else sees a locked preview
   naming the tier that would unlock it.
4. Published posts appear immediately in your feed.

## Engagement: likes and comments

- Anyone who can see a post (public, or a member with the right tier) can
  like it and leave a comment.
- Comments support **one level of replies** — a member can reply to a
  top-level comment, but not reply to a reply.
- As the creator, you can **hide** any comment on your own content. A hidden
  comment disappears for everyone except you and the person who wrote it —
  it isn't deleted, just suppressed.
- You can also **delete** any comment on your own content outright (members
  can only delete their own comments).

## Analytics

Your dashboard's **Analytics** panel shows:

- Active subscriber count
- Monthly recurring revenue (MRR), calculated from your tiers' prices and
  current active subscriber counts
- Total published post count
- A breakdown of active subscribers per tier

This does not currently include engagement totals (likes/comments) — just
subscription and content-volume numbers.

## Account settings

From the navbar, click your display name to open **Account Settings**,
where you can:

- Update your display name and email (requires your current password)
- Change your password
- View your Stripe-connected payout status is not yet built — Campfire
  currently tracks subscriptions and revenue locally; actual payout handling
  happens through your own Stripe account directly.

## What's not built yet

- Editing or deleting a post after it's published
- A platform-wide activity feed aggregating likes/comments across your
  subscribers (engagement currently shows inline per post only)
- Book club / discussion threads (explicitly cut from scope)
