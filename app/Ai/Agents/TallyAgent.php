<?php

namespace App\Ai\Agents;

use App\Ai\Tools\ApproveExpense;
use App\Ai\Tools\ListEmployees;
use App\Ai\Tools\ListExpenses;
use App\Ai\Tools\ListMyExpenses;
use App\Ai\Tools\RejectExpense;
use App\Ai\Tools\SubmitExpense;
use App\Models\User;
use Illuminate\Support\Collection;
use Laravel\Ai\Concerns\RemembersConversations;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\Conversational;
use Laravel\Ai\Contracts\HasTools;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Promptable;
use Laravel\Converse\Attachment;
use Stringable;

class TallyAgent implements Agent, Conversational, HasTools
{
    use Promptable, RemembersConversations;

    /**
     * @param  Collection<int, Attachment>  $attachments  The files sent with the message being answered.
     */
    public function __construct(
        protected User $user,
        protected Collection $attachments = new Collection,
    ) {}

    /**
     * Get the instructions that the agent should follow.
     */
    public function instructions(): Stringable|string
    {
        return view('instructions.tally', ['user' => $this->user]);
    }

    /**
     * Get the tools available to the agent.
     *
     * @return list<Tool>
     */
    public function tools(): iterable
    {
        $tools = [
            new ListMyExpenses($this->user),
            new SubmitExpense($this->user, $this->attachments),
        ];

        if ($this->user->isAdmin()) {
            array_push($tools,
                new ListExpenses,
                new ListEmployees,
                new ApproveExpense($this->user),
                new RejectExpense($this->user),
            );
        }

        return $tools;
    }
}
