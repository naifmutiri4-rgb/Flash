/** Error thrown by the package readers. `code` is stable and documented in README.md. */
export class GuardError extends Error {
  constructor(code, message, file) {
    super(message || code);
    this.name = 'GuardError';
    this.code = code;
    if (file !== undefined) this.file = file;
  }
}
