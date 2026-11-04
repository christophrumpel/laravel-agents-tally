<?php

use App\Http\Controllers\ConnectAccountController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\MyExpenseController;
use App\Http\Controllers\ReceiptController;
use App\Http\Controllers\SwitchUserController;
use App\Http\Controllers\TeamController;
use App\Support\ChatSuggestions;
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
    Route::get('expenses/{expense}/receipt', ReceiptController::class)->name('expenses.receipt');

    Route::get('accounts/connect/{connection}/{id}', ConnectAccountController::class)
        ->middleware('signed')
        ->name('accounts.connect');

    Route::post('switch-user/{user}', SwitchUserController::class)
        ->middleware('throttle:60,1')
        ->name('switch-user');
});

require __DIR__.'/settings.php';

Route::get('chat', function (Request $request) {
    return Inertia::render('chat', [
        'chat' => Converse::chat('tally', new: $request->session()->has('new_conversation')),
        'suggestions' => ChatSuggestions::for($request->user()),
    ]);
})->middleware(['auth', 'verified'])->name('chat');

Route::post('chat/new', function () {
    return to_route('chat')->with('new_conversation', true);
})->middleware(['auth', 'verified'])->name('chat.new');
