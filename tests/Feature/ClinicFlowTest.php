<?php

namespace Tests\Feature;

use App\Enums\AppointmentStatus;
use App\Enums\UserRole;
use App\Mail\AppointmentUpdated;
use App\Models\Appointment;
use App\Models\Pet;
use App\Models\Service;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ClinicFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_clients_only_see_their_own_pets(): void
    {
        $client = User::factory()->create(['role' => UserRole::Client]);
        $ownPet = Pet::create(['user_id' => $client->id, 'name' => 'Luna', 'species' => 'gato']);
        Pet::create(['user_id' => User::factory()->create()->id, 'name' => 'Max', 'species' => 'perro']);

        $this->actingAs($client)->get('/pets')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('pets/index')
            ->has('pets', 1)
            ->where('pets.0.id', $ownPet->id));
    }

    public function test_client_can_register_a_pet(): void
    {
        $client = User::factory()->create(['role' => UserRole::Client]);

        $this->actingAs($client)->post('/pets', [
            'name' => 'Milo',
            'species' => 'perro',
            'breed' => 'Mestizo',
        ])->assertRedirect('/pets');

        $this->assertDatabaseHas('pets', [
            'user_id' => $client->id,
            'name' => 'Milo',
            'species' => 'perro',
        ]);
    }

    public function test_client_can_request_an_available_appointment(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-11-22 08:00:00', 'America/Lima'));
        $client = User::factory()->create(['role' => UserRole::Client]);
        $pet = Pet::create(['user_id' => $client->id, 'name' => 'Luna', 'species' => 'gato']);
        $service = Service::create(['name' => 'Consulta', 'duration_minutes' => 30, 'active' => true]);

        $this->actingAs($client)->post('/appointments', [
            'pet_id' => $pet->id,
            'service_id' => $service->id,
            'starts_at' => '2026-11-23T10:00',
            'reason' => 'Control general',
        ])->assertRedirect('/appointments');

        $this->assertDatabaseHas('appointments', [
            'user_id' => $client->id,
            'pet_id' => $pet->id,
            'service_id' => $service->id,
            'status' => AppointmentStatus::Pending->value,
            'duration_minutes' => 30,
        ]);
    }

    public function test_client_cannot_book_another_users_pet(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-11-22 08:00:00', 'America/Lima'));
        $client = User::factory()->create(['role' => UserRole::Client]);
        $otherPet = Pet::create(['user_id' => User::factory()->create()->id, 'name' => 'Max', 'species' => 'perro']);
        $service = Service::create(['name' => 'Consulta', 'duration_minutes' => 30, 'active' => true]);

        $this->actingAs($client)->post('/appointments', [
            'pet_id' => $otherPet->id,
            'service_id' => $service->id,
            'starts_at' => '2026-11-23T10:00',
        ])->assertSessionHasErrors('pet_id');
    }

    public function test_overlapping_appointment_times_are_rejected(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-11-22 08:00:00', 'America/Lima'));
        $client = User::factory()->create(['role' => UserRole::Client]);
        $pet = Pet::create(['user_id' => $client->id, 'name' => 'Luna', 'species' => 'gato']);
        $service = Service::create(['name' => 'Consulta', 'duration_minutes' => 30, 'active' => true]);
        Appointment::create([
            'user_id' => $client->id,
            'pet_id' => $pet->id,
            'service_id' => $service->id,
            'starts_at' => Carbon::parse('2026-11-23 10:00:00', 'America/Lima'),
            'duration_minutes' => 30,
            'status' => AppointmentStatus::Confirmed,
        ]);

        $this->actingAs($client)->post('/appointments', [
            'pet_id' => $pet->id,
            'service_id' => $service->id,
            'starts_at' => '2026-11-23T10:15',
        ])->assertSessionHasErrors('starts_at');
    }

    public function test_appointment_outside_clinic_hours_returns_a_field_error(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-11-22 08:00:00', 'America/Lima'));
        $client = User::factory()->create(['role' => UserRole::Client]);
        $pet = Pet::create(['user_id' => $client->id, 'name' => 'Luna', 'species' => 'gato']);
        $service = Service::create(['name' => 'Consulta', 'duration_minutes' => 30, 'active' => true]);

        $this->actingAs($client)->post('/appointments', [
            'pet_id' => $pet->id,
            'service_id' => $service->id,
            'starts_at' => '2026-11-28T22:40',
        ])->assertSessionHasErrors('starts_at');

        $this->assertDatabaseCount('appointments', 0);
    }

    public function test_updating_appointment_notifies_client_and_administrator(): void
    {
        Mail::fake();
        $admin = User::factory()->create(['role' => UserRole::Admin]);
        $client = User::factory()->create(['role' => UserRole::Client]);
        $pet = Pet::create(['user_id' => $client->id, 'name' => 'Luna', 'species' => 'gato']);
        $service = Service::create(['name' => 'Consulta', 'duration_minutes' => 30, 'active' => true]);
        $appointment = Appointment::create([
            'user_id' => $client->id,
            'pet_id' => $pet->id,
            'service_id' => $service->id,
            'starts_at' => Carbon::parse('2026-11-23 10:00:00', 'America/Lima'),
            'duration_minutes' => 30,
            'status' => AppointmentStatus::Pending,
        ]);

        $this->actingAs($admin)->patch("/appointments/{$appointment->id}/status", [
            'status' => AppointmentStatus::Confirmed->value,
            'notes' => 'Cita confirmada por la clínica.',
        ])->assertRedirect('/appointments');

        Mail::assertSent(AppointmentUpdated::class, 2);
        Mail::assertSent(AppointmentUpdated::class, fn (AppointmentUpdated $mail) => $mail->hasTo($client->email));
        Mail::assertSent(AppointmentUpdated::class, fn (AppointmentUpdated $mail) => $mail->hasTo($admin->email));
    }
}
