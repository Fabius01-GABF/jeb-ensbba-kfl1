"use client";

import React, { useState } from "react";
import { CheckCircle2, MessageCircle, Send } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextareaField, TextInput } from "@/components/ui/FormFields";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";

type ContactSubject =
  "Information générale" | "Billetterie" | "Partenariat" | "Programme" | "Autre";

export function ContactForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState<ContactSubject>("Information générale");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [waUrl, setWaUrl] = useState<string | null>(null);

  function buildContactWhatsAppMessage(): string {
    const lines = [
      "Bonjour le comité JEB 2027 (ENSBBA),",
      "",
      "Nouveau message depuis le formulaire de contact :",
      `- Nom complet : ${name.trim()}`,
      `- Téléphone : ${phone.trim()}`,
    ];
    if (email.trim()) {
      lines.push(`- E-mail : ${email.trim()}`);
    }
    lines.push(`- Sujet : ${subject}`, "", "Message :", message.trim());
    return lines.join("\n");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !phone.trim() || message.trim().length < 10) {
      setError(
        "Merci de renseigner ton nom, ton numéro WhatsApp et un message (min. 10 caractères).",
      );
      return;
    }

    const url = buildWhatsAppUrl(SITE_CONFIG.whatsappPrimary, buildContactWhatsAppMessage());
    setWaUrl(url);
    window.location.assign(url);
  }

  if (waUrl) {
    return (
      <Card className="space-y-4 border-[var(--jeb-green-500)] bg-[var(--jeb-green-100)]">
        <div className="flex items-center gap-2 font-bold text-[var(--jeb-green-700)]">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          <span>Redirection vers WhatsApp…</span>
        </div>
        <p className="text-[length:var(--text-sm)] text-[var(--jeb-ink-900)]">
          Ton message a été préparé pour l&apos;équipe BSFE. Si WhatsApp ne s&apos;est pas ouvert
          automatiquement, clique sur le bouton ci-dessous.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={waUrl} variant="whatsapp" size="md" external>
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Ouvrir WhatsApp
          </ButtonLink>
          <Button
            variant="secondary"
            onClick={() => {
              setWaUrl(null);
              setName("");
              setPhone("");
              setEmail("");
              setMessage("");
            }}
          >
            Envoyer un autre message
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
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
            id="contact-phone"
            label="Téléphone WhatsApp"
            placeholder="Ex. +229 01 92 85 34 50"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput
            id="contact-email"
            type="email"
            label="E-mail (optionnel)"
            placeholder="Ex. kossi@exemple.bj"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <SelectField
            id="contact-subject"
            label="Sujet"
            value={subject}
            onChange={(e) => setSubject(e.target.value as ContactSubject)}
            options={[
              { value: "Information générale", label: "Information générale" },
              { value: "Billetterie", label: "Billetterie" },
              { value: "Partenariat", label: "Sponsoring et partenariat" },
              { value: "Programme", label: "Programme" },
              { value: "Autre", label: "Autre" },
            ]}
          />
        </div>

        <TextareaField
          id="contact-message"
          label="Message"
          placeholder="Pose ta question ou précise ta demande (min. 10 caractères)…"
          required
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        {error && (
          <p role="alert" className="text-xs font-bold text-[var(--danger)]">
            {error}
          </p>
        )}

        <Button type="submit" variant="primary" size="lg">
          <Send className="h-4 w-4" aria-hidden="true" />
          Envoyer sur WhatsApp
        </Button>
      </form>
    </Card>
  );
}
