export class ApiError extends Error {
  constructor(status, code, message, extra = {}) { super(message || code); this.status = status; this.code = code; Object.assign(this, extra); }
  toJSON() { return { error: { code: this.code, message: this.message, ...(this.fields ? { fields: this.fields } : {}) } }; }
}
export const badRequest = (code, msg, fields) => new ApiError(400, code, msg, { fields });
export const invalid = (fields) => new ApiError(400, 'VALIDATION', 'Some fields are invalid.', { fields });
export const unauthorized = (msg = 'Login required.') => new ApiError(401, 'UNAUTHENTICATED', msg);
export const forbidden = (code = 'FORBIDDEN', msg = 'Not allowed.') => new ApiError(403, code, msg);
export const notFound = (msg = 'Not found.') => new ApiError(404, 'NOT_FOUND', msg);
export const conflict = (code, msg, extra) => new ApiError(409, code, msg, extra);
export const unprocessable = (code, msg, extra) => new ApiError(422, code, msg, extra);

/** Map database errors to safe API errors; anything unknown stays a 500 without details. */
export function fromDb(e) {
  switch (e?.code) {
    case '23505': return conflict('DUPLICATE', 'A record with the same unique value already exists.');
    case '23503': return badRequest('INVALID_REFERENCE', 'A referenced record does not exist or is in use.');
    case '23514': return badRequest('CONSTRAINT', 'A value is out of the allowed range.');
    case '22021': case '22P05': case '22P02': case '22007': case '22008': case '22003': return badRequest('INVALID_VALUE', 'A value has an invalid format.');
    case 'FS001': return conflict('ILLEGAL_TRANSITION', e.message);
    case 'FS002': return forbidden('FORBIDDEN', e.message);
    case 'FS003': return forbidden('SELF_APPROVAL', 'The uploader cannot approve or publish their own theme.');
    case '40001': case '40P01': return new ApiError(409, 'RETRY', 'Concurrent update, please retry.');
    default: return null;
  }
}
