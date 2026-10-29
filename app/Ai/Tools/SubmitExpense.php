<?php

namespace App\Ai\Tools;

use App\Enums\ExpenseCategory;
use App\Enums\ExpenseStatus;
use App\Models\User;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Tools\Request;
use Laravel\Converse\Attachment;
use Symfony\Component\Mime\MimeTypes;

class SubmitExpense implements Tool
{
    /**
     * @param  Collection<int, Attachment>  $attachments  The files sent with the message being answered.
     */
    public function __construct(
        protected User $user,
        protected Collection $attachments = new Collection,
    ) {}

    public function description(): string
    {
        return 'Submit a new expense for the current employee. It is sent to the admin for approval. '
            .'When the expense comes from a receipt the employee sent, pass its file name so the receipt is kept with the expense.';
    }

    public function handle(Request $request): string
    {
        $data = $request->validate([
            'merchant' => ['required', 'string', 'max:120'],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:100000'],
            'category' => ['required', 'in:'.implode(',', array_column(ExpenseCategory::cases(), 'value'))],
            'spent_on' => ['required', 'date', 'before_or_equal:today'],
            'note' => ['nullable', 'string', 'max:255'],
            'receipt' => ['nullable', 'string', Rule::in($this->receipts()->keys())],
        ]);

        $receipt = isset($data['receipt']) ? $this->receipts()->get($data['receipt']) : null;

        $expense = $this->user->expenses()->create([
            ...collect($data)->except('receipt'),
            'amount' => (int) round($data['amount'] * 100),
            'currency' => 'EUR',
            'status' => ExpenseStatus::Pending,
            'receipt_path' => $receipt ? $this->storeReceipt($receipt) : null,
        ]);

        return 'Submitted for approval: '.ExpenseFormatter::line($expense->load('user'))
            .($receipt ? ' · receipt attached' : '');
    }

    public function schema(JsonSchema $schema): array
    {
        $fields = [
            'merchant' => $schema->string()->description('Who was paid, e.g. "Lufthansa".')->required(),
            'amount' => $schema->number()->description('The amount in euros, e.g. 89.90.')->required(),
            'category' => $schema->string()->enum(array_column(ExpenseCategory::cases(), 'value'))->required(),
            'spent_on' => $schema->string()->description('The date it was spent, as YYYY-MM-DD.')->required(),
            'note' => $schema->string()->description('A short note on what it was for.'),
        ];

        if ($this->receipts()->isNotEmpty()) {
            $fields['receipt'] = $schema->string()
                ->enum($this->receipts()->keys()->all())
                ->description('The file name of the receipt this expense comes from.');
        }

        return $fields;
    }

    /**
     * The photos and PDFs sent with the message, keyed by file name; a later file wins a shared name.
     *
     * @return Collection<string, Attachment>
     */
    protected function receipts(): Collection
    {
        return $this->attachments
            ->filter(fn (Attachment $file) => str_starts_with($file->mimeType(), 'image/') || $file->mimeType() === 'application/pdf')
            ->keyBy(fn (Attachment $file) => $file->label());
    }

    protected function storeReceipt(Attachment $receipt): string
    {
        $extension = MimeTypes::getDefault()->getExtensions($receipt->mimeType())[0] ?? 'bin';
        $path = 'receipts/'.Str::uuid().'.'.$extension;

        $receipt->store($path, 'local');

        return $path;
    }
}
