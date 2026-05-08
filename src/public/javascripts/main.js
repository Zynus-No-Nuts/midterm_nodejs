/* =============================================
   Chi Tiêu Cá Nhân — Client JavaScript
   ============================================= */

// ===== Toggle password visibility =====
function togglePassword(inputId = "passwordInput", iconId = "eyeIcon") {
  const input = document.getElementById(inputId);
  const icon = document.getElementById(iconId);
  if (!input || !icon) return;
  if (input.type === "password") {
    input.type = "text";
    icon.classList.replace("bi-eye", "bi-eye-slash");
  } else {
    input.type = "password";
    icon.classList.replace("bi-eye-slash", "bi-eye");
  }
}

// ===== Format currency VND =====
function formatVND(amount) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

function getCalendarContext() {
  const body = document.body;
  const currentYear = Number.parseInt(body?.dataset.currentYear || "", 10);
  const currentMonth = Number.parseInt(body?.dataset.currentMonth || "", 10);
  const expenseJsonEl = document.getElementById("expenseDataJson");
  let expenseData = {};

  if (expenseJsonEl) {
    try {
      expenseData = JSON.parse(expenseJsonEl.textContent || "{}");
    } catch {
      expenseData = {};
    }
  }

  return {
    expenseData,
    currentYear: Number.isFinite(currentYear) ? currentYear : null,
    currentMonth: Number.isFinite(currentMonth) ? currentMonth : null,
  };
}

// ===== Amount preview on expense form =====
const amountInput = document.querySelector('input[name="amount"]');
const amountPreview = document.getElementById("amountPreview");
const previewValue = document.getElementById("previewValue");

if (amountInput && amountPreview) {
  amountInput.addEventListener("input", () => {
    const val = parseFloat(amountInput.value);
    if (val > 0) {
      previewValue.textContent = formatVND(val);
      amountPreview.classList.add("visible");
    } else {
      amountPreview.classList.remove("visible");
    }
  });

  // Trigger on load for edit mode
  if (amountInput.value) {
    previewValue.textContent = formatVND(parseFloat(amountInput.value));
    amountPreview.classList.add("visible");
  }
}

// ===== Day detail modal =====
function toggleDayDetail(day) {
  const { expenseData, currentYear, currentMonth } = getCalendarContext();
  if (!currentYear || !currentMonth) return;
  const expenses = expenseData[day] || [];
  const modal = document.getElementById("dayDetailModal");
  const title = document.getElementById("modalTitle");
  const body = document.getElementById("modalBody");
  window.__currentDetailDay = day;
  if (!modal) return;

  const monthStr = String(currentMonth).padStart(2, "0");
  const dayStr = String(day).padStart(2, "0");

  title.textContent = `Chi tiêu ngày ${day}/${currentMonth}/${currentYear}`;

  if (expenses.length === 0) {
    body.innerHTML = `
      <div style="text-align:center;padding:2rem;color:#8a8178;">
        <i class="bi bi-inbox" style="font-size:2rem;display:block;margin-bottom:.5rem;"></i>
        Chưa có chi tiêu nào
      </div>
      <div style="text-align:center;margin-top:1rem;">
        <a href="/app/expenses/create?date=${currentYear}-${monthStr}-${dayStr}"
           style="display:inline-flex;align-items:center;gap:.4rem;padding:.6rem 1.4rem;background:#c17f3e;color:#fff;border-radius:50px;text-decoration:none;font-weight:600;font-size:.9rem;">
          <i class="bi bi-plus"></i> Thêm chi tiêu
        </a>
      </div>`;
  } else {
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const itemsHtml = expenses
      .map(
        (e) => `
      <div class="modal-expense-item">
        <div class="modal-exp-info">
          <div class="modal-exp-reason">${e.reason}</div>
          <div class="modal-exp-cat"><i class="bi bi-tag"></i> ${e.category || "Khác"}</div>
          ${e.note ? `<div class="modal-exp-note">${e.note}</div>` : ""}
        </div>
        <div class="modal-exp-right">
          <div class="modal-exp-amount">${formatVND(e.amount)}</div>
          <div class="modal-exp-actions">
            <a href="/app/expenses/${e._id}/edit" class="btn-sm btn-sm-edit">
              <i class="bi bi-pencil"></i>
            </a>
            <form action="/app/expenses/${e._id}?_method=DELETE" method="POST" style="display:inline;">
              <button type="submit" class="btn-sm btn-sm-del"
                onclick="return confirm('Xóa chi tiêu này?')">
                <i class="bi bi-trash"></i>
              </button>
            </form>
          </div>
        </div>
      </div>`,
      )
      .join("");

    body.innerHTML = `
      ${itemsHtml}
      <div class="modal-total-row">
        <span class="modal-total-label"><i class="bi bi-calculator"></i> Tổng ngày ${day}/${currentMonth}</span>
        <span class="modal-total-val">${formatVND(total)}</span>
      </div>
      <div style="text-align:right;margin-top:1rem;">
        <a href="/app/expenses/create?date=${currentYear}-${monthStr}-${dayStr}"
           style="display:inline-flex;align-items:center;gap:.4rem;padding:.5rem 1.2rem;background:#c17f3e;color:#fff;border-radius:50px;text-decoration:none;font-weight:600;font-size:.85rem;">
          <i class="bi bi-plus"></i> Thêm mới
        </a>
      </div>`;
  }

  modal.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeDayDetail(event) {
  const modal = document.getElementById("dayDetailModal");
  if (event.target === modal) {
    closeDayDetailDirect();
  }
}

function closeDayDetailDirect() {
  const modal = document.getElementById("dayDetailModal");
  if (modal) {
    modal.classList.remove("active");
    document.body.style.overflow = "";
  }
}

// Close modal with Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeDayDetailDirect();
});

// ===== Category bar animation =====
document.addEventListener("DOMContentLoaded", () => {
  const calendarGrid = document.querySelector(".calendar-grid");
  if (calendarGrid) {
    calendarGrid.addEventListener("click", (event) => {
      const addButton = event.target.closest(".cal-action-add");
      if (addButton) {
        event.stopPropagation();
        const day = Number.parseInt(addButton.dataset.day || "", 10);
        if (Number.isFinite(day)) openInlineAdd(day);
        return;
      }

      const viewButton = event.target.closest(".cal-action-view");
      if (viewButton) {
        event.stopPropagation();
        const day = Number.parseInt(viewButton.dataset.day || "", 10);
        if (Number.isFinite(day)) handleDayCellClick(day);
        return;
      }

      const cell = event.target.closest(".cal-cell-clickable");
      if (!cell) return;
      const day = Number.parseInt(cell.dataset.day || "", 10);
      if (Number.isFinite(day)) handleDayCellClick(day);
    });
  }

  const bars = document.querySelectorAll(".cat-bar");
  setTimeout(() => {
    bars.forEach((bar) => {
      const percent = Number.parseInt(bar.dataset.percent || "0", 10);
      bar.style.width = `${Number.isFinite(percent) ? percent : 0}%`;
      bar.style.transition = "width .8s cubic-bezier(.4,0,.2,1)";
    });
  }, 100);
});

// ===== Auto-dismiss alerts =====
document.addEventListener("DOMContentLoaded", () => {
  const alerts = document.querySelectorAll(".alert");
  alerts.forEach((alert) => {
    setTimeout(() => {
      alert.style.transition = "opacity .5s, max-height .5s";
      alert.style.opacity = "0";
      alert.style.maxHeight = "0";
      alert.style.overflow = "hidden";
    }, 4000);
  });
});

// ===== Register form validation =====
document.addEventListener("DOMContentLoaded", () => {
  const registerForm = document.querySelector("[data-register-form]");
  if (!registerForm) return;

  const fields = {
    name: registerForm.elements.name,
    email: registerForm.elements.email,
    password: registerForm.elements.password,
    confirmPassword: registerForm.elements.confirmPassword,
  };

  const errorEls = {
    name: registerForm.querySelector('[data-error="name"]'),
    email: registerForm.querySelector('[data-error="email"]'),
    password: registerForm.querySelector('[data-error="password"]'),
    confirmPassword: registerForm.querySelector(
      '[data-error="confirmPassword"]',
    ),
  };

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validators = {
    name: (value) => {
      const trimmed = value.trim();
      if (!trimmed) return "Vui lòng nhập họ tên";
      if (trimmed.length < 2) return "Họ tên phải từ 2 ký tự";
      return "";
    },
    email: (value) => {
      if (!value.trim()) return "Vui lòng nhập email";
      if (!emailRegex.test(value.trim())) return "Email không hợp lệ";
      return "";
    },
    password: (value) => {
      if (!value) return "Vui lòng nhập mật khẩu";
      if (value.length < 6) return "Mật khẩu phải từ 6 ký tự";
      return "";
    },
    confirmPassword: (value) => {
      if (!value) return "Vui lòng nhập lại mật khẩu";
      if (value !== fields.password.value) return "Mật khẩu nhập lại chưa khớp";
      return "";
    },
  };

  const validateField = (key) => {
    if (!fields[key]) return true;
    const message = validators[key](fields[key].value || "");
    if (errorEls[key]) errorEls[key].textContent = message;
    fields[key].classList.toggle("is-invalid", Boolean(message));
    fields[key].classList.toggle("border-rose-400", Boolean(message));
    fields[key].classList.toggle("ring-rose-200", Boolean(message));
    fields[key].classList.toggle("focus:border-rose-400", Boolean(message));
    return !message;
  };

  Object.keys(fields).forEach((key) => {
    const input = fields[key];
    if (!input) return;
    input.addEventListener("input", () => validateField(key));
    input.addEventListener("blur", () => validateField(key));
  });

  registerForm.addEventListener("submit", (event) => {
    let allValid = true;
    Object.keys(fields).forEach((key) => {
      const valid = validateField(key);
      if (!valid) allValid = false;
    });
    if (!allValid) {
      event.preventDefault();
      const firstInvalid = registerForm.querySelector(".form-input.is-invalid");
      if (firstInvalid) firstInvalid.focus();
    }
  });
});

// ===== Calendar interactions =====
function handleDayCellClick(day, evt) {
  if (evt) evt.stopPropagation();
  toggleDayDetail(day);
}

function openInlineAdd(day, evt) {
  if (evt) evt.stopPropagation();
  const { currentYear, currentMonth } = getCalendarContext();
  if (!currentYear || !currentMonth) return;
  const modal = document.getElementById("quickAddModal");
  const title = document.getElementById("quickAddTitle");
  const dateInput = document.getElementById("quickAddDate");
  const form = document.getElementById("quickAddForm");
  if (!modal || !title || !dateInput || !form) return;
  const monthStr = String(currentMonth).padStart(2, "0");
  const dayStr = String(day).padStart(2, "0");
  const formattedDate = `${currentYear}-${monthStr}-${dayStr}`;
  title.textContent = `Thêm chi tiêu ngày ${day}/${currentMonth}/${currentYear}`;
  dateInput.value = formattedDate;
  form.reset();
  dateInput.value = formattedDate;
  modal.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeQuickAdd(event) {
  const modal = document.getElementById("quickAddModal");
  if (event.target === modal) closeQuickAddDirect();
}

function closeQuickAddDirect() {
  const modal = document.getElementById("quickAddModal");
  if (modal) {
    modal.classList.remove("active");
    document.body.style.overflow = "";
  }
}

function openInlineAddFromDetail() {
  if (typeof window.__currentDetailDay === "number") {
    openInlineAdd(window.__currentDetailDay);
  }
}
