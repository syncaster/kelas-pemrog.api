import { ValidationError } from "../errors/AppError.js";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class AuthValidator {
  static validateRegister({ nama, email, password } = {}) {
    const galat = [];
    if (!nama) galat.push("nama wajib diisi");
    if (!email || !EMAIL.test(email)) {
      galat.push("email tidak valid");
    }
    if (!password || password.length < 8 || password.length > 72) {
      galat.push("password harus 8 sampai 72 karakter");
    }
    if (galat.length) throw new ValidationError(galat.join(", "));
  }

  static validateLogin({ email, password } = {}) {
    if (!email || !password) {
      throw new ValidationError("email dan password wajib diisi");
    }
  }
}
