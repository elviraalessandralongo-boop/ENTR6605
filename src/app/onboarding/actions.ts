"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  INTERESTS,
  JOB_FUNCTIONS,
  MAX_INTERESTS,
  MIN_INTERESTS,
  NEIGHBOURHOODS,
} from "@/lib/options";

export type OnboardingField =
  | "firstName"
  | "lastName"
  | "company"
  | "jobFunction"
  | "neighbourhood"
  | "interests"
  | "slots"
  | "agree";

export type OnboardingState = {
  errors: Partial<Record<OnboardingField, string>>;
  message?: string;
};

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

export async function saveOnboarding(
  _prev: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  const { data: current } = await supabase
    .from("profiles")
    .select("agreed_rules_at, onboarded_at")
    .eq("id", auth.user.id)
    .single();

  const firstName = text(formData, "firstName");
  const lastName = text(formData, "lastName");
  const company = text(formData, "company");
  const jobFunction = text(formData, "jobFunction");
  const neighbourhood = text(formData, "neighbourhood");
  const interests = [...new Set(formData.getAll("interests").map(String))];
  const slotIds = [...new Set(formData.getAll("slots").map(Number))].filter(Number.isInteger);
  const agreed = formData.get("agree") === "on" || Boolean(current?.agreed_rules_at);

  const errors: OnboardingState["errors"] = {};
  if (!firstName) errors.firstName = "Please add your first name.";
  else if (firstName.length > 60) errors.firstName = "That's a bit long. 60 characters max.";
  if (!lastName) errors.lastName = "Please add your last name.";
  else if (lastName.length > 60) errors.lastName = "That's a bit long. 60 characters max.";
  if (!company) errors.company = "Where do you work?";
  else if (company.length > 120) errors.company = "120 characters max.";
  if (!(JOB_FUNCTIONS as readonly string[]).includes(jobFunction))
    errors.jobFunction = "Pick the closest match.";
  if (!(NEIGHBOURHOODS as readonly string[]).includes(neighbourhood))
    errors.neighbourhood = "Pick the closest match.";
  if (interests.some((i) => !(INTERESTS as readonly string[]).includes(i)))
    errors.interests = "Please choose from the list.";
  else if (interests.length < MIN_INTERESTS || interests.length > MAX_INTERESTS)
    errors.interests = `Choose ${MIN_INTERESTS} to ${MAX_INTERESTS} interests.`;
  if (slotIds.length === 0) errors.slots = "Choose at least one time that works.";
  if (!agreed) errors.agree = "Please agree to the house rules to join.";

  if (Object.keys(errors).length > 0) {
    return { errors, message: "A few things need a look." };
  }

  const now = new Date().toISOString();
  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      first_name: firstName,
      last_name: lastName,
      company,
      job_function: jobFunction,
      neighbourhood,
      interests,
      agreed_rules_at: current?.agreed_rules_at ?? now,
      onboarded_at: current?.onboarded_at ?? now,
    })
    .eq("id", auth.user.id);

  if (profileError) {
    console.error("profile update failed", profileError.message);
    return { errors: {}, message: "We couldn't save your profile. Please try again." };
  }

  // Replace the member's availability with the new selection.
  const { data: validSlots } = await supabase
    .from("time_slots")
    .select("id")
    .eq("active", true)
    .in("id", slotIds);
  const keep = (validSlots ?? []).map((s) => s.id);
  if (keep.length === 0) {
    return { errors: { slots: "Choose at least one time that works." } };
  }

  const { error: deleteError } = await supabase
    .from("profile_availability")
    .delete()
    .eq("profile_id", auth.user.id)
    .not("slot_id", "in", `(${keep.join(",")})`);
  const { error: insertError } = await supabase
    .from("profile_availability")
    .upsert(
      keep.map((slot_id) => ({ profile_id: auth.user.id, slot_id })),
      { onConflict: "profile_id,slot_id", ignoreDuplicates: true },
    );

  if (deleteError || insertError) {
    console.error("availability update failed", deleteError?.message ?? insertError?.message);
    return { errors: {}, message: "We saved your profile but not your times. Please try again." };
  }

  redirect(current?.onboarded_at ? "/home?saved=1" : "/home?welcome=1");
}
