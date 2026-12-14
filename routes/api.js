const express = require("express");
const router = express.Router();

const authController = require("../controller/authController");
const componentController = require("../controller/componentController");
const buildController = require("../controller/buildController");
const buildItemController = require("../controller/buildItemController");
const wishlistController = require("../controller/wishlistController");
const noteController = require("../controller/noteController");
const authMiddleware = require("../middleware/authMiddleware");

// Autentikasi (tanpa token)
router.post("/auth/register", authController.register);
router.post("/auth/login", authController.login);
router.post("/auth/refresh", authController.refresh);

// Semua route di bawah ini wajib token (REQ-13)
router.use(authMiddleware);

router.post("/auth/logout", authController.logout);
router.get("/auth/me", authController.me);

// Komponen (Fitur 3.2)
router.get("/components", componentController.getAll);
router.get("/components/:id", componentController.getById);
router.post("/components", componentController.create);
router.put("/components/:id", componentController.update);
router.delete("/components/:id", componentController.remove);

// Konfigurasi PC (Fitur 3.3) + ringkasan (Fitur 3.5)
router.get("/builds", buildController.getAll);
router.get("/builds/:id", buildController.getById);
router.get("/builds/:id/summary", buildController.getSummary);
router.post("/builds", buildController.create);
router.put("/builds/:id", buildController.update);
router.delete("/builds/:id", buildController.remove);

// Komponen terpasang (Fitur 3.4)
router.get("/builds/:id/items", buildItemController.getAll);
router.post("/builds/:id/items", buildItemController.create);
router.put("/builds/:id/items/:itemId", buildItemController.update);
router.delete("/builds/:id/items/:itemId", buildItemController.remove);

// Wishlist (Fitur 3.6)
router.get("/wishlist", wishlistController.getAll);
router.get("/wishlist/:id", wishlistController.getById);
router.post("/wishlist", wishlistController.create);
router.put("/wishlist/:id", wishlistController.update);
router.delete("/wishlist/:id", wishlistController.remove);

// Catatan upgrade (Fitur 3.7)
router.get("/notes", noteController.getAll);
router.get("/notes/:id", noteController.getById);
router.post("/notes", noteController.create);
router.put("/notes/:id", noteController.update);
router.delete("/notes/:id", noteController.remove);

module.exports = router;
