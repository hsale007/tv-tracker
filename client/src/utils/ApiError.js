export class ApiError extends Error {
  constructor(message, status, code, issues = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.issues = issues;
  }
}
