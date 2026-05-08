const Expense = require('../models/expense.model');

const expenseService = {
  async getExpensesByMonth(userId, year, month) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    return Expense.find({
      user: userId,
      date: { $gte: start, $lte: end },
    }).sort({ date: 1 });
  },

  async getExpensesByDay(userId, year, month) {
    const expenses = await this.getExpensesByMonth(userId, year, month);
    // Group by day
    const grouped = {};
    expenses.forEach((exp) => {
      const day = new Date(exp.date).getDate();
      if (!grouped[day]) grouped[day] = [];
      grouped[day].push(exp);
    });
    return grouped;
  },

  async getTotalByMonth(userId, year, month) {
    const expenses = await this.getExpensesByMonth(userId, year, month);
    return expenses.reduce((sum, e) => sum + e.amount, 0);
  },

  async getTotalByCategory(userId, year, month) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    return Expense.aggregate([
      { $match: { user: userId, date: { $gte: start, $lte: end } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]);
  },

  async createExpense(userId, data) {
    const expense = new Expense({ ...data, user: userId });
    return expense.save();
  },

  async getExpenseById(id, userId) {
    return Expense.findOne({ _id: id, user: userId });
  },

  async updateExpense(id, userId, data) {
    return Expense.findOneAndUpdate({ _id: id, user: userId }, data, { new: true });
  },

  async deleteExpense(id, userId) {
    return Expense.findOneAndDelete({ _id: id, user: userId });
  },

  async getRecentExpenses(userId, limit = 5) {
    return Expense.find({ user: userId }).sort({ date: -1 }).limit(limit);
  },
};

module.exports = expenseService;
