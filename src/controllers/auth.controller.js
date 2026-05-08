const authService = require("../services/auth.service");
const { registerSchema, loginSchema } = require("../helpers/validation.helper");

const authController = {
  getLogin(req, res) {
    res.render("auth/login", { title: "Đăng nhập", error: null, values: {} });
  },

  getRegister(req, res) {
    res.render("auth/register", { title: "Đăng ký", error: null, values: {} });
  },

  async postLogin(req, res) {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.render("auth/login", {
        title: "Đăng nhập",
        error: error.details[0].message,
        values: req.body,
      });
    }
    try {
      const user = await authService.login(value.email, value.password);
      const token = authService.generateToken(user._id);
      res.cookie("token", token, {
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        sameSite: "lax",
      });
      res.redirect("/app");
    } catch (err) {
      res.render("auth/login", {
        title: "Đăng nhập",
        error: err.message,
        values: req.body,
      });
    }
  },

  async postRegister(req, res) {
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      return res.render("auth/register", {
        title: "Đăng ký",
        error: error.details[0].message,
        values: req.body,
      });
    }
    try {
      await authService.register({
        name: value.name,
        email: value.email,
        password: value.password,
      });
      res.redirect("/auth/login?registered=1");
    } catch (err) {
      res.render("auth/register", {
        title: "Đăng ký",
        error: err.message,
        values: req.body,
      });
    }
  },

  logout(req, res) {
    res.clearCookie("token");
    res.redirect("/auth/login");
  },
};

module.exports = authController;
