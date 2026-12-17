<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Loan;
use App\Models\Reservation;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ReservationController extends Controller
{
    public function index(): Response
    {
        abort_unless($this->canManageReservations(), 403);

        return Inertia::render('reservations', [
            'reservations' => Reservation::query()->with(['book', 'user'])->latest('requested_at')->get()->map(fn (Reservation $reservation) => [
                'id' => $reservation->id,
                'book' => $reservation->book?->title ?? 'Unknown title',
                'member' => $reservation->user?->name ?? 'Unknown member',
                'status' => $reservation->status,
                'requested_at' => $reservation->requested_at?->format('M d, Y'),
            ]),
            'books' => Book::query()->orderBy('title')->get(['id', 'title', 'author']),
            'members' => User::query()
                ->whereHas('roles', fn ($query) => $query->whereIn('name', ['member', 'student']))
                ->orderBy('name')
                ->get(['id', 'name', 'member_id']),
            'can' => [
                'manage' => $this->canManageReservations(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($this->canManageReservations(), 403);

        $validated = $request->validate([
            'book_id' => ['required', 'exists:books,id'],
            'user_id' => ['required', 'exists:users,id'],
        ]);

        $book = Book::findOrFail($validated['book_id']);

        $activeReservation = Reservation::query()
            ->where('book_id', $book->id)
            ->whereIn('status', ['pending', 'reserved'])
            ->exists();

        if ($activeReservation) {
            throw ValidationException::withMessages([
                'book_id' => 'This book already has an active reservation.',
            ]);
        }

        $reservation = Reservation::create([
            'book_id' => $book->id,
            'user_id' => $validated['user_id'],
            'status' => 'pending',
            'requested_at' => now(),
        ]);

        $book->update(['is_reserved' => true]);

        return to_route('reservations')->with('success', 'Reservation placed successfully.');
    }

    public function cancel(Reservation $reservation): RedirectResponse
    {
        abort_unless($this->canManageReservations(), 403);

        if (! $reservation->isActive()) {
            return to_route('reservations')->with('error', 'This reservation is no longer active.');
        }

        $reservation->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
        ]);

        $this->syncBookReservationFlag($reservation->book_id);

        return to_route('reservations')->with('success', 'Reservation cancelled.');
    }

    public function fulfill(Reservation $reservation): RedirectResponse
    {
        abort_unless($this->canManageReservations(), 403);

        if (! $reservation->isPending()) {
            return to_route('reservations')->with('error', 'Only pending requests can be approved.');
        }

        if (Loan::query()->where('book_id', $reservation->book_id)->whereNull('returned_at')->exists()) {
            return to_route('reservations')->with('error', 'This book must be returned before the request can be marked ready.');
        }

        $reservation->update([
            'status' => 'reserved',
            'reserved_at' => now(),
        ]);

        $this->syncBookReservationFlag($reservation->book_id);

        return to_route('reservations')->with('success', 'Request approved. The book is ready to check out.');
    }

    protected function syncBookReservationFlag(int $bookId): void
    {
        $book = Book::find($bookId);

        if (! $book) {
            return;
        }

        $book->update([
            'is_reserved' => Reservation::query()
                ->where('book_id', $bookId)
                ->whereIn('status', ['pending', 'reserved'])
                ->exists(),
        ]);
    }

    protected function canManageReservations(): bool
    {
        return auth()->user()?->hasAnyRole(['super-admin', 'librarian']) ?? false;
    }
}
