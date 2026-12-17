<?php

use App\Models\User;
use App\Models\Book;
use App\Models\Loan;
use Spatie\Permission\Models\Role;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
});

test('dashboard shows current library counts and recent patrons', function () {
    $memberRole = Role::findOrCreate('member');
    $studentRole = Role::findOrCreate('student');
    $librarianRole = Role::findOrCreate('librarian');

    $member = User::factory()->create(['name' => 'Dashboard Member']);
    $member->assignRole($memberRole);
    $student = User::factory()->create(['name' => 'Dashboard Student']);
    $student->assignRole($studentRole);
    $librarian = User::factory()->create(['name' => 'Dashboard Librarian']);
    $librarian->assignRole($librarianRole);
    $book = Book::create([
        'title' => 'Dashboard Test Book',
        'author' => 'A. Reader',
        'isbn' => fake()->unique()->isbn13(),
    ]);
    Loan::create([
        'book_id' => $book->id,
        'user_id' => $member->id,
        'member_number' => $member->member_id,
        'issued_at' => now()->subDays(20)->toDateString(),
        'due_at' => now()->subDays(6)->toDateString(),
        'status' => 'active',
    ]);

    $this->actingAs($member)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->where('stats.books', 1)
            ->where('stats.members', 2)
            ->where('stats.checkedOut', 1)
            ->where('stats.overdue', 1)
            ->has('recentUsers', 2));
});
