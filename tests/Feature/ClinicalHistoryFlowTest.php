<?php

namespace Tests\Feature;

use App\Enums\AppointmentStatus;
use App\Enums\UserRole;
use App\Models\Appointment;
use App\Models\Pet;
use App\Models\Product;
use App\Models\Service;
use App\Models\User;
use App\Models\Vaccination;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ClinicalHistoryFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow(Carbon::parse('2026-12-06 12:00:00', 'America/Lima'));
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_staff_can_open_patient_history_and_see_profile_alerts(): void
    {
        $staff = User::factory()->create(['role' => UserRole::Staff]);
        $owner = User::factory()->create(['role' => UserRole::Client]);
        $pet = Pet::create([
            'user_id' => $owner->id,
            'name' => 'Luna',
            'species' => 'perro',
            'breed' => 'Labrador',
            'microchip_number' => '985121001137',
            'allergies' => 'Amoxicilina',
            'chronic_conditions' => 'Displasia de cadera leve',
        ]);

        $this->actingAs($staff)->get("/pets/{$pet->id}")->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('pets/show')
            ->where('pet.name', 'Luna')
            ->where('pet.microchip_number', '985121001137')
            ->where('pet.allergies', 'Amoxicilina')
            ->where('pet.chronic_conditions', 'Displasia de cadera leve')
            ->where('canRecord', true));
    }

    public function test_client_cannot_open_clinical_history_even_for_own_pet(): void
    {
        $client = User::factory()->create(['role' => UserRole::Client]);
        $otherClient = User::factory()->create(['role' => UserRole::Client]);
        $ownPet = Pet::create(['user_id' => $client->id, 'name' => 'Milo', 'species' => 'gato']);
        $otherPet = Pet::create(['user_id' => $otherClient->id, 'name' => 'Nube', 'species' => 'gato']);

        $this->actingAs($client)->get("/pets/{$ownPet->id}")->assertForbidden();
        $this->actingAs($client)->get("/pets/{$otherPet->id}")->assertForbidden();
    }

    public function test_staff_can_record_consultation_and_update_current_weight(): void
    {
        $staff = User::factory()->create(['role' => UserRole::Staff]);
        $owner = User::factory()->create(['role' => UserRole::Client]);
        $pet = Pet::create(['user_id' => $owner->id, 'name' => 'Luna', 'species' => 'perro']);

        $this->actingAs($staff)->post("/pets/{$pet->id}/clinical-records", [
            'reason' => 'Control de cadera',
            'diagnosis' => 'Dolor leve',
            'treatment' => 'Reposo y seguimiento',
            'weight_kg' => '28.40',
            'temperature_c' => '38.5',
            'heart_rate_bpm' => 90,
            'respiratory_rate_bpm' => 20,
            'recorded_at' => '2026-12-05T10:00',
        ])->assertRedirect("/pets/{$pet->id}");

        $this->assertDatabaseHas('clinical_records', [
            'pet_id' => $pet->id,
            'veterinarian_id' => $staff->id,
            'reason' => 'Control de cadera',
            'weight_kg' => '28.40',
        ]);
        $this->assertSame('28.40', $pet->fresh()->weight_kg);
    }

    public function test_client_cannot_write_a_clinical_record(): void
    {
        $client = User::factory()->create(['role' => UserRole::Client]);
        $pet = Pet::create(['user_id' => $client->id, 'name' => 'Milo', 'species' => 'gato']);

        $this->actingAs($client)->post("/pets/{$pet->id}/clinical-records", [
            'reason' => 'Consulta general',
            'recorded_at' => '2026-12-05T10:00',
        ])->assertForbidden();

        $this->assertDatabaseCount('clinical_records', 0);
    }

    public function test_vaccination_appears_in_history_and_upcoming_controls(): void
    {
        $staff = User::factory()->create(['role' => UserRole::Staff]);
        $owner = User::factory()->create(['role' => UserRole::Client]);
        $pet = Pet::create(['user_id' => $owner->id, 'name' => 'Luna', 'species' => 'perro']);
        $product = Product::create(['name' => 'Vacuna triple', 'price' => '25.00', 'active' => true]);

        $this->actingAs($staff)->post("/pets/{$pet->id}/vaccinations", [
            'vaccine_name' => 'Polivalente canina DHPPi+L4',
            'product_id' => $product->id,
            'lot_number' => 'PV-39120',
            'administered_at' => '2026-11-27',
            'next_due_at' => '2026-12-07',
            'notes' => 'Refuerzo de control',
        ])->assertRedirect("/pets/{$pet->id}");

        $this->assertDatabaseHas('vaccinations', [
            'pet_id' => $pet->id,
            'veterinarian_id' => $staff->id,
            'product_id' => $product->id,
            'lot_number' => 'PV-39120',
        ]);
        $this->assertSame('2026-12-07', Vaccination::query()->firstOrFail()->next_due_at->toDateString());

        $this->actingAs($staff)->get("/pets/{$pet->id}")->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('history.0.type', 'vaccination')
            ->where('history.0.title', 'Polivalente canina DHPPi+L4')
            ->where('upcoming.0.status', 'Mañana'));
    }

    public function test_next_vaccine_date_must_follow_application_date(): void
    {
        $staff = User::factory()->create(['role' => UserRole::Staff]);
        $owner = User::factory()->create(['role' => UserRole::Client]);
        $pet = Pet::create(['user_id' => $owner->id, 'name' => 'Luna', 'species' => 'perro']);

        $this->actingAs($staff)->post("/pets/{$pet->id}/vaccinations", [
            'vaccine_name' => 'Vacuna de prueba',
            'administered_at' => '2026-12-05',
            'next_due_at' => '2026-12-04',
        ])->assertSessionHasErrors('next_due_at');

        $this->assertDatabaseCount('vaccinations', 0);
    }

    public function test_staff_can_assign_veterinarian_to_appointment(): void
    {
        $admin = User::factory()->create(['role' => UserRole::Admin]);
        $doctor = User::factory()->create(['role' => UserRole::Staff]);
        $owner = User::factory()->create(['role' => UserRole::Client]);
        $pet = Pet::create(['user_id' => $owner->id, 'name' => 'Luna', 'species' => 'perro']);
        $service = Service::create(['name' => 'Consulta general', 'duration_minutes' => 30, 'active' => true]);
        $appointment = Appointment::create([
            'user_id' => $owner->id,
            'pet_id' => $pet->id,
            'service_id' => $service->id,
            'starts_at' => Carbon::parse('2026-12-07 10:00:00', 'America/Lima'),
            'duration_minutes' => 30,
            'status' => AppointmentStatus::Pending,
        ]);

        $this->actingAs($admin)->patch("/appointments/{$appointment->id}/status", [
            'status' => AppointmentStatus::Pending->value,
            'veterinarian_id' => $doctor->id,
        ])->assertRedirect('/appointments');

        $this->assertDatabaseHas('appointments', [
            'id' => $appointment->id,
            'veterinarian_id' => $doctor->id,
        ]);
    }
}
