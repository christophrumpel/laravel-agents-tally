<?php

namespace App\Enums;

enum ExpenseCategory: string
{
    case Travel = 'travel';
    case Lodging = 'lodging';
    case Meals = 'meals';
    case Software = 'software';
    case Equipment = 'equipment';
    case Other = 'other';

    public function label(): string
    {
        return ucfirst($this->value);
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $category) => ['value' => $category->value, 'label' => $category->label()],
            self::cases(),
        );
    }
}
