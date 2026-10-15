import { useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { store } from '@/routes/my-expenses';

const today = () => new Date().toISOString().slice(0, 10);

export function NewExpenseDialog({
    categories,
}: {
    categories: { value: string; label: string }[];
}) {
    const [open, setOpen] = useState(false);
    const form = useForm({
        merchant: '',
        amount: '',
        category: 'travel',
        spent_on: today(),
        note: '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        form.post(store.url(), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setOpen(false);
            },
        });
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next);

                if (!next) {
                    form.clearErrors();
                }
            }}
        >
            <DialogTrigger asChild>
                <Button className="h-11 rounded-full px-5 font-semibold">
                    <Plus />
                    New expense
                </Button>
            </DialogTrigger>

            <DialogContent className="rounded-[22px] sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="font-display text-2xl font-semibold tracking-[-0.02em]">New expense</DialogTitle>
                    <DialogDescription>
                        It will be sent to your admin for approval.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="grid gap-5">
                    <div className="grid gap-2">
                        <Label htmlFor="merchant">Merchant</Label>
                        <Input
                            id="merchant"
                            placeholder="e.g. Lufthansa"
                            value={form.data.merchant}
                            onChange={(e) => form.setData('merchant', e.target.value)}
                            autoFocus
                        />
                        <InputError message={form.errors.merchant} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="amount">Amount (€)</Label>
                            <Input
                                id="amount"
                                type="number"
                                inputMode="decimal"
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                                value={form.data.amount}
                                onChange={(e) => form.setData('amount', e.target.value)}
                            />
                            <InputError message={form.errors.amount} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="spent_on">Date</Label>
                            <Input
                                id="spent_on"
                                type="date"
                                max={today()}
                                value={form.data.spent_on}
                                onChange={(e) => form.setData('spent_on', e.target.value)}
                            />
                            <InputError message={form.errors.spent_on} />
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="category">Category</Label>
                        <Select
                            value={form.data.category}
                            onValueChange={(value) => form.setData('category', value)}
                        >
                            <SelectTrigger id="category" className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {categories.map((category) => (
                                    <SelectItem key={category.value} value={category.value}>
                                        {category.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={form.errors.category} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="note">
                            Note <span className="font-normal text-muted-foreground">(optional)</span>
                        </Label>
                        <Input
                            id="note"
                            placeholder="What was it for?"
                            value={form.data.note}
                            onChange={(e) => form.setData('note', e.target.value)}
                        />
                        <InputError message={form.errors.note} />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            Submit expense
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
