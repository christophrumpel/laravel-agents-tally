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
**Converse web driver** (`<Chat>` from `@laravel/converse-react`). It is split into
three commits that are easiest to review in order:

1. **Install Laravel AI and Converse** – dependencies, config and migrations only.
2. **Add the Tally agent** – the agent, its tools and the Converse bot definition.
3. **Add the Ask Tally chat page** – the page, live prompt suggestions and the UI.

### How it works

- `routes/bot.php` registers the `tally` bot on the Converse `web` connection and
  resolves a `TallyAgent` for the logged-in user. Converse's own Slack-style tools
  (list users, reactions, …) are switched off because they don't apply here.
- `app/Ai/Agents/TallyAgent.php` gives each role its own instructions and tools:
  - Admin: `ListExpenses`, `ListEmployees`, `ApproveExpense`, `RejectExpense`
  - Employee: `ListMyExpenses`, `SubmitExpense`
- `ApproveExpense` / `RejectExpense` are Laravel AI *approvable* tools: the run
  pauses and the chat shows a Confirm / Cancel card with the expense summary.
- `resources/js/pages/assistant/index.tsx` renders the chat: streamed text, every
  tool call as an expandable row (input and output), approval cards, a "New chat"
  button and a "Try asking" sidebar.
- `app/Support/ChatSuggestions.php` builds those prompts from live data, so
  "Approve …" / "Reject …" always point at an expense that is still pending, and
  employees always get a ready-to-send "Add …" example.

### Extra setup for this branch

1. Converse is not on Packagist yet. Clone it next to this folder, so it sits at
   `../converse` (see `repositories` in `composer.json`):
   `git clone git@github.com:laravel/converse.git ../converse`
   Then run `composer install` with PHP 8.4.
2. The Converse front-end packages are vendored, already built, in `packages/`, so
   `npm install` works without the Converse repo.
3. Add your AI key to `.env` (`OPENAI_API_KEY`, or set `AI_PROVIDER=anthropic` and
   `ANTHROPIC_API_KEY`).
4. `php artisan migrate:fresh --seed`, then `composer run dev`. Chat turns run on the
   queue, and `composer run dev` already starts a worker (restart it after changing
   agent or tool code).
