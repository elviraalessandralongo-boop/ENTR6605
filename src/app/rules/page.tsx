import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/brand";

export const metadata: Metadata = { title: "House rules" };

const rules = [
  {
    title: "Just conversation",
    body: "Talk about anything: weekends, books, the city, the coffee. Work can come up, but it isn't the point.",
  },
  {
    title: "No selling",
    body: "No pitching, recruiting, prospecting or handing out cards. If someone does, tell us privately and we'll handle it.",
  },
  {
    title: "Twenty minutes, on time",
    body: "Arrive on time and leave on time. Everyone has a meeting to get back to.",
  },
  {
    title: "RSVP honestly",
    body: "Can't make it? Say so before Wednesday. If you miss two in a row without a word, we'll check you're still in.",
  },
  {
    title: "Be kind",
    body: "Listen as much as you talk, and make room for the quiet person at the table.",
  },
];

export default function RulesPage() {
  return (
    <>
      <SiteHeader>
        <Link href="/login" className="btn-quiet px-4 py-2">
          Sign in
        </Link>
      </SiteHeader>
      <main className="mx-auto w-full max-w-2xl px-5 py-10 sm:px-8">
        <p className="eyebrow">House rules</p>
        <h1 className="mt-3 text-4xl">Five small rules</h1>
        <ol className="mt-8 space-y-4">
          {rules.map((rule, i) => (
            <li key={rule.title} className="card flex gap-5">
              <span className="font-serif text-2xl text-clay">{i + 1}</span>
              <div>
                <h2 className="text-xl">{rule.title}</h2>
                <p className="mt-1.5 leading-relaxed text-roast">{rule.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </main>
      <SiteFooter />
    </>
  );
}
