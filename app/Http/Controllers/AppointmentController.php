<?php

namespace App\Http\Controllers;

use App\Enums\AppointmentStatus;
use App\Enums\UserRole;
use App\Models\Appointment;
use App\Models\Service;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use App\Mail\AppointmentUpdated;
use Throwable;
use Inertia\Inertia;
use Inertia\Response;

class AppointmentController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isStaff = $user->hasRole(UserRole::Admin, UserRole::Staff);

        return Inertia::render('appointments/index', [
            'appointments' => Appointment::query()
                ->with(['client:id,name,email', 'pet:id,name,species', 'service:id,name,duration_minutes', 'veterinarian:id,name'])
                ->when(! $isStaff, fn ($query) => $query->where('user_id', $user->id))
                ->orderByDesc('starts_at')
                ->limit(100)
                ->get(),
            'pets' => $isStaff ? [] : $user->pets()->orderBy('name')->get(['id', 'name', 'species']),
            'services' => Service::query()->where('active', true)->orderBy('name')->get(['id', 'name', 'duration_minutes', 'price']),
            'veterinarians' => $isStaff
                ? User::query()->whereIn('role', [UserRole::Admin->value, UserRole::Staff->value])->orderBy('name')->get(['id', 'name'])
                : [],
            'canManage' => $isStaff,
            'openingHours' => config('vetapp.opening_hours'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user->role === UserRole::Client, 403);

        $data = $request->validate([
            'pet_id' => ['required', Rule::exists('pets', 'id')->where('user_id', $user->id)],
            'service_id' => ['required', Rule::exists('services', 'id')->where('active', true)],
            'starts_at' => ['required', 'date', 'after:now'],
            'reason' => ['nullable', 'string', 'max:1000'],
        ]);

        $service = Service::query()->findOrFail($data['service_id']);
        $startsAt = CarbonImmutable::parse($data['starts_at'], config('app.timezone'));
        $endsAt = $startsAt->addMinutes($service->duration_minutes);
        $this->ensureWithinOpeningHours($startsAt, $endsAt);
        $this->ensureSlotIsAvailable($startsAt, $endsAt);

        $user->appointments()->create([
            'pet_id' => $data['pet_id'],
            'service_id' => $service->id,
            'starts_at' => $startsAt,
            'duration_minutes' => $service->duration_minutes,
            'reason' => $data['reason'] ?? null,
            'status' => AppointmentStatus::Pending,
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Solicitud enviada. La clínica confirmará el horario.']);

        return to_route('appointments.index');
    }

    public function updateStatus(Request $request, Appointment $appointment): RedirectResponse
    {
        abort_unless($request->user()->hasRole(UserRole::Admin, UserRole::Staff), 403);

        $data = $request->validate([
            'status' => ['required', Rule::enum(AppointmentStatus::class)],
            'veterinarian_id' => ['nullable', Rule::exists('users', 'id')->where(fn ($query) => $query->whereIn('role', [UserRole::Admin->value, UserRole::Staff->value]))],
            'notes' => ['nullable', 'string', 'max:4000'],
        ]);

        $appointment->load(['client', 'pet', 'service']);
        $appointment->update($data);

        $message = 'Cita actualizada correctamente.';

        if ($appointment->wasChanged(['status', 'notes'])) {
            $recipients = collect([$appointment->client])
                ->merge(User::query()->where('role', UserRole::Admin->value)->get())
                ->unique('id');

            $deliveryFailed = false;

            foreach ($recipients as $recipient) {
                try {
                    Mail::to($recipient->email)->send(new AppointmentUpdated($appointment, $recipient->name));
                } catch (Throwable $exception) {
                    $deliveryFailed = true;
                    Log::error('No se pudo enviar el aviso de actualización de cita.', [
                        'appointment_id' => $appointment->id,
                        'recipient_id' => $recipient->id,
                        'exception' => $exception->getMessage(),
                    ]);
                }
            }

            $message = $deliveryFailed
                ? 'La cita se actualizó, pero no se pudo entregar uno o más correos. Revisa el registro de Laravel.'
                : (config('mail.default') === 'log'
                    ? 'La cita se actualizó. Los avisos quedaron registrados en laravel.log; configura Gmail SMTP para que lleguen a las bandejas.'
                    : 'La cita se actualizó y se notificó al cliente y al administrador por correo.');
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => $message]);

        return to_route('appointments.index');
    }

    private function ensureWithinOpeningHours(CarbonImmutable $startsAt, CarbonImmutable $endsAt): void
    {
        $key = $startsAt->isSunday() ? 'sunday' : 'weekday';
        $hours = config("vetapp.opening_hours.{$key}");
        $opening = $startsAt->startOfDay()->setTimeFromTimeString($hours['open']);
        $closing = $startsAt->startOfDay()->setTimeFromTimeString($hours['close']);

        if ($startsAt->lt($opening) || $endsAt->gt($closing)) {
            throw ValidationException::withMessages([
                'starts_at' => 'El horario elegido está fuera de atención. Selecciona una hora dentro del horario de la clínica y considera la duración del servicio.',
            ]);
        }
    }

    private function ensureSlotIsAvailable(CarbonImmutable $startsAt, CarbonImmutable $endsAt): void
    {
        $busy = Appointment::query()
            ->whereDate('starts_at', $startsAt->toDateString())
            ->whereIn('status', [AppointmentStatus::Pending, AppointmentStatus::Confirmed, AppointmentStatus::InProgress])
            ->get(['starts_at', 'duration_minutes'])
            ->contains(function (Appointment $appointment) use ($startsAt, $endsAt): bool {
                $existingStart = CarbonImmutable::instance($appointment->starts_at);
                $existingEnd = $existingStart->addMinutes($appointment->duration_minutes);

                return $startsAt->lt($existingEnd) && $endsAt->gt($existingStart);
            });

        if ($busy) {
            throw ValidationException::withMessages([
                'starts_at' => 'Ese horario ya está reservado. Elige otra hora.',
            ]);
        }
    }
}
