import { Head, Link, router } from '@inertiajs/react';
import {
    BookOpen,
    BookPlus,
    Clock3,
    LibraryBig,
    ShieldCheck,
    X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

type Book = {
    id: number;
    title: string;
    due: string;
    status: string;
};

type Request = {
    id: number;
    title: string;
    status: string;
    requested_at: string | null;
};

type Props = {
    stats: {
        booksCheckedOut: number;
        borrowLimit: number;
        overdue: number;
        renewalsLeft: number;
    };
    books: Book[];
    requests: Request[];
};

export default function MemberDashboard({ stats, books, requests }: Props) {
    return (
        <>
            <Head title="Member Dashboard" />
            <div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-7 flex flex-col justify-between gap-4 rounded-2xl border border-white bg-white p-6 shadow-sm sm:flex-row sm:items-center">
                        <div>
                            <p className="text-xs font-bold tracking-[0.22em] text-blue-600 uppercase">
                                Member
                            </p>
                            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                                My library dashboard
                            </h1>
                        </div>
                        <div className="flex flex-wrap gap-2 self-start">
                            <Link
                                href="/borrow/platform"
                                className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-50"
                            >
                                Borrowing platform
                            </Link>
                            <Link
                                href="/borrow"
                                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                            >
                                <BookPlus className="size-4" /> Browse books
                            </Link>
                            <Link
                                href="/borrow/history"
                                className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-50"
                            >
                                Borrowing history
                            </Link>
                        </div>
                    </div>

                    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            label="Checked out"
                            value={stats.booksCheckedOut}
                            detail="Active items"
                            icon={BookOpen}
                            tone="blue"
                        />
                        <StatCard
                            label="Borrow limit"
                            value={stats.borrowLimit}
                            detail="Maximum allowed"
                            icon={LibraryBig}
                            tone="violet"
                        />
                        <StatCard
                            label="Overdue"
                            value={stats.overdue}
                            detail="Needs attention"
                            icon={Clock3}
                            tone="amber"
                        />
                        <StatCard
                            label="Renewals left"
                            value={stats.renewalsLeft}
                            detail="Available this cycle"
                            icon={ShieldCheck}
                            tone="green"
                        />
                    </div>

                    <section className="rounded-2xl border border-white bg-white p-6 shadow-sm">
                        <div>
                            <h2 className="text-lg font-semibold">
                                My borrowed books
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Current circulation activity for your account.
                            </p>
                        </div>

                        <div className="mt-5 space-y-3">
                            {books.length > 0 ? (
                                books.map((book) => (
                                    <div
                                        key={book.id}
                                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm sm:flex-row sm:items-center"
                                    >
                                        <div>
                                            <p className="font-semibold text-slate-800">
                                                {book.title}
                                            </p>
                                            <p className="text-slate-500">
                                                Due {book.due}
                                            </p>
                                        </div>
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-medium ${statusTone(book.status)}`}
                                        >
                                            {book.status}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                                    You have no books checked out.
                                </p>
                            )}
                        </div>
                    </section>

                    <section className="mt-5 rounded-2xl border border-white bg-white p-6 shadow-sm">
                        <div>
                            <h2 className="text-lg font-semibold">
                                My borrowing requests
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Track requests and books approved for checkout.
                            </p>
                        </div>
                        <div className="mt-5 space-y-3">
                            {requests.length > 0 ? (
                                requests.map((request) => (
                                    <div
                                        key={request.id}
                                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm sm:flex-row sm:items-center"
                                    >
                                        <div>
                                            <p className="font-semibold text-slate-800">
                                                {request.title}
                                            </p>
                                            <p className="text-slate-500">
                                                Requested{' '}
                                                {request.requested_at ??
                                                    'recently'}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${request.status === 'reserved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}
                                            >
                                                {request.status === 'reserved'
                                                    ? 'Ready for checkout'
                                                    : 'Pending review'}
                                            </span>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                title="Cancel request"
                                                aria-label={`Cancel request for ${request.title}`}
                                                onClick={() =>
                                                    router.post(
                                                        `/borrow/requests/${request.id}/cancel`,
                                                    )
                                                }
                                            >
                                                <X className="size-4 text-red-600" />
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                                    You have no active borrowing requests.
                                </p>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}

function StatCard({
    label,
    value,
    detail,
    icon: Icon,
    tone,
}: {
    label: string;
    value: number;
    detail: string;
    icon: typeof BookOpen;
    tone: string;
}) {
    const classes: Record<string, string> = {
        blue: 'bg-blue-100 text-blue-600 ring-blue-200',
        violet: 'bg-violet-100 text-violet-600 ring-violet-200',
        amber: 'bg-amber-100 text-amber-600 ring-amber-200',
        green: 'bg-emerald-100 text-emerald-600 ring-emerald-200',
    };

    return (
        <div className="rounded-2xl border border-white bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-600">
                        {label}
                    </p>
                    <p className="mt-3 text-4xl font-semibold tracking-tight">
                        {value}
                    </p>
                </div>
                <span
                    className={`flex size-12 items-center justify-center rounded-full ring-1 ${classes[tone]}`}
                >
                    <Icon className="size-6" />
                </span>
            </div>
            <p className="mt-5 text-xs text-slate-500">{detail}</p>
        </div>
    );
}

function statusTone(status: string) {
    if (status === 'On time') return 'bg-emerald-50 text-emerald-700';
    if (status === 'Due soon') return 'bg-amber-50 text-amber-700';
    return 'bg-red-50 text-red-700';
}
