"use client";

import type { ReactNode } from "react";
import { isExpired, useAccount, type Visitor } from "@/lib/account";
import { useStore } from "@/lib/store";

/** Properties of the gate. */
interface AccountGateProps {
  visitor: Visitor;
  /** Visitors who see the contents: with an account, or without a session. */
  audience: "user" | "guest";
  children: ReactNode;
}

/** Shows its contents only to visitors with an account, or only to those who can sign in. */
export function AccountGate({ visitor, audience, children }: AccountGateProps) {
  const hasUser = useAccount(visitor) !== null;
  const isGuest = useStore(isExpired) || !hasUser;
  return (audience === "user" ? hasUser : isGuest) ? children : null;
}
