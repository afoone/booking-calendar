"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  Mail,
  Phone,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { useAvailability } from "@/hooks/use-availability";
import { useAvailabilitySocket } from "@/hooks/use-availability-socket";
import {
  AvailabilityGrid,
  AvailabilityGridSkeleton,
} from "@/components/public/availability-grid";

interface Service {
  id: string;
  name: string;
  description: string | null;
  duration: number;
  price: number;
}

interface BusinessInfo {
  id: string;
  name: string;
  description: string | null;
  phone: string | null;
  timezone: string;
}

interface WorkingHours {
  [day: number]: { start: string; end: string }[];
}

export default function PublicBookingPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [business, setBusiness] = useState<BusinessInfo | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [workingHours, setWorkingHours] = useState<WorkingHours>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Booking state
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  // Customer form
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");

  // Booking submission
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<{
    success: boolean;
    booking?: {
      id: string;
      serviceName: string;
      date: string;
      duration: number;
      price: number;
      customer: { name: string; email: string };
    };
    error?: string;
  } | null>(null);

  // Real-time availability with React Query
  const {
    slots,
    timezone,
    isLoading: loadingSlots,
    isError: slotsError,
    error: slotsErrorMsg,
    removeSlot,
    invalidateAvailability,
  } = useAvailability({
    slug,
    date: selectedDate ?? null,
    serviceId: selectedService?.id ?? null,
  });

  // Real-time WebSocket connection
  const { isConnected, emitSlotBooked } = useAvailabilitySocket({
    slug,
    date: selectedDate ?? null,
    serviceId: selectedService?.id ?? null,
    onSlotBooked: useCallback(
      (slot: string) => {
        // Remove the booked slot from cache
        removeSlot(slot);
        // If the booked slot was selected, deselect it
        if (selectedSlot === slot) {
          setSelectedSlot(null);
        }
      },
      [removeSlot, selectedSlot]
    ),
    onSlotReleased: useCallback(
      (slot: string) => {
        // Refresh availability when a slot is released
        invalidateAvailability();
      },
      [invalidateAvailability]
    ),
  });

  // Fetch business info
  useEffect(() => {
    async function fetchBusiness() {
      try {
        const response = await fetch(`/api/public/${slug}`);
        if (!response.ok) {
          if (response.status === 404) {
            setError("Negocio no encontrado");
          } else {
            setError("Error al cargar información del negocio");
          }
          return;
        }
        const data = await response.json();
        setBusiness(data.business);
        setServices(data.services);
        setWorkingHours(data.workingHours);
      } catch (err) {
        setError("Error al cargar información del negocio");
      } finally {
        setLoading(false);
      }
    }

    fetchBusiness();
  }, [slug]);

  // Reset selected slot when date or service changes
  useEffect(() => {
    setSelectedSlot(null);
  }, [selectedDate, selectedService?.id]);

  // Check if a date is available (has working hours)
  const isDateAvailable = (date: Date) => {
    const dayOfWeek = date.getDay();
    return workingHours[dayOfWeek] && workingHours[dayOfWeek].length > 0;
  };

  // Handle slot selection
  const handleSlotSelect = useCallback((slot: string) => {
    setSelectedSlot(slot);
  }, []);

  // Handle booking submission
  const handleSubmit = async () => {
    if (!selectedService || !selectedDate || !selectedSlot || !customerName || !customerEmail) {
      return;
    }

    setSubmitting(true);

    const dateStr = format(selectedDate, "yyyy-MM-dd");

    try {
      const response = await fetch(`/api/public/${slug}/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedService.id,
          date: dateStr,
          time: selectedSlot,
          customerName,
          customerEmail,
          customerPhone,
          notes,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Notify WebSocket about the booked slot
        emitSlotBooked(selectedSlot);
        setBookingResult({ success: true, booking: data.booking });
      } else {
        setBookingResult({ success: false, error: data.error });
      }
    } catch (err) {
      setBookingResult({ success: false, error: "Error al crear la reserva" });
    } finally {
      setSubmitting(false);
    }
  };

  // Format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(price);
  };

  // Format duration
  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  };

  // Format date for display
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("es-MX", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Format time for display
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":");
    return `${hours}:${minutes}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-background">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
          <p className="mt-4 text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-background">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 mx-auto text-destructive mb-4" />
            <h2 className="text-xl font-semibold mb-2">{error}</h2>
            <p className="text-muted-foreground mb-4">
              Verifica que el enlace sea correcto
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Booking confirmation
  if (bookingResult?.success && bookingResult.booking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-background p-4">
        <Card className="w-full max-w-lg">
          <CardContent className="pt-6 text-center">
            <CheckCircle className="w-16 h-16 mx-auto text-primary mb-4" />
            <h2 className="text-2xl font-bold mb-2">¡Reserva Confirmada!</h2>
            <p className="text-muted-foreground mb-6">
              Tu cita ha sido agendada exitosamente
            </p>

            <div className="bg-muted/50 rounded-lg p-4 text-left space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Servicio:</span>
                <span className="font-medium">{bookingResult.booking.serviceName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fecha:</span>
                <span className="font-medium">{formatDate(bookingResult.booking.date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Hora:</span>
                <span className="font-medium">
                  {formatTime(new Date(bookingResult.booking.date).toTimeString().slice(0, 5))}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Duración:</span>
                <span className="font-medium">{formatDuration(bookingResult.booking.duration)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg">
                <span className="font-medium">Total:</span>
                <span className="font-bold text-primary">{formatPrice(bookingResult.booking.price)}</span>
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              Recibirás un correo de confirmación en <strong>{bookingResult.booking.customer.email}</strong>
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-background">
      {/* Header */}
      <header className="bg-background/80 backdrop-blur-md border-b border-border sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <CalendarIcon className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">{business?.name}</h1>
              {business?.description && (
                <p className="text-sm text-muted-foreground">{business.description}</p>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Step 1: Select Service */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                1
              </span>
              Selecciona un Servicio
            </CardTitle>
          </CardHeader>
          <CardContent>
            {services.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No hay servicios disponibles
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {services.map((service) => (
                  <button
                    key={service.id}
                    onClick={() => setSelectedService(service)}
                    className={`p-4 rounded-lg border-2 text-left transition-all ${
                      selectedService?.id === service.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-semibold">{service.name}</span>
                      <Badge variant="secondary">{formatPrice(service.price)}</Badge>
                    </div>
                    {service.description && (
                      <p className="text-sm text-muted-foreground mb-2">
                        {service.description}
                      </p>
                    )}
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      {formatDuration(service.duration)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Step 2: Select Date & Time */}
        {selectedService && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                  2
                </span>
                Selecciona Fecha y Hora
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                {/* Calendar */}
                <div>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) =>
                      date < new Date(new Date().setHours(0, 0, 0, 0)) || !isDateAvailable(date)
                    }
                    className="rounded-md border"
                  />
                </div>

                {/* Time slots with real-time availability */}
                <div>
                  <Label className="text-sm font-medium mb-2 block">Horarios Disponibles</Label>
                  {!selectedDate ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <CalendarIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>Selecciona una fecha</p>
                    </div>
                  ) : (
                    <AvailabilityGrid
                      slots={slots}
                      selectedSlot={selectedSlot}
                      onSlotSelect={handleSlotSelect}
                      isLoading={loadingSlots}
                      isError={slotsError}
                      error={slotsErrorMsg?.message}
                      isConnected={isConnected}
                      timezone={timezone}
                      emptyMessage="No hay horarios disponibles para esta fecha"
                    />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Customer Info */}
        {selectedService && selectedDate && selectedSlot && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                  3
                </span>
                Tus Datos
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre *</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="name"
                      placeholder="Tu nombre completo"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="tu@email.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Teléfono</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+52 123 456 7890"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notas (opcional)</Label>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Textarea
                    id="notes"
                    placeholder="Comentarios adicionales..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="pl-10 min-h-[80px]"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Booking Summary & Submit */}
        {selectedService && selectedDate && selectedSlot && (
          <Card>
            <CardContent className="pt-6">
              {/* Summary */}
              <div className="bg-muted/50 rounded-lg p-4 mb-4">
                <h3 className="font-semibold mb-3">Resumen de tu reserva</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Servicio:</span>
                    <span>{selectedService.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fecha:</span>
                    <span>{selectedDate.toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Hora:</span>
                    <span>{formatTime(selectedSlot)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duración:</span>
                    <span>{formatDuration(selectedService.duration)}</span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between font-semibold text-base">
                    <span>Total:</span>
                    <span className="text-primary">{formatPrice(selectedService.price)}</span>
                  </div>
                </div>
              </div>

              {/* Error message */}
              {bookingResult?.error && (
                <div className="bg-destructive/10 text-destructive rounded-lg p-3 mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  {bookingResult.error}
                </div>
              )}

              {/* Submit button */}
              <Button
                onClick={handleSubmit}
                disabled={!customerName || !customerEmail || submitting}
                className="w-full"
                size="lg"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Confirmando...
                  </>
                ) : (
                  "Confirmar Reserva"
                )}
              </Button>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 mt-auto">
        <div className="max-w-4xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Reservas gestionadas por SchedulePro</p>
        </div>
      </footer>
    </div>
  );
}
