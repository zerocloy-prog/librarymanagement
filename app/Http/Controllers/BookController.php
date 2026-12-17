<?php

namespace App\Http\Controllers;

use App\Models\Book;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BookController extends Controller
{
    public function index(): Response
    {
        abort_unless($this->canManageBooks(), 403);

        return Inertia::render('catalog', [
            'books' => Book::query()->latest()->get()->map(fn (Book $book) => [
                'id' => $book->id,
                'title' => $book->title,
                'author' => $book->author,
                'isbn' => $book->isbn,
                'publisher' => $book->publisher,
                'year' => $book->year,
                'genre' => $book->genre,
                'shelf_location' => $book->shelf_location,
                'is_reserved' => $book->is_reserved,
                'created_at' => $book->created_at?->format('M d, Y'),
            ]),
            'archivedBooks' => Book::onlyTrashed()->latest('deleted_at')->get()->map(fn (Book $book) => [
                'id' => $book->id,
                'title' => $book->title,
                'author' => $book->author,
                'isbn' => $book->isbn,
                'publisher' => $book->publisher,
                'year' => $book->year,
                'genre' => $book->genre,
                'shelf_location' => $book->shelf_location,
                'is_reserved' => $book->is_reserved,
                'deleted_at' => $book->deleted_at?->format('M d, Y'),
            ]),
            'can' => [
                'create' => $this->canManageBooks(),
                'edit' => $this->canManageBooks(),
                'delete' => $this->canManageBooks(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($this->canManageBooks(), 403);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'author' => ['required', 'string', 'max:255'],
            'isbn' => ['required', 'string', 'max:255', 'unique:books,isbn'],
            'publisher' => ['nullable', 'string', 'max:255'],
            'year' => ['nullable', 'integer', 'min:1000', 'max:2100'],
            'genre' => ['nullable', 'string', 'max:100'],
            'shelf_location' => ['nullable', 'string', 'max:100'],
            'is_reserved' => ['nullable', 'boolean'],
        ]);

        $validated['is_reserved'] = (bool) ($validated['is_reserved'] ?? false);

        Book::create($validated);

        return to_route('catalog')->with('success', 'Book added successfully.');
    }

    public function update(Request $request, Book $book): RedirectResponse
    {
        abort_unless($this->canManageBooks(), 403);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'author' => ['required', 'string', 'max:255'],
            'isbn' => ['required', 'string', 'max:255', Rule::unique('books', 'isbn')->ignore($book->id)],
            'publisher' => ['nullable', 'string', 'max:255'],
            'year' => ['nullable', 'integer', 'min:1000', 'max:2100'],
            'genre' => ['nullable', 'string', 'max:100'],
            'shelf_location' => ['nullable', 'string', 'max:100'],
            'is_reserved' => ['nullable', 'boolean'],
        ]);

        $validated['is_reserved'] = (bool) ($validated['is_reserved'] ?? false);

        $book->update($validated);

        return to_route('catalog')->with('success', 'Book updated successfully.');
    }

    public function destroy(Book $book, Request $request): RedirectResponse
    {
        abort_unless($this->canManageBooks(), 403);

        if ($request->boolean('hard')) {
            $book->forceDelete();
            $message = 'Book permanently deleted.';
        } else {
            $book->delete();
            $message = 'Book archived successfully.';
        }

        return to_route('catalog')->with('success', $message);
    }

    public function restore(int $book): RedirectResponse
    {
        abort_unless($this->canManageBooks(), 403);

        Book::onlyTrashed()->findOrFail($book)->restore();

        return to_route('catalog')->with('success', 'Book restored successfully.');
    }

    private function canManageBooks(): bool
    {
        return auth()->user()?->hasAnyRole(['super-admin', 'librarian']) ?? false;
    }
}
