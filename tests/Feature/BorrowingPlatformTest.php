<?php

use App\Models\Book;
use App\Models\Loan;
use App\Models\Reservation;
use App\Models\User;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->withoutVite();
});

function borrowingMember(): User
{
    $permissions = collect(['borrow books', 'view library member dashboard'])
        ->map(fn (string $name) => Permission::findOrCreate($name));
    $role = Role::findOrCreate('member');
    $role->givePermissionTo($permissions);

    $member = User::factory()->create();
    $member->assignRole($role);

    return $member;
}

function platformSuperAdmin(): User
{
    $staff = User::factory()->create();
    $staff->assignRole(Role::findOrCreate('super-admin'));

    return $staff;
}

function borrowingBook(array $attributes = []): Book
{
    return Book::create($attributes + [
        'title' => 'The Library Book',
        'author' => 'A. Reader',
        'isbn' => fake()->unique()->isbn13(),
    ]);
}

test('members can browse the catalog and place a borrowing request', function () {
    $member = borrowingMember();
    $book = borrowingBook();

    $this->actingAs($member)
        ->get(route('borrow.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('borrow')
            ->has('books', 1)
            ->where('books.0.title', $book->title)
            ->where('books.0.can_request', true));

    $this->post(route('borrow.store'), ['book_id' => $book->id])
        ->assertRedirect(route('library.member'));

    expect(Reservation::query()->where('book_id', $book->id)->where('user_id', $member->id)->first())
        ->status->toBe('pending');
    expect($book->fresh()->is_reserved)->toBeTrue();
});

test('users, members, and students can request books', function () {
    app(\Database\Seeders\LibraryAccessSeeder::class)->run();
    $book = borrowingBook();

    foreach (['user', 'member', 'student'] as $roleName) {
        $borrower = User::factory()->create();
        $borrower->assignRole(Role::findByName($roleName));

        $this->actingAs($borrower)
            ->get(route('borrow.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('borrow')
                ->where('books.0.can_request', true));

        $this->post(route('borrow.store'), ['book_id' => $book->id])
            ->assertRedirect(route('library.member'));

        expect(Reservation::query()
            ->where('book_id', $book->id)
            ->where('user_id', $borrower->id)
            ->value('status'))->toBe('pending');

        Reservation::query()->where('book_id', $book->id)->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
        ]);
    }
});

test('members see a personalized borrowing platform with accurate available capacity', function () {
    $member = borrowingMember();
    $checkedOutBook = borrowingBook(['title' => 'Currently checked out']);
    $availableBook = borrowingBook(['title' => 'Available title']);
    $heldBook = borrowingBook(['title' => 'On hold']);

    Loan::create([
        'book_id' => $checkedOutBook->id,
        'user_id' => $member->id,
        'member_number' => $member->member_id,
        'issued_at' => now()->toDateString(),
        'due_at' => now()->addDays(14)->toDateString(),
        'status' => 'active',
    ]);
    Reservation::create([
        'book_id' => $heldBook->id,
        'user_id' => $member->id,
        'status' => 'pending',
        'requested_at' => now(),
    ]);

    $this->actingAs($member)
        ->get(route('borrow.platform'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('borrowing-platform')
            ->where('member.name', $member->name)
            ->where('stats.availableBooks', 1)
            ->where('stats.checkedOut', 1)
            ->where('stats.activeRequests', 1)
            ->where('stats.remainingBorrowingSlots', 1)
            ->where('recentLoans.0.title', $checkedOutBook->title)
            ->where('recentRequests.0.title', $heldBook->title));
});

test('members can see only their own checkout and request history', function () {
    $member = borrowingMember();
    $otherMember = borrowingMember();
    $ownBook = borrowingBook(['title' => 'My past checkout']);
    $otherBook = borrowingBook(['title' => 'Another member checkout']);
    $ownRequestBook = borrowingBook(['title' => 'My cancelled request']);
    $otherRequestBook = borrowingBook(['title' => 'Another member request']);

    Loan::create([
        'book_id' => $ownBook->id,
        'user_id' => $member->id,
        'member_number' => $member->member_id,
        'issued_at' => now()->subDays(30)->toDateString(),
        'due_at' => now()->subDays(16)->toDateString(),
        'returned_at' => now()->subDays(20)->toDateString(),
        'status' => 'returned',
    ]);
    Loan::create([
        'book_id' => $otherBook->id,
        'user_id' => $otherMember->id,
        'member_number' => $otherMember->member_id,
        'issued_at' => now()->toDateString(),
        'due_at' => now()->addDays(14)->toDateString(),
        'status' => 'active',
    ]);
    Reservation::create([
        'book_id' => $ownRequestBook->id,
        'user_id' => $member->id,
        'status' => 'cancelled',
        'requested_at' => now()->subDay(),
        'cancelled_at' => now(),
    ]);
    Reservation::create([
        'book_id' => $otherRequestBook->id,
        'user_id' => $otherMember->id,
        'status' => 'pending',
        'requested_at' => now(),
    ]);

    $this->actingAs($member)
        ->get(route('borrow.history'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('borrow-history')
            ->has('loans', 1)
            ->where('loans.0.title', $ownBook->title)
            ->where('loans.0.status', 'Returned')
            ->has('requests', 1)
            ->where('requests.0.title', $ownRequestBook->title)
            ->where('requests.0.status', 'cancelled'));
});

test('the member dashboard shows the signed-in members real loans and requests', function () {
    $member = borrowingMember();
    $book = borrowingBook();
    Loan::create([
        'book_id' => $book->id,
        'user_id' => $member->id,
        'member_number' => $member->member_id,
        'issued_at' => now()->toDateString(),
        'due_at' => now()->addDays(14)->toDateString(),
        'status' => 'active',
    ]);
    $requestedBook = borrowingBook(['title' => 'Requested title']);
    Reservation::create([
        'book_id' => $requestedBook->id,
        'user_id' => $member->id,
        'status' => 'pending',
        'requested_at' => now(),
    ]);

    $this->actingAs($member)
        ->get(route('library.member'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('library/member-dashboard')
            ->where('stats.booksCheckedOut', 1)
            ->where('stats.borrowLimit', $member->borrow_limit)
            ->where('requests.0.title', 'Requested title')
            ->where('books.0.title', $book->title));
});

test('members cannot request books when their membership is inactive or limit is reached', function () {
    $member = borrowingMember();
    $book = borrowingBook();
    $member->update(['membership_status' => 'suspended']);

    $this->actingAs($member)
        ->from(route('borrow.index'))
        ->post(route('borrow.store'), ['book_id' => $book->id])
        ->assertSessionHasErrors('book_id');

    $member->update(['membership_status' => 'active', 'borrow_limit' => 1]);
    Loan::create([
        'book_id' => borrowingBook()->id,
        'user_id' => $member->id,
        'member_number' => $member->member_id,
        'issued_at' => now()->toDateString(),
        'due_at' => now()->addDays(14)->toDateString(),
        'status' => 'active',
    ]);

    $this->from(route('borrow.index'))
        ->post(route('borrow.store'), ['book_id' => $book->id])
        ->assertSessionHasErrors('book_id');
});

test('a member can cancel only their own active request', function () {
    $member = borrowingMember();
    $otherMember = borrowingMember();
    $book = borrowingBook();
    $reservation = Reservation::create([
        'book_id' => $book->id,
        'user_id' => $otherMember->id,
        'status' => 'pending',
        'requested_at' => now(),
    ]);

    $this->actingAs($member)
        ->post(route('borrow.cancel', $reservation))
        ->assertForbidden();

    $reservation->update(['user_id' => $member->id]);

    $this->post(route('borrow.cancel', $reservation))
        ->assertRedirect(route('library.member'));

    expect($reservation->fresh()->status)->toBe('cancelled');
    expect($book->fresh()->is_reserved)->toBeFalse();
});

test('super-admins can approve a request and check the requested book out to its member', function () {
    $member = borrowingMember();
    $staff = platformSuperAdmin();
    $book = borrowingBook();
    $this->actingAs($member)->post(route('borrow.store'), ['book_id' => $book->id]);

    $reservation = Reservation::query()->where('book_id', $book->id)->firstOrFail();

    $this->actingAs($staff)
        ->post(route('reservations.fulfill', $reservation))
        ->assertRedirect(route('reservations'));

    expect($reservation->fresh()->status)->toBe('reserved');

    $this->post(route('loans.store'), [
        'book_id' => $book->id,
        'user_id' => $member->id,
    ])->assertRedirect(route('loans'));

    expect(Loan::query()->where('book_id', $book->id)->where('user_id', $member->id)->exists())->toBeTrue();
    expect($reservation->fresh()->status)->toBe('fulfilled');
    expect($book->fresh()->is_reserved)->toBeFalse();
});
