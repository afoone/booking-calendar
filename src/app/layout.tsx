import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Providers } from "@/components/providers/session-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SchedulePro - Sistema de Agendamiento de Citas",
  description: "Sistema profesional de agendamiento de citas para tu negocio. Gestiona reservas, clientes y servicios de manera eficiente.",
  keywords: ["agendamiento", "citas", "reservas", "negocio", "gestión", "SchedulePro"],
  authors: [{ name: "SchedulePro Team" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "SchedulePro - Sistema de Agendamiento",
    description: "Sistema profesional de agendamiento de citas para tu negocio",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SchedulePro - Sistema de Agendamiento",
    description: "Sistema profesional de agendamiento de citas para tu negocio",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
