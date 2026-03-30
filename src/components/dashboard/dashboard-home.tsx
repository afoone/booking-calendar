"use client";

import { useEffect, useState } from "react";
import { StatsCards } from "./stats-cards";
import { TodayAppointments } from "./today-appointments";
import { RecentActivity } from "./recent-activity";
import { CompleteProfileCTA } from "./complete-profile-cta";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, CalendarPlus, Scissors, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardHomeProps {
  businessId: string;
  businessName: string;
  onboardingCompleted: boolean;
  hasServices: boolean;
  hasWorkingHours: boolean;
  userName: string | null | undefined;
}

interface Stats {
  todayCount: number;
  weekCount: number;
  monthCount: number;
  noShowRate: number;
}

interface Appointment {
  id: string;
  time: string;
  customerName: string;
  serviceName: string;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  duration: number;
}

interface Activity {
  id: string;
  type: "booking_created" | "customer_created" | "booking_completed" | "booking_cancelled";
  message: string;
  time: string;
}

export function DashboardHome({
  businessId,
  businessName,
  onboardingCompleted,
  hasServices,
  hasWorkingHours,
  userName,
}: DashboardHomeProps) {
  const [stats, setStats] = useState<Stats>({
    todayCount: 0,
    weekCount: 0,
    monthCount: 0,
    noShowRate: 0,
  });
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Calculate missing steps
  const missingSteps: string[] = [];
  if (!onboardingCompleted) {
    if (!hasWorkingHours) missingSteps.push("Configurar horarios de trabajo");
    if (!hasServices) missingSteps.push("Crear al menos un servicio");
  }

  useEffect(() => {
    let mounted = true;

    async function fetchData() {
      try {
        const [statsRes, appointmentsRes] = await Promise.all([
          fetch(`/api/business/stats?businessId=${businessId}`),
          fetch(`/api/business/today-appointments?businessId=${businessId}`),
        ]);

        if (statsRes.ok && mounted) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }

        if (appointmentsRes.ok && mounted) {
          const appointmentsData = await appointmentsRes.json();
          setAppointments(appointmentsData.appointments);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    if (businessId && onboardingCompleted) {
      fetchData();
    } else {
      setIsLoading(false);
    }

    return () => {
      mounted = false;
    };
  }, [businessId, onboardingCompleted]);

  // Generate greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Buenos días";
    if (hour < 18) return "Buenas tardes";
    return "Buenas noches";
  };

  // Mock recent activity for demo
  const activities: Activity[] = [
    {
      id: "1",
      type: "booking_created",
      message: "Nueva reserva de María García para Corte de cabello",
      time: "Hace 2 horas",
    },
    {
      id: "2",
      type: "customer_created",
      message: "Nuevo cliente registrado: Juan López",
      time: "Hace 5 horas",
    },
    {
      id: "3",
      type: "booking_completed",
      message: "Cita completada con Ana Martínez",
      time: "Ayer",
    },
  ];

  const navigateToServices = () => {
    window.history.pushState({}, "", "/?view=services");
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  const navigateToOnboarding = () => {
    window.history.pushState({}, "", "/?view=onboarding");
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            {getGreeting()}, {userName || "Usuario"} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Bienvenido a <span className="font-semibold text-foreground">{businessName}</span>
          </p>
        </div>
        {onboardingCompleted && (
          <Button className="gap-2">
            <CalendarPlus className="w-4 h-4" />
            Nueva Cita
          </Button>
        )}
      </div>

      {/* Complete profile CTA */}
      <CompleteProfileCTA missingSteps={missingSteps} />

      {/* Stats cards */}
      {onboardingCompleted && !isLoading && (
        <StatsCards
          todayCount={stats.todayCount}
          weekCount={stats.weekCount}
          monthCount={stats.monthCount}
          noShowRate={stats.noShowRate}
        />
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted rounded w-24" />
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Getting started card */}
      {!onboardingCompleted && (
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              ¡Empecemos!
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Completa la configuración inicial de tu negocio para empezar a recibir reservas.
            </p>
            <Button onClick={navigateToOnboarding}>
              Configurar mi negocio
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Quick actions for setup */}
      {!onboardingCompleted && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={navigateToServices}>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="p-3 rounded-full bg-primary/10">
                <Scissors className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Crear Servicios</h3>
                <p className="text-sm text-muted-foreground">
                  Define los servicios que ofreces
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={navigateToOnboarding}>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="p-3 rounded-full bg-primary/10">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Configurar Horarios</h3>
                <p className="text-sm text-muted-foreground">
                  Define tus horarios de atención
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Today&apos;s appointments and recent activity */}
      {onboardingCompleted && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TodayAppointments appointments={appointments} />
          <RecentActivity activities={activities} />
        </div>
      )}
    </div>
  );
}
