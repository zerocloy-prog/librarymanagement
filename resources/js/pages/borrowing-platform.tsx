import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    BookOpenCheck,
    BookPlus,
    Clock3,
    History,
    LibraryBig,
} from 'lucide-react';

type Activity = {
    id: number;
    title: string;
    due_at?: string | null;
    overdue?: boolean;
    status?: string;
};

type Props = {
    member: {
        name: string;
        member_id: string | null;
        membership_status: string;
    };
    stats: {
        availableBooks: number;
        checkedOut: number;
        activeRequests: number;
        remainingBorrowingSlots: number;
        borrowLimit: number;
    };
    recentLoans: Activity[];
    recentRequests: Activity[];
};

export default function BorrowingPlatform({
    member,
    stats,
    recentLoans,
    recentRequests,
}: Props) {
    return (
        <>
            <Head title="Borrowing platform" />
            <div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <section className="relative overflow-hidden rounded-3xl bg-[#092657] px-6 py-8 text-white shadow-sm sm:px-10 sm:py-11">
                        <div className="relative z-10 max-w-2xl">
                            <p className="text-xs font-bold tracking-[0.22em] text-blue-200 uppercase">
                                Member borrowing platform
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                                Welcome back, {member.name}
                            </h1>
                            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
                                Find your next read, keep track of due dates,
                                and manage your requests all in one place.
                            </p>
                            <div className="mt-6 flex flex-wrap gap-3">
                                <Link
                                    href="/borrow"
                                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#092657] hover:bg-blue-50"
                                >
                                    <BookPlus className="size-4" /> Browse books
                                </Link>
                                <Link
                                    href="/borrow/history"
                                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                                >
                                    <History className="size-4" /> Borrowing
                                    history
                                </Link>
                            </div>
                        </div>
                        <BookOpen
                            className="absolute -right-7 -bottom-12 size-64 text-white/5 sm:right-6 sm:size-72"
                            aria-hidden="true"
                        />
                    </section>

                    {member.membership_status !== 'active' && (
                        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                            Your membership is {member.membership_status}.
                            Contact the library if you need help borrowing
                            books.
                        </div>
                    )}

                    <section
                        className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
                        aria-label="Borrowing summary"
                    >
                        <StatCard
                            label="Available titles"
                            value={stats.availableBooks}
                            detail="Ready to request"
                            icon={BookOpenCheck}
                        />
                        <StatCard
                            label="Checked out"
                            value={stats.checkedOut}
                            detail="Currently on your account"
                            icon={BookOpen}
                        />
                        <StatCard
                            label="Active requests"
                            value={stats.activeRequests}
                            detail="Waiting or ready for pickup"
                            icon={Clock3}
                        />
                        <StatCard
                            label="Borrowing slots"
                            value={stats.remainingBorrowingSlots}
                            detail={`Remaining of ${stats.borrowLimit}`}
                            icon={LibraryBig}
                        />
                    </section>

                    <div className="mt-6 grid gap-5 lg:grid-cols-2">
                        <ActivityCard
                            title="Due dates"
                            description="Your current checkouts and their due dates."
                            emptyMessage="You don't have any books checked out right now."
                            href="/library/member"
                            linkLabel="View my library"
                            items={recentLoans}
                            kind="loan"
                        />
                        <ActivityCard
                            title="Recent requests"
                            description="Follow the latest updates from the library."
                            emptyMessage="You don't have any active requests."
                            href="/library/member"
                            linkLabel="Manage requests"
                            items={recentRequests}
                            kind="request"
                        />
                    </div>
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
}: {
    label: string;
    value: number;
    detail: string;
    icon: typeof BookOpen;
}) {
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
                <span className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon className="size-5" />
                </span>
            </div>
            <p className="mt-4 text-xs text-slate-500">{detail}</p>
        </div>
    );
}

function ActivityCard({
    title,
    description,
    emptyMessage,
    href,
    linkLabel,
    items,
    kind,
}: {
    title: string;
    description: string;
    emptyMessage: string;
    href: string;
    linkLabel: string;
    items: Activity[];
    kind: 'loan' | 'request';
}) {
    return (
        <section className="rounded-2xl border border-white bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold">{title}</h2>
                    <p className="mt-1 text-sm text-slate-500">{description}</p>
                </div>
                <Link
                    href={href}
                    className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                    {linkLabel} <ArrowRight className="size-4" />
                </Link>
            </div>
            <div className="mt-5 space-y-3">
                {items.length ? (
                    items.map((item) => (
                        <div
                            key={item.id}
                            className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                        >
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-800">
                                    {item.title}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    {kind === 'loan'
                                        ? `Due ${item.due_at ?? '—'}`
                                        : 'Borrowing request'}
                                </p>
                            </div>
                            <span
                                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                                    item.overdue
                                        ? 'bg-red-50 text-red-700'
                                        : item.status === 'reserved'
                                          ? 'bg-emerald-50 text-emerald-700'
                                          : 'bg-blue-50 text-blue-700'
                                }`}
                            >
                                {item.overdue
                                    ? 'Overdue'
                                    : item.status === 'reserved'
                                      ? 'Ready'
                                      : item.status === 'pending'
                                        ? 'Pending'
                                        : 'On time'}
                            </span>
                        </div>
                    ))
                ) : (
                    <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                        {emptyMessage}
                    </p>
                )}
            </div>
        </section>
    );
}

BorrowingPlatform.layout = {
    breadcrumbs: [{ title: 'Borrowing platform', href: '/borrow/platform' }],
};
