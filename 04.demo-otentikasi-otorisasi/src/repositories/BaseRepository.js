// Kontrak: semua repository harus punya method ini
export class BaseRepository {
  async findAll() { throw new Error("findAll belum diimplementasi"); }
  async findById() { throw new Error("findById belum diimplementasi"); }
  async save() { throw new Error("save belum diimplementasi"); }
  async delete() { throw new Error("delete belum diimplementasi"); }
}
