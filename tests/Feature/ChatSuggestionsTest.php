<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\ChatSuggestions;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ChatSuggestionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_chat_page_gets_suggestions()
    {
        $this->actingAs(User::factory()->admin()->create())
            ->get(route('chat'))
            ->assertInertia(fn ($page) => $page->component('chat')->has('chat')->has('suggestions'));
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

    public function test_admins_are_never_offered_their_own_expenses()
    {
        $christoph = User::factory()->admin()->create(['name' => 'Christoph Rumpel']);
        $christoph->expenses()->create(['merchant' => 'Elgato', 'category' => 'equipment', 'amount' => 29900, 'currency' => 'EUR', 'spent_on' => now(), 'note' => 'Teleprompter', 'status' => 'pending']);

        $this->assertEmpty(preg_grep('/^(Approve|Reject) /', ChatSuggestions::for($christoph)));
    }

    public function test_employees_always_get_an_add_expense_suggestion()
    {
        $maya = User::factory()->create();

        $this->assertSame('Add a €24.50 Uber ride from today', ChatSuggestions::for($maya)[0]);

        $maya->expenses()->create(['merchant' => 'Uber', 'category' => 'travel', 'amount' => 2450, 'currency' => 'EUR', 'spent_on' => now(), 'status' => 'pending']);

        $this->assertStringStartsWith('Add a €39.90 Deutsche Bahn', ChatSuggestions::for($maya)[0]);
    }
}
