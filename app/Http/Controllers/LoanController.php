<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Loan;
use App\Models\Reservation;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class LoanController extends Controller
{
    public function index(): Response
    {
        abort_unless($this->canViewLoans(), 403);

        return Inertia::render('loans', [
            'loans' => Loan::query()->with(['book', 'user'])->latest('issued_at')->get()->map(fn (Loan $loan) => [
                'id' => $loan->id,
                'book_id' => $loan->book_id,
                'title' => $loan->book?->title ?? 'Unknown title',
                'member' => $loan->user?->name ?? 'Unknown member',
                'member_id' => $loan->user?->member_id ?? '—',
                'due_at' => $loan->due_at?->format('M d, Y'),
                'issued_at' => $loan->issued_at?->format('M d, Y'),
                'returned_at' => $loan->returned_at?->format('M d, Y'),
                'status' => $loan->statusLabel(),
                'renewal_count' => $loan->renewal_count,
                'can_renew' => $loan->canRenew(),
                'can_return' => is_null($loan->returned_at),
            ]),
            'books' => Book::query()->orderBy('title')->get()->map(fn (Book $book) => [
                'id' => $book->id,
                'title' => $book->title,
                'author' => $book->author,
                'shelf_location' => $book->shelf_location,
            ]),
            'members' => User::query()->whereHas('roles', fn ($query) => $query->whereIn('name', ['member', 'student']))->orderBy('name')->get()->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'member_id' => $user->member_id,
                'borrow_limit' => $user->borrow_limit ?? 3,
                'active_loans' => Loan::query()->where('user_id', $user->id)->whereNull('returned_at')->count(),
            ]),
            'can' => [
                'issue' => $this->canManageLoans(),
                'return' => $this->canManageLoans(),
                'renew' => $this->canManageLoans(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($this->canManageLoans(), 403);

        $validated = $request->validate([
            'book_id' => ['required', 'exists:books,id'],
            'user_id' => ['required', 'exists:users,id'],
        ]);

        $user = User::findOrFail($validated['user_id']);

        DB::transaction(function () use ($validated, $user): void {
            $book = Book::query()->lockForUpdate()->findOrFail($validated['book_id']);
            $activeLoans = Loan::query()->where('user_id', $user->id)->whereNull('returned_at')->count();
            $loanLimit = $user->borrow_limit ?? 3;

            if (($user->membership_status ?? 'active') !== 'active') {
                throw ValidationException::withMessages([
                    'user_id' => 'This member does not have an active membership.',
                ]);
            }

            if ($activeLoans >= $loanLimit) {
                throw ValidationException::withMessages([
                    'user_id' => 'This member has reached the maximum borrowing limit.',
                ]);
            }

            $reservation = Reservation::query()
                ->where('book_id', $book->id)
                ->whereIn('status', ['pending', 'reserved'])
                ->lockForUpdate()
                ->first();

            $activeReservations = Reservation::query()
                ->where('user_id', $user->id)
                ->whereIn('status', ['pending', 'reserved'])
                ->count();
            $reservationBeingFulfilled = $reservation
                && $reservation->status === 'reserved'
                && $reservation->user_id === $user->id;

            if ($activeLoans + $activeReservations - (int) $reservationBeingFulfilled >= $loanLimit) {
                throw ValidationException::withMessages([
                    'user_id' => 'This member has reached the maximum borrowing limit.',
                ]);
            }

            if ($reservation && ($reservation->status !== 'reserved' || $reservation->user_id !== $user->id)) {
                throw ValidationException::withMessages([
                    'book_id' => 'This title has an unapproved reservation or is reserved for another member.',
                ]);
            }

            if (Loan::query()->where('book_id', $book->id)->whereNull('returned_at')->exists()) {
                throw ValidationException::withMessages([
                    'book_id' => 'This book is already checked out to another member.',
                ]);
            }

            Loan::create([
                'book_id' => $book->id,
                'user_id' => $user->id,
                'member_number' => $user->member_id,
                'issued_at' => now()->toDateString(),
                'due_at' => now()->addDays(14)->toDateString(),
                'status' => 'active',
                'renewal_count' => 0,
            ]);

            if ($reservation) {
                $reservation->update([
                    'status' => 'fulfilled',
                    'fulfilled_at' => now(),
                ]);
            }

            $book->update([
                'is_reserved' => Reservation::query()
                    ->where('book_id', $book->id)
                    ->whereIn('status', ['pending', 'reserved'])
                    ->exists(),
            ]);
        });

        return to_route('loans')->with('success', 'Book checked out successfully to '.$user->name.'.');
    }

    public function returnBook(Loan $loan): RedirectResponse
    {
        abort_unless($this->canManageLoans(), 403);

        if (is_null($loan->returned_at)) {
            $loan->update([
                'returned_at' => now()->toDateString(),
                'status' => 'returned',
            ]);

            $book = $loan->book;
            if ($book) {
                $book->update([
                    'is_reserved' => Reservation::query()
                        ->where('book_id', $book->id)
                        ->whereIn('status', ['pending', 'reserved'])
                        ->exists(),
                ]);
            }
        }

        return to_route('loans')->with('success', 'Book returned successfully.');
    }

    public function renew(Loan $loan): RedirectResponse
    {
        abort_unless($this->canManageLoans(), 403);

        if (! $loan->canRenew()) {
            return to_route('loans')->with('error', 'This loan cannot be renewed.');
        }

        if ($loan->book && $loan->book->is_reserved) {
            return to_route('loans')->with('error', 'This book has a pending reservation and cannot be renewed.');
        }

        $dueDate = $loan->due_at ?? Carbon::now();

        $loan->update([
            'due_at' => $dueDate->addDays(14)->toDateString(),
            'renewal_count' => $loan->renewal_count + 1,
            'status' => 'renewed',
        ]);

        return to_route('loans')->with('success', 'Loan renewed successfully.');
    }

    protected function canViewLoans(): bool
    {
        return $this->canManageLoans();
    }

    protected function canManageLoans(): bool
    {
        return auth()->user()?->hasAnyRole(['super-admin', 'librarian']) ?? false;
    }
}
