import { Router } from "express";
import {
  loginController,
  meController,
} from "../controllers/auth.controller.js";
import { updateProfileController } from "../controllers/profile.controller.js";
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/user.controller.js";
import {
  getAssets,
  getAssetById,
  createAsset,
  updateAsset,
  deleteAsset,
} from "../controllers/asset.controller.js";
import {
  getLoans,
  getLoanById,
  createLoan,
  updateLoan,
  deleteLoan,
} from "../controllers/loan.controller.js";
import {
  getFines,
  getFineById,
  createFine,
  updateFineDetails,
  payFine,
  waiveFine,
  deleteFine,
} from "../controllers/fine.controller.js";
import { getDashboardStats } from "../controllers/dashboard.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.js";

const router = Router();

// Auth routes
router.post("/auth/login", loginController);
router.get("/auth/me", authMiddleware, meController);

// Profile routes
router.patch("/profile", authMiddleware, updateProfileController);

// Dashboard routes
router.get("/dashboard/stats", authMiddleware, getDashboardStats);

// User/Karyawan routes (Admin Only)
router.get("/users", authMiddleware, requireRole("ADMIN"), getUsers);
router.get("/users/:id", authMiddleware, requireRole("ADMIN"), getUserById);
router.post("/users", authMiddleware, requireRole("ADMIN"), createUser);
router.put("/users/:id", authMiddleware, requireRole("ADMIN"), updateUser);
router.delete("/users/:id", authMiddleware, requireRole("ADMIN"), deleteUser);

// Asset routes
router.get("/assets", getAssets);
router.get("/assets/:id", getAssetById);
router.post("/assets", authMiddleware, requireRole("ADMIN"), createAsset);
router.put("/assets/:id", authMiddleware, requireRole("ADMIN"), updateAsset);
router.delete("/assets/:id", authMiddleware, requireRole("ADMIN"), deleteAsset);

// Loan routes
router.get("/loans", authMiddleware, getLoans);
router.get("/loans/:id", authMiddleware, getLoanById);
router.post("/loans", authMiddleware, createLoan);
router.put("/loans/:id", authMiddleware, requireRole("ADMIN"), updateLoan);
router.delete("/loans/:id", authMiddleware, requireRole("ADMIN"), deleteLoan);

// Fine routes
router.get("/fines", authMiddleware, getFines);
router.get("/fines/:id", authMiddleware, getFineById);
router.post("/fines", authMiddleware, requireRole("ADMIN"), createFine);
router.put(
  "/fines/:id",
  authMiddleware,
  requireRole("ADMIN"),
  updateFineDetails
); // Edit Detail
router.delete("/fines/:id", authMiddleware, requireRole("ADMIN"), deleteFine);

// Custom Actions (Task Based)
router.post("/fines/:id/pay", authMiddleware, requireRole("ADMIN"), payFine); // Aksi Bayar
router.post(
  "/fines/:id/waive",
  authMiddleware,
  requireRole("ADMIN"),
  waiveFine
); // Aksi Putihkan

// Add more routes here

export default router;
