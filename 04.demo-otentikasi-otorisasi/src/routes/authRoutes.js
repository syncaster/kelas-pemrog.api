import { Router } from "express";
import { loginLimiter } from "../middlewares/loginLimiter.js";

export function buatAuthRoutes(controller, authenticate) {
  const router = Router();
  router.post("/register", controller.register);                 // publik
  router.post("/login", loginLimiter, controller.login);         // publik + rate limit
  router.get("/me", authenticate, controller.me);                // terlindungi
  return router;
}
