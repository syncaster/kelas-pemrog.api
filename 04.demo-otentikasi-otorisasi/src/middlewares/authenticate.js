import { UnauthorizedError } from "../errors/AppError.js";

export function buatAuthenticate(tokenService) {
  return (req, res, next) => {
    const header = req.headers.authorization ?? "";
    const [skema, token] = header.split(" ");

    if (skema !== "Bearer" || !token) {
      throw new UnauthorizedError("Token tidak ditemukan");
    }

    const payload = tokenService.verify(token);
    req.user = { id: payload.sub, role: payload.role };
    next();
  };
}
