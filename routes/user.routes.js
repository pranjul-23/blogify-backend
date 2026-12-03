const { Router } = require("express");
const { requireAuth } = require("../middlewares/auth.middleware");
const {
  handleGetCurrentUser,
  handleGetUserById,
} = require("../controllers/user.controller");

const router = Router();

router.get("/me", requireAuth, handleGetCurrentUser);
router.get("/:id", requireAuth, handleGetUserById);

module.exports = router;
