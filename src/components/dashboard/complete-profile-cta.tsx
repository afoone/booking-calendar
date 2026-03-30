"use client";

import { AlertCircle, ArrowRight } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface CompleteProfileCTAProps {
  missingSteps: string[];
}

export function CompleteProfileCTA({ missingSteps }: CompleteProfileCTAProps) {
  if (missingSteps.length === 0) return null;

  return (
    <Alert className="mb-6 border-primary/50 bg-primary/5">
      <AlertCircle className="h-4 w-4 text-primary" />
      <AlertTitle className="text-primary">Completa tu perfil</AlertTitle>
      <AlertDescription className="mt-2">
        <p className="mb-3 text-muted-foreground">
          Para empezar a recibir reservas, completa los siguientes pasos:
        </p>
        <ul className="list-disc list-inside text-sm text-muted-foreground mb-4">
          {missingSteps.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ul>
        <Link href="/?view=onboarding">
          <Button size="sm" className="gap-2">
            Completar perfil
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </AlertDescription>
    </Alert>
  );
}
