<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['pet_id', 'appointment_id', 'veterinarian_id', 'reason', 'diagnosis', 'treatment', 'notes', 'weight_kg', 'temperature_c', 'heart_rate_bpm', 'respiratory_rate_bpm', 'recorded_at'])]
class ClinicalRecord extends Model
{
    protected function casts(): array
    {
        return [
            'recorded_at' => 'datetime',
            'weight_kg' => 'decimal:2',
            'temperature_c' => 'decimal:1',
        ];
    }

    public function pet(): BelongsTo
    {
        return $this->belongsTo(Pet::class);
    }

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    public function veterinarian(): BelongsTo
    {
        return $this->belongsTo(User::class, 'veterinarian_id');
    }
}
