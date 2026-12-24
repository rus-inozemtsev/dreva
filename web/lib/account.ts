/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */
import { createStore, useStore } from "@/lib/store";
import type { Account } from "@/lib/types";
import { SIGNED_IN_KEY } from "@/lib/visitor";

/** Key under which the latest account is stored. */
export const ACCOUNT_KEY = "account";

/** What the server knows about the visitor. It is unknown without a connection. */
export type Visitor = Account | "guest" | "unknown";

/** Account whose notes this browser keeps. It is undefined until the page starts. */
export const account = createStore<Account | null | undefined>(undefined);

/** True if the session of the account has ended. */
export const isExpired = createStore(false);

/** Returns the account that was stored during the previous visit. */
function readAccount(): Account | null {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNT_KEY) ?? "null");
  } catch {
    return null;
  }
}

/**
 * Sets the account of the page.
 *
 * - stores the account that the server has found
 * - otherwise takes the stored account
 * - marks its session as ended if the server has found no session
 */
export function recognize(visitor: Visitor): void {
  if (typeof visitor === "object") {
    const { id, name, email } = visitor;
    account.set({ id, name, email });
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify({ id, name, email }));
    localStorage.setItem(SIGNED_IN_KEY, "true");
    return;
  }
  const stored = readAccount();
  account.set(stored);
  isExpired.set(stored !== null && visitor === "guest");
  if (visitor === "guest") {
    localStorage.removeItem(SIGNED_IN_KEY);
  }
}

/** Removes the stored account. */
export function forgetAccount(): void {
  localStorage.removeItem(ACCOUNT_KEY);
  localStorage.removeItem(SIGNED_IN_KEY);
}

/** Returns the account of the page. Before the start it is the account that the server has found. */
export function useAccount(visitor: Visitor): Account | null {
  const known = useStore(account);
  if (known !== undefined) {
    return known;
  }
  return typeof visitor === "object" ? visitor : null;
}
