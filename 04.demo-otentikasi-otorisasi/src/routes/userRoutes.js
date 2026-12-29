import { Router } from "express";
import { adminAtauPemilik } from "../middlewares/adminAtauPemilik.js";

export function buatUserRoutes(controller, authenticate) {
  const router = Router();
  router.get("/:id", authenticate, adminAtauPemilik, controller.getUser);
  return router;
}
