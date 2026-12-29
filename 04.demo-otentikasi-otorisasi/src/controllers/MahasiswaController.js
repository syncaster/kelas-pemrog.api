import { Mahasiswa } from "../models/Mahasiswa.js";
import { NotFoundError, ValidationError, ConflictError } from "../errors/AppError.js";

export class MahasiswaController {
  constructor(repo) { this.repo = repo; }

  getAll = async (req, res) => res.json(await this.repo.findAll());

  getById = async (req, res) => {
    const m = await this.repo.findById(req.params.nim);
    if (!m) throw new NotFoundError(`Mahasiswa ${req.params.nim} tidak ditemukan`);
    res.json(m);
  };

  create = async (req, res) => {
    const { nim, nama, jurusan } = req.body ?? {};
    if (!nim || !nama || !jurusan) throw new ValidationError("nim, nama, dan jurusan wajib diisi");
    if (await this.repo.findById(nim)) throw new ConflictError("NIM sudah ada");
    res.status(201).json(await this.repo.save(new Mahasiswa({ nim, nama, jurusan })));
  };

  update = async (req, res) => {
    const lama = await this.repo.findById(req.params.nim);
    if (!lama) throw new NotFoundError(`Mahasiswa ${req.params.nim} tidak ditemukan`);
    const { nama = lama.nama, jurusan = lama.jurusan } = req.body ?? {};
    res.json(await this.repo.save(new Mahasiswa({ nim: lama.nim, nama, jurusan })));
  };

  remove = async (req, res) => {
    const ada = await this.repo.delete(req.params.nim);
    if (!ada) throw new NotFoundError(`Mahasiswa ${req.params.nim} tidak ditemukan`);
    res.status(204).end();
  };
}
