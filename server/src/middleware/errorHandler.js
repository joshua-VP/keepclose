export function notFound(req, res) {
  res.status(404).json({ error: { message: 'Route not found' } });
}

// Express recognises error handlers by their four arguments.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const status = err.status || 500;
  if (status >= 500) console.error(err);

  res.status(status).json({
    error: {
      // Never leak internal details for unexpected errors.
      message: status >= 500 ? 'Something went wrong' : err.message,
      ...(err.fields && { fields: err.fields }),
    },
  });
}
