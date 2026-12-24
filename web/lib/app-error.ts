/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/DOMException#error_names
 */

/** Reason why an action failed. */
export type ErrorCode =
  | "changed"
  | "denied"
  | "exists"
  | "failed"
  | "full"
  | "invalidName"
  | "notFound"
  | "notText"
  | "offline"
  | "otherAccount"
  | "signedOut"
  | "unsaved";

/** Error with a reason that the interface can explain. */
export class AppError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode, options?: ErrorOptions) {
    super(code, options);
    this.code = code;
  }
}

/** Reasons of the errors of the browser storage by their names. */
const NAMES: Record<string, ErrorCode> = {
  ConstraintError: "exists",
  InvalidModificationError: "exists",
  NoModificationAllowedError: "denied",
  NotAllowedError: "denied",
  NotFoundError: "notFound",
  QuotaExceededError: "full",
  SecurityError: "denied",
  TypeMismatchError: "exists",
};

/** Returns the reason of any error. */
export function codeOf(error: unknown): ErrorCode {
  if (error instanceof AppError) {
    return error.code;
  }
  return (error instanceof Error && NAMES[error.name]) || "failed";
}
