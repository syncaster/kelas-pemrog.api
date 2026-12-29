import { BaseModel } from "./BaseModel.js";

export class Mahasiswa extends BaseModel {
  constructor({ nim, nama, jurusan }) {
    super(nim);
    this.nim = nim;
    this.nama = nama;
    this.jurusan = jurusan;
  }
}
