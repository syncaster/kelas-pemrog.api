import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";

import { UserRepository } from "./repositories/UserRepository.js";
import { MahasiswaRepository } from "./repositories/MahasiswaRepository.js";
import { TokenService } from "./auth/TokenService.js";
import { AuthService } from "./services/AuthService.js";
import { AuthController } from "./controllers/AuthController.js";
import { MahasiswaController } from "./controllers/MahasiswaController.js";
import { buatAuthenticate } from "./middlewares/authenticate.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { buatAuthRoutes } from "./routes/authRoutes.js";
import { buatUserRoutes } from "./routes/userRoutes.js";
import { buatMahasiswaRoutes } from "./routes/mahasiswaRoutes.js";
import { seedAdmin, seedDosen } from "./seed.js";

const originDiizinkan = (process.env.CORS_ORIGIN ?? "http://localhost:5173").split(",");

export async function buatApp() {
  const userRepository = new UserRepository();
  const tokenService = new TokenService(process.env.JWT_SECRET, process.env.JWT_EXPIRES_IN);
  const authService = new AuthService(userRepository, tokenService);
  const authController = new AuthController(authService);
  const mahasiswaController = new MahasiswaController(new MahasiswaRepository());
  const authenticate = buatAuthenticate(tokenService);

  await seedAdmin(userRepository);
  await seedDosen(userRepository);

  const app = express();
  app.use(helmet()); // header keamanan
  app.use(cors({
    origin: originDiizinkan,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }));
  app.use(express.json({ limit: "10kb" })); // batasi ukuran body

  app.use("/api/auth", buatAuthRoutes(authController, authenticate));
  app.use("/api/users", buatUserRoutes(authController, authenticate));
  app.use("/api/mahasiswa", buatMahasiswaRoutes(mahasiswaController, authenticate));
  app.use(errorHandler); // paling akhir
  return app;
}
