<?php

use App\Ai\Agents\TallyAgent;
use App\Bots\Middleware\EnsureAccountIsConnected;
use App\Models\ConnectedAccount;
use App\Models\User;
use Laravel\Converse\BotEvents\Message;
use Laravel\Converse\Facades\Converse;

Converse::agent('tally', fn (Message $message, ?User $participant) => new TallyAgent(
    $participant ?? ConnectedAccount::userFor($message),
    attachments: $message->batch()->flatMap->attachments(),
))
    ->connection('slack', 'web')
    ->middleware(EnsureAccountIsConnected::class);
