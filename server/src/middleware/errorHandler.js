/**
 * Handles unmatched routes with a consistent 404 JSON response.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Centralized Express error handler that translates Mongoose and runtime errors
 * into predictable HTTP status codes without leaking stack traces.
 */
export function errorHandler(err, _req, res, _next) {
  if (err.name === 'CastError') {
    return res.status(400).json({
      error: 'Invalid subscription ID format.',
    });
  }

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    return res.status(400).json({
      error: details[0]?.message || 'Validation failed.',
      details,
    });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error('Unhandled server error:', err);
  }

  return res.status(statusCode).json({
    error: statusCode >= 500 ? 'Internal server error.' : err.message,
  });
}
