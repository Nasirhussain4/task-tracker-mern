// Handle 404 Routes
export const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API Route Not Found - ${req.originalUrl}`
  });
};

// Global Error Handler
export const errorHandler = (err, req, res, next) => {
  console.error("Backend Error: ", err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Server Error';

  // Mongoose bad ObjectId (CastError)
  if (err.name === 'CastError') {
    message = `Invalid ID format: ${err.value}`;
    statusCode = 400;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    message = Object.values(err.errors).map(val => val.message).join(', ');
    statusCode = 400;
  }

  res.status(statusCode).json({
    success: false,
    message
  });
};
