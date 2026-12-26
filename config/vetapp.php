<?php

return [
    'clinic' => [
        'name' => env('VET_CLINIC_NAME', 'Peppa Pet’s Clínica Veterinaria'),
        'address' => env('VET_CLINIC_ADDRESS', 'Av. Huáscar, Mz. I, Lote 7A, Pedregal Bajo, Jicamarca'),
        'phone' => env('VET_CLINIC_PHONE', '924 417 577'),
        'emergency' => env('VET_CLINIC_EMERGENCY', '924 389 963'),
        'services' => [
            'Consulta', 'Tratamiento', 'Cirugía', 'Laboratorio', 'Hemograma completo',
            'Desparasitación', 'Control antipulgas', 'Vacunas', 'Vacuna antirrábica', 'Baño', 'Baño y corte',
            'Baño medicado', 'Corte', 'Profilaxis dental', 'Internamiento veterinario',
        ],
    ],
    'opening_hours' => [
        'weekday' => ['open' => '09:00', 'close' => '20:00'],
        'sunday' => ['open' => '09:00', 'close' => '15:00'],
    ],
];
