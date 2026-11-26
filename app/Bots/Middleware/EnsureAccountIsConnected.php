<?php

namespace App\Bots\Middleware;

use App\Models\ConnectedAccount;
use Closure;
use Illuminate\Support\Facades\URL;
use Laravel\Converse\Cards\Actions;
use Laravel\Converse\Cards\Card;
use Laravel\Converse\Cards\LinkButton;
use Laravel\Converse\Cards\Text;
use Laravel\Converse\Contracts\BotEvent;

class EnsureAccountIsConnected
{
    /**
     * Handle an incoming bot event.
     */
    public function handle(BotEvent $event, Closure $next): mixed
    {
        // Only Slack members need to connect: the terminal already knows who is talking.
        if ($event->thread()->connection() !== 'slack' || $event->user()->isAnonymous() || ConnectedAccount::userFor($event)) {
            return $next($event);
        }

        $url = URL::temporarySignedRoute('accounts.connect', now()->addMinutes(30), [
            'connection' => $event->thread()->connection(),
            'id' => $event->user()->id(),
        ]);

        $card = Card::make('Connect your Tally account')
            ->withChildren(
                Text::make('Sign in to Tally once, so I know whose expenses to show.'),
                Actions::make(LinkButton::make('Sign in to Tally', $url)),
            )
            ->withFallback("Sign in to Tally to connect your account: {$url}");

        // A direct message is already private. In a channel, only the person who wrote sees the link.
        $event->thread()->isDirectMessage()
            ? $event->thread()->send($card)
            : $event->thread()->sendEphemeral($card, $event->user());

        return null;
    }
}
