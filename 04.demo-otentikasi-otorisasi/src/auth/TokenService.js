import jwt from "jsonwebtoken";
import { UnauthorizedError } from "../errors/AppError.js";

export class TokenService {
  constructor(secret, expiresIn = "1h") {
    if (!secret || secret.length < 32) {
      throw new Error("JWT_SECRET minimal 32 karakter");
    }
    this.secret = secret;
    this.expiresIn = expiresIn;
  }

  sign(user) {
    return jwt.sign({ role: user.role }, this.secret, {
      subject: user.id,
      expiresIn: this.expiresIn,
    });
  }

  verify(token) {
    try {
      return jwt.verify(token, this.secret, {
        algorithms: ["HS256"],
      });
    } catch (err) {
      const kedaluwarsa = err.name === "TokenExpiredError";
      throw new UnauthorizedError(
        kedaluwarsa ? "Token kedaluwarsa" : "Token tidak valid"
      );
    }
  }
}
