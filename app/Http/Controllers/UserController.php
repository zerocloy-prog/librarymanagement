<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    public function index(): Response
    {
        $this->ensureUserManagementAccess();

        return Inertia::render('users/index', [
            'users' => User::query()->latest()->paginate(10)->through(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->getRoleNames()->values(),
                'member_id' => $user->member_id,
                'borrow_limit' => $user->borrow_limit,
                'created_at' => $user->created_at?->format('M d, Y'),
                'can_edit' => auth()->id() === $user->id || auth()->user()->can('edit users')
                    && (auth()->user()->can('delete users') || ! $user->getRoleNames()->contains(fn (string $role) => $this->isSuperAdminRole($role))),
            ]),
            'deletedUsers' => $this->isSuperAdminUser()
                ? User::onlyTrashed()->latest('deleted_at')->get()->map(fn (User $user) => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'deleted_at' => $user->deleted_at?->format('M d, Y'),
                ])
                : [],
            'roles' => Role::query()
                ->orderBy('name')
                ->pluck('name')
                ->when(! auth()->user()->can('edit users'), fn ($roles) => $roles->reject(
                    fn (string $role) => $this->isRestrictedRole($role),
                ))
                ->values(),
            'can' => [
                'create' => auth()->user()->can('create users'),
                'edit' => auth()->user()->can('edit users'),
                'delete' => $this->isSuperAdminUser(),
                'self_edit' => true,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->ensureUserManagementAccess();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'borrow_limit' => ['nullable', 'integer', 'min:1', 'max:12'],
            'roles' => ['array'],
            'roles.*' => ['string', 'exists:roles,name', Rule::notIn($this->restrictedRoles())],
        ]);

        $roles = $validated['roles'] ?? ['user'];
        $isLibraryMember = collect($roles)->intersect(['member', 'student'])->isNotEmpty();
        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'borrow_limit' => $isLibraryMember ? ($validated['borrow_limit'] ?? 3) : null,
        ]);
        $user->syncRoles($roles);

        return to_route('users.index')->with('success', 'User added successfully.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $this->ensureUserManagementAccess();

        abort_unless(
            auth()->id() === $user->id
            || (auth()->user()->can('edit users')
                && (auth()->user()->can('delete users') || ! $user->getRoleNames()->contains(fn (string $role) => $this->isSuperAdminRole($role)))),
            403,
        );

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email,'.$user->id],
            'password' => ['nullable', 'string', 'min:8'],
            'borrow_limit' => ['nullable', 'integer', 'min:1', 'max:12'],
            'roles' => ['array'],
            'roles.*' => ['string', 'exists:roles,name', Rule::notIn($this->restrictedRoles())],
        ]);

        if (blank($validated['password'])) {
            unset($validated['password']);
        }

        if (auth()->id() === $user->id) {
            $validated['roles'] = $user->getRoleNames()->all();
        }

        $roles = $validated['roles'] ?? [];
        if (collect($roles)->intersect(['member', 'student'])->isNotEmpty()) {
            $user->borrow_limit = $validated['borrow_limit'] ?? $user->borrow_limit ?? 3;
            $user->save();
        }

        $user->update($validated);
        $user->syncRoles($roles);

        return to_route('users.index')->with('success', 'User updated successfully.');
    }

    public function destroy(User $user): RedirectResponse
    {
        $this->ensureUserManagementAccess();

        abort_unless($this->isSuperAdminUser(), 403);

        $user->delete();

        return to_route('users.index')->with('success', 'User deleted successfully.');
    }

    public function restore(int $user): RedirectResponse
    {
        $this->ensureUserManagementAccess();

        abort_unless($this->isSuperAdminUser(), 403);

        User::onlyTrashed()->findOrFail($user)->restore();

        return to_route('users.index')->with('success', 'User restored successfully.');
    }

    public function forceDelete(int $user): RedirectResponse
    {
        $this->ensureUserManagementAccess();

        abort_unless($this->isSuperAdminUser(), 403);

        User::onlyTrashed()->findOrFail($user)->forceDelete();

        return to_route('users.index')->with('success', 'User permanently deleted.');
    }

    private function restrictedRoles(): array
    {
        return auth()->user()->can('edit users') ? [] : Role::query()
            ->pluck('name')
            ->filter(fn (string $role) => $this->isRestrictedRole($role))
            ->values()
            ->all();
    }

    private function ensureUserManagementAccess(): void
    {
        abort_unless($this->isSuperAdminUser(), 403);
    }

    private function isRestrictedRole(string $role): bool
    {
        return $this->isSuperAdminRole($role) || str($role)->lower()->replace(['-', ' ', '_'], '')->toString() === 'admin';
    }

    private function isSuperAdminUser(): bool
    {
        return auth()->user()->getRoleNames()->contains(fn (string $role) => $this->isSuperAdminRole($role));
    }

    private function isSuperAdminRole(string $role): bool
    {
        return str($role)->lower()->replace(['-', ' ', '_'], '')->toString() === 'superadmin';
    }
}