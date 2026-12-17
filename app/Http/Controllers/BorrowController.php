<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Loan;
use App\Models\Reservation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class BorrowController extends Controller
{
    public function platform(): Response
    {
        $user = auth()->user();
        abort_unless($user, 403);

        $activeLoans = Loan::query()
            ->with('book')
            ->where('user_id', $user->id)
            ->whereNull('returned_at')
            ->latest('issued_at')
            ->get();
        $activeReservations = Reservation::query()
            ->with('book')
            ->where('user_id', $user->id)
            ->whereIn('status', ['pending', 'reserved'])
            ->latest('requested_at')
            ->get();
        $activeBookIds = Loan::query()->whereNull('returned_at')->pluck('book_id')->all();
        $reservedBookIds = Reservation::query()
            ->whereIn('status', ['pending', 'reserved'])
            ->pluck('book_id')
            ->all();
        $borrowLimit = $user->borrow_limit ?? 3;
        $remaining = max(0, $borrowLimit - $activeLoans->count() - $activeReservations->count());
        $membershipStatus = $user->membership_status ?? 'active';

        return Inertia::render('borrowing-platform', [
            'member' => [
                'name' => $user->name,
                'member_id' => $user->member_id,
                'membership_status' => $membershipStatus,
            ],
            'stats' => [
                'availableBooks' => Book::query()
                    ->whereNotIn('id', $activeBookIds)
                    ->whereNotIn('id', $reservedBookIds)
                    ->count(),
                'checkedOut' => $activeLoans->count(),
                'activeRequests' => $activeReservations->count(),
                'remainingBorrowingSlots' => $remaining,
                'borrowLimit' => $borrowLimit,
            ],
            'recentLoans' => $activeLoans->take(3)->map(fn (Loan $loan) => [
                'id' => $loan->id,
                'title' => $loan->book?->title ?? 'Unknown title',
                'due_at' => $loan->due_at?->format('M d, Y'),
                'overdue' => $loan->isOverdue(),
            ])->values(),
            'recentRequests' => $activeReservations->take(3)->map(fn (Reservation $reservation) => [
                'id' => $reservation->id,
                'title' => $reservation->book?->title ?? 'Unknown title',
                'status' => $reservation->status,
            ])->values(),
        ]);
    }

    public function index(): Response
    {
        $user = auth()->user();
        abort_unless($user, 403);

        $activeLoans = Loan::query()->whereNull('returned_at')->pluck('book_id')->all();
        $activeReservations = Reservation::query()
            ->whereIn('status', ['pending', 'reserved'])
            ->get(['book_id', 'user_id', 'status']);
        $ownReservations = $activeReservations->where('user_id', $user->id)->keyBy('book_id');
        $reservedBookIds = $activeReservations->pluck('book_id')->all();
        $requestCount = $activeReservations->where('user_id', $user->id)->count();
        $activeLoanCount = Loan::query()->where('user_id', $user->id)->whereNull('returned_at')->count();
        $canRequest = ($user->membership_status ?? 'active') === 'active'
            && ($activeLoanCount + $requestCount) < ($user->borrow_limit ?? 3);

        return Inertia::render('borrow', [
            'books' => Book::query()->orderBy('title')->get()->map(fn (Book $book) => [
                'id' => $book->id,
                'title' => $book->title,
                'author' => $book->author,
                'genre' => $book->genre,
                'year' => $book->year,
                'shelf_location' => $book->shelf_location,
                'on_loan' => in_array($book->id, $activeLoans, true),
                'has_active_hold' => in_array($book->id, $reservedBookIds, true),
                'request_status' => $ownReservations->get($book->id)?->status,
                'can_request' => $canRequest && ! in_array($book->id, $reservedBookIds, true),
            ]),
            'canRequest' => $canRequest,
            'disabledReason' => ($user->membership_status ?? 'active') !== 'active'
                ? 'Your membership is not active. Please contact the library.'
                : (($activeLoanCount + $requestCount) >= ($user->borrow_limit ?? 3)
                    ? 'You have reached your borrowing limit.'
                    : null),
        ]);
    }

    public function history(): Response
    {
        $user = auth()->user();
        abort_unless($user, 403);

        return Inertia::render('borrow-history', [
            'loans' => Loan::query()
                ->with('book')
                ->where('user_id', $user->id)
                ->latest('issued_at')
                ->get()
                ->map(fn (Loan $loan) => [
                    'id' => $loan->id,
                    'title' => $loan->book?->title ?? 'Unknown title',
                    'issued_at' => $loan->issued_at?->format('M d, Y'),
                    'due_at' => $loan->due_at?->format('M d, Y'),
                    'returned_at' => $loan->returned_at?->format('M d, Y'),
                    'status' => $loan->statusLabel(),
                ])
                ->values(),
            'requests' => Reservation::query()
                ->with('book')
                ->where('user_id', $user->id)
                ->latest('requested_at')
                ->get()
                ->map(fn (Reservation $reservation) => [
                    'id' => $reservation->id,
                    'title' => $reservation->book?->title ?? 'Unknown title',
                    'requested_at' => $reservation->requested_at?->format('M d, Y'),
                    'status' => $reservation->status,
                ])
                ->values(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user, 403);

        $validated = $request->validate([
            'book_id' => ['required', 'integer', 'exists:books,id'],
        ]);

        DB::transaction(function () use ($user, $validated): void {
            $book = Book::query()->lockForUpdate()->findOrFail($validated['book_id']);
            $lockedUser = $user->newQuery()->lockForUpdate()->findOrFail($user->id);
            $activeLoans = Loan::query()->where('user_id', $lockedUser->id)->whereNull('returned_at')->count();
            $activeReservations = Reservation::query()
                ->where('user_id', $lockedUser->id)
                ->whereIn('status', ['pending', 'reserved'])
                ->count();

            if (($lockedUser->membership_status ?? 'active') !== 'active') {
                throw ValidationException::withMessages([
                    'book_id' => 'Your membership is not active. Please contact the library.',
                ]);
            }

            if ($activeLoans + $activeReservations >= ($lockedUser->borrow_limit ?? 3)) {
                throw ValidationException::withMessages([
                    'book_id' => 'You have reached your borrowing limit.',
                ]);
            }

            if (Reservation::query()
                ->where('book_id', $book->id)
                ->whereIn('status', ['pending', 'reserved'])
                ->exists()) {
                throw ValidationException::withMessages([
                    'book_id' => 'This title already has an active hold.',
                ]);
            }

            Reservation::create([
                'book_id' => $book->id,
                'user_id' => $lockedUser->id,
                'status' => 'pending',
                'requested_at' => now(),
            ]);

            $book->update(['is_reserved' => true]);
        });

        return to_route('library.member')->with('success', 'Your borrowing request was sent to the library.');
    }

    public function cancel(Reservation $reservation): RedirectResponse
    {
        abort_unless($reservation->user_id === auth()->id(), 403);

        if (! $reservation->isActive()) {
            return to_route('library.member')->with('error', 'This request is no longer active.');
        }

        DB::transaction(function () use ($reservation): void {
            $reservation->update([
                'status' => 'cancelled',
                'cancelled_at' => now(),
            ]);

            $book = Book::find($reservation->book_id);
            if ($book) {
                $book->update([
                    'is_reserved' => Reservation::query()
                        ->where('book_id', $book->id)
                        ->whereIn('status', ['pending', 'reserved'])
                        ->exists(),
                ]);
            }
        });

        return to_route('library.member')->with('success', 'Your borrowing request was cancelled.');
    }
}
