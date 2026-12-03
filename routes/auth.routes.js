const { Router } = require("express");

const {
  handleSignup,
  handleSignin,
  handleSignout,
} = require("../controllers/auth.controller");

const router = Router();

router.post("/signup", handleSignup);
router.post("/login", handleSignin);
router.post("/logout", handleSignout);

module.exports = router;
