const bcrypt = require("bcrypt");
const userRepository = require("../repositories/user.repository");
const { generateToken } = require("../utils/jwt");

const BCRYPT_SALT_ROUNDS = 12;

// (prevents user-enumeration timing attacks)
const DUMMY_BCRYPT_HASH =
  "$2b$12$CwTycUXWue0Thq9StjUM0uJ8.0u8.0u8.0u8.0u8.0u8.0u8.0u8.";

async function register({ fullName, email, password, profileImage = "" }) {
  if (!fullName || !email || !password) {
    const err = new Error("fullName, email, and password are required.");
    err.statusCode = 400;
    throw err;
  }

  if (password.length < 8) {
    const err = new Error("Password must be at least 8 characters long.");
    err.statusCode = 400;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  const user = await userRepository.create({
    fullName,
    email,
    passwordHash,
    profileImage,
  });

  const token = generateToken(user);
  return { user, token };
}

/**
 * Replaces `User.matchPasswordAndGenrateToken(email, password)`.
 * Protects against user-enumeration via generic error messages & constant-time compare.
 */
async function login({ email, password }) {
  if (!email || !password) {
    const err = new Error("Email and password are required.");
    err.statusCode = 400;
    throw err;
  }

  const userWithHash = await userRepository.findByEmailWithPassword(email);

  // Always run bcrypt.compare even if user doesn't exist to prevent timing leaks
  const hashToCompare = userWithHash
    ? userWithHash.passwordHash
    : DUMMY_BCRYPT_HASH;
  const isPasswordValid = await bcrypt.compare(password, hashToCompare);

  if (!userWithHash || !isPasswordValid) {
    const authError = new Error("Invalid email or password.");
    authError.statusCode = 401;
    authError.code = "INVALID_CREDENTIALS";
    throw authError;
  }

  // Strip passwordHash before passing user object into generateToken()
  const { passwordHash, ...safeUser } = userWithHash;
  const token = generateToken(safeUser);

  return { user: safeUser, token };
}

module.exports = {
  register,
  login,
};
