// Shape returned by every server action used with useActionState.
export type ActionState = { error?: string; success?: string } | null;

// Thrown for expected failures (validation, permissions); the message is shown to the user.
export class ActionError extends Error {}

export function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export function idField(formData: FormData, name: string): number {
  const id = Number(field(formData, name));
  if (!Number.isInteger(id) || id <= 0) throw new ActionError("Invalid request.");
  return id;
}

// Runs an action body and converts ActionError into a form error message.
export async function runAction(fn: () => Promise<string | void>): Promise<ActionState> {
  try {
    const success = await fn();
    return success ? { success } : null;
  } catch (error) {
    if (error instanceof ActionError) return { error: error.message };
    throw error;
  }
}
