# 1. Run it and look around

Lbeldi is three apps (an API, a website and a mobile app) around one PostgreSQL database. Docker
Compose starts the API, the website, the database and a fake mailbox for you.

## Start everything

```bash
git clone https://github.com/usmhic/lbeldi.git
cd lbeldi
SEED_DEMO_PASSWORD=tutorial-only docker compose up --build --wait
```

The first build takes a few minutes. When the command returns, five things are running:

| What                     | Where                        |
| ------------------------ | ---------------------------- |
| The website              | <http://localhost:3000>      |
| The API and its docs     | <http://localhost:4000/docs> |
| Every email it sends     | <http://localhost:8025>      |
| PostgreSQL               | inside Docker                |
| Migrations and demo data | ran once, then stopped       |

The demo data is fictional: three cooperatives, six products and these accounts, all with the
password `tutorial-only`:

| Email                  | Who                                                |
| ---------------------- | -------------------------------------------------- |
| `buyer@lbeldi.test`    | Sarah, a buyer                                     |
| `tamount@lbeldi.test`  | Fatima, who runs an argan oil cooperative          |
| `imilchil@lbeldi.test` | Hassan, whose honey cooperative isn't verified yet |
| `admin@lbeldi.test`    | the Lbeldi team                                    |

## Be a buyer

1. Open <http://localhost:3000>. Pick **Cooperatives**, then open Coopérative Tamount's story. Every
   cooperative tells its story in chapters next to its products: that's the heart of Lbeldi.
2. Add a product to the cart with **Add to cart**, open the cart and choose **Checkout**.
3. Sign in as `buyer@lbeldi.test`, fill in an address and choose **Place order**, then
   **Pay now (test)**. Payments use the mock provider, so no money moves.
4. Open the mailbox at <http://localhost:8025>.

> **You should see** two emails: an order confirmation for Sarah, and a "new order" email for the
> cooperative. One payment, two emails, because each cooperative ships its own parcel.

## Be a cooperative

Sign out, then sign in as `tamount@lbeldi.test` and open the cooperative dashboard. It opens on the
orders to prepare and the month's figures, with **Orders**, **Products**, **Story** and **Profile**
beside it. In **Orders**, move Sarah's order to _Being prepared_, then to _Shipped_ with a tracking
number. Check the mailbox again: Sarah got a
shipping email, in her own language.

## Be the admin

Sign in as `admin@lbeldi.test` and open **Admin**. The overview says what is waiting: Coopérative
Apicole Imilchil. Open **Cooperatives**, choose **Verify**, then look at the shop: its honey is now on sale. Unverified
cooperatives stay invisible, which is how Lbeldi keeps buyers' trust.

## Two more things to try

- Switch the language to العربية in the header. The whole layout flips to right to left.
- Open <http://localhost:4000/docs>. That's every API endpoint, generated from the code, and you
  can call them from the page.

## Checkpoint

<details>
<summary>Why did one checkout create two emails at the start, and could it create more?</summary>

A checkout is one payment, split into one order per cooperative. The buyer gets one confirmation
and each cooperative in the cart gets its own "new order" email. A cart with products from three
cooperatives sends four emails.

</details>

<details>
<summary>Where did the honey cooperative's products hide before you verified it?</summary>

Nowhere: they were in the database all along. The API only returns cooperatives with the status
`VERIFIED`, and products of verified cooperatives, to the public.

</details>

Leave the stack running for the next chapter. When you're done for the day, `docker compose down`
stops it (add `--volumes` to start fresh next time).

Next: [2. Follow an order](02-follow-an-order.md)
