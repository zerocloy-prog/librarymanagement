import { Head, Link, router, useForm } from '@inertiajs/react';
import { Archive, BookOpen, BookPlus, Pencil, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

type Book = {
    id: number;
    title: string;
    author: string;
    isbn: string;
    publisher: string | null;
    year: number | null;
    genre: string | null;
    shelf_location: string | null;
    is_reserved: boolean;
    created_at: string | null;
};

type Props = {
    books: Book[];
    archivedBooks: Book[];
    can: {
        create: boolean;
        edit: boolean;
        delete: boolean;
    };
};

const emptyForm = {
    title: '',
    author: '',
    isbn: '',
    publisher: '',
    year: '',
    genre: '',
    shelf_location: '',
    is_reserved: false,
};

export default function CatalogPage({ books, archivedBooks, can }: Props) {
    const [editing, setEditing] = useState<Book | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [query, setQuery] = useState('');
    const form = useForm(emptyForm);

    const visibleBooks = books.filter((book) => {
        const haystack = `${book.title} ${book.author} ${book.isbn} ${book.genre ?? ''} ${book.shelf_location ?? ''}`.toLowerCase();
        return haystack.includes(query.toLowerCase());
    });

    const startEditing = (book?: Book) => {
        setEditing(book ?? null);
        setShowForm(true);
        form.setData(
            book
                ? {
                      title: book.title,
                      author: book.author,
                      isbn: book.isbn,
                      publisher: book.publisher ?? '',
                      year: book.year ? String(book.year) : '',
                      genre: book.genre ?? '',
                      shelf_location: book.shelf_location ?? '',
                      is_reserved: Boolean(book.is_reserved),
                  }
                : emptyForm,
        );
    };

    const cancelEditing = () => {
        setEditing(null);
        setShowForm(false);
        form.reset();
        form.clearErrors();
    };

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const options = { onSuccess: cancelEditing };
        editing ? form.put(`/catalog/${editing.id}`, options) : form.post('/catalog', options);
    };

    return (
        <>
            <Head title="Catalog" />
            <div className="min-h-full bg-[#eef5fc] px-4 py-6 text-[#092657] sm:px-8 lg:px-10">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-blue-600">Library catalog</p>
                            <h1 className="text-3xl font-semibold tracking-tight">Catalog management</h1>
                            <p className="mt-2 text-sm text-slate-500">Manage titles, metadata, and shelf locations across the collection.</p>
                        </div>
                        {can.create && (
                            <Button onClick={() => startEditing()} className="w-fit bg-blue-600 text-white hover:bg-blue-700">
                                <Plus /> Add title
                            </Button>
                        )}
                    </div>

                    <div className="mb-5 grid gap-4 sm:grid-cols-3">
                        <Summary label="Total books" value={books.length} tone="blue" />
                        <Summary label="Tracked shelves" value={new Set(books.map((book) => book.shelf_location).filter(Boolean)).size} tone="green" />
                        <Summary label="Archived" value={archivedBooks.length} tone="violet" />
                    </div>

                    <div className="space-y-5">
                        <section className="overflow-hidden rounded-2xl border border-white bg-white shadow-sm">
                            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
                                <div>
                                    <h2 className="text-lg font-semibold">All titles</h2>
                                    <p className="mt-1 text-sm text-slate-500">{visibleBooks.length} matching titles</p>
                                </div>
                                <div className="relative w-full sm:w-64">
                                    <Search className="absolute top-2.5 left-3 size-4 text-slate-400" />
                                    <input
                                        value={query}
                                        onChange={(event) => setQuery(event.target.value)}
                                        placeholder="Search catalog..."
                                        className="h-10 w-full rounded-md border border-slate-200 bg-white pl-9 text-sm text-slate-700 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[760px] table-fixed text-left text-sm">
                                    <colgroup>
                                        <col className={can.edit || can.delete ? 'w-[34%]' : 'w-[38%]'} />
                                        <col className={can.edit || can.delete ? 'w-[25%]' : 'w-[28%]'} />
                                        <col className={can.edit || can.delete ? 'w-[16%]' : 'w-[18%]'} />
                                        <col className={can.edit || can.delete ? 'w-[15%]' : 'w-[16%]'} />
                                        {(can.edit || can.delete) && <col className="w-[10%]" />}
                                    </colgroup>
                                    <thead className="bg-[#f2f6fc] text-xs text-slate-500">
                                        <tr>
                                            <th className="px-4 py-3 font-medium">Title</th>
                                            <th className="px-4 py-3 font-medium">Author</th>
                                            <th className="px-4 py-3 font-medium">Genre</th>
                                            <th className="px-4 py-3 font-medium">Shelf</th>
                                            {(can.edit || can.delete) && (
                                                <th className="px-3 py-3 text-right font-medium">Actions</th>
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {visibleBooks.length > 0 ? (
                                            visibleBooks.map((book) => (
                                                <tr key={book.id}>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-3">
                                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">{book.title.charAt(0).toUpperCase()}</span>
                                                            <div className="min-w-0">
                                                                <p className="font-medium text-slate-800">{book.title}</p>
                                                                <p className="break-words text-xs text-slate-500">Book ID: {book.id} · ISBN: {book.isbn}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="break-words px-4 py-3 text-slate-600">
                                                        <p>{book.author}</p>
                                                        <p className="text-xs text-slate-400">{book.publisher ?? 'Unknown publisher'}{book.year ? ` · ${book.year}` : ''}</p>
                                                    </td>
                                                    <td className="break-words px-4 py-3 text-slate-600">
                                                        <span className="block">{book.genre ?? '—'}</span>
                                                        {book.is_reserved && (
                                                            <span className="mt-1 inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700">Reserved</span>
                                                        )}
                                                    </td>
                                                    <td className="break-words px-4 py-3 text-slate-600">{book.shelf_location ?? '—'}</td>
                                                    {(can.edit || can.delete) && (
                                                        <td className="px-2 py-3">
                                                            <div className="flex justify-end gap-1">
                                                                {can.edit && (
                                                                    <Button variant="ghost" size="icon" title={`Edit ${book.title}`} onClick={() => startEditing(book)}>
                                                                        <Pencil />
                                                                    </Button>
                                                                )}
                                                                {can.delete && (
                                                                    <>
                                                                        <Button variant="ghost" size="icon" title={`Archive ${book.title}`} onClick={() => router.delete(`/catalog/${book.id}`)} className="text-amber-600">
                                                                            <Archive />
                                                                        </Button>
                                                                        <Button variant="ghost" size="icon" title={`Delete ${book.title}`} onClick={() => window.confirm(`Permanently delete ${book.title}?`) && router.delete(`/catalog/${book.id}?mode=hard`)} className="text-red-500">
                                                                            <Trash2 />
                                                                        </Button>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={can.edit || can.delete ? 5 : 4} className="px-6 py-12 text-center text-sm text-slate-500">
                                                    {query ? `No titles match "${query}".` : 'No books in the catalog yet. Add a title to get started.'}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {can.delete && archivedBooks.length > 0 && (
                            <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
                                <div className="mb-4">
                                    <p className="text-xs font-bold tracking-[0.22em] text-amber-700 uppercase">Archive</p>
                                    <h2 className="mt-2 text-xl font-semibold text-[#092657]">Archived books</h2>
                                </div>
                                <div className="space-y-2">
                                    {archivedBooks.map((book) => (
                                        <div key={book.id} className="flex items-center justify-between gap-3 rounded-lg bg-white p-3">
                                            <div>
                                                <p className="font-medium text-[#092657]">{book.title}</p>
                                                <p className="text-xs text-slate-500">{book.isbn} · archived {book.deleted_at ?? '-'}</p>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button variant="outline" size="sm" onClick={() => router.patch(`/catalog/${book.id}/restore`)}>
                                                    <RotateCcw /> Restore
                                                </Button>
                                                <Button variant="outline" size="sm" className="text-red-600" onClick={() => window.confirm(`Delete ${book.title} permanently?`) && router.delete(`/catalog/${book.id}?mode=hard`)}>
                                                    <Trash2 />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>

                    {can.create && showForm && (
                        <section className="mt-5 rounded-2xl bg-[#123979] p-6 text-white">
                            <div className="mb-6 flex items-start justify-between">
                                <div>
                                    <p className="text-xs font-bold tracking-[0.22em] text-blue-200 uppercase">{editing ? 'Edit title' : 'New title'}</p>
                                    <h2 className="mt-2 text-xl font-semibold">{editing ? 'Update catalog item' : 'Add a new book'}</h2>
                                </div>
                                {editing && (
                                    <Button variant="ghost" size="icon" onClick={cancelEditing} className="text-white">
                                        <X />
                                    </Button>
                                )}
                            </div>

                            <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
                                <Field label="Title" error={form.errors.title}>
                                    <input value={form.data.title} onChange={(event) => form.setData('title', event.target.value)} className="w-full rounded-lg border border-blue-300/30 bg-blue-100/10 px-3 py-2 text-white placeholder:text-blue-100/60" placeholder="e.g. The Hobbit" />
                                </Field>
                                <Field label="Author" error={form.errors.author}>
                                    <input value={form.data.author} onChange={(event) => form.setData('author', event.target.value)} className="w-full rounded-lg border border-blue-300/30 bg-blue-100/10 px-3 py-2 text-white placeholder:text-blue-100/60" placeholder="e.g. J.R.R. Tolkien" />
                                </Field>
                                <Field label="ISBN" error={form.errors.isbn}>
                                    <input value={form.data.isbn} onChange={(event) => form.setData('isbn', event.target.value)} className="w-full rounded-lg border border-blue-300/30 bg-blue-100/10 px-3 py-2 text-white placeholder:text-blue-100/60" placeholder="978-..." />
                                </Field>
                                <Field label="Publisher" error={form.errors.publisher}>
                                    <input value={form.data.publisher} onChange={(event) => form.setData('publisher', event.target.value)} className="w-full rounded-lg border border-blue-300/30 bg-blue-100/10 px-3 py-2 text-white placeholder:text-blue-100/60" placeholder="Publisher name" />
                                </Field>
                                <Field label="Year" error={form.errors.year}>
                                    <input type="number" value={form.data.year} onChange={(event) => form.setData('year', event.target.value)} className="w-full rounded-lg border border-blue-300/30 bg-blue-100/10 px-3 py-2 text-white placeholder:text-blue-100/60" placeholder="2024" />
                                </Field>
                                <Field label="Genre" error={form.errors.genre}>
                                    <input value={form.data.genre} onChange={(event) => form.setData('genre', event.target.value)} className="w-full rounded-lg border border-blue-300/30 bg-blue-100/10 px-3 py-2 text-white placeholder:text-blue-100/60" placeholder="Fiction, History..." />
                                </Field>
                                <div className="md:col-span-2">
                                    <Field label="Shelf location" error={form.errors.shelf_location}>
                                        <input value={form.data.shelf_location} onChange={(event) => form.setData('shelf_location', event.target.value)} className="w-full rounded-lg border border-blue-300/30 bg-blue-100/10 px-3 py-2 text-white placeholder:text-blue-100/60" placeholder="Shelf B-3" />
                                    </Field>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="flex items-center gap-3 rounded-lg border border-blue-300/30 bg-blue-100/10 px-3 py-2 text-sm text-blue-100">
                                        <input
                                            type="checkbox"
                                            checked={Boolean(form.data.is_reserved)}
                                            onChange={(event) => form.setData('is_reserved', event.target.checked)}
                                            className="h-4 w-4 rounded border-blue-200 bg-transparent text-blue-600"
                                        />
                                        Mark as reserved / pending hold
                                    </label>
                                </div>
                                <div className="md:col-span-2 flex justify-end gap-3 pt-2">
                                    <Button type="button" variant="outline" className="border-blue-200 bg-transparent text-white hover:bg-blue-900/50" onClick={cancelEditing}>Cancel</Button>
                                    <Button type="submit" className="bg-white text-[#123979] hover:bg-slate-100">{editing ? 'Save changes' : 'Add book'}</Button>
                                </div>
                            </form>
                        </section>
                    )}
                </div>
            </div>
        </>
    );
}

function Summary({ label, value, tone }: { label: string; value: number; tone: string }) {
    const tones: Record<string, string> = {
        blue: 'bg-blue-100 text-blue-600 ring-blue-200',
        green: 'bg-emerald-100 text-emerald-600 ring-emerald-200',
        violet: 'bg-violet-100 text-violet-600 ring-violet-200',
    };

    return (
        <div className="rounded-2xl border border-white bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-600">{label}</p>
            <div className="mt-4 flex items-center justify-between">
                <p className="text-4xl font-semibold tracking-tight">{value}</p>
                <span className={`flex size-12 items-center justify-center rounded-full ring-1 ${tones[tone]}`}>
                    <BookOpen className="size-6" />
                </span>
            </div>
        </div>
    );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
        <label className="block text-sm">
            <span className="mb-2 block font-medium text-blue-100">{label}</span>
            {children}
            {error && <span className="mt-1 block text-xs text-red-200">{error}</span>}
        </label>
    );
}

CatalogPage.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Catalog', href: '/catalog' },
    ],
};
