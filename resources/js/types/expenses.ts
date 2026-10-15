export type ExpenseStatus = 'pending' | 'approved' | 'rejected';

export type ExpenseCategory =
    | 'travel'
    | 'lodging'
    | 'meals'
    | 'software'
    | 'equipment'
    | 'other';

export type Expense = {
    id: number;
    merchant: string;
    category: ExpenseCategory;
    amount: number;
    currency: string;
    spent_on: string;
    note: string | null;
    status: ExpenseStatus;
    user: { id: number; name: string; title: string | null } | null;
};

export type Account = {
    id: number;
    name: string;
    role: 'admin' | 'employee';
    title: string | null;
};
