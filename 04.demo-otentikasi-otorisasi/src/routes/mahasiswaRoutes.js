import { Router } from "express";
import { authorize } from "../middlewares/authorize.js";
import { ROLES } from "../auth/roles.js";

const { ADMIN, DOSEN, MAHASISWA } = ROLES;
const adminSaja = authorize(ADMIN);
const staf = authorize(ADMIN, DOSEN);
const semuaPeran = authorize(ADMIN, DOSEN, MAHASISWA);

export function buatMahasiswaRoutes(controller, authenticate) {
  const router = Router();
  router.use(authenticate);

  router.get("/", staf, controller.getAll);
  router.get("/:nim", semuaPeran, controller.getById);
  router.post("/", adminSaja, controller.create);
  router.put("/:nim", adminSaja, controller.update);
  router.delete("/:nim", adminSaja, controller.remove);

  return router;
}
