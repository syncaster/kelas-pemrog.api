import { test } from "node:test";
import assert from "node:assert/strict";

process.env.JWT_SECRET = "rahasia-untuk-tes-minimal-32-karakter-ok";
process.env.ADMIN_PASSWORD = "admin12345";
process.env.DOSEN_PASSWORD = "dosen12345";
delete process.env.LOGIN_LIMIT;   // pakai batas bawaan: 5

const { buatApp } = await import("../src/app.js");

test("login ke-6 dalam 15 menit mendapat 429", async () => {
  const app = await buatApp();
  const server = await new Promise((r) => { const s = app.listen(0, () => r(s)); });
  const url = `http://localhost:${server.address().port}/api/auth/login`;
  const kode = [];
  for (let i = 0; i < 6; i++) {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@kampus.ac.id", password: "salah-terus" }) });
    kode.push(res.status);
  }
  server.close();
  assert.deepEqual(kode, [401, 401, 401, 401, 401, 429]);
});
