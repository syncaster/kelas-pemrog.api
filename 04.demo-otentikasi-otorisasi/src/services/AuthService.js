import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";
import { User } from "../models/User.js";
import { AuthValidator } from "../validators/AuthValidator.js";
import { ConflictError, UnauthorizedError } from "../errors/AppError.js";

const COST = 10;

export class AuthService {
  constructor(userRepository, tokenService) {
    this.users = userRepository;
    this.tokens = tokenService;
  }

  async register(data) {
    AuthValidator.validateRegister(data);
    if (await this.users.findByEmail(data.email)) {
      throw new ConflictError("Email sudah terdaftar");
    }
    const passwordHash = await bcrypt.hash(data.password, COST);
    const user = new User({
      id: randomUUID(),
      nama: data.nama,
      email: data.email,
      passwordHash, // role otomatis: mahasiswa (data.role DIABAIKAN)
    });
    return this.users.save(user);
  }

  async login(data) {
    AuthValidator.validateLogin(data);
    const user = await this.users.findByEmail(data.email);

    const cocok = user
      ? await bcrypt.compare(data.password, user.passwordHash)
      : false;

    if (!cocok) {
      throw new UnauthorizedError("Email atau password salah");
    }

    const token = this.tokens.sign(user);
    return { token, user };
  }

  async getProfile(id) {
    const user = await this.users.findById(id);
    if (!user) throw new UnauthorizedError("Akun tidak ditemukan");
    return user;
  }
}
