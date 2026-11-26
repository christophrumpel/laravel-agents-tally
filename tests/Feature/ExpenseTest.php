<?php

namespace Tests\Feature;

use App\Enums\ExpenseStatus;
use App\Models\Expense;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ExpenseTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_redirects_by_role()
    {
        $this->actingAs(User::factory()->admin()->create())
            ->get(route('home'))->assertRedirect(route('expenses.index'));

        $this->actingAs(User::factory()->create())
            ->get(route('home'))->assertRedirect(route('my-expenses.index'));
    }

    public function test_admin_sees_pending_expenses_filtered_by_employee()
    {
        $admin = User::factory()->admin()->create();
        $maya = User::factory()->create();
        $sam = User::factory()->create();
        Expense::factory()->for($maya)->create();
        Expense::factory()->for($maya)->approved()->create();
        Expense::factory()->for($sam)->create();

        $this->actingAs($admin)
            ->get(route('expenses.index', ['employee' => $maya->id]))
            ->assertInertia(fn (Assert $page) => $page
                ->component('expenses/index')
                ->has('expenses', 1)
                ->where('summary.pending.count', 1)
                ->where('summary.approved.count', 1)
                ->has('employees', 2));
    }

    public function test_admin_can_approve_and_reject()
    {
        $admin = User::factory()->admin()->create();
        [$first, $second] = Expense::factory()->count(2)->create();

        $this->actingAs($admin)->post(route('expenses.approve', $first))->assertRedirect();
        $this->actingAs($admin)->post(route('expenses.reject', $second))->assertRedirect();

        $this->assertSame(ExpenseStatus::Approved, $first->fresh()->status);
        $this->assertSame($admin->id, $first->fresh()->reviewed_by);
        $this->assertSame(ExpenseStatus::Rejected, $second->fresh()->status);
    }

    public function test_admins_review_each_other_but_never_themselves()
    {
        $taylor = User::factory()->admin()->create();
        $christoph = User::factory()->admin()->create();
        $own = Expense::factory()->for($christoph)->create();
        $taylors = Expense::factory()->for($taylor)->create();

        $this->actingAs($christoph)
            ->get(route('expenses.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('pendingCount', 1)
                ->where('expenses', fn ($expenses) => collect($expenses)->firstWhere('id', $own->id)['reviewable'] === false
                    && collect($expenses)->firstWhere('id', $taylors->id)['reviewable'] === true));

        $this->actingAs($christoph)->post(route('expenses.approve', $own))->assertForbidden();
        $this->actingAs($christoph)->post(route('expenses.reject', $own))->assertForbidden();
        $this->actingAs($christoph)->post(route('expenses.approve', $taylors))->assertRedirect();

        $this->assertSame(ExpenseStatus::Pending, $own->fresh()->status);
        $this->assertSame(ExpenseStatus::Approved, $taylors->fresh()->status);
    }

    public function test_employees_cannot_access_admin_pages()
    {
        $employee = User::factory()->create();
        $expense = Expense::factory()->create();

        $this->actingAs($employee)->get(route('expenses.index'))->assertForbidden();
        $this->actingAs($employee)->get(route('team.index'))->assertForbidden();
        $this->actingAs($employee)->post(route('expenses.approve', $expense))->assertForbidden();
    }

    public function test_employee_can_submit_an_expense()
    {
        $employee = User::factory()->create();

        $this->actingAs($employee)
            ->post(route('my-expenses.store'), [
                'merchant' => 'Lufthansa',
                'category' => 'travel',
                'amount' => '412.60',
                'spent_on' => now()->toDateString(),
                'note' => 'Berlin launch',
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $expense = $employee->expenses()->sole();
        $this->assertSame(41260, $expense->amount);
        $this->assertSame(ExpenseStatus::Pending, $expense->status);
    }

    public function test_employee_submission_is_validated()
    {
        $this->actingAs(User::factory()->create())
            ->post(route('my-expenses.store'), ['merchant' => '', 'amount' => -5, 'category' => 'yachts'])
            ->assertSessionHasErrors(['merchant', 'amount', 'category', 'spent_on']);
    }

    public function test_team_page_lists_employees_with_totals()
    {
        $admin = User::factory()->admin()->create();
        $maya = User::factory()->create();
        Expense::factory()->for($maya)->approved()->create(['amount' => 1000]);
        Expense::factory()->for($maya)->create(['amount' => 500]);

        $this->actingAs($admin)
            ->get(route('team.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('team/index')
                ->has('employees', 1)
                ->where('employees.0.approved_total', 1000)
                ->where('employees.0.pending_total', 500)
                ->where('employees.0.pending_count', 1));
    }

    public function test_users_can_switch_accounts()
    {
        $admin = User::factory()->admin()->create();
        $maya = User::factory()->create();

        $this->actingAs($admin)->post(route('switch-user', $maya))->assertRedirect(route('home'));
        $this->assertAuthenticatedAs($maya);
    }
}
