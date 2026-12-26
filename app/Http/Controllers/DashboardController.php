<?php

namespace App\Http\Controllers;

use App\Enums\AppointmentStatus;
use App\Enums\UserRole;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $isStaff = $user->hasRole(UserRole::Admin, UserRole::Staff);
        $appointments = Appointment::query()
            ->with(['pet:id,name,species', 'service:id,name', 'client:id,name'])
            ->where('starts_at', '>=', now()->startOfDay())
            ->when(! $isStaff, fn ($query) => $query->where('user_id', $user->id))
            ->orderBy('starts_at')
            ->limit(5)
            ->get();

        return Inertia::render('dashboard', [
            'summary' => [
                'pets' => $isStaff ? null : $user->pets()->count(),
                'appointments' => $isStaff
                    ? Appointment::query()->whereDate('starts_at', today())->count()
                    : $user->appointments()->where('starts_at', '>=', now())->count(),
                'pending' => $isStaff
                    ? Appointment::query()->where('status', AppointmentStatus::Pending)->count()
                    : null,
            ],
            'appointments' => $appointments,
        ]);
    }
}
