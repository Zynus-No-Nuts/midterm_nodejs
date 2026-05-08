const expenseService = require("../services/expense.service");
const { expenseSchema } = require("../helpers/validation.helper");
const { CATEGORIES } = require("../models/expense.model");
const {
  formatCurrency,
  getDaysInMonth,
  getFirstDayOfMonth,
  MONTH_NAMES,
} = require("../helpers/format.helper");

const expenseController = {
  async getCalendar(req, res) {
    try {
      const now = new Date();
      const year = parseInt(req.query.year) || now.getFullYear();
      const month = parseInt(req.query.month) || now.getMonth() + 1;

      const expensesByDay = await expenseService.getExpensesByDay(
        req.user._id,
        year,
        month,
      );
      const totalMonth = await expenseService.getTotalByMonth(
        req.user._id,
        year,
        month,
      );
      const categoryTotals = await expenseService.getTotalByCategory(
        req.user._id,
        year,
        month,
      );

      const daysInMonth = getDaysInMonth(year, month);
      const firstDay = getFirstDayOfMonth(year, month);

      const prevMonth =
        month === 1
          ? { year: year - 1, month: 12 }
          : { year, month: month - 1 };
      const nextMonth =
        month === 12
          ? { year: year + 1, month: 1 }
          : { year, month: month + 1 };

      res.render("expenses/calendar", {
        title: `Chi tiêu ${MONTH_NAMES[month - 1]} ${year}`,
        year,
        month,
        monthName: MONTH_NAMES[month - 1],
        daysInMonth,
        firstDay,
        expensesByDay,
        totalMonth,
        categoryTotals,
        prevMonth,
        nextMonth,
        formatCurrency,
        CATEGORIES,
        today: now.getDate(),
        isCurrentMonth:
          year === now.getFullYear() && month === now.getMonth() + 1,
      });
    } catch (err) {
      next(err);
    }
  },

  async getCreate(req, res) {
    const dateParam = req.query.date || "";
    res.render("expenses/form", {
      title: "Thêm chi tiêu",
      expense: null,
      CATEGORIES,
      error: null,
      values: { date: dateParam },
    });
  },

  async postCreate(req, res) {
    const { error, value } = expenseSchema.validate(req.body);
    if (error) {
      return res.render("expenses/form", {
        title: "Thêm chi tiêu",
        expense: null,
        CATEGORIES,
        error: error.details[0].message,
        values: req.body,
      });
    }
    try {
      await expenseService.createExpense(req.user._id, value);
      const date = new Date(value.date);
      res.redirect(
        `/app?year=${date.getFullYear()}&month=${date.getMonth() + 1}`,
      );
    } catch (err) {
      res.render("expenses/form", {
        title: "Thêm chi tiêu",
        expense: null,
        CATEGORIES,
        error: err.message,
        values: req.body,
      });
    }
  },

  async getEdit(req, res) {
    try {
      const expense = await expenseService.getExpenseById(
        req.params.id,
        req.user._id,
      );
      if (!expense) return res.redirect("/app");
      res.render("expenses/form", {
        title: "Sửa chi tiêu",
        expense,
        CATEGORIES,
        error: null,
        values: expense,
      });
    } catch (err) {
      res.redirect("/app");
    }
  },

  async putEdit(req, res) {
    const { error, value } = expenseSchema.validate(req.body);
    if (error) {
      const expense = await expenseService.getExpenseById(
        req.params.id,
        req.user._id,
      );
      return res.render("expenses/form", {
        title: "Sửa chi tiêu",
        expense,
        CATEGORIES,
        error: error.details[0].message,
        values: req.body,
      });
    }
    try {
      const updated = await expenseService.updateExpense(
        req.params.id,
        req.user._id,
        value,
      );
      const date = new Date(updated.date);
      res.redirect(
        `/app?year=${date.getFullYear()}&month=${date.getMonth() + 1}`,
      );
    } catch (err) {
      res.redirect("/app");
    }
  },

  async deleteExpense(req, res) {
    try {
      const expense = await expenseService.getExpenseById(
        req.params.id,
        req.user._id,
      );
      const year = expense
        ? new Date(expense.date).getFullYear()
        : new Date().getFullYear();
      const month = expense
        ? new Date(expense.date).getMonth() + 1
        : new Date().getMonth() + 1;
      await expenseService.deleteExpense(req.params.id, req.user._id);
      res.redirect(`/app?year=${year}&month=${month}`);
    } catch (err) {
      res.redirect("/app");
    }
  },
};

module.exports = expenseController;
