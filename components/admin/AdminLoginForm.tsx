"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, LogIn } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextInput } from "@/components/ui/FormFields";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(
        "Supabase Auth n'est pas encore configuré dans les variables d'environnement (.env.local).",
      );
      setLoading(false);
      return;
    }

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError("Identifiants invalides ou accès non autorisé.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Impossible de contacter le service d'authentification.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mx-auto max-w-md space-y-5">
      <div className="flex items-center gap-2.5 text-[var(--primary)]">
        <Lock className="h-5 w-5" aria-hidden="true" />
        <h1 className="text-[length:var(--text-xl)] font-extrabold">Administration BSFE</h1>
      </div>

      <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
        Connecte-toi avec ton compte Supabase Auth autorisé (rôle <code>owner</code> ou{" "}
        <code>staff</code> dans <code>admin_profiles</code>).
      </p>

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <TextInput
          id="admin-email"
          type="email"
          label="E-mail"
          placeholder="admin@ensbba.bj"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextInput
          id="admin-password"
          type="password"
          label="Mot de passe"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <p role="alert" className="text-xs font-bold text-[var(--danger)]">
            {error}
          </p>
        )}

        <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
          <LogIn className="h-4 w-4" aria-hidden="true" />
          Se connecter
        </Button>
      </form>
    </Card>
  );
}
