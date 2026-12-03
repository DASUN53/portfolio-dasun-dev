export type ActionError = {
  code: string;
  message: string;
  fields?: Record<string, string[]>;
};

export type ActionResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: ActionError };

export function okResult<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function errResult(
  code: string,
  message: string,
  fields?: Record<string, string[]>
): ActionResult<never> {
  return { ok: false, error: { code, message, fields } };
}
