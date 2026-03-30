"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, Check, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface OnboardingWizardProps {
  businessId: string;
  initialData: {
    name: string;
    description?: string | null;
    phone?: string | null;
    timezone: string;
  };
  onComplete: () => void;
}

const timezones = [
  { value: "America/Mexico_City", label: "Ciudad de México (GMT-6)" },
  { value: "America/New_York", label: "Nueva York (GMT-5)" },
  { value: "America/Los_Angeles", label: "Los Ángeles (GMT-8)" },
  { value: "America/Bogota", label: "Bogotá (GMT-5)" },
  { value: "America/Lima", label: "Lima (GMT-5)" },
  { value: "America/Buenos_Aires", label: "Buenos Aires (GMT-3)" },
  { value: "Europe/Madrid", label: "Madrid (GMT+1)" },
];

const defaultHours = {
  startTime: "09:00",
  endTime: "18:00",
};

const daysOfWeek = [
  { value: 1, label: "Lunes" },
  { value: 2, label: "Martes" },
  { value: 3, label: "Miércoles" },
  { value: 4, label: "Jueves" },
  { value: 5, label: "Viernes" },
  { value: 6, label: "Sábado" },
  { value: 0, label: "Domingo" },
];

export function OnboardingWizard({ businessId, initialData, onComplete }: OnboardingWizardProps) {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Step 1 state
  const [businessInfo, setBusinessInfo] = useState({
    name: initialData.name,
    description: initialData.description || "",
    phone: initialData.phone || "",
    timezone: initialData.timezone,
  });

  // Step 2 state
  const [workingHours, setWorkingHours] = useState<Record<number, { active: boolean; startTime: string; endTime: string }>>({
    0: { active: false, startTime: "10:00", endTime: "14:00" }, // Sunday
    1: { active: true, startTime: "09:00", endTime: "18:00" }, // Monday
    2: { active: true, startTime: "09:00", endTime: "18:00" }, // Tuesday
    3: { active: true, startTime: "09:00", endTime: "18:00" }, // Wednesday
    4: { active: true, startTime: "09:00", endTime: "18:00" }, // Thursday
    5: { active: true, startTime: "09:00", endTime: "18:00" }, // Friday
    6: { active: true, startTime: "10:00", endTime: "16:00" }, // Saturday
  });

  // Step 3 state
  const [service, setService] = useState({
    name: "",
    duration: 30,
    price: "",
  });

  const handleStep1Submit = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/onboarding/step1", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId,
          ...businessInfo,
        }),
      });

      if (!response.ok) throw new Error("Error al guardar");

      setStep(2);
    } catch {
      toast({
        title: "Error",
        description: "No se pudo guardar la información",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStep2Submit = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/onboarding/step2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId,
          workingHours: Object.entries(workingHours).map(([day, hours]) => ({
            dayOfWeek: parseInt(day),
            startTime: hours.startTime,
            endTime: hours.endTime,
            isActive: hours.active,
          })),
        }),
      });

      if (!response.ok) throw new Error("Error al guardar");

      setStep(3);
    } catch {
      toast({
        title: "Error",
        description: "No se pudo guardar los horarios",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStep3Submit = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/onboarding/step3", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId,
          service: {
            name: service.name,
            duration: service.duration,
            price: parseFloat(service.price) || 0,
          },
        }),
      });

      if (!response.ok) throw new Error("Error al guardar");

      toast({
        title: "¡Listo!",
        description: "Tu perfil ha sido configurado exitosamente",
      });

      onComplete();
    } catch {
      toast({
        title: "Error",
        description: "No se pudo crear el servicio",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-colors ${
                s < step
                  ? "bg-primary text-primary-foreground"
                  : s === step
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {s < step ? <Check className="w-5 h-5" /> : s}
            </div>
          ))}
        </div>
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Info del Negocio</span>
          <span>Horarios</span>
          <span>Primer Servicio</span>
        </div>
      </div>

      {/* Step 1: Business Info */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Información del Negocio</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del Negocio</Label>
              <Input
                id="name"
                value={businessInfo.name}
                onChange={(e) => setBusinessInfo({ ...businessInfo, name: e.target.value })}
                placeholder="Mi Negocio SPA"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción (opcional)</Label>
              <Textarea
                id="description"
                value={businessInfo.description}
                onChange={(e) => setBusinessInfo({ ...businessInfo, description: e.target.value })}
                placeholder="Describe tu negocio brevemente..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono (opcional)</Label>
              <Input
                id="phone"
                value={businessInfo.phone}
                onChange={(e) => setBusinessInfo({ ...businessInfo, phone: e.target.value })}
                placeholder="+52 55 1234 5678"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">Zona Horaria</Label>
              <Select
                value={businessInfo.timezone}
                onValueChange={(value) => setBusinessInfo({ ...businessInfo, timezone: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {timezones.map((tz) => (
                    <SelectItem key={tz.value} value={tz.value}>
                      {tz.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={handleStep1Submit}
              className="w-full"
              disabled={isLoading || !businessInfo.name}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Continuar
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Working Hours */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Horarios de Trabajo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground mb-4">
              Define los días y horarios en los que aceptas reservas.
            </p>

            <div className="space-y-3">
              {daysOfWeek.map((day) => (
                <div
                  key={day.value}
                  className="flex items-center gap-4 p-3 rounded-lg border border-border"
                >
                  <div className="w-24">
                    <Switch
                      checked={workingHours[day.value].active}
                      onCheckedChange={(checked) =>
                        setWorkingHours({
                          ...workingHours,
                          [day.value]: { ...workingHours[day.value], active: checked },
                        })
                      }
                    />
                    <span className="text-sm font-medium ml-2">{day.label}</span>
                  </div>

                  {workingHours[day.value].active && (
                    <div className="flex items-center gap-2 flex-1">
                      <Input
                        type="time"
                        value={workingHours[day.value].startTime}
                        onChange={(e) =>
                          setWorkingHours({
                            ...workingHours,
                            [day.value]: { ...workingHours[day.value], startTime: e.target.value },
                          })
                        }
                        className="w-32"
                      />
                      <span className="text-muted-foreground">a</span>
                      <Input
                        type="time"
                        value={workingHours[day.value].endTime}
                        onChange={(e) =>
                          setWorkingHours({
                            ...workingHours,
                            [day.value]: { ...workingHours[day.value], endTime: e.target.value },
                          })
                        }
                        className="w-32"
                      />
                    </div>
                  )}

                  {!workingHours[day.value].active && (
                    <span className="text-sm text-muted-foreground">Cerrado</span>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setStep(1)} disabled={isLoading}>
                <ChevronLeft className="mr-2 h-4 w-4" />
                Atrás
              </Button>
              <Button
                onClick={handleStep2Submit}
                className="flex-1"
                disabled={isLoading}
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Continuar
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: First Service */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Primer Servicio</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground mb-4">
              Crea tu primer servicio para empezar a recibir reservas.
            </p>

            <div className="space-y-2">
              <Label htmlFor="serviceName">Nombre del Servicio</Label>
              <Input
                id="serviceName"
                value={service.name}
                onChange={(e) => setService({ ...service, name: e.target.value })}
                placeholder="Ej: Corte de cabello, Manicure, etc."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duración (minutos)</Label>
              <Select
                value={service.duration.toString()}
                onValueChange={(value) => setService({ ...service, duration: parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[15, 30, 45, 60, 90, 120].map((d) => (
                    <SelectItem key={d} value={d.toString()}>
                      {d} minutos
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Precio</Label>
              <Input
                id="price"
                type="number"
                value={service.price}
                onChange={(e) => setService({ ...service, price: e.target.value })}
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setStep(2)} disabled={isLoading}>
                <ChevronLeft className="mr-2 h-4 w-4" />
                Atrás
              </Button>
              <Button
                onClick={handleStep3Submit}
                className="flex-1"
                disabled={isLoading || !service.name}
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Completar Configuración
                <Check className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
