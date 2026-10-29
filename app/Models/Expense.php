<?php

namespace App\Models;

use App\Enums\ExpenseCategory;
use App\Enums\ExpenseStatus;
use Database\Factories\ExpenseFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['merchant', 'category', 'amount', 'currency', 'spent_on', 'note', 'receipt_path', 'status'])]
class Expense extends Model
{
    /** @use HasFactory<ExpenseFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'category' => ExpenseCategory::class,
            'status' => ExpenseStatus::class,
            'spent_on' => 'date',
            'reviewed_at' => 'datetime',
            'amount' => 'integer',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsTo<User, $this> */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function approve(User $reviewer): void
    {
        $this->review(ExpenseStatus::Approved, $reviewer);
    }

    public function reject(User $reviewer): void
    {
        $this->review(ExpenseStatus::Rejected, $reviewer);
    }

    private function review(ExpenseStatus $status, User $reviewer): void
    {
        $this->forceFill([
            'status' => $status,
            'reviewed_by' => $reviewer->id,
            'reviewed_at' => now(),
        ])->save();
    }

    /** @param Builder<Expense> $query */
    public function scopeStatus(Builder $query, ExpenseStatus $status): void
    {
        $query->where('status', $status);
    }

    /**
     * @return array<string, mixed>
     */
    public function toListItem(): array
    {
        return [
            'id' => $this->id,
            'merchant' => $this->merchant,
            'category' => $this->category->value,
            'amount' => $this->amount,
            'currency' => $this->currency,
            'spent_on' => $this->spent_on->toDateString(),
            'note' => $this->note,
            'status' => $this->status->value,
            'receipt_url' => $this->receipt_path ? route('expenses.receipt', $this) : null,
            'user' => $this->relationLoaded('user') ? [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'title' => $this->user->title,
            ] : null,
        ];
    }
}
