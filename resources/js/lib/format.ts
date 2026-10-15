const CURRENCY = 'EUR';
const LOCALE = 'en-IE';

export function formatMoney(cents: number, currency = CURRENCY): string {
    return new Intl.NumberFormat(LOCALE, {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
    }).format(cents / 100);
}

export function formatDate(date: string): string {
    return new Intl.DateTimeFormat(LOCALE, {
        day: 'numeric',
        month: 'short',
    }).format(new Date(date));
}
