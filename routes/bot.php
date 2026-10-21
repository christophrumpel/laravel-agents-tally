<?php

use App\Ai\Agents\TallyAgent;
use App\Bots\Middleware\EnsureAccountIsConnected;
use App\Models\ConnectedAccount;
use App\Models\User;
use Laravel\Converse\Contracts\BotEvent;
use Laravel\Converse\Facades\Converse;

Converse::agent('tally', fn (BotEvent $message, ?User $participant) => new TallyAgent(
    $participant ?? ConnectedAccount::userFor($message),
))
    ->connection('slack')
    ->middleware(EnsureAccountIsConnected::class);
