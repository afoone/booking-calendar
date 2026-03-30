"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Save, Building2, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface WorkingHour {
  id?: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

interface SettingsData {
  name: string;
  description: string | null;
  phone: string | null;
  timezone: string;
  workingHours: WorkingHour[];
}

interface SettingsPageProps {
  businessId: string;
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

const daysOfWeek = [
  { value: 1, label: "Lunes" },
  { value: 2, label: "Martes" },
  { value: 3, label: "Miércoles" },
  { value: 4, label: "Jueves" },
  { value: 5, label: "Viernes" },
  { value: 6, label: "Sábado" },
  { value: 0, label: "Domingo" },
];

const defaultWorkingHours: WorkingHour[] = daysOfWeek.map((day) => ({
  dayOfWeek: day.value,
  startTime: day.value === 0 || day.value === 6 ? "10:00" : "09:00",
  endTime: day.value === 0 ? "14:00" : day.value === 6 ? "16:00" : "18:00",
  isActive: day.value >= 1 && day.value <= 6,
}));

export function SettingsPage({ businessId }: SettingsPageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  // Business info state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [timezone, setTimezone] = useState("America/Mexico_City");

  // Working hours state
  const [workingHours, setWorkingHours] = useState<WorkingHour[]>(defaultWorkingHours);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const response = await fetch(`/api/business/settings?businessId=${businessId}`);
        if (response.ok) {
          const data = await response.json();
          setName(data.settings.name);
          setDescription(data.settings.description || "");
          setPhone(data.settings.phone || "");
          setTimezone(data.settings.timezone);

          if (data.settings.workingHours && data.settings.workingHours.length > 0) {
            // Map the working hours to match our format
            const hoursMap = new Map(
              data.settings.workingHours.map((wh: WorkingHour) => [wh.dayOfWeek, wh])
            );

            setWorkingHours(
              daysOfWeek.map((day) => {
                const existing = hoursMap.get(day.value);
                return existing || defaultWorkingHours.find((d) => d.dayOfWeek === day.value)!;
              })
            );
          }
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
        toast({
          title: "Error",
          description: "No se pudo cargar la configuración",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    }

    fetchSettings();
  }, [businessId, toast]);

  const updateWorkingHour = (dayOfWeek: number, field: keyof WorkingHour, value: string | boolean) => {
    setWorkingHours(
      workingHours.map((wh) =>
        wh.dayOfWeek === dayOfWeek ? { ...wh, [field]: value } : wh
      )
    );
  };

  const handleSave = async () => {
    if (!name) {
      toast({
        title: "Error",
        description: "El nombre del negocio es requerido",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(`/api/business/settings?businessId=${businessId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description: description || null,
          phone: phone || null,
          timezone,
          workingHours,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Error al guardar");
      }

      toast({
        title: "Configuración guardada",
        description: "Los cambios han sido guardados exitosamente",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Error al guardar la configuración",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Configuración</h1>
          <p className="text-muted-foreground mt-1">
            Personaliza la información de tu negocio
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="gap-2">
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Guardar Cambios
        </Button>
      </div>

      {/* Business Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" />
            Información del Negocio
          </CardTitle>
          <CardDescription>
            Esta información aparecerá en tu página de reservas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del Negocio *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Mi Negocio"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+52 55 1234 5678"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe tu negocio brevemente..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="timezone">Zona Horaria</Label>
            <Select value={timezone} onValueChange={setTimezone}>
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
        </CardContent>
      </Card>

      {/* Working Hours */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Horarios de Trabajo
          </CardTitle>
          <CardDescription>
            Define los días y horarios en los que aceptas reservas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {daysOfWeek.map((day) => {
              const hours = workingHours.find((wh) => wh.dayOfWeek === day.value)!;
              return (
                <div
                  key={day.value}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-3 rounded-lg border border-border"
                >
                  <div className="flex items-center justify-between sm:w-32">
                    <span className="font-medium">{day.label}</span>
                    <Switch
                      checked={hours.isActive}
                      onCheckedChange={(checked) =>
                        updateWorkingHour(day.value, "isActive", checked)
                      }
                      className="sm:hidden"
                    />
                  </div>

                  <div className="flex items-center gap-2 flex-1">
                    <Switch
                      checked={hours.isActive}
                      onCheckedChange={(checked) =>
                        updateWorkingHour(day.value, "isActive", checked)
                      }
                      className="hidden sm:flex"
                    />

                    {hours.isActive && (
                      <>
                        <Input
                          type="time"
                          value={hours.startTime}
                          onChange={(e) =>
                            updateWorkingHour(day.value, "startTime", e.target.value)
                          }
                          className="w-28"
                        />
                        <span className="text-muted-foreground text-sm">a</span>
                        <Input
                          type="time"
                          value={hours.endTime}
                          onChange={(e) =>
                            updateWorkingHour(day.value, "endTime", e.target.value)
                          }
                          className="w-28"
                        />
                      </>
                    )}

                    {!hours.isActive && (
                      <span className="text-sm text-muted-foreground">Cerrado</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Save button for mobile */}
      <div className="sm:hidden">
        <Button onClick={handleSave} disabled={isSaving} className="w-full gap-2">
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Guardar Cambios
        </Button>
      </div>
    </div>
  );
}
