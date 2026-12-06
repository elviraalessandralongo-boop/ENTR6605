import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/brand";
import { requireProfile } from "@/lib/auth";
import { OnboardingForm, type Slot } from "./onboarding-form";

export const metadata: Metadata = { title: "Your profile" };

export default function OnboardingPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl px-5 pb-20 sm:px-8">
        <Suspense fallback={<FormSkeleton />}>
          <Onboarding />
        </Suspense>
      </main>
    </>
  );
}

async function Onboarding() {
  const { supabase, profile, slotIds } = await requireProfile();
  const { data: slots } = await supabase
    .from("time_slots")
    .select("id, weekday, start_time, is_pilot_default")
    .eq("active", true)
    .order("weekday")
    .order("start_time");

  const editing = Boolean(profile.onboarded_at);

  return (
    <>
      <div className="py-8">
        <p className="eyebrow">{editing ? "Your profile" : "Welcome"}</p>
        <h1 className="mt-3 text-4xl">{editing ? "Edit your details" : "Let’s set your place"}</h1>
        {!editing && (
          <p className="mt-3 leading-relaxed text-roast">
            A few details help us seat you with people you&rsquo;ll enjoy meeting.
          </p>
        )}
      </div>
      <OnboardingForm
        slots={(slots ?? []) as Slot[]}
        initial={{
          firstName: profile.first_name ?? "",
          lastName: profile.last_name ?? "",
          company: profile.company ?? "",
          jobFunction: profile.job_function ?? "",
          neighbourhood: profile.neighbourhood ?? "",
          interests: profile.interests ?? [],
          slotIds,
          agreedAlready: Boolean(profile.agreed_rules_at),
          editing,
        }}
      />
    </>
  );
}

function FormSkeleton() {
  return (
    <div className="animate-pulse space-y-6 py-8" aria-label="Loading your profile">
      <div className="h-4 w-24 rounded-full bg-oat-deep" />
      <div className="h-10 w-2/3 rounded-full bg-oat-deep" />
      <div className="h-72 rounded-3xl bg-cream" />
      <div className="h-48 rounded-3xl bg-cream" />
    </div>
  );
}
