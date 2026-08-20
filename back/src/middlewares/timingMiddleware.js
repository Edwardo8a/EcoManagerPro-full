export const timingMiddleware = (req, res, next) => {
  req.startTime = Date.now();
  next();
};