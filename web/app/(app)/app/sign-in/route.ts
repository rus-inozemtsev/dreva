/**
 * @see https://nextjs.org/docs/app/api-reference/functions/redirect
 */
import { redirect } from "next/navigation";
import { appLocale } from "@/lib/app-locale";
import { signInUrl } from "@/lib/env";

/** Sends the visitor to the sign-in in the language of the working part. */
export async function GET(): Promise<never> {
  redirect(signInUrl(await appLocale()));
}
