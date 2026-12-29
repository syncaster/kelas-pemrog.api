import { AppError } from "../errors/AppError.js";

// Harus punya 4 parameter agar dikenali Express sebagai penangan error
export function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ status: "error", pesan: "Format JSON tidak valid" });
  }
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ status: "error", pesan: err.message });
  }
  console.error(err);
  res.status(500).json({ status: "error", pesan: "Terjadi kesalahan pada server" });
}
