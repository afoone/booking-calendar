"use client";

import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { Features } from "@/components/landing/features";
import { Testimonials } from "@/components/landing/testimonials";
import { Pricing } from "@/components/landing/pricing";
import { Footer } from "@/components/landing/footer";
import { LoginModal } from "@/components/auth/login-modal";
import { RegisterModal } from "@/components/auth/register-modal";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { DashboardHome } from "@/components/dashboard/dashboard-home";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { ServicesPage } from "@/components/services/services-page";
import { SettingsPage } from "@/components/settings/settings-page";
import { BookingsPage } from "@/components/bookings/bookings-page";
import { CustomersPage } from "@/components/customers/customers-page";
import { useState, useEffect, Suspense } from "react";

interface BusinessData {
  id: string;
  name: string;
  slug: string;
  onboardingCompleted: boolean;
  description?: string | null;
  phone?: string | null;
  timezone: string;
  hasServices: boolean;
  hasWorkingHours: boolean;
}

function HomeContent() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const currentView = searchParams.get("view") || "dashboard";

  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [businessData, setBusinessData] = useState<BusinessData | null>(null);
  const [businessLoading, setBusinessLoading] = useState(true);

  // Fetch business data when session is available
  useEffect(() => {
    let isMounted = true;

    async function loadBusinessData() {
      const businessId = session?.user?.business?.id;
      if (businessId) {
        try {
          const response = await fetch(`/api/business/data?businessId=${businessId}`);
          if (response.ok) {
            const data = await response.json();
            if (isMounted) {
              setBusinessData(data);
            }
          }
        } catch (error) {
          console.error("Error loading business data:", error);
        }
      }
      if (isMounted) {
        setBusinessLoading(false);
      }
    }

    loadBusinessData();

    return () => {
      isMounted = false;
    };
  }, [session?.user?.business?.id]);

  const refreshBusinessData = async () => {
    const businessId = session?.user?.business?.id;
    if (businessId) {
      const response = await fetch(`/api/business/data?businessId=${businessId}`);
      if (response.ok) {
        const data = await response.json();
        setBusinessData(data);
      }
    }
  };

  const handleOpenLogin = () => {
    setLoginOpen(true);
    setRegisterOpen(false);
  };

  const handleOpenRegister = () => {
    setRegisterOpen(true);
    setLoginOpen(false);
  };

  // Authenticated user with business data - show dashboard
  if (session?.user && businessData && !businessLoading) {
    // Show onboarding if not completed
    if (!businessData.onboardingCompleted || currentView === "onboarding") {
      return (
        <DashboardLayout
          businessName={businessData.name}
          businessSlug={businessData.slug}
          userName={session.user.name || ""}
          userEmail={session.user.email || ""}
        >
          <OnboardingWizard
            businessId={businessData.id}
            initialData={{
              name: businessData.name,
              description: businessData.description,
              phone: businessData.phone,
              timezone: businessData.timezone,
            }}
            onComplete={refreshBusinessData}
          />
        </DashboardLayout>
      );
    }

    // Show services page
    if (currentView === "services") {
      return (
        <DashboardLayout
          businessName={businessData.name}
          businessSlug={businessData.slug}
          userName={session.user.name || ""}
          userEmail={session.user.email || ""}
        >
          <ServicesPage businessId={businessData.id} />
        </DashboardLayout>
      );
    }

    // Show settings page
    if (currentView === "settings") {
      return (
        <DashboardLayout
          businessName={businessData.name}
          businessSlug={businessData.slug}
          userName={session.user.name || ""}
          userEmail={session.user.email || ""}
        >
          <SettingsPage businessId={businessData.id} />
        </DashboardLayout>
      );
    }

    // Show bookings page
    if (currentView === "bookings") {
      return (
        <DashboardLayout
          businessName={businessData.name}
          businessSlug={businessData.slug}
          userName={session.user.name || ""}
          userEmail={session.user.email || ""}
        >
          <BookingsPage businessId={businessData.id} />
        </DashboardLayout>
      );
    }

    // Show customers page
    if (currentView === "customers") {
      return (
        <DashboardLayout
          businessName={businessData.name}
          businessSlug={businessData.slug}
          userName={session.user.name || ""}
          userEmail={session.user.email || ""}
        >
          <CustomersPage businessId={businessData.id} />
        </DashboardLayout>
      );
    }

    // Show dashboard home
    if (currentView === "dashboard" || !currentView) {
      return (
        <DashboardLayout
          businessName={businessData.name}
          businessSlug={businessData.slug}
          userName={session.user.name || ""}
          userEmail={session.user.email || ""}
        >
          <DashboardHome
            businessId={businessData.id}
            businessName={businessData.name}
            onboardingCompleted={businessData.onboardingCompleted}
            hasServices={businessData.hasServices}
            hasWorkingHours={businessData.hasWorkingHours}
            userName={session.user.name || ""}
          />
        </DashboardLayout>
      );
    }

    // Show placeholder for other views
    return (
      <DashboardLayout
        businessName={businessData.name}
        businessSlug={businessData.slug}
        userName={session.user.name || ""}
        userEmail={session.user.email || ""}
      >
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <h1 className="text-2xl font-bold mb-2">Próximamente</h1>
          <p className="text-muted-foreground">
            Esta sección está en desarrollo
          </p>
        </div>
      </DashboardLayout>
    );
  }

  // Not authenticated or loading - show landing page immediately
  return (
    <main className="min-h-screen flex flex-col">
      <Header onOpenLogin={handleOpenLogin} onOpenRegister={handleOpenRegister} />

      <div className="flex-1">
        <Hero onOpenRegister={handleOpenRegister} />
        <Features />
        <Testimonials />
        <Pricing onOpenRegister={handleOpenRegister} />
      </div>

      <Footer />

      {/* Auth Modals */}
      <LoginModal
        open={loginOpen}
        onOpenChange={setLoginOpen}
        onSwitchToRegister={handleOpenRegister}
      />
      <RegisterModal
        open={registerOpen}
        onOpenChange={setRegisterOpen}
        onSwitchToLogin={handleOpenLogin}
      />
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  );
}
