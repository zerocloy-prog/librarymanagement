<?php

use App\Models\User;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();
});

test('basic users cannot access user management even when legacy permissions remain assigned', function () {
    $role = Role::findOrCreate('user');
    $role->givePermissionTo([
        Permission::findOrCreate('view users'),
        Permission::findOrCreate('create users'),
    ]);
    $user = User::factory()->create();
    $user->assignRole($role);

    $this->actingAs($user)
        ->get(route('users.index'))
        ->assertForbidden();

    $this->post(route('users.store'), [
        'name' => 'Another User',
        'email' => 'another@example.com',
        'password' => 'password123',
    ])->assertForbidden();

    expect(User::query()->where('email', 'another@example.com')->exists())->toBeFalse();
});

test('members cannot access staff circulation and user management platforms', function () {
    $role = Role::findOrCreate('member');
    $role->givePermissionTo([
        Permission::findOrCreate('manage library circulation'),
        Permission::findOrCreate('manage library books'),
        Permission::findOrCreate('view users'),
    ]);
    $member = User::factory()->create();
    $member->assignRole($role);

    $this->actingAs($member)
        ->get(route('catalog'))
        ->assertForbidden();

    $this->get(route('members'))
        ->assertForbidden();

    $this->get(route('loans'))
        ->assertForbidden();

    $this->get(route('reservations'))
        ->assertForbidden();

    $this->get(route('users.index'))
        ->assertForbidden();
});

test('students cannot access the staff catalog even if legacy staff permissions are assigned', function () {
    $role = Role::findOrCreate('student');
    $role->givePermissionTo(Permission::findOrCreate('manage library books'));
    $student = User::factory()->create();
    $student->assignRole($role);

    $this->actingAs($student)
        ->get(route('catalog'))
        ->assertForbidden();
});

test('super-admin can access all restored staff platforms', function () {
    $superAdmin = User::factory()->create();
    $superAdmin->assignRole(Role::findOrCreate('super-admin'));

    $this->actingAs($superAdmin)
        ->get(route('catalog'))
        ->assertOk();

    $this->get(route('members'))->assertOk();
    $this->get(route('loans'))->assertOk();
    $this->get(route('reservations'))->assertOk();
    $this->get(route('users.index'))->assertOk();
});

test('librarians can access their library platforms but not user management', function () {
    $role = Role::findOrCreate('librarian');
    $role->givePermissionTo([
        Permission::findOrCreate('view library librarian dashboard'),
        Permission::findOrCreate('manage library books'),
        Permission::findOrCreate('manage library circulation'),
    ]);
    $librarian = User::factory()->create();
    $librarian->assignRole($role);

    $this->actingAs($librarian)
        ->get(route('library.librarian'))
        ->assertOk();

    $this->get(route('catalog'))->assertOk();
    $this->get(route('members'))->assertOk();
    $this->get(route('loans'))->assertOk();
    $this->get(route('reservations'))->assertOk();
    $this->get(route('users.index'))->assertForbidden();
});

test('admin role cannot access restored staff platforms', function () {
    $admin = User::factory()->create();
    $adminRole = Role::findOrCreate('admin');
    $adminRole->givePermissionTo([
        Permission::findOrCreate('manage library books'),
        Permission::findOrCreate('manage library circulation'),
        Permission::findOrCreate('view users'),
    ]);
    $admin->assignRole($adminRole);

    $this->actingAs($admin)
        ->get(route('catalog'))
        ->assertForbidden();

    $this->get(route('members'))->assertForbidden();
    $this->get(route('loans'))->assertForbidden();
    $this->get(route('reservations'))->assertForbidden();
    $this->get(route('users.index'))->assertForbidden();
});
