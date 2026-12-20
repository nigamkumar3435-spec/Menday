export type FieldErrors = Record<string, string>;

export type ActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: FieldErrors;
  values?: Record<string, string>;
  attempt?: number;
};

export const INITIAL_ACTION_STATE: ActionState = { ok: false, attempt: 0 };

export function nextAttempt(prev: ActionState | undefined): number {
  return (prev?.attempt ?? 0) + 1;
}
