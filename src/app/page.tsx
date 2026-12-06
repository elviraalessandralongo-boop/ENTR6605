import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/brand";

const steps = [
  {
    title: "Sign up once",
    body: "Tell us a little about yourself and which weekly slots work. It takes two minutes.",
  },
  {
    title: "Meet your table",
    body: "We seat you with four or so people from nearby offices you haven't met. A volunteer captain keeps things easy.",
  },
  {
    title: "Twenty minutes, every week",
    body: "Same table, same café, for a four-to-six-week season. Wednesdays at 3pm during the pilot.",
  },
  {
    title: "Then, a fresh table",
    body: "Each new season we reshuffle so you never sit with the same person twice.",
  },
];

export default function LandingPage() {
  return (
    <>
      <SiteHeader>
        <Link href="/login" className="btn-quiet px-4 py-2">
          Sign in
        </Link>
      </SiteHeader>

      <main className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <section className="py-12 sm:py-20">
          <p className="eyebrow">A Toronto pilot · King &amp; Bay</p>
          <h1 className="mt-4 max-w-2xl text-[2.6rem] leading-[1.08] sm:text-6xl">
            A weekly coffee with people you haven&rsquo;t met yet.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-roast">
            Fika is the Swedish habit of stopping for coffee and conversation. Fika Break brings
            it downtown: twenty minutes, one table, a handful of neighbours from nearby offices.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/login" className="btn-primary">
              Join the pilot
            </Link>
            <Link href="/rules" className="btn-quiet">
              Read the house rules
            </Link>
          </div>
        </section>

        <section className="grid gap-4 pb-16 sm:grid-cols-2">
          {steps.map((step, i) => (
            <div key={step.title} className="card">
              <p className="font-serif text-3xl text-clay">{i + 1}</p>
              <h2 className="mt-3 text-xl">{step.title}</h2>
              <p className="mt-2 leading-relaxed text-roast">{step.body}</p>
            </div>
          ))}
        </section>

        <section className="mb-8 rounded-3xl bg-oat-deep px-6 py-10 text-center sm:px-12">
          <h2 className="text-2xl sm:text-3xl">Just conversation. No selling.</h2>
          <p className="mx-auto mt-3 max-w-lg leading-relaxed text-roast">
            No pitching, recruiting or prospecting. Fika Break is a break, not a networking
            event.
          </p>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
