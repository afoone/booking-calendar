"use client";

import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";

const plans = [
  {
    name: "Gratuito",
    price: "$0",
    period: "/mes",
    description: "Perfecto para comenzar",
    features: [
      { text: "Hasta 50 citas/mes", included: true },
      { text: "1 usuario", included: true },
      { text: "Página de reservas básica", included: true },
      { text: "Recordatorios por email", included: true },
      { text: "Soporte por email", included: true },
      { text: "Recordatorios SMS", included: false },
      { text: "Reportes avanzados", included: false },
      { text: "Múltiples usuarios", included: false },
    ],
    cta: "Comenzar Gratis",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "/mes",
    description: "Para negocios en crecimiento",
    features: [
      { text: "Citas ilimitadas", included: true },
      { text: "Hasta 5 usuarios", included: true },
      { text: "Página personalizada", included: true },
      { text: "Recordatorios email y SMS", included: true },
      { text: "Soporte prioritario", included: true },
      { text: "Reportes avanzados", included: true },
      { text: "Integraciones", included: true },
      { text: "API access", included: true },
    ],
    cta: "Comenzar Prueba Gratis",
    highlighted: true,
  },
];

interface PricingProps {
  onOpenRegister: () => void;
}

export function Pricing({ onOpenRegister }: PricingProps) {
  return (
    <section id="pricing" className="py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Planes que se adaptan a{" "}
            <span className="gradient-text">tu negocio</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Comienza gratis y crece cuando lo necesites. Sin compromisos.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative p-8 rounded-2xl ${
                plan.highlighted
                  ? "bg-primary text-primary-foreground shadow-2xl scale-105"
                  : "bg-card border border-border"
              }`}
            >
              {/* Popular badge */}
              {plan.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="bg-background text-primary px-4 py-1 rounded-full text-sm font-semibold">
                    Más Popular
                  </div>
                </div>
              )}

              {/* Plan header */}
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <p
                  className={`text-sm ${
                    plan.highlighted
                      ? "text-primary-foreground/80"
                      : "text-muted-foreground"
                  }`}
                >
                  {plan.description}
                </p>
                <div className="mt-4 flex items-baseline justify-center gap-1">
                  <span className="text-5xl font-bold">{plan.price}</span>
                  <span
                    className={`${
                      plan.highlighted
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground"
                    }`}
                  >
                    {plan.period}
                  </span>
                </div>
              </div>

              {/* Features list */}
              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center gap-3">
                    {feature.included ? (
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          plan.highlighted
                            ? "bg-primary-foreground/20"
                            : "bg-primary/10"
                        }`}
                      >
                        <Check
                          className={`w-3 h-3 ${
                            plan.highlighted
                              ? "text-primary-foreground"
                              : "text-primary"
                          }`}
                        />
                      </div>
                    ) : (
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          plan.highlighted
                            ? "bg-primary-foreground/10"
                            : "bg-muted"
                        }`}
                      >
                        <X
                          className={`w-3 h-3 ${
                            plan.highlighted
                              ? "text-primary-foreground/50"
                              : "text-muted-foreground"
                          }`}
                        />
                      </div>
                    )}
                    <span
                      className={`${
                        feature.included
                          ? ""
                          : plan.highlighted
                          ? "text-primary-foreground/50"
                          : "text-muted-foreground"
                      }`}
                    >
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA button */}
              <Button
                className="w-full"
                size="lg"
                variant={plan.highlighted ? "secondary" : "default"}
                onClick={onOpenRegister}
              >
                {plan.cta}
              </Button>
            </div>
          ))}
        </div>

        {/* Trust indicators */}
        <div className="mt-16 text-center">
          <p className="text-muted-foreground mb-4">
            Más de 10,000 negocios confían en nosotros
          </p>
          <div className="flex justify-center gap-8 items-center opacity-60">
            <div className="text-2xl font-bold">TechCrunch</div>
            <div className="text-2xl font-bold">Forbes</div>
            <div className="text-2xl font-bold">ProductHunt</div>
          </div>
        </div>
      </div>
    </section>
  );
}
