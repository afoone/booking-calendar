"use client";

import {
  CalendarCheck,
  Clock,
  Bell,
  BarChart3,
  Globe,
  Smartphone,
} from "lucide-react";

const features = [
  {
    icon: CalendarCheck,
    title: "Reservas en línea 24/7",
    description:
      "Tus clientes pueden reservar citas en cualquier momento, desde cualquier dispositivo. Nunca pierdas una oportunidad de negocio.",
  },
  {
    icon: Clock,
    title: "Gestión de horarios",
    description:
      "Define tus horarios de trabajo, bloques de tiempo y tiempos de descanso. El sistema se adapta a tu rutina.",
  },
  {
    icon: Bell,
    title: "Recordatorios automáticos",
    description:
      "Envía recordatorios por email y SMS a tus clientes. Reduce las ausencias y mejora la puntualidad.",
  },
  {
    icon: BarChart3,
    title: "Reportes y análisis",
    description:
      "Visualiza tu rendimiento con reportes detallados de ingresos, citas y clientes más frecuentes.",
  },
  {
    icon: Globe,
    title: "Página personalizada",
    description:
      "Obtén tu propia página de reservas con tu marca. Comparte el link y recibe citas sin fricción.",
  },
  {
    icon: Smartphone,
    title: "Acceso móvil",
    description:
      "Gestiona tu negocio desde tu celular. La interfaz se adapta perfectamente a cualquier pantalla.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Todo lo que necesitas para{" "}
            <span className="gradient-text">gestionar tus citas</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            SchedulePro te ofrece las herramientas necesarias para optimizar tu
            negocio y mejorar la experiencia de tus clientes.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-lg"
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
