<?php

namespace Tests\Feature;

use App\Ai\Agents\TallyAgent;
use App\Ai\Tools\ApproveExpense;
use App\Ai\Tools\ListExpenses;
use App\Ai\Tools\ListMyExpenses;
use App\Ai\Tools\SubmitExpense;
use App\Enums\ExpenseStatus;
use App\Models\Expense;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Ai\Tools\Request;
use Tests\TestCase;

class AgentToolsTest extends TestCase
{
    use RefreshDatabase;

    public function test_everyone_submits_expenses_and_only_admins_review_them()
    {
        $adminTools = collect((new TallyAgent(User::factory()->admin()->create()))->tools())->map(fn ($tool) => $tool::class);
        $employeeTools = collect((new TallyAgent(User::factory()->create()))->tools())->map(fn ($tool) => $tool::class);

        $this->assertContains(ApproveExpense::class, $adminTools);
        $this->assertContains(SubmitExpense::class, $adminTools);
        $this->assertContains(SubmitExpense::class, $employeeTools);
        $this->assertNotContains(ListExpenses::class, $employeeTools);
        $this->assertNotContains(ApproveExpense::class, $employeeTools);
    }

    public function test_approving_asks_for_confirmation_with_a_summary()
    {
        $admin = User::factory()->admin()->create();
        $expense = Expense::factory()->for(User::factory()->create(['name' => 'Sam Rivera']))->create(['merchant' => 'Amazon', 'amount' => 8900]);
        $tool = new ApproveExpense($admin);
        $request = new Request(['expense_id' => $expense->id]);

        $this->assertSame('Amazon · €89.00 · Sam Rivera', $tool->shouldRequestApproval($request)->reason);

        $tool->handle($request);

        $this->assertSame(ExpenseStatus::Approved, $expense->fresh()->status);
        $this->assertSame($admin->id, $expense->fresh()->reviewed_by);
    }

    public function test_admins_cannot_review_their_own_expenses()
    {
        $christoph = User::factory()->admin()->create();
        $expense = Expense::factory()->for($christoph)->create();

        $result = (new ApproveExpense($christoph))->handle(new Request(['expense_id' => $expense->id]));

        $this->assertStringContainsString('another admin', $result);
        $this->assertSame(ExpenseStatus::Pending, $expense->fresh()->status);
    }

    public function test_employees_only_see_their_own_expenses()
    {
        $maya = User::factory()->create();
        Expense::factory()->for($maya)->create(['merchant' => 'JetBrains']);
        Expense::factory()->create(['merchant' => 'Someone else']);

        $result = (new ListMyExpenses($maya))->handle(new Request([]));

        $this->assertStringContainsString('JetBrains', $result);
        $this->assertStringNotContainsString('Someone else', $result);
    }

    public function test_employees_can_submit_expenses_through_the_agent()
    {
        $maya = User::factory()->create();

        (new SubmitExpense($maya))->handle(new Request([
            'merchant' => 'Uber', 'amount' => 24.5, 'category' => 'travel', 'spent_on' => now()->toDateString(),
        ]));

        $this->assertSame(2450, $maya->expenses()->sole()->amount);
    }
}
