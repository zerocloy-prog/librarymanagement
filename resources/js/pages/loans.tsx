import { Head, router, useForm } from '@inertiajs/react';
import { BookOpenCheck, Clock3, RotateCcw, ShieldCheck, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

type Loan = {
    id: number;
    book_id: number;
    title: string;
    member: string;
    member_id: string;
    due_at: string | null;
    issued_at: string | null;
    returned_at: string | null;
    status: string;
    renewal_count: number;
    can_renew: boolean;
    can_return: boolean;
};

type Member = {
    id: number;
    name: string;
    member_id: string;
    borrow_limit: number;
    active_loans: number;
};

type Book = {
    id: number;
    title: string;
    author: string;
    shelf_location: string | null;
};

type Props = {
    loans: Loan[];
    books: Book[];
    members: Member[];
    can: {
        issue: boolean;
        return: boolean;
        renew: boolean;
    };
};

const emptyForm = {
    book_id: '',
    user_id: '',
};

export default function LoansPage({ loans, books, members, can }: Props) {
    const [query, setQuery] = useState('');
    const form = useForm(emptyForm);

    const visibleLoans = loans.filter((loan) => {
        const haystack = `${loan.title} ${loan.member} ${loan.member_id} ${loan.status}`.toLowerCase();
        return haystack.includes(query.toLowerCase());
    });

    const overdueCount = loans.filter((loan) => loan.status === 'Overdue').length;
    const dueSoonCount = loans.filter((loan) => loan.status === 'On time').length;

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/loans', {
            onSuccess: () => form.reset(),
        });
    };

    return (
        <>
            <Head title="Loans" />
            <div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-blue-600">Circulation</p>
                            <h1 className="text-3xl font-semibold tracking-tight">Loan management</h1>
                            <p className="mt-2 text-sm text-slate-500">Track borrowing activity, return dates, overdue items, and renewals.</p>
                        </div>
                        {can.issue && <Button className="w-fit bg-blue-600 text-white hover:bg-blue-700">New checkout</Button>}
                    </div>

                    <div className="mb-6 grid gap-4 sm:grid-cols-3">
                        <MetricCard label="Checked out" value={String(loans.filter((loan) => loan.can_return).length)} detail="Books currently on loan" tone="blue" icon={BookOpenCheck} />
                        <MetricCard label="Due soon" value={String(dueSoonCount)} detail="Items still within due window" tone="amber" icon={Clock3} />
                        <MetricCard label="Overdue" value={String(overdueCount)} detail="Needs follow-up" tone="red" icon={ShieldCheck} />
                    </div>

                    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                        <section className="overflow-hidden rounded-2xl border border-white bg-white shadow-sm">
                            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
                                <div>
                                    <h2 className="text-lg font-semibold">Current loans</h2>
                                    <p className="mt-1 text-sm text-slate-500">{visibleLoans.length} matching circulation records</p>
                                </div>
                                <div className="relative w-full sm:w-64">
                                    <input
                                        value={query}
                                        onChange={(event) => setQuery(event.target.value)}
                                        placeholder="Search loans..."
                                        className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#f2f6fc] text-xs text-slate-500">
                                        <tr>
                                            <th className="px-6 py-3 font-medium">Title</th>
                                            <th className="px-6 py-3 font-medium">Member</th>
                                            <th className="px-6 py-3 font-medium">Due date</th>
                                            <th className="px-6 py-3 font-medium">Status</th>
                                            {(can.return || can.renew) && <th className="px-6 py-3 text-right font-medium">Actions</th>}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {visibleLoans.map((loan) => (
                                            <tr key={loan.id}>
                                                <td className="px-6 py-4">
                                                    <p className="font-medium text-slate-800">{loan.title}</p>
                                                    <p className="text-xs text-slate-500">Issued {loan.issued_at ?? '—'}</p>
                                                </td>
                                                <td className="px-6 py-4 text-slate-600">
                                                    <p>{loan.member}</p>
                                                    <p className="text-xs text-slate-500">{loan.member_id}</p>
                                                </td>
                                                <td className="px-6 py-4 text-slate-600">{loan.due_at ?? '—'}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusTone(loan.status)}`}>{loan.status}</span>
                                                </td>
                                                {(can.return || can.renew) && (
                                                    <td className="px-6 py-4">
                                                        <div className="flex justify-end gap-1">
                                                            {can.return && loan.can_return && (
                                                                <Button variant="ghost" size="icon" title="Return book" onClick={() => router.post(`/loans/${loan.id}/return`)}>
                                                                    <Undo2 className="size-4 text-emerald-600" />
                                                                </Button>
                                                            )}
                                                            {can.renew && loan.can_renew && (
                                                                <Button variant="ghost" size="icon" title="Renew loan" onClick={() => router.post(`/loans/${loan.id}/renew`)}>
                                                                    <RotateCcw className="size-4 text-amber-600" />
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {can.issue && (
                            <aside className="rounded-2xl border border-white bg-white p-5 shadow-sm">
                                <h2 className="text-lg font-semibold">New checkout</h2>
                                <p className="mt-1 text-sm text-slate-500">Issue a book with an automatic 14-day due date.</p>
                                <form onSubmit={submit} className="mt-5 space-y-4">
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-slate-700">Book</label>
                                        <select value={form.data.book_id} onChange={(event) => form.setData('book_id', event.target.value)} className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm">
                                            <option value="">Choose a title</option>
                                            {books.map((book) => (
                                                <option key={book.id} value={book.id}>{book.title} · {book.author}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-sm font-medium text-slate-700">Member</label>
                                        <select value={form.data.user_id} onChange={(event) => form.setData('user_id', event.target.value)} className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm">
                                            <option value="">Choose a member</option>
                                            {members.map((member) => (
                                                <option key={member.id} value={member.id}>{member.name} ({member.member_id})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <Button type="submit" className="w-full bg-blue-600 text-white hover:bg-blue-700">
                                        Issue book
                                    </Button>
                                </form>
                            </aside>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

function MetricCard({ label, value, detail, tone, icon: Icon }: { label: string; value: string; detail: string; tone: string; icon: typeof BookOpenCheck }) {
    const tones: Record<string, string> = {
        blue: 'bg-blue-100 text-blue-600 ring-blue-200',
        amber: 'bg-amber-100 text-amber-600 ring-amber-200',
        red: 'bg-red-100 text-red-600 ring-red-200',
    };

    return (
        <div className="rounded-2xl border border-white bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-600">{label}</p>
                    <p className="mt-3 text-4xl font-semibold tracking-tight">{value}</p>
                </div>
                <span className={`flex size-12 items-center justify-center rounded-full ring-1 ${tones[tone]}`}>
                    <Icon className="size-6" />
                </span>
            </div>
            <p className="mt-5 text-xs text-slate-500">{detail}</p>
        </div>
    );
}

function statusTone(status: string) {
    if (status === 'Returned') return 'bg-emerald-50 text-emerald-700';
    if (status === 'Overdue') return 'bg-red-50 text-red-700';
    if (status === 'Renewed') return 'bg-amber-50 text-amber-700';
    return 'bg-blue-50 text-blue-700';
}

LoansPage.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Loans', href: '/loans' },
    ],
};
