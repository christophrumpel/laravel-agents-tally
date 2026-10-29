<?php

namespace Tests\Feature;

use App\Ai\Agents\TallyAgent;
use App\Ai\Tools\SubmitExpense;
use App\Models\Expense;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\JsonSchema\JsonSchemaTypeFactory;
use Illuminate\Support\Facades\Storage;
use Laravel\Ai\Tools\Request;
use Laravel\Converse\Attachment;
use Tests\TestCase;

class ReceiptTest extends TestCase
{
    use RefreshDatabase;

    public function test_an_expense_from_a_receipt_keeps_the_receipt()
    {
        Storage::fake('local');
        $maya = User::factory()->create();
        $tool = new SubmitExpense($maya, collect([
            Attachment::fromContents('notes', 'notes.txt', 'text/plain'),
            Attachment::fromContents('jpeg-bytes', 'lunch.jpg', 'image/jpeg'),
        ]));

        $result = $tool->handle(new Request([
            'merchant' => 'Pizzeria Da Michele',
            'amount' => 38.5,
            'category' => 'meals',
            'spent_on' => now()->toDateString(),
            'receipt' => 'lunch.jpg',
        ]));

        $expense = $maya->expenses()->sole();

        $this->assertStringEndsWith('receipt attached', $result);
        $this->assertStringStartsWith('receipts/', $expense->receipt_path);
        $this->assertStringEndsWith('.jpg', $expense->receipt_path);
        Storage::disk('local')->assertExists($expense->receipt_path);
        $this->assertSame('jpeg-bytes', Storage::disk('local')->get($expense->receipt_path));
    }

    public function test_only_photos_and_pdfs_are_offered_as_receipts()
    {
        $tool = new SubmitExpense(User::factory()->create(), collect([
            Attachment::fromContents('notes', 'notes.txt', 'text/plain'),
            Attachment::fromContents('%PDF', 'hotel.pdf', 'application/pdf'),
        ]));

        $schema = $tool->schema(new JsonSchemaTypeFactory);

        $this->assertSame(['hotel.pdf'], $schema['receipt']->toArray()['enum']);
        $this->assertArrayNotHasKey('receipt', (new SubmitExpense(User::factory()->create()))->schema(new JsonSchemaTypeFactory));
    }

    public function test_the_assistant_hands_the_chat_files_to_the_submit_tool()
    {
        $assistant = new TallyAgent(User::factory()->create(), collect([
            Attachment::fromContents('jpeg-bytes', 'lunch.jpg', 'image/jpeg'),
        ]));

        $submit = collect($assistant->tools())->first(fn ($tool) => $tool instanceof SubmitExpense);

        $this->assertArrayHasKey('receipt', $submit->schema(new JsonSchemaTypeFactory));
    }

    public function test_the_owner_and_the_admin_can_open_a_receipt()
    {
        Storage::fake('local');
        Storage::disk('local')->put('receipts/lunch.jpg', 'jpeg-bytes');
        $maya = User::factory()->create();
        $expense = Expense::factory()->for($maya)->create(['receipt_path' => 'receipts/lunch.jpg']);

        $this->actingAs($maya)->get(route('expenses.receipt', $expense))->assertOk();
        $this->actingAs(User::factory()->admin()->create())->get(route('expenses.receipt', $expense))->assertOk();
        $this->actingAs(User::factory()->create())->get(route('expenses.receipt', $expense))->assertForbidden();

        $this->assertSame(route('expenses.receipt', $expense), $expense->toListItem()['receipt_url']);
        $this->assertNull(Expense::factory()->create()->toListItem()['receipt_url']);
    }
}
