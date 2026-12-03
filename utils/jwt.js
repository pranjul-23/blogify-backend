const JWT = require("jsonwebtoken");
const secret = process.env.JWT_SECRET;

if (!secret || secret.length < 32) {
  throw new Error(
    "FATAL: JWT_SECRET must be defined and at least 32 characters long.",
  );
}

const JWT_OPTIONS = {
  algorithm: "HS256",
  expiresIn: process.env.JWT_EXPIRES_IN || "1d", // Prevents immortal tokens
  issuer: "blogify-api",
};

function generateToken(user) {
  const payload = {
    _id: user._id || user.id,
    fullName: user.fullName,
    email: user.email,
    profileImage: user.profileImage,
    role: user.role,
  };

  const token = JWT.sign(payload, secret, JWT_OPTIONS);
  return token;
}

function validateToken(token) {
  try {
    return JWT.verify(token, secret, {
      algorithms: ["HS256"], // Prevents algorithm-confusion attacks
      issuer: "blogify-api",
    });
  } catch (err) {
    const authError = new Error(
      err.name === "TokenExpiredError"
        ? "Session expired. Please sign in again."
        : "Invalid authentication token.",
    );
    authError.statusCode = 401;
    authError.code =
      err.name === "TokenExpiredError" ? "TOKEN_EXPIRED" : "INVALID_TOKEN";
    throw authError;
  }
}

module.exports = {
  generateToken,
  validateToken,
};
