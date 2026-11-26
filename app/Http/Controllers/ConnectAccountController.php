<?php

namespace App\Http\Controllers;

use App\Models\ConnectedAccount;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Converse\Facades\Converse;

class ConnectAccountController extends Controller
{
    /**
     * Link the chat platform account in the signed URL to the signed-in user.
     */
    public function __invoke(Request $request, string $connection, string $id): Response
    {
        $user = $request->user();

        ConnectedAccount::updateOrCreate(
            ['connection' => $connection, 'platform_user_id' => $id],
            ['user_id' => $user->id],
        );

        // Greet them in Slack, so the chat picks up where they left it.
        $hint = $user->isAdmin()
            ? 'Ask me what is waiting for your review, or send me a receipt.'
            : 'Ask me about your expenses, or send me a receipt.';

        rescue(fn () => Converse::bot('tally')
            ->directMessage($connection, $id)
            ->send("You're connected, ".Str::before($user->name, ' ')."! {$hint}"));

        return Inertia::render('accounts/connected', [
            'platform' => ucfirst($connection),
        ]);
    }
}
