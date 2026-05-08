const expenseService = require("../services/expense.service");
const { MONTH_NAMES, formatCurrency } = require("../helpers/format.helper");

const homeController = {
  async getHome(req, res) {
    const isAuthenticated = Boolean(res.locals.user);
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    const previewData = {
      monthLabel: MONTH_NAMES[month - 1],
      topCategories: [],
      totalMonth: 0,
      hasData: false,
      statusText: "Chưa có dữ liệu",
      summaryText: "Bắt đầu thêm chi tiêu để theo dõi ngân sách theo danh mục.",
      calendarLink: `/app?year=${year}&month=${month}`,
    };

    if (isAuthenticated) {
      try {
        const [categoryTotals, totalMonth] = await Promise.all([
          expenseService.getTotalByCategory(res.locals.user._id, year, month),
          expenseService.getTotalByMonth(res.locals.user._id, year, month),
        ]);

        previewData.topCategories = categoryTotals.slice(0, 3).map((item) => ({
          category: item._id,
          total: item.total,
          totalText: formatCurrency(item.total),
        }));
        previewData.totalMonth = totalMonth;
        previewData.hasData = categoryTotals.length > 0;

        if (totalMonth <= 3000000) {
          previewData.statusText = "Ổn định";
        } else if (totalMonth <= 6000000) {
          previewData.statusText = "Cần theo dõi";
        } else {
          previewData.statusText = "Chi tiêu cao";
        }

        previewData.summaryText = previewData.hasData
          ? `Tổng tháng này: ${formatCurrency(totalMonth)}. Xem chi tiết trong bảng chi tiêu.`
          : "Tháng này chưa có chi tiêu nào. Hãy thêm khoản đầu tiên của bạn.";
      } catch (err) {
        console.error("Error loading preview data:", err);
        // Fallback: keep default previewData
      }
    }

    res.render("home/index", {
      title: "Tổng quan",
      isAuthenticated,
      previewData,
    });
  },
};

module.exports = homeController;
