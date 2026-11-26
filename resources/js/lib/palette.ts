import type { ExpenseCategory } from '@/types';

export type PersonColor = { fg: string; bg: string };

const people: PersonColor[] = [
    { fg: '#6ee7b7', bg: '#1d3a31' },
    { fg: '#7cc4ff', bg: '#1c3048' },
    { fg: '#b79cff', bg: '#2e2747' },
    { fg: '#5eead4', bg: '#173a38' },
    { fg: '#ff9fb2', bg: '#45232c' },
    { fg: '#f5c96b', bg: '#3a3420' },
];

export function personColor(id: number): PersonColor {
    return people[id % people.length];
}

export const categoryTint: Record<ExpenseCategory, { fg: string; bg: string }> = {
    travel: { fg: '#7cc4ff', bg: 'rgb(124 196 255 / 0.12)' },
    lodging: { fg: '#b79cff', bg: 'rgb(183 156 255 / 0.13)' },
    meals: { fg: '#f5b748', bg: 'rgb(245 183 72 / 0.13)' },
    software: { fg: '#d4f36b', bg: 'rgb(212 243 107 / 0.12)' },
    equipment: { fg: '#ff8a7a', bg: 'rgb(255 138 122 / 0.12)' },
    other: { fg: '#c4c5cc', bg: 'rgb(255 255 255 / 0.07)' },
};
