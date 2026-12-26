<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'user_id', 'document_type', 'document_number', 'customer_name', 'customer_document_type',
    'customer_document_number', 'payment_method', 'payment_status', 'voided_at', 'void_reason', 'total', 'notes',
])]
class Sale extends Model
{
    protected function casts(): array
    {
        return ['total' => 'decimal:2', 'voided_at' => 'datetime'];
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(SaleItem::class);
    }

    public function inventoryMovements(): HasMany
    {
        return $this->hasMany(InventoryMovement::class);
    }
}
