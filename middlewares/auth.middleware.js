const { validateToken } = require("../utils/jwt");

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }

  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }

  return null;
}

function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);

    if (!token) {
      const err = new Error("Authentication required. Please sign in.");
      err.statusCode = 401;
      err.code = "AUTH_TOKEN_MISSING";
      throw err;
    }

    const payload = validateToken(token);
    req.user = {
      ...payload,
      id: payload.id || payload._id,
    }; // { _id, fullName, email, profileImage, role, iat, exp, iss }
    req.token = token;

    return next();
  } catch (err) {
    return next(err);
  }
}

function optionalAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (token) {
      req.user = validateToken(token);
      req.token = token;
    }
  } catch {
    // Ignore invalid/expired token on public routes and treat request as guest
    req.user = null;
  }
  return next();
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      const err = new Error(
        "You do not have permission to perform this action.",
      );
      err.statusCode = 403;
      err.code = "FORBIDDEN";
      return next(err);
    }
    return next();
  };
}

module.exports = {
  requireAuth,
  optionalAuth,
  requireRole,
};
