"use client";

import React, { useState } from "react";
import { CheckCircle2, HeartHandshake } from "lucide-react";
import { TurnstileField } from "@/components/security/TurnstileField";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextareaField, TextInput } from "@/components/ui/FormFields";

export function PartnerForm() {
  const [org, setOrg] = useState("");
  const [person, setPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [supportType, setSupportType] = useState<
    "Financier" | "Technique / matériel" | "Médiatique" | "Autre"
  >("Financier");
  const [message, setMessage] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/partners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          org,
          person,
          phone,
          email,
          supportType,
          message,
          turnstileToken,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: { message?: string } };
      if (!res.ok || !json.ok) {
        setError(json.error?.message ?? "Erreur lors de l'envoi.");
        return;
      }
      setSent(true);
      setOrg("");
      setPerson("");
      setPhone("");
      setEmail("");
      setMessage("");
    } catch {
      setError("Erreur réseau. Réessaie ou contacte-nous sur WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <Card className="space-y-3 border-[var(--jeb-green-500)] bg-[var(--jeb-green-100)]">
        <div className="flex items-center gap-2 font-bold text-[var(--jeb-green-700)]">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          <span>Proposition enregistrée !</span>
        </div>
        <p className="text-[length:var(--text-sm)] text-[var(--jeb-ink-900)]">
          Merci pour votre intérêt envers la 1ʳᵉ JEB. La commission Finances &amp; Sponsoring vous
          recontactera très rapidement.
        </p>
        <Button variant="secondary" onClick={() => setSent(false)}>
          Envoyer une autre proposition
        </Button>
      </Card>
    );
  }

  return (
    <Card>
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput
            id="partner-org"
            label="Organisation / Entreprise"
            placeholder="Ex. Laboratoire BioSanté Bénin"
            required
            value={org}
            onChange={(e) => setOrg(e.target.value)}
          />
          <TextInput
            id="partner-person"
            label="Nom du contact"
            placeholder="Ex. Mme Sènou"
            required
            value={person}
            onChange={(e) => setPerson(e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput
            id="partner-phone"
            label="Téléphone / WhatsApp"
            placeholder="Ex. +229 01 92 85 34 50"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <TextInput
            id="partner-email"
            type="email"
            label="E-mail (optionnel)"
            placeholder="contact@exemple.bj"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <SelectField
          id="partner-type"
          label="Type de soutien"
          value={supportType}
          onChange={(e) =>
            setSupportType(
              e.target.value as "Financier" | "Technique / matériel" | "Médiatique" | "Autre",
            )
          }
          options={[
            { value: "Financier", label: "Financier" },
            { value: "Technique / matériel", label: "Technique / matériel" },
            { value: "Médiatique", label: "Médiatique" },
            { value: "Autre", label: "Autre" },
          ]}
        />

        <TextareaField
          id="partner-message"
          label="Message / Détails"
          placeholder="Précisez la forme de partenariat souhaitée…"
          required
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <TurnstileField onToken={setTurnstileToken} />

        {error && (
          <p role="alert" className="text-xs font-bold text-[var(--danger)]">
            {error}
          </p>
        )}

        <Button type="submit" variant="primary" size="lg" loading={submitting}>
          <HeartHandshake className="h-4 w-4" aria-hidden="true" />
          Envoyer la demande de partenariat
        </Button>
      </form>
    </Card>
  );
}
