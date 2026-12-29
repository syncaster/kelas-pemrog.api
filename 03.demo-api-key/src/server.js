import express from "express";
import { apiKeyAuth } from "./apiKey.js";
import { basicAuth } from "./basicAuth.js";

const app = express();

// Route publik (tanpa otentikasi)
app.get("/", (req, res) => res.json({ pesan: "Server demo jalan" }));

// Slide 10: dilindungi API key
app.use("/api/laporan", apiKeyAuth);
app.get("/api/laporan", (req, res) => {
  res.json({ status: "sukses", data: ["Laporan A", "Laporan B"] });
});

// Slide 11: dilindungi Basic Auth
app.use("/api/internal", basicAuth);
app.get("/api/internal", (req, res) => {
  res.json({ status: "sukses", data: "Data internal" });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server berjalan di http://localhost:${port}`));
