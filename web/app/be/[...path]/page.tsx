/**
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 */
import { notFound } from "next/navigation";

/** Shows the "not found" page of the language for every unknown address. */
export default function Page() {
  notFound();
}
