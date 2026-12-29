import rateLimit from "express-rate-limit";

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  // Batas bisa diubah lewat .env agar mudah diuji (default 5 sesuai materi)
  limit: Number(process.env.LOGIN_LIMIT) || 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "error",
    pesan: "Terlalu banyak percobaan, coba lagi nanti",
  },
});
