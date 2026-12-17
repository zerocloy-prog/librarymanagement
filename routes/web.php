<?php

use App\Http\Controllers\BookController;
use App\Http\Controllers\LibraryDashboardController;
use App\Http\Controllers\LoanController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\RoleController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [LibraryDashboardController::class, 'dashboard'])
        ->name('dashboard');

    Route::inertia('reports', 'reports')->name('reports');
    Route::inertia('resources', 'resources')->name('resources');

    Route::get('catalog', [BookController::class, 'index'])
        ->name('catalog')
        ->middleware('role:super-admin|librarian');
    Route::post('catalog', [BookController::class, 'store'])
        ->name('catalog.store')
        ->middleware('role:super-admin|librarian');
    Route::put('catalog/{book}', [BookController::class, 'update'])
        ->name('catalog.update')
        ->middleware('role:super-admin|librarian');
    Route::delete('catalog/{book}', [BookController::class, 'destroy'])
        ->name('catalog.destroy')
        ->middleware('role:super-admin|librarian');
    Route::patch('catalog/{book}/restore', [BookController::class, 'restore'])
        ->name('catalog.restore')
        ->middleware('role:super-admin|librarian');

    Route::get('members', [MemberController::class, 'index'])
        ->name('members')
        ->middleware('role:super-admin|librarian');
    Route::post('members', [MemberController::class, 'store'])
        ->name('members.store')
        ->middleware('role:super-admin|librarian');
    Route::put('members/{user}', [MemberController::class, 'update'])
        ->name('members.update')
        ->middleware('role:super-admin|librarian');
    Route::delete('members/{user}', [MemberController::class, 'destroy'])
        ->name('members.destroy')
        ->middleware('role:super-admin|librarian');
    Route::patch('members/{user}/restore', [MemberController::class, 'restore'])
        ->name('members.restore')
        ->middleware('role:super-admin|librarian');

    Route::get('loans', [LoanController::class, 'index'])
        ->name('loans')
        ->middleware('role:super-admin|librarian');
    Route::post('loans', [LoanController::class, 'store'])
        ->name('loans.store')
        ->middleware('role:super-admin|librarian');
    Route::post('loans/{loan}/return', [LoanController::class, 'returnBook'])
        ->name('loans.return')
        ->middleware('role:super-admin|librarian');
    Route::post('loans/{loan}/renew', [LoanController::class, 'renew'])
        ->name('loans.renew')
        ->middleware('role:super-admin|librarian');

    Route::get('reservations', [ReservationController::class, 'index'])
        ->name('reservations')
        ->middleware('role:super-admin|librarian');
    Route::post('reservations', [ReservationController::class, 'store'])
        ->name('reservations.store')
        ->middleware('role:super-admin|librarian');
    Route::post('reservations/{reservation}/cancel', [ReservationController::class, 'cancel'])
        ->name('reservations.cancel')
        ->middleware('role:super-admin|librarian');
    Route::post('reservations/{reservation}/fulfill', [ReservationController::class, 'fulfill'])
        ->name('reservations.fulfill')
        ->middleware('role:super-admin|librarian');

    Route::get('users', [UserController::class, 'index'])
        ->name('users.index')
        ->middleware('role:super-admin');
    Route::post('users', [UserController::class, 'store'])
        ->name('users.store')
        ->middleware('role:super-admin');
    Route::put('users/{user}', [UserController::class, 'update'])
        ->name('users.update')
        ->middleware('role:super-admin');
    Route::delete('users/{user}', [UserController::class, 'destroy'])
        ->name('users.destroy')
        ->middleware('role:super-admin');
    Route::patch('users/{user}/restore', [UserController::class, 'restore'])
        ->name('users.restore')
        ->middleware('role:super-admin');
    Route::delete('users/{user}/permanent', [UserController::class, 'forceDelete'])
        ->name('users.force-delete')
        ->middleware('role:super-admin');

    Route::resource('roles', RoleController::class)
        ->only(['index', 'store', 'update', 'destroy'])
        ->middleware('permission:manage roles');

    Route::resource('permissions', PermissionController::class)
        ->only(['index', 'store', 'destroy'])
        ->middleware('permission:manage permissions');
});

require __DIR__.'/library.php';
require __DIR__.'/settings.php';
