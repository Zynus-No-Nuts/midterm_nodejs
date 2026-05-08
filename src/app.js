require("dotenv").config();
const express = require("express");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const path = require("path");
const methodOverride = require("method-override");

const authRoutes = require("./routes/auth.routes");
const expenseRoutes = require("./routes/expense.routes");
const homeController = require("./controllers/home.controller");
const { authMiddleware, attachUser } = require("./helpers/auth.helper");

const app = express();

// View engine
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// Middleware
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(methodOverride("_method"));
app.use(attachUser);

// Static files
app.use(express.static(path.join(__dirname, "public")));

// Routes
app.get("/", (req, res, next) => {
  homeController.getHome(req, res).catch(next);
});
app.use("/auth", authRoutes);
app.use("/app", authMiddleware, expenseRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).render("partials/404", { title: "Không tìm thấy trang" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render("partials/error", {
    title: "Lỗi hệ thống",
    message: err.message,
  });
});

module.exports = app;
