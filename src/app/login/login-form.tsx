"use client";

import { useActionState, type ReactNode } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { sendMagicLink, type LoginState } from "./actions";

const initialState: LoginState = { status: "idle" };

export function LoginForm({ notice }: { notice?: ReactNode }) {
  const [state, formAction, pending] = useActionState(sendMagicLink, initialState);
  const ready = useHydrated();

  if (state.status === "sent") {
    return (
      <div className="text-center" role="status">
        <p className="eyebrow">Check your inbox</p>
        <h1 className="mt-3 text-3xl">Your link is on its way</h1>
        <p className="mt-4 leading-relaxed text-roast">
          We sent a sign-in link to <strong className="font-medium">{state.email}</strong>. Open
          it on this device to continue. It expires in an hour.
        </p>
        <p className="mt-6 text-sm text-muted">
          Nothing there? Check your spam folder, or{" "}
          <button
            type="button"
            className="underline underline-offset-4 hover:text-espresso"
            onClick={() => window.location.reload()}
          >
            try a different email
          </button>
          .
        </p>
      </div>
    );
  }

  const email = state.status === "error" ? state.email : "";

  return (
    <form action={formAction} noValidate>
      <p className="eyebrow">Join or sign in</p>
      <h1 className="mt-3 text-3xl">Pull up a chair</h1>
      <p className="mt-3 leading-relaxed text-roast">
        Enter your email and we&rsquo;ll send you a link. No password needed, new members and
        returning ones alike.
      </p>

      {state.status === "idle" && notice}

      <label htmlFor="email" className="field-label mt-6">
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        required
        defaultValue={email}
        placeholder="you@company.com"
        className="input"
        aria-invalid={state.status === "error"}
        aria-describedby={state.status === "error" ? "email-error" : undefined}
      />
      {state.status === "error" && (
        <p id="email-error" className="field-error" role="alert">
          {state.message}
        </p>
      )}

      <button type="submit" className="btn-primary mt-6 w-full" disabled={pending || !ready}>
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
    </form>
  );
}
