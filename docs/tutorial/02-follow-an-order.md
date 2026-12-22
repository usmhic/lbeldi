# 2. Follow an order

In chapter 1 you bought something in four clicks. Now let's open the hood and follow that order
through the code, from the cart button to the email. Keep this page and your editor side by side.

```mermaid
sequenceDiagram
  participant B as Browser (apps/web)
  participant A as API (apps/api)
  participant D as PostgreSQL
  participant P as Payment provider
  participant M as Mailbox
  B->>B: Add to cart (kept in localStorage)
  B->>A: POST /checkout
  A->>D: reserve stock, create 1 checkout + 1 order per cooperative
  A->>P: createPayment
  B->>A: POST /checkout/:id/confirm
  A->>P: confirmPayment
  A->>D: checkout SUCCEEDED, orders PAID
  A-->>M: emails, after the database change is saved
```

## Stop 1: the cart lives in the browser

`apps/web/src/components/add-to-cart.tsx` is the button. It calls the cart in
`apps/web/src/components/providers.tsx`, which keeps the lines in `localStorage`, so the cart
survives a reload without an account. The maths (adding a line, totals, grouping by cooperative)
is in plain functions in `apps/web/src/lib/cart.ts`, tested in `cart.test.ts` right next to it.

**Notice:** prices are integers in **centimes of dirham** (`priceMad: 22000` is 220.00 MAD).
Floats and money don't mix, so nothing in Lbeldi ever stores 220.0.

## Stop 2: one request, checked twice

The checkout page (`apps/web/src/app/[locale]/checkout/page.tsx`) sends the cart with
`buyerApi.checkout` from `apps/web/src/lib/api.ts`: `POST /checkout`.

In the API, `apps/api/src/orders/orders.controller.ts` receives it:

```ts
@Post('checkout')
@Auth()
@ApiZodBody(checkoutSchema)
checkout(@CurrentUser() user: AuthUser, @Body(new ZodPipe(checkoutSchema)) body: CheckoutInput) {
```

- `@Auth()` means "signed-in users only". Routes without it are public.
- `checkoutSchema` comes from `packages/shared/src/schemas.ts`. The **same** schema validates the
  form in the browser and the body in the API, so the two can't disagree.
- `@ApiZodBody` turns that schema into the documentation you saw at `/docs`.

## Stop 3: no overselling, even with two buyers at once

`OrdersService.checkout` in `apps/api/src/orders/orders.service.ts` does the real work. Look for
this inside a database transaction:

```ts
const reserved = await tx.product.updateMany({
  where: { id: p.id, stock: { gte: qty } },
  data: { stock: { decrement: qty } },
});
if (reserved.count === 0) throw new ConflictException(/* not enough stock */);
```

It only takes stock _if there is enough_, in a single statement. If two people race for the last
jar, one update changes a row and the other changes nothing, and that buyer gets a clear error.
Then the service creates **one checkout** (the payment) and **one order per cooperative** (the
parcels).

## Stop 4: payments behind an interface

`apps/api/src/payments/payment-provider.ts` defines what any payment provider must do:
`createPayment`, `confirmPayment` and `parseWebhook`. There are two implementations:

- `mock-payment.provider.ts`, for development: no money, always ready.
- `cmi-payment.provider.ts`, for real Moroccan cards, which sends the buyer to CMI's page and
  receives a signed callback.

`PAYMENT_PROVIDER` picks one. Adding another gateway means writing one more class, not touching
the orders code. [Payments](../payments.md) has the details.

## Stop 5: paid exactly once

When you pressed **Pay now (test)**, the website called `POST /checkout/:id/confirm`, which ends in
`applyPaymentOutcome`:

```ts
const settled = await tx.checkout.updateMany({
  where: { providerRef, paymentStatus: 'PENDING' },
  data: { paymentStatus: outcome },
});
if (settled.count === 0) return null;
```

Same trick as the stock: "change it only if it is still pending". A buyer double-clicking, and a
gateway callback arriving at the same moment, settle the payment once. A failed payment cancels
the orders and puts the stock back.

## Stop 6: emails after the fact

Only after that transaction has been saved does the service call
`notifications.checkoutPaid(...)` (`apps/api/src/mail/notifications.service.ts`), without waiting
for it. Emails are written in the recipient's language (`templates.ts`) and sent by
`mail.service.ts`, to the console or to SMTP. In Docker, SMTP is the Mailpit mailbox you opened.

Why after? If the email went out inside the transaction and the database then failed, Sarah would
get a confirmation for an order that doesn't exist.

## Try it: a failed payment

The mock provider has a built-in way to fail: any payment whose amount ends in **13 centimes**
(look at `confirmPayment` in `mock-payment.provider.ts`). Sign in as `tamount@lbeldi.test`, set a
product's price to 100.13 MAD, and buy one as Sarah. The payment fails, the order is cancelled,
the stock comes back, and the cart is still there.

## Quiz

<details>
<summary>1. A buyer's cart has products from two cooperatives. How many rows are created in the
checkout and order tables?</summary>

One checkout and two orders: one payment, one parcel per cooperative.

</details>

<details>
<summary>2. Why doesn't the API read the product's stock first and then write the new value?</summary>

Between the read and the write, another buyer could take the same stock. A single conditional
update (`stock >= qty`) checks and changes in one step, so the database settles the race.

</details>

<details>
<summary>3. Where would you change the wording of the order confirmation email?</summary>

`apps/api/src/mail/templates.ts`, in all four languages.

</details>

Next: [3. Your first feature](03-your-first-feature.md)
