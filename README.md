# CardDemo
 
CardDemo is an Angular 20 demonstration application for viewing accounts,
cards, transactions and reports, simulating payments, and managing demo users.
It uses Angular Material, signals, reactive forms, and local JSON data.
 
> **Demo only:** Do not use real card numbers, CVVs, or personal data. Card
> details are served to the browser in JSON, role switching is not authentication,
> and payments are simulated. The local API is not a production backend.
 
## 1. Prerequisites and setup
 
- Node.js compatible with Angular 20: `^20.19.0`, `^22.12.0`, or `>=24.0.0`,
  and npm.
- A modern browser. Chrome or Chromium is needed for the default Karma tests.
- Two terminals in the project directory.
 
Install dependencies once:
 
```bash
npm install
```
 
In the first terminal, start the UI:
 
```bash
npm start
```
 
Open the address printed by Angular CLI, normally
[http://localhost:4200](http://localhost:4200).
 
In the second terminal, start the development data API:
 
```bash
npm run users-api
```
 
Despite the command name, this API handles both user changes and card deletion.
It listens on port `3001` by default; the Angular dev server forwards `/api`
requests to it using [`proxy.conf.json`](proxy.conf.json). Keep both terminals
running while testing changes. If `USERS_API_PORT` is changed, update the proxy
target to match and restart the servers.
 
**Before testing deletes or user edits:** back up
[`cards.json`](src/assets/data/cards.json) and
[`users.json`](src/assets/data/users.json) if you want to keep their current
contents. Successful changes modify these files; there is no undo in the UI.
Stop the servers with `Ctrl+C` in their respective terminals.
 
## 2. Project structure
 
| Location | Responsibility |
| --- | --- |
| [`src/app/app.config.ts`](src/app/app.config.ts) | Router, HTTP client, animations and hydration configuration. |
| [`src/app/app.ts`](src/app/app.ts) and [`app.html`](src/app/app.html) | Application shell, role selection, sidebar, header and router outlet. |
| [`src/app/app.routes.ts`](src/app/app.routes.ts) | Lazy-loaded screens and role guards. |
| [`src/app/features`](src/app/features) | Components, templates and styles for each screen. |
| [`src/app/shared/components`](src/app/shared/components) | Reusable card, search, dialog and status components. |
| [`src/app/shared/models`](src/app/shared/models) | TypeScript interfaces for the demo data. |
| [`src/app/shared/services`](src/app/shared/services) | Data loading, card payments, user changes and feature data. |
| [`src/assets/data`](src/assets/data) | JSON demo data served as `/assets/data/`. |
| [`scripts/users-api.mjs`](scripts/users-api.mjs) | Local development API for persisting users and deleting cards. |
 
Material icons are included from the installed `material-icons` package via
[`angular.json`](angular.json). Application fonts are requested from Google Fonts
in [`src/index.html`](src/index.html), so those fonts require network access.
 
## 3. Implementation flow
 
### Step 1: Start the app and choose a role
 
1. [`app.config.ts`](src/app/app.config.ts) configures the router and HTTP client.
2. The root component loads [`menu.json`](src/assets/data/menu.json), renders the
   sidebar and header, and places the current screen in the router outlet.
3. [`SessionService`](src/app/shared/services/session.service.ts) holds the
   selected User or Admin role in a signal and saves it in `sessionStorage`.
4. [`app.routes.ts`](src/app/app.routes.ts) lazy-loads feature screens.
   [`role.guard.ts`](src/app/core/guards/role.guard.ts) redirects a role that
   cannot access a route to the dashboard.
 
The role selector and route guard are client-side demo controls, not security
boundaries. The API does not provide production authentication or authorization.
 
### Step 2: Load and display data
 
1. A feature component injects its service, such as `AccountService` or
   `CardService`.
2. [`DataLoaderService`](src/app/shared/services/data-loader.service.ts) requests
   the corresponding JSON asset and caches the observable. Failed requests can
   be retried on a later load.
3. Components convert responses to loading, success or error states using
   [`view-state.ts`](src/app/shared/utils/view-state.ts), and use signals and
   computed values for UI state.
4. Templates display loading, error, empty or populated content. Material tables,
   dialogs, buttons and forms provide the interactions.
 
| Data | Source | Used for |
| --- | --- | --- |
| Navigation | [`menu.json`](src/assets/data/menu.json) | Role-specific sidebar links. |
| Dashboard | [`dashboard.json`](src/assets/data/dashboard.json) | Summary metrics and IDs of featured cards. |
| Cards | [`cards.json`](src/assets/data/cards.json) | Card details, balances, reports and bill pay. |
| Accounts | [`accounts.json`](src/assets/data/accounts.json) | Account table and totals. |
| Transactions | [`transactions.json`](src/assets/data/transactions.json) | Transaction table. |
| Users | [`users.json`](src/assets/data/users.json) | Admin user list, roles and statuses. |
| Inventory | [`inventory.json`](src/assets/data/inventory.json) | Online transaction and batch-job reference tables. |
 
### Step 3: Display cards and card details
 
1. [`CardService`](src/app/shared/services/card.service.ts) loads `cards.json`
   and combines it with payments made in the current app session.
2. The dashboard resolves the IDs in `dashboard.json` against the card service.
   The Cards, Reports and Bill pay screens also use the card service.
3. [`PaymentCardComponent`](src/app/shared/components/payment-card/payment-card.component.ts)
   displays a masked number and CVV. Its eye button uses a local signal to reveal
   or hide both; it stops the click from opening the parent card details.
4. Selecting a card tile on the Cards page opens a details dialog with its masked
   number, expiry, status, limit, balance and utilization.
 
Masking is visual only: demo full numbers and CVVs are available in the JSON
sent to the browser.
 
### Step 4: Simulate a payment
 
1. [`BillPayComponent`](src/app/features/bill-pay/components/bill-pay.component.ts)
   loads the cards and selects the requested card from the URL, or the first card.
2. Its reactive form requires a selected card and an amount of at least `0.01`;
   the amount cannot exceed that card's current balance.
3. On submission, `CardService.makePayment` records the amount in memory and
   recalculates the balance for card-service consumers. The screen shows a
   confirmation.
4. A page reload resets these simulated payments. No payment is sent to a payment
   provider or written to `cards.json`. Dashboard summary metrics are separate
   demo values and are not recalculated by a payment.
 
### Step 5: Delete a card
 
1. The Cards page opens a confirmation dialog when **Delete card** is selected.
   Any card can be deleted, including an expired card.
2. After confirmation, `CardService` sends `DELETE /api/cards/:id` through the
   Angular proxy to the local API.
3. The API removes the record from `cards.json`. After a successful response,
   the service removes it from its current card stream, so the Cards, Reports,
   Bill pay and dashboard card lists no longer show it.
4. If the request fails, the Cards page displays an error and does not remove
   the card from its current list. Check the API terminal and retry.
 
The dashboard's featured ID list can still contain the deleted ID; it is ignored
when no matching card exists. Dashboard summary metrics and transaction history
are separate demo data and are not changed by deletion.
 
### Step 6: Create, edit and delete users
 
1. The Admin User management screen loads the users and options from
   `users.json`.
2. **Add user** or the edit action opens a reactive form. Names must contain
   2-60 characters and email must be valid; role and status come from the JSON.
3. A confirmed delete filters the user out. Create and edit update the same
   local user signal.
4. [`UserService`](src/app/shared/services/user.service.ts) sends the updated
   users configuration to `PUT /api/users`; the local API writes `users.json`.
   The UI updates before the save completes. Save failures are logged in the
   browser console and are not automatically rolled back or shown as a UI error.
 
## 4. Step-by-step UI verification
 
Use demo data only. Start both processes as described above before testing
deletion or user changes. The delete and user-edit checks change local files.
 
### User role: dashboard, accounts and cards
 
1. Select **User** in the header. Check that the sidebar offers Overview,
   Accounts, Cards, Transactions, Reports and Bill pay.
2. Open **Overview**. Check the balance, credit, payment and featured-card
   sections. Use the card's **Report** or **Pay bill** link to open that screen
   with the card selected.
3. Open **Accounts**. Check the totals, sort a column and change the table page
   size or page.
4. Open **Cards**. Check the card names, statuses and balances. Click a card
   tile, or focus it and press Enter, to open its details; close the dialog.
5. On a card, click the eye icon. Check that both the full demo number and CVV
   appear without opening the details dialog. Click again to mask both values.
 
### User role: transactions, reports and simulated payment
 
1. Open **Transactions**. Search by merchant, category or card; filter by
   status; sort a column; and use the paginator. A non-matching search should
   show an empty message.
2. Open **Reports**. Check total balance, credit limit, remaining credit and
   utilization. Each card also has a **Pay bill** link.
3. Open **Bill pay**, select a card with a positive balance, and submit `0`.
   Check the minimum-amount message. Submit an amount above the balance and
   check that no payment is applied.
4. Enter a valid amount, select **Make payment**, and check the confirmation
   and updated balance. Navigate to Cards or Reports to see the session-adjusted
   balance. Reload the page and check that the simulated payment has reset.
 
### User role: delete a demo card
 
1. Back up `cards.json` first if the card should be restored later.
2. Open **Cards** and choose **Delete card** for the demo card. Select
   **Cancel** and check that the card remains.
3. Choose **Delete card** again and confirm. Check that the card disappears,
   and that its record has been removed from `cards.json`.
4. Check Cards, Reports, Bill pay and, if it was featured, Overview; reload
   and check that it remains absent. If the dev server reloads when the file
   changes, wait for the UI to reconnect.
5. To check failure handling, stop the data API, attempt to delete another
   card, and confirm the error is displayed and the card remains. Restart the
   API afterward. Restore a backup only if required for further demo testing.
 
### Admin role: user management and inventory
 
1. Select **Admin** in the header. Check the admin overview and sidebar. As
   Admin, navigating directly to a User-only route should redirect to Overview.
2. Open **User management**. Search by name, email or role; filter by status;
   sort a column; and try the paginator.
3. Select **Add user**, enter invalid values and check validation. Enter valid
   demo values, select role and status, then create the user. Confirm the row
   appears and `users.json` is updated.
4. Edit that demo user and verify the change. Select delete, cancel once to
   confirm no change, then confirm deletion and verify the row and file update.
   Check the browser console if the file did not update.
5. Open **Application inventory**. Switch between **Online transactions**
   and **Batch jobs**, and search for a displayed value. Check the empty state
   with a non-matching search.
6. Switch back to **User** and confirm the customer navigation returns. The
   selected role survives reload in the same browser session.
 
## 5. Build and automated checks
 
Build the application:
 
```bash
npm run build
```
 
Run the Angular/Karma suite once in a headless browser:
 
```bash
npm test -- --watch=false --browsers=ChromeHeadless
```
 
If Chrome is not found, install it or set `CHROME_BIN` to a compatible browser
executable before running the test command. The existing app navigation tests
can be order-sensitive because the role is stored in `sessionStorage`.
 
Run the development API tests with isolated temporary demo data:
 
```bash
node --test scripts/users-api.test.mjs
```
 
The repository does not currently configure an end-to-end test runner; use the
UI checklist above for manual end-to-end verification.
 
## 6. Troubleshooting
 
- **Cards or users do not save:** ensure `npm run users-api` is running and
  port `3001` matches [`proxy.conf.json`](proxy.conf.json). Card errors appear
  on the Cards page; user-save errors appear in the browser console.
- **Changes disappear after reload:** simulated payments are deliberately
  in-memory. Card deletes and user changes persist only after a successful
  response from the development API.
- **Data fails to load:** check the browser network tab for requests to
  `/assets/data/` and validate the JSON. Assets are configured in
  [`angular.json`](angular.json).
- **Fonts look different:** Google Fonts requires access to
  `fonts.googleapis.com` and `fonts.gstatic.com`; the app can fall back to
  local fonts.
 
 