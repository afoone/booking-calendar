"use client";

import { Button } from "@/components/ui/button";
import { Calendar, Clock, Users, ArrowRight } from "lucide-react";

interface HeroProps {
  onOpenRegister: () => void;
}

export function Hero({ onOpenRegister }: HeroProps) {
  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8">
            <Calendar className="w-4 h-4" />
            Sistema de Agendamiento Profesional
          </div>

          {/* Main heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
            Gestiona tus citas{" "}
            <span className="gradient-text">de forma simple</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            SchedulePro te permite gestionar reservas, clientes y servicios de manera
            eficiente. Ahorra tiempo y mejora la experiencia de tus clientes.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <Button size="lg" onClick={onOpenRegister} className="text-lg px-8 py-6">
              Empezar Gratis
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-6">
              Ver Demo
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-3xl mx-auto">
            <div className="flex flex-col items-center p-6 rounded-2xl bg-card border border-border">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <span className="text-3xl font-bold mb-1">10,000+</span>
              <span className="text-muted-foreground">Negocios activos</span>
            </div>
            <div className="flex flex-col items-center p-6 rounded-2xl bg-card border border-border">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <span className="text-3xl font-bold mb-1">500K+</span>
              <span className="text-muted-foreground">Citas gestionadas</span>
            </div>
            <div className="flex flex-col items-center p-6 rounded-2xl bg-card border border-border">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <span className="text-3xl font-bold mb-1">24/7</span>
              <span className="text-muted-foreground">Disponibilidad</span>
            </div>
          </div>
        </div>

        {/* Hero Image / Dashboard Preview */}
        <div className="mt-20 relative">
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent z-10 pointer-events-none" />
          <div className="rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
            <div className="bg-muted/50 px-4 py-3 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
              <span className="ml-4 text-sm text-muted-foreground">SchedulePro Dashboard</span>
            </div>
            <div className="p-6 bg-gradient-to-br from-primary/5 to-transparent">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Mini calendar */}
                <div className="bg-card rounded-xl border border-border p-4">
                  <div className="text-sm font-medium mb-3">Enero 2025</div>
                  <div className="grid grid-cols-7 gap-1 text-center text-xs">
                    {["D", "L", "M", "M", "J", "V", "S"].map((d, i) => (
                      <div key={i} className="text-muted-foreground py-1">{d}</div>
                    ))}
                    {Array.from({ length: 31 }, (_, i) => (
                      <div
                        key={i}
                        className={`py-1 rounded ${
                          i === 14 ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                        }`}
                      >
                        {i + 1}
                      </div>
                    ))}
                  </div>
                </div>
                {/* Today's appointments */}
                <div className="bg-card rounded-xl border border-border p-4">
                  <div className="text-sm font-medium mb-3">Citas de Hoy</div>
                  <div className="space-y-2">
                    {[
                      { time: "09:00", name: "María García", service: "Corte" },
                      { time: "10:30", name: "Juan López", service: "Barba" },
                      { time: "12:00", name: "Ana Martínez", service: "Color" },
                    ].map((apt, i) => (
                      <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                        <span className="text-xs text-primary font-medium">{apt.time}</span>
                        <div className="flex-1">
                          <div className="text-sm font-medium">{apt.name}</div>
                          <div className="text-xs text-muted-foreground">{apt.service}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Stats */}
                <div className="bg-card rounded-xl border border-border p-4">
                  <div className="text-sm font-medium mb-3">Esta Semana</div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Citas</span>
                      <span className="text-lg font-bold text-primary">48</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Ingresos</span>
                      <span className="text-lg font-bold">$12,450</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Nuevos clientes</span>
                      <span className="text-lg font-bold text-primary">12</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
