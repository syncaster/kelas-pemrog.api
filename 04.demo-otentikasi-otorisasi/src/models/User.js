import { BaseModel } from "./BaseModel.js";
import { ROLES } from "../auth/roles.js";
import { ValidationError } from "../errors/AppError.js";

export class User extends BaseModel {
  #passwordHash; // private

  constructor({ id, nama, email, passwordHash, role }) {
    super(id);
    this.nama = nama;
    this.email = email;
    this.role = role ?? ROLES.MAHASISWA;
    this.#passwordHash = passwordHash;
    if (!Object.values(ROLES).includes(this.role)) {
      throw new ValidationError("Role tidak dikenal");
    }
  }

  get passwordHash() {
    return this.#passwordHash;
  }

  toJSON() {
    const { id, nama, email, role } = this;
    return { id, nama, email, role }; // tanpa passwordHash
  }
}
