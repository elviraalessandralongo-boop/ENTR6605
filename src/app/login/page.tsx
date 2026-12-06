import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/brand";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Join or sign in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 pb-20">
        {/* The form is part of the static shell, so it works even before JavaScript loads. */}
        <div className="card">
          <LoginForm
            notice={
              <Suspense>
                <LinkErrorNotice searchParams={searchParams} />
              </Suspense>
            }
          />
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          By joining you agree to keep it to conversation: no selling.
        </p>
      </main>
    </>
  );
}

async function LinkErrorNotice({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const { error } = await searchParams;
  if (error !== "link") return null;
  return (
    <p className="mt-5 rounded-2xl bg-oat-deep px-4 py-3 text-sm text-roast" role="alert">
      That sign-in link has expired or was already used. Ask for a fresh one below.
    </p>
  );
}
