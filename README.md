# Tally – Expense App (demo)

A small expense app built on the Laravel React starter kit (Inertia 3 + React + Tailwind).
It is the base app for the Converse demos (Slack, Telegram and web chat).

## Setup

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate:fresh --seed
composer run dev
```

Open the app and log in — the login form is prefilled with the admin account
(`taylor@example.com` / `password`). Every seeded account uses `password`.

## What's inside

- **Admin** (Taylor Otwell)
  - **Expenses** – review queue with status tabs, employee filter, approve / reject
  - **Team** – every employee with approved and pending totals (click to filter)
- **Employee** (Christoph, Dries, Jess, Nuno, Tilly, James)
  - **My expenses** – own expenses plus a "New expense" form
- **Account switcher** (sidebar, bottom left) – jump between admin and employees.
  Demo only: any logged-in user can switch to any account.

## Ready for the agent later

- `expenses.receipt_path` exists (nullable) for receipt uploads
- `Expense::approve()` / `Expense::reject()` can be called from agent tools
- Real auth everywhere, so the Converse web driver can tie chats to the logged-in user
