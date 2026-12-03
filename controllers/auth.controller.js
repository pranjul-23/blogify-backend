const authService = require("../services/auth.service");

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production", // HTTPS only in prod, HTTP allowed locally
  sameSite: "lax", // Works seamlessly because requests are same-origin!
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: "/",
};

async function handleSignup(req, res, next) {
  try {
    const { fullName, email, password, profileImage } = req.body;
    const { user } = await authService.register({
      fullName,
      email,
      password,
      profileImage,
    });

    return res.status(201).json({
      message: "User registered successfully",
      data: { user },
    });
  } catch (err) {
    next(err);
  }
}

async function handleSignin(req, res, next) {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.login({ email, password });

    res.cookie("token", token, COOKIE_OPTIONS);
    return res.status(200).json({
      success: true,
      message: "Signed in successfully",
      data: { user },
    });
  } catch (err) {
    next(err);
  }
}

const handleSignout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  return res
    .status(200)
    .json({ success: true, message: "Signed out successfully" });
};

module.exports = { handleSignup, handleSignin, handleSignout };
