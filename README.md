# Rhapsody

An online store for groceries and daily essentials, with an admin panel to run it.
React, TypeScript, Redux Toolkit and Stripe. The API is in
[rhapsody-backend](https://github.com/J0yprajwith/rhapsody-backend).

**[Open the store](https://rhapsody-frontend-six.vercel.app)**

![The Rhapsody home page](docs/home.webp)

## What it does

**For shoppers**

- Search, categories, price and stock filters, sorting. All of it is in the address, so links and
  the Back button work
- A cart that survives closing the tab, and picks up new prices and stock
- Coupons, delivery details and card payment through Stripe
- Order tracking, and cancelling with a refund until the order ships

**For admins**

- Dashboard with revenue, latest orders and products that are running low
- Products with photos, orders, customers and coupons
- Reports for the last 12 months, also as a table

## Run it

You need Node 22, and the [API](https://github.com/J0yprajwith/rhapsody-backend) running.

```sh
npm install
cp .env.example .env     # then fill it in
npm run dev              # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the store and reloads on every change |
| `npm run build` | Checks the types and builds to `dist` |
| `npm run preview` | Serves the build |
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code |

## How it is put together

```
src/
  lib/         Settings, Google sign-in, types, formatting
  redux/       api.ts talks to the backend, cart.ts holds the cart
  hooks/       useCart and useQuote are the two that matter
  components/  Shared pieces
  pages/       One file per page, admin pages in admin/
  styles/      Colours and spacing are in _base.scss
```

- The cart shows prices, but the **server decides what is charged**. `useQuote` asks it for the
  total, and the payment uses the same calculation.
- Pages load on demand, so shoppers never download the admin panel.
- Every page has a loading, empty and error state, and passes an automated accessibility check
  (axe, WCAG 2.2 AA).

The layout takes cues from [Oda](https://oda.com), the Norwegian online grocery. The name, logo,
colours, banners and product drawings are Rhapsody's own.
