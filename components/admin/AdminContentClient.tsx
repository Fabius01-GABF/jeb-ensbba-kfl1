"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface AdminContentClientProps {
  initialProgram: Array<{ id: string; title: string; type: string | null; published: boolean }>;
  initialFaq: Array<{ id: number; question: string; category: string | null; published: boolean }>;
  initialPartners: Array<{ id: string; name: string; tier: string | null; published: boolean }>;
}

export function AdminContentClient({
  initialProgram,
  initialFaq,
  initialPartners,
}: AdminContentClientProps) {
  const [program, setProgram] = useState(initialProgram);
  const [faq, setFaq] = useState(initialFaq);
  const [partners, setPartners] = useState(initialPartners);
  const [newPartnerName, setNewPartnerName] = useState("");
  const [newPartnerTier, setNewPartnerTier] = useState("principal");
  const [feedback, setFeedback] = useState<string | null>(null);

  async function toggleProgram(id: string, published: boolean) {
    setFeedback(null);
    const res = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "program_toggle", id, published }),
    });
    if (res.ok) {
      setProgram((prev) => prev.map((p) => (p.id === id ? { ...p, published } : p)));
      setFeedback("Programme mis à jour.");
    }
  }

  async function toggleFaq(id: number, published: boolean) {
    setFeedback(null);
    const res = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "faq_toggle", id, published }),
    });
    if (res.ok) {
      setFaq((prev) => prev.map((f) => (f.id === id ? { ...f, published } : f)));
      setFeedback("FAQ mise à jour.");
    }
  }

  async function togglePartner(id: string, published: boolean) {
    setFeedback(null);
    const res = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "partner_toggle", id, published }),
    });
    if (res.ok) {
      setPartners((prev) => prev.map((p) => (p.id === id ? { ...p, published } : p)));
      setFeedback("Partenaire mis à jour.");
    }
  }

  async function addPartner(e: React.FormEvent) {
    e.preventDefault();
    if (!newPartnerName.trim()) return;
    const res = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "partner_create",
        name: newPartnerName.trim(),
        tier: newPartnerTier,
        published: true,
      }),
    });
    if (res.ok) {
      setNewPartnerName("");
      setFeedback("Partenaire ajouté et publié.");
    }
  }

  return (
    <div className="space-y-6">
      <h1
        className="font-extrabold"
        style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)" }}
      >
        Gestion des contenus
      </h1>

      {feedback && (
        <p role="status" className="text-sm font-bold text-[var(--jeb-green-700)]">
          {feedback}
        </p>
      )}

      <Card className="space-y-4">
        <h2 className="text-lg font-bold">Partenaires &amp; sponsors</h2>
        <form onSubmit={(e) => void addPartner(e)} className="flex flex-wrap gap-2">
          <input
            type="text"
            placeholder="Nom du partenaire"
            value={newPartnerName}
            onChange={(e) => setNewPartnerName(e.target.value)}
            className="min-h-[42px] flex-1 rounded-[var(--radius-md)] border border-[var(--border)] px-3 text-sm"
          />
          <select
            value={newPartnerTier}
            onChange={(e) => setNewPartnerTier(e.target.value)}
            className="min-h-[42px] rounded-[var(--radius-md)] border border-[var(--border)] px-3 text-sm"
          >
            <option value="principal">Principal</option>
            <option value="or">Or</option>
            <option value="argent">Argent</option>
            <option value="media">Média</option>
            <option value="technique">Technique</option>
            <option value="institutionnel">Institutionnel</option>
          </select>
          <Button type="submit" variant="primary" className="!min-h-[42px] text-xs">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Ajouter
          </Button>
        </form>

        <div className="divide-y divide-[var(--border)]">
          {partners.length === 0 ? (
            <p className="py-2 text-xs text-[var(--text-muted)]">
              Aucun partenaire enregistré en base.
            </p>
          ) : (
            partners.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                <span>
                  <strong>{p.name}</strong> ({p.tier})
                </span>
                <Button
                  variant={p.published ? "secondary" : "primary"}
                  onClick={() => void togglePartner(p.id, !p.published)}
                  className="!min-h-[34px] !px-3 text-xs"
                >
                  {p.published ? "Masquer" : "Publier"}
                </Button>
              </div>
            ))
          )}
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-bold">Programme ({program.length})</h2>
        <div className="divide-y divide-[var(--border)]">
          {program.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
              <div>
                <p className="font-bold">{item.title}</p>
                <Badge variant={item.published ? "green" : "neutral"}>
                  {item.published ? "Publié" : "Masqué"}
                </Badge>
              </div>
              <Button
                variant="secondary"
                onClick={() => void toggleProgram(item.id, !item.published)}
                className="!min-h-[34px] !px-3 text-xs"
              >
                {item.published ? "Masquer" : "Publier"}
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-bold">FAQ ({faq.length})</h2>
        <div className="divide-y divide-[var(--border)]">
          {faq.map((q) => (
            <div key={q.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
              <div>
                <p className="font-bold">{q.question}</p>
                <Badge variant={q.published ? "green" : "neutral"}>
                  {q.published ? "Publiée" : "Masquée"}
                </Badge>
              </div>
              <Button
                variant="secondary"
                onClick={() => void toggleFaq(q.id, !q.published)}
                className="!min-h-[34px] !px-3 text-xs"
              >
                {q.published ? "Masquer" : "Publier"}
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
