<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $permissions = collect([
            'view dashboard',
            'view users',
            'create users',
            'edit users',
            'delete users',
            'manage roles',
            'manage permissions',
        ])->mapWithKeys(fn (string $name) => [$name => Permission::findOrCreate($name)]);

        $userRole = Role::findOrCreate('user');
        $userRole->syncPermissions([
            $permissions['view dashboard'],
        ]);

        $adminRole = Role::findOrCreate('admin');
        $adminRole->syncPermissions([
            $permissions['view dashboard'],
            $permissions['view users'],
            $permissions['create users'],
            $permissions['edit users'],
        ]);

        $superAdminRole = Role::findOrCreate('super-admin');
        $superAdminRole->syncPermissions($permissions->values());

        $superAdmin = User::query()->updateOrCreate(
            ['email' => 'clarkzantua9@gmail.com'],
            ['name' => 'Super Admin', 'password' => Hash::make('password')],
        );
        $superAdmin->syncRoles(['super-admin']);

        $testUser = User::firstOrCreate(
            ['email' => 'test@example.com'],
            ['name' => 'Test User', 'password' => Hash::make('password')],
        );
        $testUser->syncRoles(['user']);

        $this->call(LibraryAccessSeeder::class);
        $this->call(BookSeeder::class);
    }
}
