"use client";

import { Star, Quote } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const testimonials = [
  {
    name: "María González",
    role: "Propietaria de Salón de Belleza",
    content:
      "SchedulePro transformó mi negocio. Antes perdía mucho tiempo gestionando citas por teléfono. Ahora mis clientes reservan online y yo me enfoco en atenderlos mejor.",
    rating: 5,
    initials: "MG",
  },
  {
    name: "Carlos Rodríguez",
    role: "Barbería Premium",
    content:
      "Los recordatorios automáticos redujeron las ausencias en un 80%. Mis clientes recuerdan sus citas y mi agenda está siempre organizada. Increíble herramienta.",
    rating: 5,
    initials: "CR",
  },
  {
    name: "Ana Martínez",
    role: "Clínica Dental Sonrisas",
    content:
      "La página de reservas personalizada le da un toque profesional a mi consultorio. Los reportes me ayudan a entender mejor mi negocio y tomar decisiones informadas.",
    rating: 5,
    initials: "AM",
  },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Lo que dicen nuestros{" "}
            <span className="gradient-text">clientes</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Miles de negocios confían en SchedulePro para gestionar sus citas
            diarias.
          </p>
        </div>

        {/* Testimonials grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="relative p-6 rounded-2xl bg-card border border-border"
            >
              {/* Quote icon */}
              <div className="absolute -top-4 left-6">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <Quote className="w-4 h-4 text-primary-foreground" />
                </div>
              </div>

              {/* Rating */}
              <div className="flex gap-1 mb-4 mt-2">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-5 h-5 fill-primary text-primary"
                  />
                ))}
              </div>

              {/* Content */}
              <p className="text-muted-foreground mb-6 leading-relaxed">
                &quot;{testimonial.content}&quot;
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                    {testimonial.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-semibold">{testimonial.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {testimonial.role}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
