<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\Appointment;
use App\Models\ClinicalRecord;
use App\Models\Pet;
use App\Models\Product;
use App\Models\User;
use App\Models\Vaccination;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PetController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isStaff = $user->hasRole(UserRole::Admin, UserRole::Staff);

        return Inertia::render('pets/index', [
            'pets' => Pet::query()
                ->with('owner:id,name')
                ->withCount('appointments')
                ->when(! $isStaff, fn ($query) => $query->where('user_id', $user->id))
                ->orderBy('name')
                ->get(),
            'canRegister' => ! $isStaff,
        ]);
    }

    public function show(Request $request, Pet $pet): Response
    {
        $user = $request->user();
        $isStaff = $user->hasRole(UserRole::Admin, UserRole::Staff);
        abort_unless($isStaff, 403);

        $pet->load([
            'owner:id,name,email',
            'appointments' => fn ($query) => $query->with(['service:id,name', 'veterinarian:id,name'])->orderByDesc('starts_at'),
            'clinicalRecords' => fn ($query) => $query->with('veterinarian:id,name')->orderByDesc('recorded_at'),
            'vaccinations' => fn ($query) => $query->with(['veterinarian:id,name', 'product:id,name'])->orderByDesc('administered_at'),
        ]);

        $history = collect()
            ->concat($pet->clinicalRecords->map(fn (ClinicalRecord $record) => [
                'id' => 'consultation-'.$record->id,
                'type' => 'consultation',
                'title' => $record->reason,
                'description' => $record->diagnosis,
                'details' => collect([$record->treatment, $record->notes])->filter()->values(),
                'date' => $record->recorded_at->toIso8601String(),
                'status' => 'Registrada',
                'doctor' => $record->veterinarian?->name,
                'measurements' => collect([
                    $record->weight_kg ? $record->weight_kg.' kg' : null,
                    $record->temperature_c ? $record->temperature_c.' °C' : null,
                    $record->heart_rate_bpm ? $record->heart_rate_bpm.' lpm' : null,
                    $record->respiratory_rate_bpm ? $record->respiratory_rate_bpm.' rpm' : null,
                ])->filter()->values(),
            ]))
            ->concat($pet->vaccinations->map(fn (Vaccination $vaccination) => [
                'id' => 'vaccination-'.$vaccination->id,
                'type' => 'vaccination',
                'title' => $vaccination->vaccine_name,
                'description' => $vaccination->product?->name ? 'Producto: '.$vaccination->product->name : null,
                'details' => collect([
                    $vaccination->lot_number ? 'Lote '.$vaccination->lot_number : null,
                    $vaccination->notes,
                    $vaccination->next_due_at ? 'Refuerzo: '.$vaccination->next_due_at->format('d/m/Y') : null,
                ])->filter()->values(),
                'date' => $vaccination->administered_at->startOfDay()->toIso8601String(),
                'status' => 'Aplicada',
                'doctor' => $vaccination->veterinarian?->name,
                'measurements' => [],
            ]))
            ->concat($pet->appointments->map(fn (Appointment $appointment) => [
                'id' => 'appointment-'.$appointment->id,
                'type' => 'appointment',
                'title' => $appointment->service->name,
                'description' => $appointment->reason,
                'details' => collect([$appointment->notes])->filter()->values(),
                'date' => $appointment->starts_at->toIso8601String(),
                'status' => $appointment->status->label(),
                'doctor' => $appointment->veterinarian?->name,
                'measurements' => [],
            ]))
            ->sortByDesc('date')
            ->values();

        $upcoming = collect();
        foreach ($pet->appointments->filter(fn (Appointment $appointment) =>
            $appointment->starts_at->isFuture()
            && ! in_array($appointment->status->value, ['cancelled', 'completed'], true)
        ) as $appointment) {
            $upcoming->push([
                'id' => 'appointment-'.$appointment->id,
                'type' => 'appointment',
                'title' => $appointment->service->name,
                'date' => $appointment->starts_at->toIso8601String(),
                'doctor' => $appointment->veterinarian?->name,
                'status' => $appointment->status->label(),
            ]);
        }
        foreach ($pet->vaccinations->filter(fn (Vaccination $vaccination) =>
            $vaccination->next_due_at && $vaccination->next_due_at->greaterThanOrEqualTo(today()->subMonths(3))
        ) as $vaccination) {
            $due = $vaccination->next_due_at;
            $status = $due->lt(today()) ? 'Vencida' : ($due->isToday() ? 'Vence hoy' : ($due->isTomorrow() ? 'Mañana' : 'Próxima dosis'));
            $upcoming->push([
                'id' => 'booster-'.$vaccination->id,
                'type' => 'vaccination',
                'title' => 'Refuerzo '.$vaccination->vaccine_name,
                'date' => $due->startOfDay()->toIso8601String(),
                'doctor' => $vaccination->veterinarian?->name,
                'status' => $status,
            ]);
        }
        $upcoming = $upcoming->sortBy('date')->take(6)->values();

        return Inertia::render('pets/show', [
            'pet' => [
                'id' => $pet->id,
                'name' => $pet->name,
                'species' => $pet->species,
                'breed' => $pet->breed,
                'sex' => $pet->sex,
                'birth_date' => $pet->birth_date?->toDateString(),
                'age' => $pet->birth_date ? $pet->birth_date->age : null,
                'is_neutered' => $pet->is_neutered,
                'microchip_number' => $pet->microchip_number,
                'weight_kg' => $pet->weight_kg,
                'allergies' => $pet->allergies,
                'chronic_conditions' => $pet->chronic_conditions,
                'owner' => $pet->owner->only(['id', 'name', 'email']),
            ],
            'history' => $history,
            'upcoming' => $upcoming,
            'clinicalRecords' => $pet->clinicalRecords->map(fn (ClinicalRecord $record) => [
                'id' => $record->id,
                'reason' => $record->reason,
                'diagnosis' => $record->diagnosis,
                'treatment' => $record->treatment,
                'notes' => $record->notes,
                'weight_kg' => $record->weight_kg,
                'temperature_c' => $record->temperature_c,
                'heart_rate_bpm' => $record->heart_rate_bpm,
                'respiratory_rate_bpm' => $record->respiratory_rate_bpm,
                'recorded_at' => $record->recorded_at->toIso8601String(),
                'veterinarian' => $record->veterinarian?->only(['id', 'name']),
            ]),
            'vaccinations' => $pet->vaccinations->map(fn (Vaccination $vaccination) => [
                'id' => $vaccination->id,
                'vaccine_name' => $vaccination->vaccine_name,
                'lot_number' => $vaccination->lot_number,
                'administered_at' => $vaccination->administered_at->toDateString(),
                'next_due_at' => $vaccination->next_due_at?->toDateString(),
                'notes' => $vaccination->notes,
                'product' => $vaccination->product?->only(['id', 'name']),
                'veterinarian' => $vaccination->veterinarian?->only(['id', 'name']),
            ]),
            'appointments' => $pet->appointments->map(fn (Appointment $appointment) => [
                'id' => $appointment->id,
                'starts_at' => $appointment->starts_at->toIso8601String(),
                'status' => $appointment->status->value,
                'status_label' => $appointment->status->label(),
                'reason' => $appointment->reason,
                'service' => $appointment->service->only(['id', 'name']),
                'veterinarian' => $appointment->veterinarian?->only(['id', 'name']),
            ]),
            'doctors' => User::query()->whereIn('role', [UserRole::Admin->value, UserRole::Staff->value])->orderBy('name')->get(['id', 'name']),
            'products' => Product::query()->where('active', true)->orderBy('name')->get(['id', 'name']),
            'canRecord' => $isStaff,
            'defaultDoctorId' => $user->role === UserRole::Staff ? $user->id : null,
        ]);
    }

    public function storeClinicalRecord(Request $request, Pet $pet): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user->hasRole(UserRole::Admin, UserRole::Staff), 403);

        $data = $request->validate([
            'appointment_id' => ['nullable', Rule::exists('appointments', 'id')->where('pet_id', $pet->id)],
            'veterinarian_id' => ['nullable', Rule::exists('users', 'id')->whereIn('role', [UserRole::Admin->value, UserRole::Staff->value])],
            'reason' => ['required', 'string', 'max:160'],
            'diagnosis' => ['nullable', 'string', 'max:4000'],
            'treatment' => ['nullable', 'string', 'max:4000'],
            'notes' => ['nullable', 'string', 'max:4000'],
            'weight_kg' => ['nullable', 'numeric', 'min:0.01', 'max:500'],
            'temperature_c' => ['nullable', 'numeric', 'min:20', 'max:50'],
            'heart_rate_bpm' => ['nullable', 'integer', 'min:1', 'max:500'],
            'respiratory_rate_bpm' => ['nullable', 'integer', 'min:1', 'max:300'],
            'recorded_at' => ['required', 'date', 'before_or_equal:now'],
        ]);

        $data['veterinarian_id'] ??= $user->role === UserRole::Staff ? $user->id : null;
        $record = $pet->clinicalRecords()->create($data);
        if ($record->weight_kg !== null) {
            $pet->update(['weight_kg' => $record->weight_kg]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Consulta agregada a la historia clínica.']);

        return to_route('pets.show', $pet);
    }

    public function storeVaccination(Request $request, Pet $pet): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user->hasRole(UserRole::Admin, UserRole::Staff), 403);

        $data = $request->validate([
            'appointment_id' => ['nullable', Rule::exists('appointments', 'id')->where('pet_id', $pet->id)],
            'veterinarian_id' => ['nullable', Rule::exists('users', 'id')->whereIn('role', [UserRole::Admin->value, UserRole::Staff->value])],
            'product_id' => ['nullable', 'exists:products,id'],
            'vaccine_name' => ['required', 'string', 'max:160'],
            'lot_number' => ['nullable', 'string', 'max:80'],
            'administered_at' => ['required', 'date', 'before_or_equal:today'],
            'next_due_at' => ['nullable', 'date', 'after:administered_at'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $data['veterinarian_id'] ??= $user->role === UserRole::Staff ? $user->id : null;
        $pet->vaccinations()->create($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Vacuna agregada a la historia clínica.']);

        return to_route('pets.show', $pet);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless($request->user()->role === UserRole::Client, 403);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'species' => ['required', Rule::in(['perro', 'gato', 'otro'])],
            'breed' => ['nullable', 'string', 'max:100'],
            'sex' => ['nullable', Rule::in(['macho', 'hembra', 'desconocido'])],
            'birth_date' => ['nullable', 'date', 'before_or_equal:today'],
            'microchip_number' => ['nullable', 'string', 'max:40', 'unique:pets,microchip_number'],
            'is_neutered' => ['nullable', 'boolean'],
            'weight_kg' => ['nullable', 'numeric', 'min:0.01', 'max:500'],
            'allergies' => ['nullable', 'string', 'max:2000'],
            'chronic_conditions' => ['nullable', 'string', 'max:2000'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $request->user()->pets()->create($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Mascota registrada correctamente.']);

        return to_route('pets.index');
    }

    public function updateMedicalProfile(Request $request, Pet $pet): RedirectResponse
    {
        abort_unless($request->user()->hasRole(UserRole::Admin, UserRole::Staff), 403);

        $data = $request->validate([
            'microchip_number' => ['nullable', 'string', 'max:40', Rule::unique('pets', 'microchip_number')->ignore($pet->id)],
            'is_neutered' => ['required', 'boolean'],
            'weight_kg' => ['nullable', 'numeric', 'min:0.01', 'max:500'],
            'allergies' => ['nullable', 'string', 'max:2000'],
            'chronic_conditions' => ['nullable', 'string', 'max:2000'],
        ]);

        $pet->update($data);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Ficha de paciente actualizada.']);

        return to_route('pets.show', $pet);
    }
}
