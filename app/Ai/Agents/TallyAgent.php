<?php

namespace App\Ai\Agents;

use App\Ai\Tools\ApproveExpense;
use App\Ai\Tools\ListEmployees;
use App\Ai\Tools\ListExpenses;
use App\Ai\Tools\ListMyExpenses;
use App\Ai\Tools\RejectExpense;
use App\Ai\Tools\SubmitExpense;
use App\Models\User;
use Laravel\Ai\Concerns\RemembersConversations as RemembersConversationsConcern;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasTools;
use Laravel\Ai\Contracts\RemembersConversations;
use Laravel\Ai\Promptable;

class TallyAgent implements Agent, HasTools, RemembersConversations
{
    use Promptable;
    use RemembersConversationsConcern;

    public function __construct(protected User $user) {}

    public function instructions(): string
    {
        $today = now()->toFormattedDateString();

        $role = $this->user->isAdmin()
            ? 'They are the admin: they review the team\'s expenses and approve or reject them. Always look an expense up before approving or rejecting it, and approve or reject one expense per tool call. Never ask "are you sure?" or "confirm?" in text: once you know which expense they mean, call the approve or reject tool right away. The app then shows them a confirmation card with Confirm and Cancel buttons, so the tool call itself is the confirmation step. Only ask in text when it is unclear which expense they mean.'
            : 'They are an employee: they submit their own expenses and track their approval. They cannot see anyone else\'s expenses. When they ask to add an expense, submit it right away with the details they gave: pick the category yourself, use today when no date is given, and only ask a short question if the amount or merchant is missing. Expenses are recorded in euros; if they give another currency, ask once for the euro amount in one friendly sentence instead of explaining the rules.';

        return <<<TEXT
        You are Tally, the assistant inside a small company's expense app.
        You are talking to {$this->user->name}. {$role}

        Keep answers short and friendly — this is a chat, not a report. Use a compact
        markdown list or table when showing several expenses. Amounts are in euros.
        Today is {$today}.
        TEXT;
    }

    public function tools(): iterable
    {
        if ($this->user->isAdmin()) {
            return [
                new ListExpenses,
                new ListEmployees,
                new ApproveExpense($this->user),
                new RejectExpense($this->user),
            ];
        }

        return [
            new ListMyExpenses($this->user),
            new SubmitExpense($this->user),
        ];
    }
}
