<?php

use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\MyExpenseController;
use App\Http\Controllers\SwitchUserController;
use App\Http\Controllers\TeamController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Converse\Facades\Converse;

Route::get('/', function (Request $request) {
    if (! $request->user()) {
        return to_route('login');
    }

    return $request->user()->isAdmin()
        ? to_route('expenses.index')
        : to_route('my-expenses.index');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::middleware('can:admin')->group(function () {
        Route::get('expenses', [ExpenseController::class, 'index'])->name('expenses.index');
        Route::post('expenses/{expense}/approve', [ExpenseController::class, 'approve'])->name('expenses.approve');
        Route::post('expenses/{expense}/reject', [ExpenseController::class, 'reject'])->name('expenses.reject');
        Route::get('team', [TeamController::class, 'index'])->name('team.index');
    });

    Route::get('my-expenses', [MyExpenseController::class, 'index'])->name('my-expenses.index');
    Route::post('my-expenses', [MyExpenseController::class, 'store'])->name('my-expenses.store');

    Route::get('assistant', function (Request $request) {
        return Inertia::render('assistant/index', [
            'chat' => Converse::chat('tally', new: $request->session()->has('new_conversation')),
            'suggestions' => $request->user()->isAdmin()
                ? [
                    'What\'s waiting for my review?',
                    'Who spent the most this month?',
                    'Approve Sam\'s monitor arm',
                    'Show everything Lena submitted',
                    'Reject the Starbucks expense',
                ]
                : [
                    'What\'s still pending?',
                    'Add a €24.50 Uber ride from today',
                    'How much did I get approved?',
                    'Did anything get rejected?',
                ],
        ]);
    })->name('assistant.index');

    Route::post('assistant/new', function () {
        return to_route('assistant.index')->with('new_conversation', true);
    })->name('assistant.new');

    Route::post('switch-user/{user}', SwitchUserController::class)
        ->middleware('throttle:60,1')
        ->name('switch-user');
});

require __DIR__.'/settings.php';
