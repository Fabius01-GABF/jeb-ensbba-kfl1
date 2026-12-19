"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { TurnstileField } from "@/components/security/TurnstileField";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextareaField, TextInput } from "@/components/ui/FormFields";

export function ContactForm() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [subject, setSubject] = useState<"Billetterie" | "Partenariat" | "Programme" | "Autre">(
    "Autre",
  );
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
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contact, subject, message, turnstileToken }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: { message?: string } };
      if (!res.ok || !json.ok) {
        setError(json.error?.message ?? "Erreur lors de l'envoi.");
        return;
      }
      setSent(true);
      setName("");
      setContact("");
      setMessage("");
    } catch {
      setError("Erreur réseau. Réessaie ou écris-nous sur WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <Card className="space-y-3 border-[var(--jeb-green-500)] bg-[var(--jeb-green-100)]">
        <div className="flex items-center gap-2 font-bold text-[var(--jeb-green-700)]">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          <span>Message envoyé !</span>
        </div>
        <p className="text-[length:var(--text-sm)] text-[var(--jeb-ink-900)]">
          Merci ! L&apos;équipe BSFE a bien reçu ton message et te répondra rapidement.
        </p>
        <Button variant="secondary" onClick={() => setSent(false)}>
          Envoyer un autre message
        </Button>
      </Card>
    );
  }

  return (
    <Card>
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput
            id="contact-name"
            label="Nom complet"
            placeholder="Ex. Kossi Dossou"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextInput
            id="contact-channel"
            label="Téléphone WhatsApp ou e-mail"
            placeholder="Ex. +229 01 92 85 34 50"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
          />
        </div>

        <SelectField
          id="contact-subject"
          label="Sujet"
          value={subject}
          onChange={(e) =>
            setSubject(e.target.value as "Billetterie" | "Partenariat" | "Programme" | "Autre")
          }
          options={[
            { value: "Billetterie", label: "Billetterie" },
            { value: "Partenariat", label: "Partenariat" },
            { value: "Programme", label: "Programme" },
            { value: "Autre", label: "Autre" },
          ]}
        />

        <TextareaField
          id="contact-message"
          label="Message"
          placeholder="Pose ta question ou précise ta demande (min. 10 caractères)…"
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
          <Send className="h-4 w-4" aria-hidden="true" />
          Envoyer le message
        </Button>
      </form>
    </Card>
  );
}
