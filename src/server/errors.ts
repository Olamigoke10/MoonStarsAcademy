/** A problem the person can fix. Its message is safe to show; `field` places it. */
export class UserError extends Error {
  constructor(message: string, readonly field?: string) {
    super(message);
  }
}
