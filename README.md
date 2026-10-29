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

## Branch `slack-agent`: Tally in Slack

This branch brings Tally into Slack with **Converse**, on top of the **Laravel AI SDK**
Tally already has (Anthropic is the default provider in `config/ai.php`). Employees
DM Tally to submit expenses (or drop in a photo of a receipt), and admins ask what
is waiting and approve or reject with buttons, without opening the app.

### What was added

1. **Install Converse:** `composer require laravel/converse`,
   then `php artisan converse:install --without-web`: config, migrations and `routes/bot.php`.
2. **The Tally agent:** `app/Ai/Agents/TallyAgent.php` picks its tools by role, and its
   instructions (`resources/views/instructions/tally.blade.php`) by role too:
   - Admin: `ListExpenses`, `ListEmployees`, `ApproveExpense`, `RejectExpense`
   - Employee: `ListMyExpenses`, `SubmitExpense`

   `ApproveExpense` / `RejectExpense` are approvable tools, so Converse pauses the run
   and asks with **Approve** / **Reject** buttons. The bot gets the user it talks to as
   `$participant`, so you can already chat as any Tally user in the terminal.
3. **Bring Tally into Slack:** connected accounts, the pattern from the Converse docs
   (Identifying Platform Users). The pieces were already in Tally before this branch:
   - `ConnectedAccount` stores which Slack member belongs to which Tally user.
   - `EnsureAccountIsConnected` (bot middleware) replies to unknown members with a
     private **Sign in to Tally** button and stops there.
   - The button opens a signed link (`accounts.connect`); once signed in, the account
     is linked and Tally greets them in a direct message.
   - Settings → Profile lists connected accounts with a **Disconnect** button.

   This branch puts the bot on the `slack` connection, resolves the Tally user behind
   each Slack member, and applies the middleware (`routes/bot.php`). Images people send
   in Slack reach the agent automatically, so it can read receipts.
4. **Receipts:** a photo or PDF sent with a message reaches the agent, which reads it, and
   `SubmitExpense` keeps it as the expense's receipt. Both expense lists link to it.

### Try it

1. Composer installs Converse from Laravel's Pilot package repository, which needs
   your Pilot token once per machine
   (`composer config --global bearer.pilot.laravel.cloud <token>`); then run
   `composer install` with PHP 8.4.
2. `php artisan migrate:fresh --seed`, and add `ANTHROPIC_API_KEY` to `.env`.
3. Talk to it locally first, as any Tally user: `php artisan converse:chat tally --user=1`
   (1 is Taylor, the admin; the employees are 2 to 7).
4. Run `composer run dev` and a tunnel (Expose or Herd), then
   `php artisan converse:setup slack`. It creates the Slack app, writes
   `SLACK_BOT_TOKEN` and `SLACK_WEBHOOK_SECRET` to `.env` and points Slack at your
   tunnel. The sign-in link is built from `APP_URL`, so it must be a URL you can
   open in your browser (your local Herd URL is fine).
5. DM Tally in Slack, connect your account with the button, and ask again.
