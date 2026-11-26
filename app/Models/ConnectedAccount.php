<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Laravel\Converse\Contracts\BotEvent;

#[Fillable(['user_id', 'connection', 'platform_user_id'])]
class ConnectedAccount extends Model
{
    /**
     * Find the user who sent the given bot event.
     */
    public static function userFor(BotEvent $event): ?User
    {
        if ($event->user()->isAnonymous()) {
            return null;
        }

        return static::query()
            ->where('connection', $event->thread()->connection())
            ->where('platform_user_id', $event->user()->id())
            ->first()
            ?->user;
    }

    /**
     * Get the user the account belongs to.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
