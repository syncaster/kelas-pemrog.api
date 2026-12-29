import { ForbiddenError, UnauthorizedError } from "../errors/AppError.js";

export function authorize(...rolesDiizinkan) {
  return (req, res, next) => {
    if (!req.user) throw new UnauthorizedError();

    if (!rolesDiizinkan.includes(req.user.role)) {
      throw new ForbiddenError();
    }
    next();
  };
}
