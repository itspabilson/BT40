const STORAGE_KEY = "clinicCare_appointments";

// Khởi tạo dữ liệu từ localStorage (kèm 2 dữ liệu mẫu nếu truy cập lần đầu)
function getAppointments() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    return JSON.parse(raw);
  }

  const sampleData = [
    {
      id: "CC-4829-15122026",
      fullName: "Trần Minh Khoa",
      phone: "0905123456",
      email: "minhkhoa@gmail.com",
      department: "Nội",
      date: "2026-12-15",
      timeSlot: "Sáng: 08:00 - 11:30",
      symptoms: "Đau đầu nhẹ và chóng mặt vào buổi sáng.",
      status: "Chờ xác nhận",
      createdAt: "2026-12-11T08:30:00.000Z"
    },
    {
      id: "CC-7391-18122026",
      fullName: "Lê Thị Thu Hà",
      phone: "0987654321",
      email: "thuha.le@gmail.com",
      department: "Răng Hàm Mặt",
      date: "2026-12-18",
      timeSlot: "Chiều: 13:30 - 17:00",
      symptoms: "Kiểm tra răng khôn hàm dưới bên phải.",
      status: "Đã xác nhận",
      createdAt: "2026-12-11T09:15:00.000Z"
    }
  ];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleData));
  return sampleData;
}

function saveAppointments(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// Chuyển đổi YYYY-MM-DD -> DD/MM/YYYY để hiển thị
function formatDateVN(isoDate) {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

// Tạo mã lịch hẹn: CC-[Mã Ngẫu nhiên 4 chữ số]-[NgàyThángNăm]
function generateBookingCode(isoDate) {
  const random4Digits = Math.floor(1000 + Math.random() * 9000);
  const [year, month, day] = isoDate.split("-");
  const ddmmyyyy = `${day}${month}${year}`;
  return `CC-${random4Digits}-${ddmmyyyy}`;
}

// =========================================================
// ĐIỀU HƯỚNG GIỮA 3 GIAO DIỆN SPA
// =========================================================
const tabButtons = document.querySelectorAll(".tab-btn");
const viewSections = document.querySelectorAll(".view-section");

function switchTab(targetId) {
  tabButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.target === targetId);
  });

  viewSections.forEach((section) => {
    section.classList.toggle("active", section.id === targetId);
  });

  if (targetId === "view-admin") {
    renderAdminTable();
  } else if (targetId === "view-dashboard") {
    renderDashboard();
  }
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.target));
});

// =========================================================
// GIAO DIỆN 1: VALIDATION & XỬ LÝ FORM ĐẶT LỊCH
// =========================================================
const bookingForm = document.getElementById("booking-form");
const dateInput = document.getElementById("date");

// Thiết lập ngày tối thiểu trên ô chọn ngày là hôm nay (không cho chọn quá khứ)
function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

dateInput.min = getTodayISO();

function setFieldError(fieldId, message) {
  const inputEl = document.getElementById(fieldId);
  const errEl = document.getElementById(`err-${fieldId}`);
  if (message) {
    inputEl.classList.add("input-error");
    errEl.textContent = message;
  } else {
    inputEl.classList.remove("input-error");
    errEl.textContent = "";
  }
}

function validateBookingForm() {
  let isValid = true;

  const fullName = document.getElementById("fullName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const department = document.getElementById("department").value;
  const date = document.getElementById("date").value;
  const timeSlot = document.getElementById("timeSlot").value;
  const symptoms = document.getElementById("symptoms").value.trim();

  // 1. Họ tên
  if (!fullName) {
    setFieldError("fullName", "Vui lòng nhập họ tên bệnh nhân.");
    isValid = false;
  } else {
    setFieldError("fullName", "");
  }

  // 2. Số điện thoại (Regex VN: 10 chữ số bắt đầu bằng số 0)
  const vnPhoneRegex = /^0(3|5|7|8|9)\d{8}$/;
  if (!phone) {
    setFieldError("phone", "Vui lòng nhập số điện thoại.");
    isValid = false;
  } else if (!vnPhoneRegex.test(phone)) {
    setFieldError("phone", "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0 hợp lệ.");
    isValid = false;
  } else {
    setFieldError("phone", "");
  }

  // 3. Email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    setFieldError("email", "Vui lòng nhập địa chỉ email.");
    isValid = false;
  } else if (!emailRegex.test(email)) {
    setFieldError("email", "Địa chỉ email không đúng định dạng.");
    isValid = false;
  } else {
    setFieldError("email", "");
  }

  // 4. Khoa khám
  if (!department) {
    setFieldError("department", "Vui lòng chọn chuyên khoa khám.");
    isValid = false;
  } else {
    setFieldError("department", "");
  }

  // 5. Ngày khám (không được chọn ngày trong quá khứ)
  const todayISO = getTodayISO();
  if (!date) {
    setFieldError("date", "Vui lòng chọn ngày khám.");
    isValid = false;
  } else if (date < todayISO) {
    setFieldError("date", "Không được chọn ngày khám trong quá khứ.");
    isValid = false;
  } else {
    setFieldError("date", "");
  }

  // 6. Khung giờ khám
  if (!timeSlot) {
    setFieldError("timeSlot", "Vui lòng chọn khung giờ khám.");
    isValid = false;
  } else {
    setFieldError("timeSlot", "");
  }

  // 7. Triệu chứng bệnh
  if (!symptoms) {
    setFieldError("symptoms", "Vui lòng mô tả triệu chứng bệnh.");
    isValid = false;
  } else {
    setFieldError("symptoms", "");
  }

  return isValid
    ? { fullName, phone, email, department, date, timeSlot, symptoms }
    : null;
}

// Modal tùy chỉnh
const successModal = document.getElementById("successModal");
const modalBookingCode = document.getElementById("modalBookingCode");
const modalSummary = document.getElementById("modalSummary");
const copyCodeBtn = document.getElementById("copyCodeBtn");

function openSuccessModal(appointment) {
  modalBookingCode.textContent = appointment.id;
  copyCodeBtn.textContent = "Sao chép";
  modalSummary.innerHTML = `
    <strong>Bệnh nhân:</strong> ${appointment.fullName}<br>
    <strong>Số điện thoại:</strong> ${appointment.phone}<br>
    <strong>Chuyên khoa:</strong> Khoa ${appointment.department}<br>
    <strong>Thời gian:</strong> ${formatDateVN(appointment.date)} (${appointment.timeSlot})
  `;
  successModal.classList.add("open");
}

document.getElementById("closeModalBtn").addEventListener("click", () => {
  successModal.classList.remove("open");
});

document.getElementById("goToAdminBtn").addEventListener("click", () => {
  successModal.classList.remove("open");
  switchTab("view-admin");
});

copyCodeBtn.addEventListener("click", () => {
  navigator.clipboard.writeText(modalBookingCode.textContent);
  copyCodeBtn.textContent = "Đã chép!";
});

bookingForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const validData = validateBookingForm();
  if (!validData) return;

  const newAppointment = {
    id: generateBookingCode(validData.date),
    ...validData,
    status: "Chờ xác nhận",
    createdAt: new Date().toISOString()
  };

  const list = getAppointments();
  list.unshift(newAppointment);
  saveAppointments(list);

  bookingForm.reset();
  dateInput.min = getTodayISO();
  openSuccessModal(newAppointment);
});

// =========================================================
// GIAO DIỆN 2: TRA CỨU, SẮP XẾP & CẬP NHẬT TRẠNG THÁI
// =========================================================
const searchInput = document.getElementById("searchInput");
const sortOrder = document.getElementById("sortOrder");
const tbody = document.getElementById("appointments-tbody");
const emptyState = document.getElementById("empty-state");

function getStatusClass(status) {
  if (status === "Đã xác nhận") return "status-confirmed";
  if (status === "Đã hủy") return "status-cancelled";
  return "status-pending";
}

function renderAdminTable() {
  const keyword = searchInput.value.trim().toLowerCase();
  const sortMode = sortOrder.value;

  let list = getAppointments();

  // Tìm kiếm theo Số điện thoại hoặc Mã lịch hẹn
  if (keyword) {
    list = list.filter(
      (item) =>
        item.phone.toLowerCase().includes(keyword) ||
        item.id.toLowerCase().includes(keyword)
    );
  }

  // Sắp xếp theo Ngày khám (Tăng dần / Giảm dần)
  if (sortMode === "asc") {
    list = [...list].sort((a, b) => a.date.localeCompare(b.date));
  } else if (sortMode === "desc") {
    list = [...list].sort((a, b) => b.date.localeCompare(a.date));
  }

  tbody.innerHTML = "";

  if (list.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  list.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><span class="code-badge">${item.id}</span></td>
      <td><strong>${item.fullName}</strong></td>
      <td>${item.phone}</td>
      <td>Khoa ${item.department}</td>
      <td>${formatDateVN(item.date)}<br><small>${item.timeSlot}</small></td>
      <td>
        <select class="status-select ${getStatusClass(item.status)}" data-id="${item.id}">
          <option value="Chờ xác nhận" ${item.status === "Chờ xác nhận" ? "selected" : ""}>Chờ xác nhận</option>
          <option value="Đã xác nhận" ${item.status === "Đã xác nhận" ? "selected" : ""}>Đã xác nhận</option>
          <option value="Đã hủy" ${item.status === "Đã hủy" ? "selected" : ""}>Đã hủy</option>
        </select>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Lắng nghe thay đổi trạng thái trực tiếp trên từng dòng
  tbody.querySelectorAll(".status-select").forEach((selectEl) => {
    selectEl.addEventListener("change", function () {
      const targetId = this.dataset.id;
      const newStatus = this.value;

      const allItems = getAppointments();
      const index = allItems.findIndex((x) => x.id === targetId);
      if (index !== -1) {
        allItems[index].status = newStatus;
        saveAppointments(allItems);
        renderAdminTable();
      }
    });
  });
}

searchInput.addEventListener("input", renderAdminTable);
sortOrder.addEventListener("change", renderAdminTable);

// =========================================================
// GIAO DIỆN 3: THỐNG KÊ & TRA CỨU PHIẾU KHÁM CÁ NHÂN
// =========================================================
function renderDashboard() {
  const list = getAppointments();
  const total = list.length;
  const pending = list.filter((x) => x.status === "Chờ xác nhận").length;
  const confirmed = list.filter((x) => x.status === "Đã xác nhận").length;
  const cancelled = list.filter((x) => x.status === "Đã hủy").length;

  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-pending").textContent = pending;
  document.getElementById("stat-confirmed").textContent = confirmed;
  document.getElementById("stat-cancelled").textContent = cancelled;

  // Thống kê theo 4 chuyên khoa
  const departments = ["Nội", "Ngoại", "Nhi", "Răng Hàm Mặt"];
  const deptBars = document.getElementById("dept-bars");
  deptBars.innerHTML = "";

  departments.forEach((dept) => {
    const count = list.filter((x) => x.department === dept).length;
    const percent = total > 0 ? Math.round((count / total) * 100) : 0;

    deptBars.innerHTML += `
      <div>
        <div class="bar-row-header">
          <span>Khoa ${dept}</span>
          <span>${count} lịch hẹn (${percent}%)</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width: ${percent}%"></div>
        </div>
      </div>
    `;
  });
}

// Tra cứu phiếu khám bằng Mã lịch hẹn
document.getElementById("lookupTicketBtn").addEventListener("click", function () {
  const code = document.getElementById("ticketCodeInput").value.trim().toUpperCase();
  const resultContainer = document.getElementById("ticketResult");

  if (!code) {
    resultContainer.innerHTML = `<p style="color: #dc2626;">Vui lòng nhập mã lịch hẹn cần tra cứu.</p>`;
    return;
  }

  const list = getAppointments();
  const found = list.find((x) => x.id.toUpperCase() === code);

  if (!found) {
    resultContainer.innerHTML = `<p style="color: #dc2626;">Không tìm thấy phiếu khám với mã <strong>${code}</strong>.</p>`;
    return;
  }

  const cancelBtnHTML =
    found.status === "Chờ xác nhận"
      ? `<button type="button" id="patientCancelBtn" class="btn btn-outline" style="margin-top: 10px; border-color: #dc2626; color: #dc2626;">Hủy lịch hẹn này</button>`
      : "";

  resultContainer.innerHTML = `
    <div class="ticket-box">
      <strong>Mã phiếu:</strong> ${found.id}<br>
      <strong>Họ tên:</strong> ${found.fullName} (${found.phone})<br>
      <strong>Chuyên khoa:</strong> Khoa ${found.department}<br>
      <strong>Ngày giờ khám:</strong> ${formatDateVN(found.date)} - ${found.timeSlot}<br>
      <strong>Triệu chứng:</strong> ${found.symptoms}<br>
      <strong>Trạng thái:</strong> <strong>${found.status}</strong><br>
      ${cancelBtnHTML}
    </div>
  `;

  const cancelBtn = document.getElementById("patientCancelBtn");
  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      found.status = "Đã hủy";
      saveAppointments(list);
      renderDashboard();
      document.getElementById("lookupTicketBtn").click();
    });
  }
});

// Khởi chạy dữ liệu ban đầu
renderAdminTable();
renderDashboard();