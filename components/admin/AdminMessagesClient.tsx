"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface AdminMessagesClientProps {
  initialMessages: Array<{
    id: string;
    name: string | null;
    contact: string | null;
    subject: string | null;
    message: string | null;
    handled: boolean;
    created_at: string;
  }>;
  initialLeads: Array<{
    id: string;
    org: string | null;
    person: string | null;
    phone: string | null;
    email: string | null;
    support_type: string | null;
    message: string | null;
    handled: boolean;
    created_at: string;
  }>;
}

export function AdminMessagesClient({ initialMessages, initialLeads }: AdminMessagesClientProps) {
  const [messages, setMessages] = useState(initialMessages);
  const [leads, setLeads] = useState(initialLeads);

  async function toggleHandled(kind: "contact" | "partner", id: string, handled: boolean) {
    const res = await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, handled }),
    });
    if (!res.ok) return;
    if (kind === "contact") {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, handled } : m)));
    } else {
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, handled } : l)));
    }
  }

  return (
    <div className="space-y-6">
      <h1
        className="font-extrabold"
        style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)" }}
      >
        Messages &amp; leads partenaires
      </h1>

      <Card className="space-y-3">
        <h2 className="text-lg font-bold">Demandes de partenariat ({leads.length})</h2>
        {leads.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">Aucune demande pour l&apos;instant.</p>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {leads.map((lead) => (
              <div key={lead.id} className="space-y-2 py-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <strong>{lead.org}</strong> — {lead.person} ({lead.phone})
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={lead.handled ? "green" : "amber"}>
                      {lead.handled ? "Traité" : lead.support_type || "Nouveau"}
                    </Badge>
                    <Button
                      variant="secondary"
                      onClick={() => void toggleHandled("partner", lead.id, !lead.handled)}
                      className="!min-h-[34px] !px-3 text-xs"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {lead.handled ? "Rouvrir" : "Marquer traité"}
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-muted)]">{lead.message}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-bold">Messages de contact ({messages.length})</h2>
        {messages.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">Aucun message pour l&apos;instant.</p>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {messages.map((msg) => (
              <div key={msg.id} className="space-y-2 py-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <strong>{msg.name}</strong> ({msg.contact}) — {msg.subject}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={msg.handled ? "green" : "amber"}>
                      {msg.handled ? "Traité" : "À lire"}
                    </Badge>
                    <Button
                      variant="secondary"
                      onClick={() => void toggleHandled("contact", msg.id, !msg.handled)}
                      className="!min-h-[34px] !px-3 text-xs"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {msg.handled ? "Rouvrir" : "Marquer traité"}
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-muted)]">{msg.message}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
