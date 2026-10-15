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
(`alex@example.com` / `password`). Every seeded account uses `password`.

## What's inside

- **Admin** (Alex Morgan)
  - **Expenses** – review queue with status tabs, employee filter, approve / reject
  - **Team** – every employee with approved and pending totals (click to filter)
- **Employee** (Maya, Jonas, Lena, Sam, Nora)
  - **My expenses** – own expenses plus a "New expense" form
- **Account switcher** (sidebar, bottom left) – jump between admin and employees.
  Demo only: any logged-in user can switch to any account.

## Ready for the agent later

- `expenses.receipt_path` exists (nullable) for receipt uploads
- `Expense::approve()` / `Expense::reject()` can be called from agent tools
- Real auth everywhere, so the Converse web driver can tie chats to the logged-in user

## Branch `web-chat`: Ask Tally

This branch adds an AI assistant inside the app, built with **Laravel AI** and the
**Converse web driver** (`useChat` / `<Chat>` from `@laravel/converse-react`).

- **Ask Tally** (sidebar) — a chat page for both roles
  - Admin tools: `ListExpenses`, `ListEmployees`, `ApproveExpense`, `RejectExpense`
  - Employee tools: `ListMyExpenses`, `SubmitExpense`
  - Approve / Reject ask for confirmation in the chat first (Laravel AI tool approvals)
  - Every tool call shows inline and expands to its input and output
- Agent: `app/Ai/Agents/TallyAgent.php`, tools in `app/Ai/Tools`, bot in `routes/bot.php`

### Extra setup for this branch

1. Converse is not on Packagist yet, so it is loaded from the `converse` checkout
   next to this folder (`../converse`, see `repositories` in `composer.json`). Run
   `composer install` with PHP 8.4.
2. The Converse front-end packages are vendored, already built, in `packages/`.
3. Add your AI key to `.env` (`OPENAI_API_KEY`, or set `AI_PROVIDER=anthropic` and
   `ANTHROPIC_API_KEY`).
4. `php artisan migrate:fresh --seed`, then `composer run dev`. Web turns run on the
   queue, and `composer run dev` already starts a worker.
