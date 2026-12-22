# Marlow

[![CI](https://github.com/Criscode2022/clothes-eshop/actions/workflows/maestro.yml/badge.svg?branch=main)](https://github.com/Criscode2022/clothes-eshop/actions/workflows/maestro.yml)

An online shop for a small ready-to-wear label, with the staff tools behind it. Every piece shows its cloth, its care and its fit next to the price. Checkout is one page, needs no account, and never asks for a card.

**[Live demo](https://clothes-eshop.cristiancode.dev)** · **[Case study](https://cristiancode.dev/featured/clothes-eshop)** · **[Documentation](https://cristiancode.dev/featured/clothes-eshop/docs)**

![The Marlow shop floor: a white shirt, a charcoal overcoat and a camel field jacket above the collection](docs/images/floor.jpg)

It is one Angular 22 package with server-side rendering. A Node server renders the catalog, checks every order against the same rules as the form, and writes to Postgres. The browser never holds a database credential.

## What it does

**For the client**

- Browse eight pieces in four categories, each photographed in two colors. Picking a color changes the photograph everywhere, from the card to the order.
- Add a size from the floor. The bag opens as a drawer on the line just added.
- Check out on one page, as a guest or signed in, with delivery to 41 countries or pickup at the shop. The address form adapts to the country: its postcode format, its regions and its phone code.
- Pay at the shop, in cash on delivery, or by transfer through a simulated bank.
- Follow the order step by step, and cancel it from a signed-in account until it leaves the shop.
- Read it all in English or Spanish, emails included.

**For the shop**

- `/desk`, for staff: the day's orders by state, and the stock on hand.
- `/owner`, for the owner: every order, prices, sizes, colors, stock and new pieces.

![A piece's page: photograph, price, color, size, cloth and care](docs/images/piece.jpg)

<p align="center"><img src="docs/images/mobile.jpg" alt="The shop on a phone" width="300" /></p>

## How it works

```
Browser (Angular 22, hydrated)
    │  bag and shop session in localStorage
    ▼
Netlify CDN         scripts, styles, fonts and photographs
    │  everything else
    ▼
Node + Express      src/server.ts
    ├─ Angular SSR           floor, categories, pieces, atelier
    ├─ /api/*                orders, stock, sessions, accounts
    ├─ /api/auth/*           relay to Neon Auth on the shop's own domain
    └─ ShopMail              order and account emails
         │
         ▼
Neon                Postgres with row-level security · Neon Auth
```

A few things worth a look:

- **Each rule lives once.** [`address-rules.ts`](src/app/shop/address-rules.ts) checks the form and, on the server, the order. An order sent around the form is refused with the same words.
- **Roles come from the database.** They live in a private schema, never in a field the person can edit.
- **Sign-in works where third-party cookies don't.** Safari and private windows refuse the auth provider's cookie, so the server relays those calls and sets a first-party one. [SESSIONS.md](SESSIONS.md) explains both sessions.
- **Email never blocks an order.** It goes out after the order is stored, and a failure is only logged.
- **It runs without a database.** With no `DATABASE_URL`, the catalog and the orders live in memory. The tests use the same code path.

## Run it

You need Node 24. No account, key or database is required.

```bash
npm ci
DATABASE_URL= npm start        # http://localhost:4200
```

The empty `DATABASE_URL=` keeps the shop in memory, even if you have a `.env`. Emails are written as HTML files to `tmp/mail-outbox/` unless Gmail is configured.

For the production server:

```bash
npm run build
DATABASE_URL= NG_ALLOWED_HOSTS=localhost npm run serve:ssr:angular-neon-agent-template   # http://localhost:4000
```

The package keeps the name of the starter it grew from. To run it on your own Neon project, read [the deployment notes](docs/08-deploy.md) (in Spanish). The variables are listed in [APP.md](APP.md#configuration).

## Tests

```bash
npm test -- --watch=false      # 276 unit, API and full-page tests, no network or database
npm run test:scripts           # 34 tests for the repository's own scripts
maestro test .maestro/         # 8 browser flows, with the shop running as above
```

The browser flows need the [Maestro CLI](https://docs.maestro.dev) and Java. GitHub Actions runs all of these, and the production build, on every push to `main`.

## Stack

Angular 22 (zoneless, signals, Signal Forms) · Express 5 · Neon Postgres and Neon Auth · Tailwind CSS 4 · Spartan UI · Vitest · Maestro

## Documentation

The case study is in [`docs/`](docs/README.md), in Spanish. Good places to start: [the overview](docs/01-overview.md), [the architecture](docs/03-architecture.md) and [the decisions behind it](docs/09-decisions.md).

Coding agents start from [AGENTS.md](AGENTS.md), then [PROJECT.md](PROJECT.md) and [APP.md](APP.md).

Marlow is fictional. The shop's address and bank account are invented, and orders placed in the demo are test data.

## License

The code is under the [MIT License](LICENSE). These parts have their own terms:

- **The garment photographs** in `public/garments/`, which also appear in the screenshots in `docs/images/`, are not covered. The project has no record of where they came from, so don't reuse them.
- **The Spartan UI components** in `src/app/ui/helm/` are copied from [spartan/ui](https://github.com/spartan-ng/spartan) under [its own MIT License](src/app/ui/helm/LICENSE).
- **The agent skills** in `.agents/skills/` that come from other projects keep their licenses, MIT or Apache 2.0. [SKILLS.lock.md](SKILLS.lock.md) lists each one.
