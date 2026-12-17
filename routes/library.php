<?php

use App\Http\Controllers\BorrowController;
use App\Http\Controllers\LibraryDashboardController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('library', [LibraryDashboardController::class, 'index'])->name('library.index');
    Route::get('library/admin', [LibraryDashboardController::class, 'admin'])
        ->name('library.admin')
        ->middleware('permission:view library admin dashboard');
    Route::get('library/librarian', [LibraryDashboardController::class, 'librarian'])
        ->name('library.librarian')
        ->middleware('permission:view library librarian dashboard');
    Route::get('library/member', [LibraryDashboardController::class, 'member'])
        ->name('library.member')
        ->middleware('permission:view library member dashboard');

    Route::get('borrow', [BorrowController::class, 'index'])
        ->name('borrow.index')
        ->middleware('permission:borrow books');
    Route::get('borrow/platform', [BorrowController::class, 'platform'])
        ->name('borrow.platform')
        ->middleware('permission:borrow books');
    Route::get('borrow/history', [BorrowController::class, 'history'])
        ->name('borrow.history')
        ->middleware('permission:borrow books');
    Route::post('borrow', [BorrowController::class, 'store'])
        ->name('borrow.store')
        ->middleware('permission:borrow books');
    Route::post('borrow/requests/{reservation}/cancel', [BorrowController::class, 'cancel'])
        ->name('borrow.cancel')
        ->middleware('permission:borrow books');
});
