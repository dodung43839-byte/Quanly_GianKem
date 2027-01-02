// =====================================================
// CHỨNG NHẬN XUẤT XƯỞNG - xuatxuong.js
// Nhận dữ liệu từ index.html qua sessionStorage
// =====================================================

document.addEventListener("DOMContentLoaded", function () {
  const phieu = document.getElementById("phieuXuatXuong");
  const tbody = document.getElementById("danhSachHang");

  if (!phieu || !tbody) return;

  // =====================================================
  // NGÀY THÁNG
  // =====================================================

  function ngayHienTai() {
    const d = new Date();

    return {
      ngay: String(d.getDate()).padStart(2, "0"),
      thang: String(d.getMonth() + 1).padStart(2, "0"),
      nam: d.getFullYear(),
    };
  }

  function dinhDangNgay(d) {
    return `Ngày ${d.ngay} Tháng ${d.thang} Năm ${d.nam}`;
  }

  function ganNgayMacDinh(id) {
    const o = document.getElementById(id);

    if (o && !o.value.trim()) {
      o.value = dinhDangNgay(ngayHienTai());
    }
  }

  ["ngayLap", "ngayXuatXuong", "ngayGiaoHang", "ngayCap"].forEach(
    ganNgayMacDinh,
  );

  const ngay = dinhDangNgay(ngayHienTai());

  ["ngayLap", "ngayXuatXuong", "ngayGiaoHang", "ngayCap"].forEach(
    function (id) {
      const el = document.getElementById(id);

      if (el && !el.value) {
        el.value = ngay;
      }
    },
  );

  // Loại bỏ phần tiếng Anh cũ trong các ô ngày nếu dữ liệu đã được điền trước đó.
  ["ngayLap", "ngayXuatXuong", "ngayGiaoHang", "ngayCap"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el && el.value) {
      el.value = el.value
        .replace(/\(Date\)\s*/gi, "")
        .replace(/\(Month\)\s*/gi, "")
        .replace(/\(Year\)\s*/gi, "")
        .replace(/\s{2,}/g, " ")
        .trim();
    }
  });

  // =====================================================
  // NẠP THÔNG TIN KHÁCH HÀNG
  // =====================================================

  const mapThongTin = {
    khachHang: "khachHangPhieuXuatXuong",
    diaChi: "diaChiPhieuXuatXuong",
    dienThoai: "dienThoaiPhieuXuatXuong",
  };

  Object.keys(mapThongTin).forEach(function (id) {
    const value = sessionStorage.getItem(mapThongTin[id]);
    const el = document.getElementById(id);

    if (el && value) {
      el.value = value;
    }
  });

  // =====================================================
  // GIÁ TRỊ MẶC ĐỊNH
  // =====================================================

  const soChungTu = document.getElementById("soChungTu");
  const soPhieuGiao = document.getElementById("soPhieuGiao");

  if (soChungTu && !soChungTu.value) {
    soChungTu.value = "1803";
  }

  if (soPhieuGiao && !soPhieuGiao.value) {
    soPhieuGiao.value = "DD-13346";
  }

  // =====================================================
  // ĐỌC SỐ THÀNH CHỮ
  // =====================================================

  function docBaSo(n, docDayDu) {
    const chuSo = [
      "không",
      "một",
      "hai",
      "ba",
      "bốn",
      "năm",
      "sáu",
      "bảy",
      "tám",
      "chín",
    ];

    const tram = Math.floor(n / 100);
    const chuc = Math.floor((n % 100) / 10);
    const donVi = n % 10;
    const kq = [];

    if (tram > 0) {
      kq.push(chuSo[tram] + " trăm");
    } else if (docDayDu) {
      kq.push("không trăm");
    }

    if (chuc === 0) {
      if (donVi > 0 && (tram > 0 || docDayDu)) {
        kq.push("lẻ");
      }
    } else if (chuc === 1) {
      kq.push("mười");
    } else {
      kq.push(chuSo[chuc] + " mươi");
    }

    if (donVi > 0) {
      let ten = chuSo[donVi];

      if (chuc >= 2 && donVi === 1) ten = "mốt";
      if (chuc >= 2 && donVi === 4) ten = "tư";
      if (chuc >= 1 && donVi === 5) ten = "lăm";

      kq.push(ten);
    }

    return kq.join(" ");
  }

  function docSoThanhChu(giaTri) {
    const chuoi = String(giaTri ?? "").trim();

    if (!chuoi) return "";

    const so = Number(chuoi.replace(/[,.]/g, ""));

    if (!Number.isSafeInteger(so) || so < 0) {
      return chuoi;
    }

    if (so === 0) return "không";

    const donViNhom = ["", "nghìn", "triệu", "tỷ", "nghìn tỷ"];
    const cacNhom = [];

    let conLai = so;
    let viTri = 0;

    while (conLai > 0) {
      const nhom = conLai % 1000;

      if (nhom > 0) {
        cacNhom.push({
          giaTri: nhom,
          viTri: viTri,
        });
      }

      conLai = Math.floor(conLai / 1000);
      viTri++;
    }

    if (viTri > donViNhom.length) return chuoi;

    cacNhom.reverse();

    return cacNhom
      .map(
        (nhom, i) =>
          docBaSo(nhom.giaTri, i > 0) +
          (donViNhom[nhom.viTri] ? " " + donViNhom[nhom.viTri] : ""),
      )
      .join(" ");
  }

  // =====================================================
  // TẠO DÒNG HÀNG HÓA
  // =====================================================

  function taoDong(hang, index) {
    const tr = document.createElement("tr");
    const soLuong = String(hang.soLuong ?? "").trim();

    const values = [
      String(index + 1),
      String(hang.tenHang || "").trim(),
      String(hang.dvt || "").trim(),
      soLuong,
      soLuong,
      hang.tieuChuan || "QUATEST3",
    ];

    values.forEach(function (value, i) {
      const td = document.createElement("td");

      td.textContent = i === 4 ? value || "" : value;

      if (i === 1) {
        td.className = "ten-hang";
      }

      tr.appendChild(td);
    });

    return tr;
  }

  window.napHangHoaTuBangBaoGia = function (danhSachHang) {
    if (!Array.isArray(danhSachHang)) return;

    tbody.innerHTML = "";

    danhSachHang.forEach(function (hang) {
      if (String(hang.tenHang || "").trim()) {
        tbody.appendChild(taoDong(hang, tbody.rows.length));
      }
    });

    if (!tbody.rows.length) {
      const tr = document.createElement("tr");

      tr.innerHTML =
        '<td colspan="6" class="empty-row">Chưa có hàng hóa trong phiếu.</td>';

      tbody.appendChild(tr);
    }
  };

  // =====================================================
  // NHẬN DANH SÁCH HÀNG HÓA TỪ INDEX.HTML
  // =====================================================

  const duLieu = sessionStorage.getItem("duLieuPhieuXuatXuong");

  if (duLieu) {
    try {
      window.napHangHoaTuBangBaoGia(JSON.parse(duLieu));

      sessionStorage.removeItem("duLieuPhieuXuatXuong");
    } catch (err) {
      console.error("Không đọc được dữ liệu hàng hóa:", err);
    }
  }

  // =====================================================
  // XUẤT PDF - SỬ DỤNG PDFCHUNG.JS
  // =====================================================

  const btnPDF = document.getElementById("btnXuatPDF");

  if (btnPDF) {
    btnPDF.addEventListener("click", xuatPDF);
  }

  async function xuatPDF() {
    const laDienThoai = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    const lePDF = laDienThoai ? [3, 5, 5, 5] : [3, 0, 5, 0];

    if (!window.PDFChung || typeof window.PDFChung.xuat !== "function") {
      alert("Chưa tải được PDFChung.js. Vui lòng kiểm tra đường dẫn thư viện.");
      return;
    }

    const btn = document.getElementById("btnXuatPDF");
    const tenCu = btn ? btn.textContent : "XUẤT PDF";

    // Lấy logo công ty và khung con dấu
    const logo = phieu.querySelector(".company-logo");
    const conDau = phieu.querySelector(".seal-area");

    // Lưu kích thước và kiểu hiển thị ban đầu để khôi phục sau khi xuất PDF
    const logoCu = logo ? logo.getAttribute("style") : null;
    const dauCu = conDau ? conDau.getAttribute("style") : null;

    // Tạo kiểu bố cục riêng chỉ dùng trong lúc kết xuất PDF.
    // Bốn dòng thông tin đều nằm gọn trên một hàng; ngày giao hàng cũng cùng hàng với số phiếu.
    const pdfLayoutStyle = document.createElement("style");
    pdfLayoutStyle.textContent = `
      #phieuXuatXuong.pdf-export-mode .details .detail-row {
        display: flex !important;
        flex-wrap: nowrap !important;
        align-items: baseline !important;
        gap: 1.5mm !important;
        min-height: 7mm !important;
        white-space: nowrap !important;
      }
      #phieuXuatXuong.pdf-export-mode .details .detail-row > span:first-child {
        flex: 0 0 auto !important;
        white-space: nowrap !important;
      }
      #phieuXuatXuong.pdf-export-mode .details .detail-row .detail-value {
        flex: 1 1 auto !important;
        min-width: 0 !important;
        white-space: nowrap !important;
      }
      #phieuXuatXuong.pdf-export-mode .details .production-row > strong {
        flex: 1 1 auto !important;
        min-width: 0 !important;
        white-space: nowrap !important;
        font-size: 11.5px !important;
      }
      #phieuXuatXuong.pdf-export-mode .details .detail-row:has(.delivery-date-label) {
        display: grid !important;
        grid-template-columns: max-content 20mm max-content minmax(0, 1fr) !important;
        column-gap: 1.2mm !important;
        row-gap: 0 !important;
        align-items: baseline !important;
      }
      #phieuXuatXuong.pdf-export-mode .details .delivery-input {
        grid-column: 2 !important;
        width: 20mm !important;
        min-width: 0 !important;
        font-size: 11px !important;
      }
      #phieuXuatXuong.pdf-export-mode .details .delivery-date-label {
        grid-column: 3 !important;
        white-space: nowrap !important;
        font-size: 11px !important;
      }
      #phieuXuatXuong.pdf-export-mode .details .delivery-date {
        grid-column: 4 !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        font-size: 11px !important;
        white-space: nowrap !important;
      }
      #phieuXuatXuong.pdf-export-mode .details .last-detail {
        white-space: nowrap !important;
      }
      /* Khách hàng và địa chỉ: giữ nhãn cùng hàng, nội dung dài tự xuống dòng */
      #phieuXuatXuong.pdf-export-mode .customer-info .info-row {
        display: flex !important;
        flex-wrap: nowrap !important;
        align-items: center !important;
        gap: 2mm !important;
        min-height: 8mm !important;
      }
      #phieuXuatXuong.pdf-export-mode .customer-info .info-icon {
        flex: 0 0 5mm !important;
      }
      #phieuXuatXuong.pdf-export-mode .customer-info .info-label {
        flex: 0 0 auto !important;
        align-self: center !important;
        white-space: nowrap !important;
      }
      #phieuXuatXuong.pdf-export-mode .customer-info .phone-row > strong {
        display: block !important;
        flex: 1 1 0 !important;
        min-width: 0 !important;
        white-space: normal !important;
        overflow-wrap: anywhere !important;
        line-height: 1.2 !important;
      }
      #phieuXuatXuong.pdf-export-mode .customer-info .pdf-wrap-value {
        display: block !important;
        flex: 1 1 0 !important;
        min-width: 0 !important;
        width: auto !important;
        white-space: normal !important;
        overflow-wrap: anywhere !important;
        word-break: normal !important;
        line-height: 1.2 !important;
        font: bold 13px "Times New Roman", Times, serif !important;
        padding: 1mm 1px !important;
      }
      #phieuXuatXuong.pdf-export-mode .customer-info .pdf-wrap-value.address {
        font-size: 12.5px !important;
        font-weight: normal !important;
      }
    `;
    document.head.appendChild(pdfLayoutStyle);

    // Input không tự xuống dòng được, vì vậy thay tạm bằng phần tử văn bản
    // chỉ trong lúc chụp PDF; sau đó khôi phục input nguyên trạng.
    const inputPdfReplacements = [];
    [
      { id: "khachHang", className: "pdf-wrap-value customer" },
      { id: "diaChi", className: "pdf-wrap-value address" },
    ].forEach(function (item) {
      const input = document.getElementById(item.id);
      if (!input) return;

      const textNode = document.createElement("span");
      textNode.className = item.className;
      textNode.textContent = input.value || "";
      input.parentNode.replaceChild(textNode, input);
      inputPdfReplacements.push({ input: input, textNode: textNode });
    });

    try {
      // Chỉ tăng cỡ chữ và đổi bố cục trong lúc tạo PDF.
      phieu.classList.add("pdf-font-plus-3", "pdf-export-mode");

      if (btn) {
        btn.disabled = true;
        btn.textContent = "ĐANG TẠO PDF...";
      }

      // Chỉnh kích thước riêng khi xuất PDF
      if (logo) {
        logo.style.width = "44mm";
        logo.style.height = "26mm";
      }

      if (conDau) {
        conDau.style.width = "42mm";
        conDau.style.height = "42mm";
      }

      await window.PDFChung.xuat({
        element: phieu,
        options: {
          filename: "xuatxuong.pdf",
          margin: lePDF,
          image: {
            type: "jpeg",
            quality: 0.98,
          },
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff",
            scrollX: 0,
            scrollY: 0,
            windowWidth: Math.max(
              document.documentElement.clientWidth,
              phieu.scrollWidth,
            ),
          },
          jsPDF: {
            unit: "mm",
            format: "a4",
            orientation: "portrait",
          },
          pagebreak: {
            mode: ["css", "legacy"],
          },
        },
        mode: "auto",
      });

      if (window.parent !== window) {
        window.parent.postMessage(
          { type: "chungNhanXuatXuongDaXuat" },
          window.location.origin,
        );
      }
    } catch (err) {
      console.error("Lỗi xuất PDF:", err);
      alert("Không thể xuất PDF: " + err.message);
    } finally {
      // Gỡ chế độ tăng chữ sau khi xuất PDF hoặc khi có lỗi.
      phieu.classList.remove("pdf-font-plus-3", "pdf-export-mode");
      if (pdfLayoutStyle && pdfLayoutStyle.parentNode) {
        pdfLayoutStyle.parentNode.removeChild(pdfLayoutStyle);
      }

      // Khôi phục các ô nhập khách hàng và địa chỉ sau khi tạo PDF.
      inputPdfReplacements.forEach(function (item) {
        if (item.textNode.parentNode) {
          item.textNode.parentNode.replaceChild(item.input, item.textNode);
        }
      });

      // Khôi phục kích thước logo ban đầu
      if (logo) {
        if (logoCu === null) {
          logo.removeAttribute("style");
        } else {
          logo.setAttribute("style", logoCu);
        }
      }

      // Khôi phục kích thước khung con dấu ban đầu
      if (conDau) {
        if (dauCu === null) {
          conDau.removeAttribute("style");
        } else {
          conDau.setAttribute("style", dauCu);
        }
      }

      if (btn) {
        btn.disabled = false;
        btn.textContent = tenCu;
      }
    }
  }
});
