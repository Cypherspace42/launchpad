"use client";

import { useState, useRef } from "react";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; message: string }
  | { status: "error"; message: string };

export default function WaitlistForm() {
  const [state, setState] = useState<State>({ status: "idle" });
  const inputRef = useRef<HTMLInputElement>(null);

  function handleInputChange() {
    if (state.status === "error") setState({ status: "idle" });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = inputRef.current?.value.trim() ?? "";
    setState({ status: "loading" });

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data: { message?: string; error?: string } = await res.json();

      if (res.ok) {
        setState({ status: "success", message: data.message ?? "You're on the list!" });
        if (inputRef.current) inputRef.current.value = "";
      } else {
        setState({ status: "error", message: data.error ?? "Something went wrong." });
      }
    } catch {
      setState({ status: "error", message: "Network error. Please try again." });
    }
  }

  const isLoading = state.status === "loading";

  return (
    <div className="w-full max-w-md">
      {state.status === "success" ? (
        <div
          role="alert"
          data-testid="success-message"
          className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-emerald-800"
        >
          <svg
            className="size-5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <p className="text-sm font-medium">{state.message}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 sm:flex-row">
          <input
            ref={inputRef}
            type="email"
            name="email"
            placeholder="you@example.com"
            required
            disabled={isLoading}
            aria-label="Email address"
            aria-describedby={state.status === "error" ? "waitlist-error" : undefined}
            data-testid="email-input"
            onChange={handleInputChange}
            className="h-12 flex-1 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none ring-0 transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading}
            data-testid="submit-button"
            className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-zinc-900 px-6 text-sm font-semibold text-white transition hover:bg-zinc-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <svg
                  className="size-4 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden
                >
                  <circle
                    className="opacity-25"
                    cx="12" cy="12" r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
                Joining…
              </>
            ) : (
              "Join waitlist"
            )}
          </button>
        </form>
      )}

      {state.status === "error" && (
        <p
          id="waitlist-error"
          role="alert"
          data-testid="error-message"
          className="mt-3 text-sm text-red-600"
        >
          {state.message}
        </p>
      )}
    </div>
  );
}
