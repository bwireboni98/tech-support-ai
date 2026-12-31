import { logger } from '../utils/logger.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(err, req, res, _next) {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload.'
    });
  }

  const statusCode = Number.isInteger(err?.statusCode) ? err.statusCode : 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    logger.error('Unhandled API error', {
      method: req.method,
      path: req.originalUrl,
      statusCode,
      error: err?.message
    });
  }

  const response = {
    success: false,
    message: isServerError && !err?.statusCode
      ? 'Unable to process your request. Please try again.'
      : (err?.message || 'Unable to process your request. Please try again.')
  };

  if (!isServerError && err?.details) {
    response.details = err.details;
  }

  return res.status(statusCode).json(response);
}
