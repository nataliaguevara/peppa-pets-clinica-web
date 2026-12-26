<?php

namespace App\Mail;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AppointmentUpdated extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Appointment $appointment,
        public string $recipientName,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Actualización de tu cita en Peppa Pet’s',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.appointment-updated',
            with: [
                'appointment' => $this->appointment,
                'recipientName' => $this->recipientName,
            ],
        );
    }
}
