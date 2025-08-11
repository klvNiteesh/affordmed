// Logging middleware - used instead of console.log in production
module.exports = function (req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    // keep log data minimal and structured
    console.log(JSON.stringify({
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration
    }));
  });
  next();
};