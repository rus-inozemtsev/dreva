/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/proxy
 * @see https://nextjs.org/docs/app/api-reference/functions/next-response#rewrite
 */
import { type NextRequest, NextResponse } from "next/server";
import { apiUrl } from "@/lib/env";

/** Forwards requests of the API to the Dreva API with the same path and query. */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  return NextResponse.rewrite(apiUrl(`${pathname}${search}`));
}

export const config = { matcher: "/api/:path*" };
