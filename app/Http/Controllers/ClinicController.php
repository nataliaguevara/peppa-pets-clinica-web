<?php

namespace App\Http\Controllers;

use App\Models\Service;
use Inertia\Inertia;
use Inertia\Response;

class ClinicController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('clinic/index', [
            'clinic' => [
                'name' => config('vetapp.clinic.name'),
                'address' => config('vetapp.clinic.address'),
                'phone' => config('vetapp.clinic.phone'),
                'emergency' => config('vetapp.clinic.emergency'),
                'openingHours' => config('vetapp.opening_hours'),
                'services' => Service::query()->where('active', true)->orderBy('name')->pluck('name')->all()
                    ?: config('vetapp.clinic.services'),
            ],
        ]);
    }
}
