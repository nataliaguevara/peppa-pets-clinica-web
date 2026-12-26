<!doctype html>
<html lang="es">
<body style="font-family: Arial, sans-serif; color: #172033; line-height: 1.6">
    <h1>Actualización de cita</h1>
    <p>Hola {{ $recipientName }},</p>
    <p>La clínica actualizó la cita de <strong>{{ $appointment->pet->name }}</strong>.</p>
    <ul>
        <li><strong>Servicio:</strong> {{ $appointment->service->name }}</li>
        <li><strong>Fecha:</strong> {{ $appointment->starts_at->timezone(config('app.timezone'))->format('d/m/Y H:i') }}</li>
        <li><strong>Estado:</strong> {{ $appointment->status->label() }}</li>
    </ul>
    @if ($appointment->notes)
        <p><strong>Nota de la clínica:</strong> {{ $appointment->notes }}</p>
    @endif
    <p>Peppa Pet’s Clínica Veterinaria</p>
</body>
</html>
