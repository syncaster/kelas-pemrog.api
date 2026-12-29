import { BaseRepository } from "./BaseRepository.js";
import { Mahasiswa } from "../models/Mahasiswa.js";

export class MahasiswaRepository extends BaseRepository {
  #data = new Map([
    ["2201", new Mahasiswa({ nim: "2201", nama: "Budi Santoso", jurusan: "Informatika" })],
    ["2202", new Mahasiswa({ nim: "2202", nama: "Siti Aminah", jurusan: "Sistem Informasi" })],
  ]);

  async findAll() { return [...this.#data.values()]; }
  async findById(nim) { return this.#data.get(nim) ?? null; }
  async save(m) { this.#data.set(m.nim, m); return m; }
  async delete(nim) { return this.#data.delete(nim); }
}
