import { test, before, after } from "node:test";
import assert from "node:assert/strict";

process.env.JWT_SECRET = "rahasia-untuk-tes-minimal-32-karakter-ok";
process.env.ADMIN_PASSWORD = "admin12345";
process.env.DOSEN_PASSWORD = "dosen12345";
process.env.LOGIN_LIMIT = "1000";   // supaya tes tidak terkena rate limit

const { buatApp } = await import("../src/app.js");
let server, base;
const T = {};

const kirim = (metode, url, { token, body } = {}) =>
  fetch(base + url, {
    method: metode,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

const login = async (email, password) =>
  (await (await kirim("POST", "/api/auth/login", { body: { email, password } })).json());

before(async () => {
  const app = await buatApp();
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://localhost:${server.address().port}`;
  T.admin = (await login("admin@kampus.ac.id", "admin12345")).token;
  T.dosen = (await login("dosen@kampus.ac.id", "dosen12345")).token;
  const reg = await (await kirim("POST", "/api/auth/register", {
    body: { nama: "Budi", email: "budi@kampus.ac.id", password: "rahasia123" } })).json();
  T.budiId = reg.id;
  T.mhs = (await login("budi@kampus.ac.id", "rahasia123")).token;
});
after(() => server.close());

test("register: 201, role mahasiswa, tanpa password/hash", async () => {
  const res = await kirim("POST", "/api/auth/register", {
    body: { nama: "Siti", email: "siti@kampus.ac.id", password: "rahasia123", role: "admin" } });
  const j = await res.json();
  assert.equal(res.status, 201);
  assert.equal(j.role, "mahasiswa");            // role dari body DIABAIKAN
  assert.equal(JSON.stringify(j).includes("hash"), false);
  assert.equal("password" in j, false);
});
test("register: email dobel 409, input salah 400", async () => {
  const dobel = await kirim("POST", "/api/auth/register", {
    body: { nama: "Budi 2", email: "budi@kampus.ac.id", password: "rahasia123" } });
  assert.equal(dobel.status, 409);
  const salah = await kirim("POST", "/api/auth/register", { body: { nama: "", email: "x", password: "1" } });
  assert.equal(salah.status, 400);
});
test("login: password salah dan email tak ada dijawab sama (401)", async () => {
  const a = await kirim("POST", "/api/auth/login", { body: { email: "budi@kampus.ac.id", password: "salah-salah" } });
  const b = await kirim("POST", "/api/auth/login", { body: { email: "tidakada@kampus.ac.id", password: "salah-salah" } });
  assert.equal(a.status, 401); assert.equal(b.status, 401);
  assert.deepEqual(await a.json(), await b.json());
});
test("hash tersimpan berbeda untuk password yang sama (salt)", async () => {
  const bcrypt = (await import("bcrypt")).default;
  const h1 = await bcrypt.hash("sama", 4), h2 = await bcrypt.hash("sama", 4);
  assert.notEqual(h1, h2);
  assert.ok(await bcrypt.compare("sama", h1) && await bcrypt.compare("sama", h2));
});
test("/me: tanpa token 401, token rusak 401, token benar 200", async () => {
  assert.equal((await kirim("GET", "/api/auth/me")).status, 401);
  assert.equal((await kirim("GET", "/api/auth/me", { token: T.mhs + "x" })).status, 401);
  const ok = await kirim("GET", "/api/auth/me", { token: T.mhs });
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).email, "budi@kampus.ac.id");
});
test("token kedaluwarsa dan token palsu ditolak", async () => {
  const jwt = (await import("jsonwebtoken")).default;
  const lama = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, { subject: "x", expiresIn: -10 });
  const r1 = await kirim("GET", "/api/auth/me", { token: lama });
  assert.equal(r1.status, 401); assert.equal((await r1.json()).pesan, "Token kedaluwarsa");
  const palsu = jwt.sign({ role: "admin" }, "secret-lain-yang-juga-panjang-32-karakter!!", { subject: "x" });
  const r2 = await kirim("GET", "/api/auth/me", { token: palsu });
  assert.equal(r2.status, 401); assert.equal((await r2.json()).pesan, "Token tidak valid");
});
test("RBAC: matriks pada slide 51", async () => {
  assert.equal((await kirim("GET", "/api/mahasiswa")).status, 401);
  assert.equal((await kirim("GET", "/api/mahasiswa", { token: T.mhs })).status, 403);
  assert.equal((await kirim("GET", "/api/mahasiswa", { token: T.dosen })).status, 200);
  assert.equal((await kirim("GET", "/api/mahasiswa/2201", { token: T.mhs })).status, 200);
  assert.equal((await kirim("DELETE", "/api/mahasiswa/2201", { token: T.dosen })).status, 403);
  assert.equal((await kirim("POST", "/api/mahasiswa", { token: T.dosen,
    body: { nim: "9", nama: "A", jurusan: "B" } })).status, 403);
  assert.equal((await kirim("DELETE", "/api/mahasiswa/2201", { token: T.admin })).status, 204);
  assert.equal((await kirim("DELETE", "/api/mahasiswa/2201", { token: T.admin })).status, 404);
});
test("kepemilikan (IDOR): pemilik dan admin boleh, orang lain 403", async () => {
  assert.equal((await kirim("GET", `/api/users/${T.budiId}`, { token: T.mhs })).status, 200);
  assert.equal((await kirim("GET", `/api/users/${T.budiId}`, { token: T.admin })).status, 200);
  assert.equal((await kirim("GET", `/api/users/${T.budiId}`, { token: T.dosen })).status, 403);
  assert.equal((await kirim("GET", "/api/users/id-lain", { token: T.mhs })).status, 403);
});
test("JSON rusak 400, bukan 500", async () => {
  const res = await fetch(base + "/api/auth/login", { method: "POST",
    headers: { "Content-Type": "application/json" }, body: "{rusak" });
  assert.equal(res.status, 400);
});
test("helmet memasang header keamanan", async () => {
  const res = await kirim("GET", "/api/auth/me");
  assert.equal(res.headers.get("x-powered-by"), null);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
});
