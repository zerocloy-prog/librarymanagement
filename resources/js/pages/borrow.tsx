import { Head, useForm } from '@inertiajs/react';
import { BookOpen, BookOpenCheck, Clock3, MapPin, Search } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Book = {
    id: number;
    title: string;
    author: string;
    genre: string | null;
    year: number | null;
    shelf_location: string | null;
    on_loan: boolean;
    has_active_hold: boolean;
    request_status: string | null;
    can_request: boolean;
};

type Props = {
    books: Book[];
    canRequest: boolean;
    disabledReason: string | null;
};

export default function BorrowPage({
    books,
    canRequest,
    disabledReason,
}: Props) {
    const [query, setQuery] = useState('');
    const visibleBooks = books.filter((book) =>
        `${book.title} ${book.author} ${book.genre ?? ''}`
            .toLowerCase()
            .includes(query.toLowerCase()),
    );

    return (
        <>
            <Head title="Borrow books" />
            <div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-7 flex flex-col justify-between gap-5 rounded-2xl border border-white bg-white p-6 shadow-sm sm:flex-row sm:items-end">
                        <div>
                            <p className="mb-2 text-xs font-bold tracking-[0.22em] text-blue-600 uppercase">
                                Member library
                            </p>
                            <h1 className="text-3xl font-semibold tracking-tight">
                                Find your next read
                            </h1>
                            <p className="mt-2 text-sm text-slate-500">
                                Browse the collection and send a borrowing
                                request to the library.
                            </p>
                        </div>
                        <label className="relative block w-full sm:max-w-sm">
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                            <Input
                                value={query}
                                onChange={(event) =>
                                    setQuery(event.target.value)
                                }
                                placeholder="Search title, author, or genre"
                                className="h-11 border-slate-200 bg-white pl-9"
                                aria-label="Search books"
                            />
                        </label>
                    </div>

                    {!canRequest && disabledReason && (
                        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                            {disabledReason}
                        </div>
                    )}

                    <div className="mb-4 flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            {visibleBooks.length}{' '}
                            {visibleBooks.length === 1 ? 'title' : 'titles'}
                        </p>
                    </div>

                    {visibleBooks.length > 0 ? (
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {visibleBooks.map((book) => (
                                <BookCard
                                    key={book.id}
                                    book={book}
                                    disabledReason={disabledReason}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-white bg-white px-6 py-12 text-center shadow-sm">
                            <BookOpen className="mx-auto size-8 text-slate-400" />
                            <h2 className="mt-3 font-semibold">
                                No titles found
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Try a different search, or check back later.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

function BookCard({
    book,
    disabledReason,
}: {
    book: Book;
    disabledReason: string | null;
}) {
    const form = useForm({ book_id: book.id });
    const requestStatus = book.request_status;
    const requestLabel =
        requestStatus === 'reserved' ? 'Ready for checkout' : 'Request pending';

    return (
        <article className="flex min-h-64 flex-col rounded-2xl border border-white bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <BookOpenCheck className="size-5" />
                </span>
                <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${book.on_loan || book.has_active_hold ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}
                >
                    {book.on_loan
                        ? 'On loan'
                        : book.has_active_hold
                          ? 'On hold'
                          : 'Available'}
                </span>
            </div>
            <h2 className="mt-4 text-lg leading-snug font-semibold text-slate-900">
                {book.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
                {book.author}
                {book.year ? ` · ${book.year}` : ''}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                {book.genre && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-1">
                        {book.genre}
                    </span>
                )}
                {book.shelf_location && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1">
                        <MapPin className="size-3" /> {book.shelf_location}
                    </span>
                )}
            </div>

            <div className="mt-auto pt-5">
                {requestStatus ? (
                    <div
                        className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${requestStatus === 'reserved' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}`}
                    >
                        <Clock3 className="size-4" /> {requestLabel}
                    </div>
                ) : book.can_request ? (
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post('/borrow', { preserveScroll: true });
                        }}
                    >
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className="w-full bg-blue-600 text-white hover:bg-blue-700"
                        >
                            {form.processing
                                ? 'Sending request…'
                                : book.on_loan
                                  ? 'Request a hold'
                                  : 'Request to borrow'}
                        </Button>
                        {form.errors.book_id && (
                            <p className="mt-2 text-xs text-red-600">
                                {form.errors.book_id}
                            </p>
                        )}
                    </form>
                ) : (
                    <div className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-500">
                        {disabledReason ??
                            'A hold is already active for this title.'}
                    </div>
                )}
            </div>
        </article>
    );
}

BorrowPage.layout = {
    breadcrumbs: [
        { title: 'My library', href: '/library/member' },
        { title: 'Borrow books', href: '/borrow' },
    ],
};
