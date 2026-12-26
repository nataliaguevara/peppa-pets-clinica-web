<?php

namespace App\Http\Controllers;

use App\Models\Vaccination;
use Inertia\Inertia;
use Inertia\Response;

class FollowUpController extends Controller
{
    public function __invoke(): Response
    {
        $vaccinations = Vaccination::query()
            ->with(['pet:id,user_id,name,species', 'pet.owner:id,name', 'veterinarian:id,name'])
            ->whereNotNull('next_due_at')
            ->whereDate('next_due_at', '>=', today()->subMonths(3))
            ->whereDate('next_due_at', '<=', today()->addDays(30))
            ->orderBy('next_due_at')
            ->get()
            ->map(fn (Vaccination $vaccination) => [
                'id' => $vaccination->id,
                'pet_id' => $vaccination->pet_id,
                'pet_name' => $vaccination->pet->name,
                'species' => $vaccination->pet->species,
                'vaccine_name' => $vaccination->vaccine_name,
                'next_due_at' => $vaccination->next_due_at?->toDateString(),
                'owner_name' => $vaccination->pet->owner?->name,
                'veterinarian' => $vaccination->veterinarian?->name,
                'status' => $vaccination->next_due_at->isToday() ? 'Vence hoy' : ($vaccination->next_due_at->isPast() ? 'Vencido' : 'Próximo'),
            ]);

        return Inertia::render('follow-ups/index', ['followUps' => $vaccinations]);
    }
}
