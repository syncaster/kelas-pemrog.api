import { BaseRepository } from "./BaseRepository.js";

export class UserRepository extends BaseRepository {
  #data = new Map(); // kunci: id

  async findAll() {
    return [...this.#data.values()];
  }
  async findById(id) {
    return this.#data.get(id) ?? null;
  }
  async findByEmail(email) {
    const semua = [...this.#data.values()];
    return semua.find((u) => u.email === email) ?? null;
  }
  async save(user) {
    this.#data.set(user.id, user);
    return user;
  }
  async delete(id) {
    return this.#data.delete(id);
  }
}
