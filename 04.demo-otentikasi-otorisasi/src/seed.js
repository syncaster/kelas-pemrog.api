import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";
import { User } from "./models/User.js";
import { ROLES } from "./auth/roles.js";

async function buatUser(repo, { nama, email, password, role }) {
  if (await repo.findByEmail(email)) return; // jangan dobel
  const hash = await bcrypt.hash(password, 10);
  await repo.save(new User({ id: randomUUID(), nama, email, passwordHash: hash, role }));
}

// Akun admin dibuat dari seed, tidak lewat /register
export async function seedAdmin(userRepository) {
  await buatUser(userRepository, {
    nama: "Administrator",
    email: "admin@kampus.ac.id",
    password: process.env.ADMIN_PASSWORD,
    role: ROLES.ADMIN,
  });
}

// Tambahan demo: satu akun dosen agar skenario RBAC bisa diuji
// (di materi, akun dosen dibuat lewat latihan POST /api/users)
export async function seedDosen(userRepository) {
  await buatUser(userRepository, {
    nama: "Dosen Demo",
    email: "dosen@kampus.ac.id",
    password: process.env.DOSEN_PASSWORD,
    role: ROLES.DOSEN,
  });
}
