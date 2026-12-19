import { getSupabaseAdmin, getSupabaseServerAuth } from "@/lib/supabase/server";

export type AdminRole = "owner" | "staff" | "scanner";

export interface AuthenticatedAdmin {
  userId: string;
  email: string | null;
  role: AdminRole;
}

/**
 * Vérifie côté serveur la session Supabase Auth ET le rôle dans `admin_profiles`.
 * Retourne null si non authentifié, non configuré ou sans rôle admin valide.
 */
export async function requireAdminSession(
  allowedRoles: AdminRole[] = ["owner", "staff"],
): Promise<AuthenticatedAdmin | null> {
  const supabaseAuth = await getSupabaseServerAuth();
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAuth || !supabaseAdmin) {
    return null;
  }

  const {
    data: { user },
    error,
  } = await supabaseAuth.auth.getUser();

  if (error || !user) {
    return null;
  }

  const { data: profile } = await supabaseAdmin
    .from("admin_profiles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  const role = profile?.role as AdminRole | undefined;
  if (!role || !allowedRoles.includes(role)) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? null,
    role,
  };
}
