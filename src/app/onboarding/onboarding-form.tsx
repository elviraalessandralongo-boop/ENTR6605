"use client";

import { useActionState, useState, useTransition, type FormEvent } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import {
  INTERESTS,
  JOB_FUNCTIONS,
  MAX_INTERESTS,
  MIN_INTERESTS,
  NEIGHBOURHOODS,
  formatTime,
  weekdayName,
} from "@/lib/options";
import { saveOnboarding, type OnboardingField, type OnboardingState } from "./actions";

export type Slot = {
  id: number;
  weekday: number;
  start_time: string;
  is_pilot_default: boolean;
};

export type OnboardingInitial = {
  firstName: string;
  lastName: string;
  company: string;
  jobFunction: string;
  neighbourhood: string;
  interests: string[];
  slotIds: number[];
  agreedAlready: boolean;
  editing: boolean;
};

const initialState: OnboardingState = { errors: {} };

export function OnboardingForm({ initial, slots }: { initial: OnboardingInitial; slots: Slot[] }) {
  const [state, formAction, pending] = useActionState(saveOnboarding, initialState);
  const [, startTransition] = useTransition();
  // The form submits through JavaScript (to keep values on errors), so wait until it's ready.
  const ready = useHydrated();
  const [interests, setInterests] = useState<string[]>(initial.interests);
  const [slotIds, setSlotIds] = useState<number[]>(() => {
    if (initial.slotIds.length) return initial.slotIds;
    const pilot = slots.find((s) => s.is_pilot_default);
    return pilot ? [pilot.id] : [];
  });

  // Submit manually so React doesn't reset the fields when there are validation errors.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  const err = (field: OnboardingField) => state.errors[field];
  const describedBy = (field: OnboardingField) => (err(field) ? `${field}-error` : undefined);

  const toggleInterest = (interest: string) =>
    setInterests((current) =>
      current.includes(interest)
        ? current.filter((i) => i !== interest)
        : current.length < MAX_INTERESTS
          ? [...current, interest]
          : current,
    );

  const toggleSlot = (id: number) =>
    setSlotIds((current) =>
      current.includes(id) ? current.filter((s) => s !== id) : [...current, id],
    );

  const weekdays = [...new Set(slots.map((s) => s.weekday))].sort();
  const times = [...new Set(slots.map((s) => s.start_time))].sort();
  const pilotSlot = slots.find((s) => s.is_pilot_default);

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {state.message && (
        <p className="rounded-2xl bg-oat-deep px-4 py-3 text-sm text-roast" role="alert">
          {state.message}
        </p>
      )}

      {/* About you */}
      <section className="card space-y-5">
        <div>
          <h2 className="text-2xl">About you</h2>
          <p className="mt-1 text-sm text-muted">
            Tablemates see your first name and last initial. Only the Fika team sees the rest.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            name="firstName"
            label="First name"
            autoComplete="given-name"
            defaultValue={initial.firstName}
            error={err("firstName")}
          />
          <TextField
            name="lastName"
            label="Last name"
            autoComplete="family-name"
            defaultValue={initial.lastName}
            error={err("lastName")}
          />
        </div>

        <TextField
          name="company"
          label="Workplace or company"
          autoComplete="organization"
          defaultValue={initial.company}
          error={err("company")}
          hint="Private: used to avoid seating you with your own colleagues."
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField
            name="jobFunction"
            label="Job function"
            options={JOB_FUNCTIONS}
            defaultValue={initial.jobFunction}
            error={err("jobFunction")}
          />
          <SelectField
            name="neighbourhood"
            label="Neighbourhood you live in"
            options={NEIGHBOURHOODS}
            defaultValue={initial.neighbourhood}
            error={err("neighbourhood")}
          />
        </div>
      </section>

      {/* Interests */}
      <fieldset className="card" aria-describedby={describedBy("interests")}>
        <legend className="sr-only">Interests</legend>
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-2xl" aria-hidden="true">
            A few interests
          </h2>
          <span
            className={`text-sm tabular-nums ${
              interests.length >= MIN_INTERESTS ? "text-sage" : "text-muted"
            }`}
            aria-live="polite"
          >
            {interests.length} of {MAX_INTERESTS}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted">
          Pick {MIN_INTERESTS} to {MAX_INTERESTS}. They give your table something to start on.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {INTERESTS.map((interest) => {
            const checked = interests.includes(interest);
            const full = !checked && interests.length >= MAX_INTERESTS;
            return (
              <label
                key={interest}
                className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors select-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-clay ${
                  checked
                    ? "border-espresso bg-espresso text-cream"
                    : full
                      ? "cursor-not-allowed border-line text-muted/60"
                      : "border-line bg-white text-roast hover:border-roast"
                }`}
              >
                <input
                  type="checkbox"
                  name="interests"
                  value={interest}
                  checked={checked}
                  disabled={full}
                  onChange={() => toggleInterest(interest)}
                  className="sr-only"
                />
                {interest}
              </label>
            );
          })}
        </div>
        {err("interests") && (
          <p id="interests-error" className="field-error" role="alert">
            {err("interests")}
          </p>
        )}
      </fieldset>

      {/* Time slots */}
      <fieldset className="card" aria-describedby={describedBy("slots")}>
        <legend className="sr-only">Weekly times you can do</legend>
        <h2 className="text-2xl" aria-hidden="true">
          When could you take a break?
        </h2>
        <p className="mt-1 text-sm text-muted">
          {pilotSlot
            ? `The pilot meets ${weekdayName(pilotSlot.weekday)}s at ${formatTime(pilotSlot.start_time)}. `
            : ""}
          Tick every 20-minute slot that could work so we can try new times later.
        </p>

        <div className="mt-5">
          <table className="w-full table-fixed border-separate border-spacing-1 text-sm sm:border-spacing-1.5">
            <thead>
              <tr>
                <th className="w-11 sm:w-16" />
                {weekdays.map((d) => (
                  <th key={d} scope="col" className="pb-1 font-medium text-roast">
                    <span className="sm:hidden">{weekdayName(d, true)}</span>
                    <span className="hidden sm:inline">{weekdayName(d)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {times.map((t) => (
                <tr key={t}>
                  <th scope="row" className="text-left font-medium text-roast">
                    {formatTime(t)}
                  </th>
                  {weekdays.map((d) => {
                    const slot = slots.find((s) => s.weekday === d && s.start_time === t);
                    if (!slot) return <td key={d} />;
                    const checked = slotIds.includes(slot.id);
                    return (
                      <td key={d}>
                        <label
                          className={`relative flex h-12 cursor-pointer items-center justify-center rounded-2xl border transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-clay ${
                            checked
                              ? "border-sage bg-sage-soft text-espresso"
                              : "border-line bg-white text-muted hover:border-roast"
                          }`}
                        >
                          <input
                            type="checkbox"
                            name="slots"
                            value={slot.id}
                            checked={checked}
                            onChange={() => toggleSlot(slot.id)}
                            className="sr-only"
                            aria-label={`${weekdayName(d)} ${formatTime(t)}`}
                          />
                          {checked ? <Check /> : <span aria-hidden="true">·</span>}
                          {slot.is_pilot_default && (
                            <span className="absolute -top-2 right-1 rounded-full bg-clay px-1.5 text-[10px] leading-4 font-medium text-cream">
                              pilot
                            </span>
                          )}
                        </label>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {err("slots") && (
          <p id="slots-error" className="field-error" role="alert">
            {err("slots")}
          </p>
        )}
      </fieldset>

      {/* House rules */}
      {!initial.agreedAlready && (
        <section className="card">
          <label className="flex cursor-pointer gap-3">
            <input
              type="checkbox"
              name="agree"
              className="mt-1 h-5 w-5 shrink-0 accent-espresso"
              aria-describedby={describedBy("agree")}
            />
            <span className="leading-relaxed text-roast">
              I&rsquo;m here for conversation. No selling, pitching or recruiting at the table.{" "}
              <a href="/rules" target="_blank" className="underline underline-offset-4">
                Read the house rules
              </a>
            </span>
          </label>
          {err("agree") && (
            <p id="agree-error" className="field-error" role="alert">
              {err("agree")}
            </p>
          )}
        </section>
      )}

      <button type="submit" className="btn-primary w-full sm:w-auto" disabled={pending || !ready}>
        {pending ? "Saving…" : initial.editing ? "Save changes" : "Save and join"}
      </button>
    </form>
  );
}

function TextField({
  name,
  label,
  hint,
  error,
  ...props
}: {
  name: OnboardingField;
  label: string;
  hint?: string;
  error?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type="text"
        className="input"
        aria-invalid={Boolean(error)}
        aria-describedby={[hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ") || undefined}
        {...props}
      />
      {hint && (
        <p id={`${name}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function SelectField({
  name,
  label,
  options,
  defaultValue,
  error,
}: {
  name: OnboardingField;
  label: string;
  options: readonly string[];
  defaultValue: string;
  error?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <div className="relative">
        <select
          id={name}
          name={name}
          defaultValue={defaultValue}
          className="input appearance-none pr-10"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
        >
          <option value="" disabled>
            Choose one
          </option>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <svg
          viewBox="0 0 20 20"
          className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-muted"
          fill="none"
          aria-hidden="true"
        >
          <path d="M5.5 7.5 10 12l4.5-4.5" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </div>
      {error && (
        <p id={`${name}-error`} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5 text-sage" fill="none" aria-hidden="true">
      <path
        d="m5 10.5 3.2 3L15 6.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
