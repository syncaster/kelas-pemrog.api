export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
  }
}
export class ValidationError extends AppError {
  constructor(msg = "Data tidak valid") { super(msg, 400); }
}
export class NotFoundError extends AppError {
  constructor(msg = "Data tidak ditemukan") { super(msg, 404); }
}
export class UnauthorizedError extends AppError {
  constructor(msg = "Autentikasi diperlukan") { super(msg, 401); }
}
export class ForbiddenError extends AppError {
  constructor(msg = "Anda tidak berhak mengakses ini") { super(msg, 403); }
}
export class ConflictError extends AppError {
  constructor(msg = "Data sudah ada") { super(msg, 409); }
}
