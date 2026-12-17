import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, BookOpen, Clock3, History } from 'lucide-react';

type Loan = {
    id: number;
    title: string;
    issued_at: string | null;
    due_at: string | null;
    returned_at: string | null;
    status: string;
};

type Request = {
    id: number;
    title: string;
    requested_at: string | null;
    status: string;
};

type Props = {
    loans: Loan[];
    requests: Request[];
};

export default function BorrowHistory({ loans, requests }: Props) {
    return (
        <>
            <Head title="Borrowing history" />
            <div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10">
                <div className="mx-auto max-w-6xl">
                    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="mb-2 text-xs font-bold tracking-[0.22em] text-blue-600 uppercase">
                                Your account
                            </p>
                            <h1 className="text-3xl font-semibold tracking-tight">
                                Borrowing history
                            </h1>
                            <p className="mt-2 text-sm text-slate-500">
                                Review past checkouts, returns, and borrowing
                                requests.
                            </p>
                        </div>
                        <Link
                            href="/borrow/platform"
                            className="inline-flex items-center gap-2 self-start rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-50"
                        >
                            <ArrowLeft className="size-4" /> Borrowing platform
                        </Link>
                    </div>

                    <HistorySection
                        title="Checkouts"
                        description={`${loans.length} ${loans.length === 1 ? 'checkout' : 'checkouts'}`}
                        emptyMessage="Your checkout history will appear here."
                        icon={BookOpen}
                        isEmpty={loans.length === 0}
                    >
                        {loans.map((loan) => (
                            <tr key={loan.id}>
                                <td className="px-5 py-4 font-medium text-slate-800">
                                    {loan.title}
                                </td>
                                <td className="px-5 py-4 text-slate-600">
                                    {loan.issued_at ?? '—'}
                                </td>
                                <td className="px-5 py-4 text-slate-600">
                                    {loan.due_at ?? '—'}
                                </td>
                                <td className="px-5 py-4 text-slate-600">
                                    {loan.returned_at ?? '—'}
                                </td>
                                <td className="px-5 py-4">
                                    <StatusBadge status={loan.status} />
                                </td>
                            </tr>
                        ))}
                    </HistorySection>

                    <HistorySection
                        title="Borrowing requests"
                        description={`${requests.length} ${requests.length === 1 ? 'request' : 'requests'}`}
                        emptyMessage="Your request history will appear here."
                        icon={Clock3}
                        isEmpty={requests.length === 0}
                    >
                        {requests.map((request) => (
                            <tr key={request.id}>
                                <td className="px-5 py-4 font-medium text-slate-800">
                                    {request.title}
                                </td>
                                <td className="px-5 py-4 text-slate-600">
                                    {request.requested_at ?? '—'}
                                </td>
                                <td className="px-5 py-4" colSpan={3}>
                                    <StatusBadge status={request.status} />
                                </td>
                            </tr>
                        ))}
                    </HistorySection>
                </div>
            </div>
        </>
    );
}

function HistorySection({
    title,
    description,
    emptyMessage,
    icon: Icon,
    isEmpty,
    children,
}: {
    title: string;
    description: string;
    emptyMessage: string;
    icon: typeof BookOpen;
    isEmpty: boolean;
    children: React.ReactNode;
}) {
    return (
        <section className="mb-5 overflow-hidden rounded-2xl border border-white bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 p-5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon className="size-5" />
                </span>
                <div>
                    <h2 className="font-semibold">{title}</h2>
                    <p className="text-sm text-slate-500">{description}</p>
                </div>
            </div>
            {!isEmpty ? (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-sm">
                        <thead className="bg-[#f2f6fc] text-xs text-slate-500">
                            <tr>
                                <th className="px-5 py-3 font-medium">Title</th>
                                <th className="px-5 py-3 font-medium">
                                    {title === 'Checkouts'
                                        ? 'Checked out'
                                        : 'Requested'}
                                </th>
                                {title === 'Checkouts' && (
                                    <>
                                        <th className="px-5 py-3 font-medium">
                                            Due date
                                        </th>
                                        <th className="px-5 py-3 font-medium">
                                            Returned
                                        </th>
                                    </>
                                )}
                                <th className="px-5 py-3 font-medium">
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {children}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="flex flex-col items-center px-6 py-10 text-center">
                    <History className="size-7 text-slate-400" />
                    <p className="mt-3 text-sm text-slate-500">
                        {emptyMessage}
                    </p>
                </div>
            )}
        </section>
    );
}

function StatusBadge({ status }: { status: string }) {
    const tone =
        status === 'Returned' || status === 'fulfilled' || status === 'reserved'
            ? 'bg-emerald-50 text-emerald-700'
            : status === 'Overdue'
              ? 'bg-red-50 text-red-700'
              : status === 'cancelled'
                ? 'bg-slate-100 text-slate-600'
                : 'bg-amber-50 text-amber-700';

    const label =
        status === 'reserved'
            ? 'Ready for checkout'
            : status === 'fulfilled'
              ? 'Checked out'
              : status === 'pending'
                ? 'Pending review'
                : status;

    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${tone}`}
        >
            {label}
        </span>
    );
}

BorrowHistory.layout = {
    breadcrumbs: [
        { title: 'Borrowing platform', href: '/borrow/platform' },
        { title: 'Borrowing history', href: '/borrow/history' },
    ],
};
