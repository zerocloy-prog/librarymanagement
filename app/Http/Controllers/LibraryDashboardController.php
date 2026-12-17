<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Loan;
use App\Models\Reservation;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class LibraryDashboardController extends Controller
{
    public function dashboard(): Response
    {
        $patronRoles = ['user', 'member', 'student'];
        $patrons = User::query()
            ->whereHas('roles', fn ($query) => $query->whereIn('name', $patronRoles));

        return Inertia::render('dashboard', [
            'stats' => [
                'books' => Book::query()->count(),
                'members' => (clone $patrons)->where('membership_status', 'active')->count(),
                'checkedOut' => Loan::query()->whereNull('returned_at')->count(),
                'overdue' => Loan::query()
                    ->whereNull('returned_at')
                    ->whereDate('due_at', '<', now()->toDateString())
                    ->count(),
            ],
            'recentUsers' => $patrons
                ->with('roles')
                ->latest()
                ->limit(5)
                ->get()
                ->map(fn (User $user) => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->getRoleNames()->first() ?? 'user',
                    'created_at' => $user->created_at?->format('M d, Y'),
                ]),
        ]);
    }

    public function index(): RedirectResponse
    {
        if (Auth::user()?->hasRole('admin')) {
            return redirect()->route('library.admin');
        }

        if (Auth::user()?->hasRole('librarian')) {
            return redirect()->route('library.librarian');
        }

        return redirect()->route('library.member');
    }

    public function admin(): Response
    {
        abort_unless(Auth::user()?->hasRole('admin'), 403);

        return Inertia::render('library/admin-dashboard', [
            'stats' => [
                'members' => 124,
                'books' => 846,
                'borrowed' => 87,
                'overdue' => 12,
            ],
            'quickActions' => [
                'Manage catalog',
                'Review loans',
                'Approve renewals',
            ],
        ]);
    }

    public function librarian(): Response
    {
        abort_unless(Auth::user()?->hasRole('librarian'), 403);

        return Inertia::render('library/librarian-dashboard', [
            'stats' => [
                'issuedToday' => 18,
                'returnsDue' => 7,
                'holds' => 3,
                'reserved' => 11,
            ],
            'tasks' => [
                'Check overdue notices',
                'Process returns',
                'Update shelf labels',
            ],
        ]);
    }

    public function member(): Response
    {
        abort_unless(Auth::user()?->hasRole(['member', 'student', 'user']) || Auth::user()?->hasRole(['member', 'student']), 403);

        $user = Auth::user();
        $activeLoans = Loan::query()
            ->with('book')
            ->where('user_id', $user->id)
            ->whereNull('returned_at')
            ->latest('issued_at')
            ->get();
        $requests = Reservation::query()
            ->with('book')
            ->where('user_id', $user->id)
            ->whereIn('status', ['pending', 'reserved'])
            ->latest('requested_at')
            ->get();

        return Inertia::render('library/member-dashboard', [
            'stats' => [
                'booksCheckedOut' => $activeLoans->count(),
                'borrowLimit' => $user->borrow_limit ?? 3,
                'overdue' => $activeLoans->filter(fn (Loan $loan) => $loan->isOverdue())->count(),
                'renewalsLeft' => $activeLoans->filter(fn (Loan $loan) => $loan->canRenew())->count(),
            ],
            'books' => $activeLoans->map(fn (Loan $loan) => [
                'id' => $loan->id,
                'title' => $loan->book?->title ?? 'Unknown title',
                'due' => $loan->due_at?->format('M d, Y') ?? '—',
                'status' => $loan->isOverdue()
                    ? 'Overdue'
                    : ($loan->due_at?->lessThanOrEqualTo(now()->addDays(3)) ? 'Due soon' : 'On time'),
            ])->values(),
            'requests' => $requests->map(fn (Reservation $reservation) => [
                'id' => $reservation->id,
                'title' => $reservation->book?->title ?? 'Unknown title',
                'status' => $reservation->status,
                'requested_at' => $reservation->requested_at?->format('M d, Y'),
            ])->values(),
        ]);
    }
}
