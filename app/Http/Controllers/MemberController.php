<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class MemberController extends Controller
{
    public function index(): Response
    {
        abort_unless($this->canManageMembers(), 403);

        return Inertia::render('members', [
            'members' => User::query()
                ->whereHas('roles', fn ($query) => $query->whereIn('name', ['member', 'student']))
                ->with('roles')
                ->latest()
                ->get()
                ->map(fn (User $user) => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'member_id' => $user->member_id,
                    'borrow_limit' => $user->borrow_limit ?? 3,
                    'membership_status' => $user->membership_status ?? 'active',
                    'joined_at' => $user->joined_at?->format('M d, Y'),
                    'role' => $user->getRoleNames()->first() ?? 'member',
                ]),
            'can' => [
                'create' => $this->canManageMembers(),
                'edit' => $this->canManageMembers(),
                'delete' => $this->canManageMembers(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($this->canManageMembers(), 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'borrow_limit' => ['nullable', 'integer', 'min:1', 'max:12'],
            'role' => ['required', Rule::in(['member', 'student'])],
            'membership_status' => ['nullable', Rule::in(['active', 'suspended', 'expired'])],
        ]);

        $member = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => bcrypt('password'),
            'borrow_limit' => $validated['borrow_limit'] ?? 3,
            'membership_status' => $validated['membership_status'] ?? 'active',
        ]);

        $member->syncRoles([$validated['role']]);

        return to_route('members')->with('success', 'Member added successfully.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        abort_unless($this->canManageMembers(), 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'borrow_limit' => ['nullable', 'integer', 'min:1', 'max:12'],
            'role' => ['required', Rule::in(['member', 'student'])],
            'membership_status' => ['nullable', Rule::in(['active', 'suspended', 'expired'])],
        ]);

        $user->update([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'borrow_limit' => $validated['borrow_limit'] ?? $user->borrow_limit ?? 3,
            'membership_status' => $validated['membership_status'] ?? $user->membership_status ?? 'active',
        ]);

        $user->syncRoles([$validated['role']]);

        return to_route('members')->with('success', 'Member updated successfully.');
    }

    public function destroy(User $user): RedirectResponse
    {
        abort_unless($this->canManageMembers(), 403);

        if (request()->boolean('hard')) {
            $user->forceDelete();
            $message = 'Member permanently deleted.';
        } else {
            $user->delete();
            $message = 'Member archived successfully.';
        }

        return to_route('members')->with('success', $message);
    }

    public function restore(int $user): RedirectResponse
    {
        abort_unless($this->canManageMembers(), 403);

        User::onlyTrashed()->findOrFail($user)->restore();

        return to_route('members')->with('success', 'Member restored successfully.');
    }

    protected function canManageMembers(): bool
    {
        return auth()->user()?->hasAnyRole(['super-admin', 'librarian']) ?? false;
    }
}
