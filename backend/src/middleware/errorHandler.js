export const errorHandler = (err, req, res, next) => {
  console.error('API Error:', err);

  const statusCode = err.statusCode || (res.statusCode !== 200 ? res.statusCode : 500);
  const errorTitle = err.error || (
    statusCode === 400 ? 'Bad Request' :
    statusCode === 401 ? 'Unauthorized' :
    statusCode === 403 ? 'Forbidden' :
    statusCode === 404 ? 'Not Found' :
    statusCode === 409 ? 'Conflict' : 'Internal Server Error'
  );

  res.status(statusCode).json({
    error: errorTitle,
    message: err.message || 'An unexpected server error occurred.'
  });
};
