import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CupMark, SiteHeader } from "@/components/brand";
import { requireProfile } from "@/lib/auth";
import { formatTime, weekdayName } from "@/lib/options";

export const metadata: Metadata = { title: "Home" };

export default function HomePage({ searchParams }: PageProps<"/home">) {
  return (
    <>
      <SiteHeader>
        <form action="/auth/signout" method="post">
          <button type="submit" className="btn-quiet px-4 py-2">
            Sign out
          </button>
        </form>
      </SiteHeader>
      <main className="mx-auto w-full max-w-2xl px-5 pb-20 sm:px-8">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-cream" />}>
          <Home searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

async function Home({ searchParams }: { searchParams: PageProps<"/home">["searchParams"] }) {
  const [{ supabase, profile, slotIds }, params] = await Promise.all([
    requireProfile(),
    searchParams,
  ]);
  if (!profile.onboarded_at) redirect("/onboarding");

  const { data: slots } = await supabase
    .from("time_slots")
    .select("id, weekday, start_time")
    .in("id", slotIds.length ? slotIds : [-1])
    .order("weekday")
    .order("start_time");

  const welcome = params.welcome === "1";
  const saved = params.saved === "1";

  return (
    <div className="space-y-6 py-8">
      <div>
        <p className="eyebrow">{welcome ? "You're in" : "Hej"}</p>
        <h1 className="mt-3 text-4xl">
          {welcome ? `Welcome, ${profile.first_name}.` : `Hi, ${profile.first_name}.`}
        </h1>
        {saved && (
          <p className="mt-3 text-sm text-sage" role="status">
            Your details are saved.
          </p>
        )}
      </div>

      <section className="card flex gap-5">
        <CupMark className="h-10 w-10 shrink-0 text-clay" />
        <div>
          <h2 className="text-xl">Your table is being set</h2>
          <p className="mt-2 leading-relaxed text-roast">
            We&rsquo;ll email you before the season starts with your café, your captain and the
            first names of your tablemates.
          </p>
        </div>
      </section>

      <section className="card">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl">Your details</h2>
          <Link href="/onboarding" className="text-sm underline underline-offset-4">
            Edit
          </Link>
        </div>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <Detail label="Tablemates will see">
            {profile.first_name} {profile.last_name?.charAt(0)}.
          </Detail>
          <Detail label="Job function">{profile.job_function}</Detail>
          <Detail label="Neighbourhood">{profile.neighbourhood}</Detail>
          <Detail label="Workplace (private)">{profile.company}</Detail>
        </dl>
        <div className="mt-5">
          <p className="text-muted">Interests</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {profile.interests?.map((i) => (
              <li key={i} className="rounded-full bg-oat px-3 py-1 text-sm text-roast">
                {i}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-5">
          <p className="text-sm text-muted">Times that work</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {(slots ?? []).map((s) => (
              <li key={s.id} className="rounded-full bg-sage-soft px-3 py-1 text-sm text-roast">
                {weekdayName(s.weekday, true)} {formatTime(s.start_time)}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className="mt-0.5 text-espresso">{children}</dd>
    </div>
  );
}
