<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceCatalogSeeder extends Seeder
{
    public function run(): void
    {
        $catalog = [
            ['Consulta', 'Atención veterinaria para perros y gatos; la evaluación y las indicaciones corresponden al profesional veterinario.', 30],
            ['Tratamiento', 'Atención y tratamiento indicado por el personal veterinario, sujeto a evaluación.', 45],
            ['Cirugía', 'Evaluación y procedimiento quirúrgico según valoración veterinaria. Consultar disponibilidad y tarifa.', 60],
            ['Laboratorio', 'Toma de muestras y análisis. Consultar pruebas disponibles, preparación y tarifa.', 30],
            ['Hemograma completo', 'Análisis de sangre publicado por la clínica. Consultar preparación, disponibilidad y tarifa vigente.', 30],
            ['Desparasitación', 'Servicio de desparasitación para mascotas. Consultar el producto y esquema adecuados con el veterinario.', 20],
            ['Control antipulgas', 'La clínica ha publicado opciones de antipulgas. El producto y la dosis se confirman según el peso y evaluación veterinaria; consultar disponibilidad y tarifa vigentes.', 20],
            ['Vacunas', 'Vacunación para perros y gatos según evaluación y esquema indicado por el veterinario.', 20],
            ['Vacuna antirrábica', 'Aplicación de vacuna antirrábica publicada por la clínica, sujeta a evaluación y disponibilidad.', 20],
            ['Baño', 'Servicio de baño para mascotas.', 45],
            ['Baño y corte', 'Servicio de baño y corte para mascotas.', 60],
            ['Baño medicado', 'Baño medicado sujeto a indicación y evaluación del veterinario.', 60],
            ['Corte', 'Servicio de corte y arreglo para mascotas.', 60],
            ['Profilaxis dental', 'Profilaxis dental para mascotas, previa evaluación veterinaria.', 60],
            ['Internamiento veterinario', 'Internamiento con suero y tratamiento intravenoso, monitoreo continuo y atención veterinaria. Sujeto a evaluación, disponibilidad y cotización por día.', 60],
        ];

        foreach ($catalog as [$name, $description, $duration]) {
            $service = Service::query()->firstOrNew(['name' => $name]);
            $service->description = $description;
            $service->duration_minutes = $duration;
            $service->active ??= true;
            $service->save();
        }
    }
}
