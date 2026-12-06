import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** The signed-in user, or a redirect to /login. Call inside a Suspense boundary. */
export async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    redirect("/login");
  }
  return { supabase, user: data.user };
}

/** The signed-in member's profile and chosen time slots. */
export async function requireProfile() {
  const { supabase, user } = await requireUser();
  const [{ data: profile }, { data: availability }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("profile_availability").select("slot_id").eq("profile_id", user.id),
  ]);
  if (!profile) {
    // The profile row is created by a trigger on sign-up, so this should not happen.
    redirect("/login");
  }
  return {
    supabase,
    user,
    profile,
    slotIds: (availability ?? []).map((a) => a.slot_id),
  };
}
