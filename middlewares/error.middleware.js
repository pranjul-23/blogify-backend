function errorHandler(err, req, res, next) {
  // Default fallback
  let statusCode = err.statusCode || 500;
  let code = err.code || "INTERNAL_SERVER_ERROR";
  let message = err.message || "An unexpected error occurred.";

  // Fallback mapping for raw PostgreSQL SQLSTATE codes (if not already caught in repository)
  if (err.code === "23505") {
    statusCode = 409;
    code = "RESOURCE_ALREADY_EXISTS";
    message = "A record with these unique details already exists.";
  } else if (err.code === "22P02") {
    statusCode = 400;
    code = "INVALID_ID_FORMAT";
    message = "Invalid identifier format provided.";
  } else if (err.code === "23503") {
    statusCode = 400;
    code = "INVALID_REFERENCE";
    message = "Referenced parent record does not exist.";
  }

  // Log full stack trace only for unexpected 500 server errors
  if (statusCode >= 500) {
    console.error("[SERVER ERROR]", {
      method: req.method,
      path: req.originalUrl,
      error: err,
    });

    // Never leak internal SQL/server details to clients in production
    if (process.env.NODE_ENV === "production") {
      message = "Internal server error.";
    }
  }

  return res.status(statusCode).json({
    success: false,
    error: message,
  });
}

module.exports = errorHandler;
