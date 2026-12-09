function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404);
  next(error);
}

function errorHandler(error, req, res, next) {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = error.message || "Internal server error";

  if (error.name === "ValidationError") {
    statusCode = 400;
    message = "Database validation failed";
    const errors = Object.values(error.errors).map((item) => item.message);
    return res.status(statusCode).json({ success: false, message, errors });
  }

  if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid value supplied";
  }

  if (error.code === 11000) {
    statusCode = 400;
    message = "Duplicate value";
  }

  const response = { success: false, message };
  if (process.env.NODE_ENV !== "production" && statusCode === 500) {
    response.stack = error.stack;
  }

  res.status(statusCode).json(response);
}

module.exports = { notFound, errorHandler };