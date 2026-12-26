<?php

use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\ClinicController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FollowUpController;
use App\Http\Controllers\PetController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SaleController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\TeamController;
use App\Models\Service;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    try {
        $services = Service::query()
            ->where('active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'description', 'duration_minutes', 'price']);
    } catch (QueryException $exception) {
        report($exception);
        $services = collect();
    }

    if ($services->isEmpty()) {
        $services = collect(config('vetapp.clinic.services', []))
            ->map(fn (string $name, int $index) => [
                'id' => 'configured-'.$index,
                'name' => $name,
                'description' => null,
                'duration_minutes' => null,
                'price' => null,
            ]);
    }

    return Inertia::render('welcome', [
        'clinic' => config('vetapp.clinic'),
        'openingHours' => config('vetapp.opening_hours'),
        'services' => $services,
    ]);
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('pets', [PetController::class, 'index'])->name('pets.index');
    Route::post('pets', [PetController::class, 'store'])->name('pets.store');
    Route::get('pets/{pet}', [PetController::class, 'show'])->name('pets.show');
    Route::patch('pets/{pet}/medical-profile', [PetController::class, 'updateMedicalProfile'])
        ->middleware('role:admin,staff')
        ->name('pets.medical-profile.update');
    Route::post('pets/{pet}/clinical-records', [PetController::class, 'storeClinicalRecord'])
        ->middleware('role:admin,staff')
        ->name('pets.clinical-records.store');
    Route::post('pets/{pet}/vaccinations', [PetController::class, 'storeVaccination'])
        ->middleware('role:admin,staff')
        ->name('pets.vaccinations.store');
    Route::get('appointments', [AppointmentController::class, 'index'])->name('appointments.index');
    Route::get('follow-ups', FollowUpController::class)->middleware('role:admin,staff')->name('follow-ups.index');
    Route::post('appointments', [AppointmentController::class, 'store'])->name('appointments.store');
    Route::patch('appointments/{appointment}/status', [AppointmentController::class, 'updateStatus'])
        ->middleware('role:admin,staff')
        ->name('appointments.status');
    Route::get('products', [ProductController::class, 'index'])->name('products.index');
    Route::post('products', [ProductController::class, 'store'])->middleware('role:admin')->name('products.store');
    Route::patch('products/{product}', [ProductController::class, 'update'])->middleware('role:admin')->name('products.update');
    Route::patch('products/{product}/stock', [ProductController::class, 'adjustStock'])->middleware('role:admin')->name('products.stock');
    Route::get('sales', [SaleController::class, 'index'])->middleware('role:admin,staff')->name('sales.index');
    Route::post('sales', [SaleController::class, 'store'])->middleware('role:admin,staff')->name('sales.store');
    Route::patch('sales/{sale}/void', [SaleController::class, 'void'])->middleware('role:admin,staff')->name('sales.void');
    Route::get('reports', ReportController::class)->middleware('role:admin')->name('reports.index');
    Route::get('clinic', ClinicController::class)->name('clinic.index');
    Route::get('help', fn () => Inertia::render('help/index'))->name('help.index');
    Route::get('team', [TeamController::class, 'index'])->middleware('role:admin')->name('team.index');
    Route::post('team', [TeamController::class, 'store'])->middleware('role:admin')->name('team.store');
    Route::get('services', [ServiceController::class, 'index'])->middleware('role:admin')->name('services.index');
    Route::post('services', [ServiceController::class, 'store'])->middleware('role:admin')->name('services.store');
    Route::patch('services/{service}', [ServiceController::class, 'update'])->middleware('role:admin')->name('services.update');
});

require __DIR__.'/settings.php';
