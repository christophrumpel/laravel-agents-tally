# Tally

Tally is the demo app from two videos about [Laravel Converse](https://laravel.com/php/docs/converse):

1. **[Bring Your Laravel App into Slack, Telegram and GitHub](https://youtu.be/ol17N98LOGc)**: give an existing Laravel app an agent and bring it into Slack.
2. **[AI chat, in your app](https://youtu.be/NsL__6O9MVQ)**: put the same agent on the app's own pages with Converse's web chat.

Tally is a small expense app built on the Laravel React starter kit. Employees submit expenses with receipts and admins approve or reject them. The Tally agent does the same through chat, with tools that depend on the user's role and approvals for anything that changes data.

## Following along

Each video has its own commits, and tags mark where each one starts and ends:

| Video | Starts at | Ends at |
| --- | --- | --- |
| Bring Your Laravel App into Slack, Telegram and GitHub | `video-2-start` | `video-2-end` |
| AI chat, in your app | `video-3-start` | `video-3-end` |

`main` is the final app from both videos.

## What it shows

- [Laravel AI SDK](https://laravel.com/php/docs/ai-sdk) for the agent, its tools and tool approvals
- [Laravel Converse](https://laravel.com/php/docs/converse) to bring the agent into Slack and into the app's own pages, with the same agent, tools and conversations

## What you need

- PHP 8.3 and Node
- An Anthropic API key (`ANTHROPIC_API_KEY`), or a key for another provider the AI SDK supports
- A queue worker running
- For Slack: a Slack app, which `php artisan converse:setup slack` creates for you

## Resources

- 🧰 [Agent Kit docs](https://laravel.com/php/docs/agent-kit)
- 💬 [Converse docs](https://laravel.com/php/docs/converse)
- 🤖 [Laravel AI SDK](https://laravel.com/php/docs/ai-sdk)
- 📦 [Agent Kit on GitHub](https://github.com/laravel/agent-kit)
- ☁️ [Laravel Cloud](https://cloud.laravel.com)
