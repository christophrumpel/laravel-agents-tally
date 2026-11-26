<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\ConnectedAccount;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ConnectedAccountController extends Controller
{
    /**
     * Disconnect a chat platform account from the signed-in user.
     */
    public function destroy(Request $request, ConnectedAccount $connectedAccount): RedirectResponse
    {
        abort_unless($connectedAccount->user_id === $request->user()->id, 403);

        $connectedAccount->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => ucfirst($connectedAccount->connection).' disconnected']);

        return to_route('profile.edit');
    }
}
