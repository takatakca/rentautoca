import { FunctionsHttpError } from "@supabase/supabase-js";

type ErrorPayload = { code?: unknown; error?: unknown; message?: unknown };
type HttpErrorLike = {
  name?: unknown;
  message?: unknown;
  context?: {
    status?: number;
    clone?: () => { json: () => Promise<unknown> };
    json?: () => Promise<unknown>;
  };
};

export class FunctionInvocationError extends Error {
  constructor(message: string, public readonly code?: string, public readonly status?: number) {
    super(message);
    this.name = "FunctionInvocationError";
  }
}

const textField = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

export async function decodeFunctionError(
  error: unknown,
  fallbackMessage = "The request could not be completed.",
): Promise<FunctionInvocationError> {
  const candidate = (error && typeof error === "object" ? error : {}) as HttpErrorLike;
  const isHttpError = error instanceof FunctionsHttpError || candidate.name === "FunctionsHttpError";
  let payload: ErrorPayload = {};
  let status: number | undefined;

  if (isHttpError && candidate.context) {
    status = typeof candidate.context.status === "number" ? candidate.context.status : undefined;
    try {
      const readable = typeof candidate.context.clone === "function" ? candidate.context.clone() : candidate.context;
      const parsed = await readable.json?.();
      if (parsed && typeof parsed === "object") payload = parsed as ErrorPayload;
    } catch {
      // Malformed/non-JSON bodies fall back to the SDK error message.
    }
  }

  return new FunctionInvocationError(
    textField(payload.message) || textField(payload.error) || textField(candidate.message) || fallbackMessage,
    textField(payload.code),
    status,
  );
}
