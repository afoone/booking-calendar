"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, User, Scissors, CalendarX } from "lucide-react";

interface Appointment {
  id: string;
  time: string;
  customerName: string;
  serviceName: string;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  duration: number;
}

interface TodayAppointmentsProps {
  appointments: Appointment[];
}

const statusColors = {
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  CONFIRMED: "bg-primary/10 text-primary",
  COMPLETED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  CANCELLED: "bg-muted text-muted-foreground",
  NO_SHOW: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400",
};

const statusLabels = {
  PENDING: "Pendiente",
  CONFIRMED: "Confirmada",
  COMPLETED: "Completada",
  CANCELLED: "Cancelada",
  NO_SHOW: "No asistió",
};

export function TodayAppointments({ appointments }: TodayAppointmentsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          Citas de Hoy
        </CardTitle>
      </CardHeader>
      <CardContent>
        {appointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <CalendarX className="w-12 h-12 text-muted-foreground/50 mb-3" />
            <p className="text-muted-foreground">No tienes citas programadas para hoy</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar">
            {appointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
              >
                <div className="text-sm font-medium text-primary min-w-[60px]">
                  {appointment.time}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium truncate">{appointment.customerName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Scissors className="w-3 h-3" />
                    <span className="truncate">{appointment.serviceName}</span>
                    <span className="text-xs">({appointment.duration} min)</span>
                  </div>
                </div>
                <Badge
                  variant="secondary"
                  className={statusColors[appointment.status]}
                >
                  {statusLabels[appointment.status]}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
