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
use App\Support\ChatSuggestions;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Ai\Tools\Request;
use Tests\TestCase;

class AgentToolsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admins_get_review_tools_and_employees_get_submit_tools()
    {
        $adminTools = collect((new TallyAgent(User::factory()->admin()->create()))->tools())->map(fn ($tool) => $tool::class);
        $employeeTools = collect((new TallyAgent(User::factory()->create()))->tools())->map(fn ($tool) => $tool::class);

        $this->assertContains(ApproveExpense::class, $adminTools);
        $this->assertNotContains(SubmitExpense::class, $adminTools);
        $this->assertContains(SubmitExpense::class, $employeeTools);
        $this->assertNotContains(ListExpenses::class, $employeeTools);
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

    public function test_the_assistant_page_renders_a_chat()
    {
        $this->actingAs(User::factory()->admin()->create())
            ->get(route('assistant.index'))
            ->assertInertia(fn ($page) => $page->component('assistant/index')->has('chat')->has('suggestions'));
    }

    public function test_suggestions_follow_the_pending_expenses()
    {
        $admin = User::factory()->admin()->create();
        $sam = User::factory()->create(['name' => 'Sam Rivera']);
        $nora = User::factory()->create(['name' => 'Nora Lindqvist']);

        $arm = $sam->expenses()->create(['merchant' => 'Amazon', 'category' => 'equipment', 'amount' => 8900, 'currency' => 'EUR', 'spent_on' => now(), 'note' => 'Monitor arm', 'status' => 'pending']);
        $nora->expenses()->create(['merchant' => 'Starbucks', 'category' => 'meals', 'amount' => 1240, 'currency' => 'EUR', 'spent_on' => now(), 'note' => 'Coffee with prospect', 'status' => 'pending']);

        $this->assertContains('Approve Nora\'s Starbucks expense', ChatSuggestions::for($admin));
        $this->assertContains('Reject Sam\'s Amazon expense', ChatSuggestions::for($admin));

        $nora->expenses()->sole()->approve($admin);

        $this->assertContains('Approve Sam\'s monitor arm', ChatSuggestions::for($admin));
        $this->assertNotContains('Approve Nora\'s Starbucks expense', ChatSuggestions::for($admin));

        $arm->approve($admin);

        $this->assertEmpty(preg_grep('/^(Approve|Reject) /', ChatSuggestions::for($admin)));
    }

    public function test_employees_always_get_an_add_expense_suggestion()
    {
        $maya = User::factory()->create();

        $this->assertSame('Add a €24.50 Uber ride from today', ChatSuggestions::for($maya)[0]);

        $maya->expenses()->create(['merchant' => 'Uber', 'category' => 'travel', 'amount' => 2450, 'currency' => 'EUR', 'spent_on' => now(), 'status' => 'pending']);

        $this->assertStringStartsWith('Add a €39.90 Deutsche Bahn', ChatSuggestions::for($maya)[0]);
    }
}
