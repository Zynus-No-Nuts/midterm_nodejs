const authService = require("../services/auth.service");

const attachUser = async (req, res, next) => {
  res.locals.user = res.locals.user || null;
  const token = req.cookies.token;
  if (!token) return next();
  try {
    const decoded = authService.verifyToken(token);
    const user = await authService.getUserById(decoded.id);
    if (user) {
      req.user = user;
      res.locals.user = user;
    }
  } catch (err) {
    res.clearCookie("token");
  }
  next();
};

const authMiddleware = async (req, res, next) => {
  if (req.user) return next();
  try {
    const token = req.cookies.token;
    if (!token) return res.redirect("/auth/login");
    const decoded = authService.verifyToken(token);
    const user = await authService.getUserById(decoded.id);
    if (!user) return res.redirect("/auth/login");
    req.user = user;
    res.locals.user = user;
    next();
  } catch (err) {
    res.clearCookie("token");
    return res.redirect("/auth/login");
  }
};

const guestMiddleware = (req, res, next) => {
  if (req.user) return res.redirect("/app");
  const token = req.cookies.token;
  if (!token) return next();
  try {
    const decoded = authService.verifyToken(token);
    if (decoded?.id) return res.redirect("/app");
  } catch (err) {
    res.clearCookie("token");
  }
  next();
};

module.exports = { authMiddleware, guestMiddleware, attachUser };
