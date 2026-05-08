# 💰 Chi Tiêu Cá Nhân

Ứng dụng quản lý chi tiêu cá nhân với giao diện lịch trực quan, được xây dựng bằng Express.js + MongoDB + EJS.

## 🛠 Công nghệ sử dụng

- **Backend**: Express.js, Node.js
- **Database**: MongoDB + Mongoose
- **View Engine**: EJS
- **Auth**: JWT + bcryptjs + Cookie
- **Validation**: Joi
- **Logging**: Morgan
- **Dev**: Nodemon
- **CSS**: Tailwind CSS + Custom CSS bổ trợ

## 📁 Cấu trúc dự án

```
src
├── bin/            # Entry point (www.js)
├── models/         # Mongoose models (User, Expense)
├── controllers/    # Request handlers
├── views/          # EJS templates
│   ├── partials/   # Head dùng chung, Navbar, Footer, 404, Error
│   ├── auth/       # Login, Register
│   └── expenses/   # Calendar, Form
├── services/       # Business logic (authService, expenseService)
├── routes/         # Express routes
├── helpers/        # Auth middleware, Joi validators, formatters
└── public/         # Static assets
    ├── stylesheets/ # tailwind.input.css, tailwind.css, main.css
    ├── images/
    └── javascripts/
```

## 🚀 Cài đặt & Chạy

### 1. Clone repo

```bash
git clone <repo-url>
cd expense-tracker
```

### 2. Cài dependencies

```bash
npm install
```

### 3. Tạo file `.env`

```bash
cp .env.example .env
```

Chỉnh sửa `.env`:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/expense_tracker
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### 4. Thêm ảnh mặc định

Đặt ảnh avatar mặc định vào:

```
src/public/images/default-avatar.png
```

### 5. Chạy ứng dụng

```bash
# Build Tailwind CSS (bắt buộc sau khi pull code mới)
npm run build:css

# Watch Tailwind CSS khi phát triển UI
npm run watch:css

# Development (với nodemon)
npm run dev

# Production
npm start
```

Truy cập: http://localhost:3000

## ✨ Tính năng

- 📅 **Lịch chi tiêu** — Xem chi tiêu theo dạng lịch tháng
- ➕ **Thêm / Sửa / Xóa** chi tiêu với đầy đủ thông tin
- 📊 **Thống kê** tổng chi tiêu tháng và theo danh mục
- 🔐 **Đăng nhập / Đăng ký** với JWT và bcrypt
- ✅ **Validate** đầu vào bằng Joi
- 🗂 **8 danh mục** chi tiêu: Ăn uống, Di chuyển, Mua sắm, Giải trí, Y tế, Giáo dục, Hóa đơn, Khác
- 🔍 Modal xem chi tiết theo ngày

## 🔧 Git Setup

```bash
git init
git add .
git commit -m "Initial commit: expense tracker"
git remote add origin <your-repo-url>
git push -u origin main
```
