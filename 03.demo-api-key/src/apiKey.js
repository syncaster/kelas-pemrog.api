// Slide 10: API Key
export function apiKeyAuth(req, res, next) {
  const kunci = req.headers["x-api-key"];

  // tambahan: kalau API_KEY di .env kosong, jangan loloskan siapa pun
  if (!process.env.API_KEY || kunci !== process.env.API_KEY) {
    return res.status(401).json({
      status: "error",
      pesan: "API key tidak valid",
    });
  }
  next();
}
