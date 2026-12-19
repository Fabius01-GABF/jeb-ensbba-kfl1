import type { Metadata } from "next";
import React from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { verifyPublicTicketToken } from "@/lib/tickets/ticket-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Vérification de billet",
  robots: { index: false, follow: false },
};

export default async function PublicTicketVerifyPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const result = await verifyPublicTicketToken(decodeURIComponent(token));

  return (
    <section className="container-jeb max-w-lg py-12">
      <Card
        className={`space-y-4 text-center ${
          result.valid
            ? "border-[var(--jeb-green-500)] bg-[var(--jeb-green-100)]"
            : "border-[var(--danger)] bg-[var(--jeb-red-100)]"
        }`}
      >
        <div className="flex justify-center">
          {result.valid ? (
            <CheckCircle2 className="h-12 w-12 text-[var(--jeb-green-700)]" aria-hidden="true" />
          ) : (
            <ShieldAlert className="h-12 w-12 text-[var(--danger)]" aria-hidden="true" />
          )}
        </div>

        <Badge variant={result.valid ? "green" : "red"}>
          {result.valid ? "Billet authentique" : "Billet invalide"}
        </Badge>

        <h1
          className="font-extrabold text-[var(--jeb-ink-900)]"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)" }}
        >
          {result.valid
            ? `Billet valide pour ${result.firstName}`
            : "Ce QR code ne correspond pas à un billet validé."}
        </h1>

        <p className="text-xs text-[var(--jeb-ink-600)]">
          Journée des Étudiants Biotechnologues — 5 &amp; 6 février 2027 · ENSBBA Dassa-Zoumè.
        </p>

        <div className="pt-2">
          <ButtonLink href="/" variant="secondary" size="md">
            Découvrir la JEB 2027
          </ButtonLink>
        </div>
      </Card>
    </section>
  );
}
