// Slide 11: Basic Auth
export function basicAuth(req, res, next) {
  const header = req.headers.authorization ?? "";
  const [skema, kode] = header.split(" ");

  if (skema !== "Basic" || !kode) {
    res.set("WWW-Authenticate", "Basic");
    return res.status(401).json({ pesan: "Login diperlukan" });
  }
  const teks = Buffer.from(kode, "base64").toString();
  const [user, pass] = teks.split(":");

  if (user !== process.env.BASIC_USER || pass !== process.env.BASIC_PASS) {
    return res.status(401).json({ pesan: "Username atau password salah" });
  }
  next();
}
