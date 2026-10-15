<?php

use App\Ai\Agents\TallyAgent;
use App\Models\User;
use Laravel\Converse\Ai\Tools\AddReaction;
use Laravel\Converse\Ai\Tools\DownloadAttachment;
use Laravel\Converse\Ai\Tools\GetChannel;
use Laravel\Converse\Ai\Tools\GetUser;
use Laravel\Converse\Ai\Tools\ListMessages;
use Laravel\Converse\Ai\Tools\ListUsers;
use Laravel\Converse\Ai\Tools\RemoveReaction;
use Laravel\Converse\Ai\Tools\Subscribe;
use Laravel\Converse\Ai\Tools\Unsubscribe;
use Laravel\Converse\BotEvents\Message;
use Laravel\Converse\Facades\Converse;

/*
|--------------------------------------------------------------------------
| Tally
|--------------------------------------------------------------------------
|
| One agent, resolved per message for the person who is talking to it, so
| admins get the review tools and employees get the submit tools.
|
*/

Converse::agent('tally', fn (Message $message) => new TallyAgent(
    User::findOrFail($message->user()->id()),
))
    ->connection('web')
    // Keep the chat focused on expenses: drop the default thread / reaction tools.
    ->withoutTools([
        ListMessages::class, ListUsers::class, GetUser::class, GetChannel::class, DownloadAttachment::class,
        AddReaction::class, RemoveReaction::class, Subscribe::class, Unsubscribe::class,
    ]);
