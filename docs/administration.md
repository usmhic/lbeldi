# Running the marketplace

For the people who run Lbeldi day to day. The admin panel is at `/admin` on the website, in English,
French, Spanish and Arabic, and works on a phone's browser too. The mobile app has none of it.

## Who can do what

| Kind of account | Opens on                                | Can                                                                       |
| --------------- | --------------------------------------- | ------------------------------------------------------------------------- |
| Buyer           | the shop                                | buy, follow orders, open a cooperative with the same account (`/sell`)    |
| Cooperative     | its dashboard (`/dashboard`) or the app | everything a buyer can, and run its own products, orders, page and story  |
| Admin           | the admin panel (`/admin`)              | see and change everything below, on top of what the account could already |

## The first admin

Create an account on the website, then, on the server:

```bash
docker compose exec api node dist/make-admin.js you@example.com   # in Docker
pnpm --filter @lbeldi/api make-admin you@example.com              # while developing
```

Sign out and in again: you land on `/admin`. Add the others under **People**, where **Make admin** and
**Remove admin rights** are. Nobody can change their own account there, so one admin always remains.

## The pages

| Page         | What it is for                                                                                            |
| ------------ | --------------------------------------------------------------------------------------------------------- |
| Overview     | What is waiting, the last 30 days next to the 30 before, sales per day, the best sellers                  |
| Cooperatives | Check who wants to sell: verify, reject or suspend, with a note                                           |
| People       | Find an account by name or email; suspend or restore it; choose the admins                                |
| Products     | Find any product; hide it from the shop, with a reason, and show it again                                 |
| Orders       | Find an order by reference, buyer or cooperative; move it forward for a cooperative that can't; cancel it |
| Activity     | Who did what, to whom and when. Nobody can edit it                                                        |

Start with **Waiting for you** on the overview. It counts cooperatives to check, and orders paid over
three days ago and not sent.

## What each decision does

| Decision              | What happens                                                                                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Verify a cooperative  | Its page and products appear in the shop, with a badge. Its owner gets an email                                                                                    |
| Reject a cooperative  | It stays out of the shop. Its owner gets your note by email                                                                                                        |
| Suspend a cooperative | Its page and products leave the shop. Its owner gets your note by email. Orders already paid stay                                                                  |
| Suspend an account    | It is signed out everywhere at once and can't sign in. No email is sent. **If it owns a cooperative, the shop stays open**: suspend the cooperative as well        |
| Hide a product        | It leaves the shop at once. The cooperative sees your reason in its dashboard                                                                                      |
| Move an order         | The same steps as the cooperative: paid, being prepared, shipped, delivered. "Shipped" sends the buyer an email with the tracking number                           |
| Cancel an order       | Possible until it is shipped. The stock comes back. **No money goes back by itself, and no email is sent**: refund the buyer in CMI's merchant space and tell them |

## Checking a cooperative

Before you verify one, compare its registration number and its ONSSA or ODCO details with the papers
it sends you: the badge tells buyers that somebody did. In the note, say what is missing rather than
only "no": the owner reads it as it is.

## Good habits

- Give admin rights to people, not to a shared mailbox: the log is only useful if each admin has their
  own account.
- Remove them the day someone leaves. It counts at once, even in a tab that is still open.
- An admin sees buyers' names and addresses. Open an order only when there is a reason to.

How the panel is built is in [architecture](architecture.md). Its calls start with `/admin/`, and are in
the API reference at `/docs` on the API.
