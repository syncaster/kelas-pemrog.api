import { ROLES } from "../auth/roles.js";
import { ForbiddenError } from "../errors/AppError.js";

export function adminAtauPemilik(req, res, next) {
  const { id, role } = req.user;
  if (role === ROLES.ADMIN || id === req.params.id) {
    return next();
  }
  throw new ForbiddenError();
}
