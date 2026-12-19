import type { Metadata } from "next";
import React from "react";
import { MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/forms/ContactForm";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Écris rapidement à l'équipe BSFE ENSBBA sur WhatsApp ou via le formulaire de contact JEB 2027.",
};

export default function ContactPage() {
  return (
    <section className="container-jeb space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Contact" }]} />
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Contact
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Une question ? On te répond vite sur WhatsApp, ou laisse-nous un message via le formulaire
          ci-dessous.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <Card className="space-y-4">
            <h2 className="text-[length:var(--text-xl)] font-bold">
              WhatsApp officiel (prioritaire)
            </h2>
            <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
              Pour les commandes de pass/tee-shirts, les partenariats ou une réponse rapide :
            </p>
            <div className="flex flex-col gap-2.5">
              <ButtonLink
                href={buildWhatsAppUrl(
                  SITE_CONFIG.whatsappPrimary,
                  "Bonjour l'équipe JEB 2027, j'ai une question.",
                )}
                variant="whatsapp"
                size="lg"
                external
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {SITE_CONFIG.whatsappPrimaryDisplay}
              </ButtonLink>
              <ButtonLink
                href={buildWhatsAppUrl(
                  SITE_CONFIG.whatsappSecondary,
                  "Bonjour l'équipe JEB 2027, j'ai une question.",
                )}
                variant="secondary"
                size="lg"
                external
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {SITE_CONFIG.whatsappSecondaryDisplay}
              </ButtonLink>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
