# TIMELESS Watch Store

TIMELESS is a watch storefront and back-office demo built with Express, EJS, vanilla JavaScript, and CSS. Browse men's watches, women's watches, and smartwatches by price and strap type. The admin demo covers product editing, stock levels, and sample order statuses.

## Run locally

Use Node.js 22 or later. Run these commands from the directory containing `package.json`.

```sh
npm ci
npm run demo
```

Open [the local demo](http://127.0.0.1:3000). On Windows PowerShell, `npm.cmd` works if the shell blocks `npm.ps1`. The demo uses the example configuration and browser-local sample data. It requires neither MongoDB nor provider credentials.

## Demo walkthrough

1. On the sign-in screen, choose **Password** and enter `demo.shopper` and `samplepass`.
2. Open **Men** and search for **Seiko**. Open **Seiko Presage**, save it to your wishlist, and add it to your cart.
3. Open **Cart**, adjust the quantity, and select **Preview checkout**. Open **Account** to see your saved watch.
4. Open **Admin demo** from **Account**. In **Products**, edit the price of Seiko Presage, then reopen its storefront page to see the new price. Use **Stock** to update quantities and **Orders** to filter or change a sample order's status.

| Route | What to review |
| --- | --- |
| `/login` | Password and SMS sign-in previews, validation, and recovery feedback |
| `/` | Collections, featured watches, search, and support |
| `/watches/men`, `/watches/women`, `/watches/smart` | Search, filters, sorting, and pagination |
| `/product/men-seiko-presage` | Watch details, wishlist, and cart controls |
| `/cart`, `/account` | Cart preview, sign-in details, and wishlist |
| `/admin`, `/admin/products`, `/admin/inventory`, `/admin/orders` | Dashboard, product editing, stock, and orders |

## Demo features and service configuration

- **Storefront and admin.** The catalogue has 40 sample watches and the order list uses fictional records. Prices are illustrative amounts in Iranian toman. The browser stores your cart, wishlist, session, and admin edits. A fresh browser profile starts with the original samples.
- **Sign-in and SMS.** Sign-in is simulated and the admin panel shares the demo session. To preview SMS sign-in, enter a number matching the Iranian mobile format, such as `09000000000`, then use `123456`. Use sample credentials throughout the demo. SMS delivery and password resets are disabled. Live sign-in, staff permissions, and SMS delivery require server-side integration and provider configuration.
- **Checkout and support.** Checkout ends at the preview. Live orders and payments require an integration. Support links use the contact details configured in `config/site.js`. The default demo ships with empty contact fields.
- **Product API.** The MongoDB-backed API is available with the standard `npm start` command and a configured `MONGO_URI` in `.env`. Use an isolated development database. The storefront demo reads its own sample catalogue.

To validate the sample catalogue against the MongoDB model without connecting to a database, run `node seeds/seedProducts.js --dry-run`.
