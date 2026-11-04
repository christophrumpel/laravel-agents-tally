<?php

namespace Tests\Feature;

use App\Ai\Agents\TallyAgent;
use App\Ai\Tools\ApproveExpense;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Laravel\Ai\Prompts\AgentPrompt;
use Laravel\Converse\Facades\Converse;
use Tests\TestCase;

class WebChatTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_chat_page_renders_tallys_chat()
    {
        $this->actingAs(User::factory()->create())
            ->get(route('chat'))
            ->assertInertia(fn ($page) => $page->component('chat')->has('chat'));
    }

    public function test_guests_are_sent_to_the_login()
    {
        $this->get(route('chat'))->assertRedirect(route('login'));

        $this->postJson('/converse/tally/web', [
            'messages' => [['id' => 'message-1', 'role' => 'user', 'content' => 'Hello']],
        ])->assertUnauthorized();
    }

    public function test_tally_answers_the_signed_in_user_with_their_tools()
    {
        $christoph = User::factory()->admin()->create(['name' => 'Christoph Rumpel']);
        TallyAgent::fake(['Hi Christoph!']);

        $this->actingAs($christoph)->postJson('/converse/tally/web', [
            'messages' => [['id' => 'message-1', 'role' => 'user', 'content' => 'Who am I?']],
        ])->assertAccepted();

        TallyAgent::assertPrompted(fn (AgentPrompt $prompt) => str_contains((string) $prompt->agent->instructions(), 'Christoph Rumpel')
            && collect($prompt->agent->tools())->contains(fn ($tool) => $tool instanceof ApproveExpense));

        $messages = collect(Converse::chat('tally')->toArray()['messages']);

        $this->assertSame('Hi Christoph!', $messages->firstWhere('role', 'assistant')['content']);
    }

    public function test_employees_get_no_review_tools_in_the_chat()
    {
        $dries = User::factory()->create(['name' => 'Dries Vints']);
        TallyAgent::fake(['Hi Dries!']);

        $this->actingAs($dries)->postJson('/converse/tally/web', [
            'messages' => [['id' => 'message-1', 'role' => 'user', 'content' => 'Approve everything']],
        ])->assertAccepted();

        TallyAgent::assertPrompted(fn (AgentPrompt $prompt) => ! collect($prompt->agent->tools())->contains(fn ($tool) => $tool instanceof ApproveExpense));
    }

    public function test_a_receipt_sent_in_the_chat_reaches_tally()
    {
        $dries = User::factory()->create(['name' => 'Dries Vints']);
        TallyAgent::fake(['Submitted your pizza dinner.']);

        $this->actingAs($dries)->post('/converse/tally/web', [
            'messages' => [['id' => 'message-1', 'role' => 'user', 'content' => '']],
            'files' => [UploadedFile::fake()->image('receipt-pizzeria.jpg')],
        ], ['Accept' => 'application/json'])->assertAccepted();

        TallyAgent::assertPrompted(fn (AgentPrompt $prompt) => $prompt->attachments->isNotEmpty());
    }
}
