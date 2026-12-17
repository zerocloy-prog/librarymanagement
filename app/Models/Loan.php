<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Loan extends Model
{
    protected $fillable = [
        'book_id',
        'user_id',
        'member_number',
        'issued_at',
        'due_at',
        'returned_at',
        'status',
        'renewal_count',
    ];

    protected $casts = [
        'issued_at' => 'date',
        'due_at' => 'date',
        'returned_at' => 'date',
        'renewal_count' => 'integer',
    ];

    public function book(): BelongsTo
    {
        return $this->belongsTo(Book::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function isOverdue(): bool
    {
        if (! is_null($this->returned_at)) {
            return false;
        }

        return $this->due_at instanceof CarbonInterface
            && $this->due_at->isPast();
    }

    public function statusLabel(): string
    {
        if (! is_null($this->returned_at)) {
            return 'Returned';
        }

        if ($this->isOverdue()) {
            return 'Overdue';
        }

        if ($this->renewal_count > 0) {
            return 'Renewed';
        }

        return 'On time';
    }

    public function canRenew(): bool
    {
        return is_null($this->returned_at) && $this->renewal_count < 1;
    }
}
