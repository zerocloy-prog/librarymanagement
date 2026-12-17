<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class LibraryAccessSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = collect([
            'view library admin dashboard',
            'view library librarian dashboard',
            'view library member dashboard',
            'manage library books',
            'manage library circulation',
            'borrow books',
            'view own loans',
        ])->mapWithKeys(fn (string $name) => [$name => Permission::findOrCreate($name)]);

        $admin = Role::findOrCreate('admin');
        $admin->syncPermissions([
            $permissions['view library admin dashboard'],
            $permissions['manage library books'],
            $permissions['manage library circulation'],
            $permissions['view own loans'],
        ]);

        $librarian = Role::findOrCreate('librarian');
        $librarian->syncPermissions([
            $permissions['view library librarian dashboard'],
            $permissions['manage library books'],
            $permissions['manage library circulation'],
            $permissions['view own loans'],
        ]);

        $member = Role::findOrCreate('member');
        $member->syncPermissions([
            $permissions['view library member dashboard'],
            $permissions['borrow books'],
            $permissions['view own loans'],
        ]);

        $student = Role::findOrCreate('student');
        $student->syncPermissions([
            $permissions['view library member dashboard'],
            $permissions['borrow books'],
            $permissions['view own loans'],
        ]);

        $user = Role::findOrCreate('user');
        $user->givePermissionTo([
            $permissions['view library member dashboard'],
            $permissions['borrow books'],
            $permissions['view own loans'],
        ]);

        $adminUser = User::query()->updateOrCreate(
            ['email' => 'library.admin@example.com'],
            ['name' => 'Library Admin', 'password' => Hash::make('password')],
        );
        $adminUser->syncRoles(['admin']);

        $librarianUser = User::query()->updateOrCreate(
            ['email' => 'library.librarian@example.com'],
            ['name' => 'Library Librarian', 'password' => Hash::make('password')],
        );
        $librarianUser->syncRoles(['librarian']);

        $memberUser = User::query()->updateOrCreate(
            ['email' => 'library.member@example.com'],
            ['name' => 'Library Member', 'password' => Hash::make('password')],
        );
        $memberUser->syncRoles(['member']);
    }
}
