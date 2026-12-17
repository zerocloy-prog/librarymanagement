import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Reservation = {
    id: number;
    book: string;
    member: string;
    status: string;
    requested_at: string | null;
};

type BookOption = {
    id: number;
    title: string;
    author: string;
};

type MemberOption = {
    id: number;
    name: string;
    member_id: string | null;
};

type Props = {
    reservations: Reservation[];
    books: BookOption[];
    members: MemberOption[];
    can: {
        manage: boolean;
    };
};

const emptyForm = {
    book_id: '',
    user_id: '',
};

export default function ReservationsPage({
    reservations,
    books,
    members,
    can,
}: Props) {
    const form = useForm(emptyForm);

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/reservations', {
            onSuccess: () => form.reset(),
        });
    };

    return (
        <>
            <Head title="Reservations" />
            <div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10">
                <div className="mx-auto max-w-6xl">
                    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="mb-2 text-xs font-bold tracking-[0.22em] text-blue-600 uppercase">
                                Hold queue
                            </p>
                            <h1 className="text-3xl font-semibold tracking-tight">
                                Reservations
                            </h1>
                            <p className="mt-2 text-sm text-slate-500">
                                Review member borrowing requests, approve ready
                                books, and track completed holds.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                        <section className="overflow-hidden rounded-2xl border border-white bg-white shadow-sm">
                            <div className="border-b border-slate-100 p-6">
                                <h2 className="text-lg font-semibold">
                                    Active reservations
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    {reservations.length} outstanding requests
                                </p>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#f2f6fc] text-xs text-slate-500">
                                        <tr>
                                            <th className="px-6 py-3 font-medium">
                                                Title
                                            </th>
                                            <th className="px-6 py-3 font-medium">
                                                Member
                                            </th>
                                            <th className="px-6 py-3 font-medium">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 font-medium">
                                                Requested
                                            </th>
                                            {can.manage && (
                                                <th className="px-6 py-3 text-right font-medium">
                                                    Actions
                                                </th>
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {reservations.map((reservation) => (
                                            <tr key={reservation.id}>
                                                <td className="px-6 py-4 font-medium text-slate-800">
                                                    {reservation.book}
                                                </td>
                                                <td className="px-6 py-4 text-slate-600">
                                                    {reservation.member}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-medium ${statusTone(reservation.status)}`}
                                                    >
                                                        {reservation.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-slate-500">
                                                    {reservation.requested_at ??
                                                        '—'}
                                                </td>
                                                {can.manage && (
                                                    <td className="px-6 py-4">
                                                        <div className="flex justify-end gap-1">
                                                            {reservation.status ===
                                                                'pending' && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    title="Approve and mark ready"
                                                                    onClick={() =>
                                                                        router.post(
                                                                            `/reservations/${reservation.id}/fulfill`,
                                                                        )
                                                                    }
                                                                >
                                                                    <CheckCircle2 className="size-4 text-emerald-600" />
                                                                </Button>
                                                            )}
                                                            {[
                                                                'pending',
                                                                'reserved',
                                                            ].includes(
                                                                reservation.status,
                                                            ) && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    title="Cancel reservation"
                                                                    onClick={() =>
                                                                        router.post(
                                                                            `/reservations/${reservation.id}/cancel`,
                                                                        )
                                                                    }
                                                                >
                                                                    <XCircle className="size-4 text-red-600" />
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

                        {can.manage && (
                            <aside className="rounded-2xl border border-white bg-white p-5 shadow-sm">
                                <h2 className="text-lg font-semibold">
                                    Place hold for member
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Choose a book and member. Their numeric IDs
                                    are shown in the lists.
                                </p>
                                <form
                                    onSubmit={submit}
                                    className="mt-5 space-y-4"
                                >
                                    <div>
                                        <label
                                            htmlFor="book_id"
                                            className="mb-1 block text-sm font-medium text-slate-700"
                                        >
                                            Book
                                        </label>
                                        <select
                                            id="book_id"
                                            value={form.data.book_id}
                                            onChange={(event) =>
                                                form.setData(
                                                    'book_id',
                                                    event.target.value,
                                                )
                                            }
                                            required
                                            className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                                        >
                                            <option value="">
                                                Select a book
                                            </option>
                                            {books.map((book) => (
                                                <option
                                                    key={book.id}
                                                    value={book.id}
                                                >
                                                    ID {book.id} — {book.title}{' '}
                                                    by {book.author}
                                                </option>
                                            ))}
                                        </select>
                                        {form.errors.book_id && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {form.errors.book_id}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label
                                            htmlFor="user_id"
                                            className="mb-1 block text-sm font-medium text-slate-700"
                                        >
                                            Member
                                        </label>
                                        <select
                                            id="user_id"
                                            value={form.data.user_id}
                                            onChange={(event) =>
                                                form.setData(
                                                    'user_id',
                                                    event.target.value,
                                                )
                                            }
                                            required
                                            className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                                        >
                                            <option value="">
                                                Select a member
                                            </option>
                                            {members.map((member) => (
                                                <option
                                                    key={member.id}
                                                    value={member.id}
                                                >
                                                    User ID {member.id} —{' '}
                                                    {member.name}
                                                    {member.member_id
                                                        ? ` (${member.member_id})`
                                                        : ''}
                                                </option>
                                            ))}
                                        </select>
                                        {form.errors.user_id && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {form.errors.user_id}
                                            </p>
                                        )}
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={
                                            form.processing ||
                                            books.length === 0 ||
                                            members.length === 0
                                        }
                                        className="w-full bg-blue-600 text-white hover:bg-blue-700"
                                    >
                                        Create reservation
                                    </Button>
                                    {(books.length === 0 ||
                                        members.length === 0) && (
                                        <p className="text-xs text-amber-700">
                                            Add at least one book in Catalog and
                                            one member in Members before placing
                                            a hold.
                                        </p>
                                    )}
                                </form>
                            </aside>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

function statusTone(status: string) {
    if (status === 'reserved') return 'bg-emerald-50 text-emerald-700';
    if (status === 'pending') return 'bg-amber-50 text-amber-700';
    return 'bg-slate-200 text-slate-700';
}

ReservationsPage.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Reservations', href: '/reservations' },
    ],
};
