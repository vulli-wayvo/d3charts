export function getErrorMessage(e: unknown): string {
  if (e instanceof Error) {
    return e.message;
  }
  if (typeof e === 'string') {
    return e;
  }
  return String(e);
}

const ABORT_ERROR = 'AbortError';

export class AbortError extends Error {
  constructor() {
    super(ABORT_ERROR);
    this.name = ABORT_ERROR;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AbortError);
    }
  }
}

export class UserError extends Error {}
