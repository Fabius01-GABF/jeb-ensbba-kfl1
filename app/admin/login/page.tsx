import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { JebLogo } from "@/components/brand/Logos";

export const metadata: Metadata = {
  title: "Connexion Admin",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="container-jeb space-y-8 py-12">
      <div className="flex justify-center">
        <Link href="/" aria-label="Retour au site public">
          <JebLogo />
        </Link>
      </div>
      <AdminLoginForm />
    </main>
  );
}
