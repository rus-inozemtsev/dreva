/**
 * @see https://nextjs.org/docs/app/api-reference/functions/redirect
 */
import { redirect } from "next/navigation";
import { appLocale } from "@/lib/app-locale";
import { accountUrl } from "@/lib/env";

/** Opens the account page in the language of the working part. */
export async function GET(): Promise<never> {
  redirect(accountUrl(await appLocale()));
}
