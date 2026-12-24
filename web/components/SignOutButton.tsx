"use client";

import type { ReactNode } from "react";
import { signOut } from "@/lib/erase";
import { run } from "@/lib/workspace";

/** Properties of the button. */
interface SignOutButtonProps {
  /** Page to open after the sign-out. */
  page: string;
  className: string;
  children: ReactNode;
}

/** Button that ends the session and erases the notes of this browser. */
export function SignOutButton({ page, ...props }: SignOutButtonProps) {
  return (
    <button
      type="button"
      onClick={() => void run(() => signOut(page))}
      {...props}
    />
  );
}
