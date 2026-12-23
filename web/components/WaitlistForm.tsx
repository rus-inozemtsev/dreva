/**
 * @see https://react.dev/reference/react/useActionState
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch
 */
"use client";

import { startTransition, useActionState } from "react";
import type { Locale } from "@/lib/locales";
import type { Messages } from "@/lib/messages";
import { FIELD, PRIMARY_BUTTON } from "@/lib/styles";

/** Name of the product in the waitlist. */
const PRODUCT = "dreva";

/** State of the form. */
type State = "idle" | "joined" | "invalid" | "tooOften" | "failed";

/** Properties of the waitlist form. */
interface WaitlistFormProps {
  /** Address of the waitlist API. */
  url: string;
  locale: Locale;
  texts: Messages["waitlist"];
}

/**
 * Adds an email to the waitlist.
 *
 * - sends the request without cookies
 * - converts the status of the answer to a state of the form
 */
async function join(
  url: string,
  email: string,
  locale: Locale,
): Promise<State> {
  try {
    const { ok, status } = await fetch(url, {
      method: "POST",
      credentials: "omit",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ product: PRODUCT, email, locale }),
    });
    if (ok) {
      return "joined";
    }
    if (status === 422) {
      return "invalid";
    }
    return status === 429 ? "tooOften" : "failed";
  } catch {
    return "failed";
  }
}

/** Form that adds the visitor to the waitlist of the product. */
export function WaitlistForm({ url, locale, texts }: WaitlistFormProps) {
  const [state, submit, isPending] = useActionState<State, string>(
    (_previous, email) => join(url, email, locale),
    "idle",
  );

  if (state === "joined") {
    return (
      <p role="status" className="text-xl">
        {texts.joined}
      </p>
    );
  }
  return (
    <form
      className="w-full max-w-md"
      onSubmit={(event) => {
        event.preventDefault();
        const email = String(new FormData(event.currentTarget).get("email"));
        startTransition(() => submit(email.trim()));
      }}
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          name="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder={texts.email}
          aria-label={texts.email}
          className={FIELD}
        />
        <button
          type="submit"
          disabled={isPending}
          className={`shrink-0 justify-center ${PRIMARY_BUTTON}`}
        >
          {texts.join}
        </button>
      </div>
      {state !== "idle" && (
        <p role="alert" className="mt-2 text-danger">
          {texts[state]}
        </p>
      )}
    </form>
  );
}
