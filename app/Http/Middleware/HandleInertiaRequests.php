<?php

namespace App\Http\Middleware;

use App\Enums\ExpenseStatus;
use App\Models\Expense;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            'pendingCount' => fn () => $request->user()?->isAdmin()
                ? Expense::query()->status(ExpenseStatus::Pending)->whereNot('user_id', $request->user()->id)->count()
                : null,
            // Demo accounts for the "Viewing as" switcher in the sidebar.
            'accounts' => fn () => $request->user()
                ? User::query()->orderByRaw("role = 'admin' desc")->orderBy('name')->get(['id', 'name', 'role', 'title'])
                : [],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
