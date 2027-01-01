// =====================================================
// THANHTOAN.JS - NHẬN DỮ LIỆU TỪ TRANG BÁO GIÁ
// =====================================================

document.addEventListener("DOMContentLoaded", function () {
  const vungPhieu = document.getElementById("vungThanhToan");
  if (!vungPhieu) return;

  const phieu = vungPhieu.querySelector(".phieu");
  const tbody = phieu.querySelector('[data-role="danhSachHang"]');
  const oTamUng = document.getElementById("tienTamUng");
  const btnPDF = document.getElementById("btnXuatPDF");

  // Đường dẫn ảnh: thư mục ThanhToan nằm cùng cấp với thư mục images.
  const logo = phieu.querySelector('[data-image="logo"]');

  if (logo) {
    logo.src = "../images/Chu-ky.png";
    logo.onerror = function () {
      console.error("Không tải được ../images/Chu-ky.png");
    };
  }

  function ganText(field, value) {
    const el = phieu.querySelector('[data-field="' + field + '"]');
    if (el) el.textContent = value == null ? "" : value;
  }

  function laySo(value) {
    if (typeof value === "number") return Number.isFinite(value) ? value : 0;
    return Number(String(value || "").replace(/[^\d-]/g, "")) || 0;
  }

  function dinhDangTien(value) {
    return Math.round(Number(value) || 0).toLocaleString("vi-VN") + " đ";
  }

  function layNgay() {
    const d = new Date();
    return (
      "Ngày(Date) " +
      String(d.getDate()).padStart(2, "0") +
      " Tháng(Month) " +
      String(d.getMonth() + 1).padStart(2, "0") +
      " Năm(Year) " +
      d.getFullYear()
    );
  }

  // Khởi tạo hai ngày độc lập bằng ngày hiện tại theo giờ địa phương.
  function khoiTaoNgayChungTu() {
    const d = new Date();
    const ngayMacDinh =
      d.getFullYear() + "-" +
      String(d.getMonth() + 1).padStart(2, "0") + "-" +
      String(d.getDate()).padStart(2, "0");

    ["ngayBaoGia", "ngayHopDong"].forEach(function (id) {
      const input = document.getElementById(id);
      if (input && !input.value) input.value = ngayMacDinh;
    });
  }

  // Đổi ngày ISO từ input thành dd/mm/yyyy để in và xuất PDF thống nhất.
  function dinhDangNgayVietNam(value) {
    if (!value) return "";
    const parts = value.split("-");
    if (parts.length !== 3) return value;
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  // Tạm thay ô chọn ngày bằng chữ trong lúc in/xuất PDF, sau đó khôi phục.
  function thayNgayBangVanBan() {
    const daThay = [];
    ["ngayBaoGia", "ngayHopDong"].forEach(function (id) {
      const input = document.getElementById(id);
      if (!input || !input.parentNode) return;
      const span = document.createElement("span");
      span.className = "ngay-in";
      span.textContent = dinhDangNgayVietNam(input.value);
      input.parentNode.replaceChild(span, input);
      daThay.push({ input: input, span: span });
    });
    return function khoiPhucNgay() {
      daThay.forEach(function (item) {
        if (item.span.parentNode) {
          item.span.parentNode.replaceChild(item.input, item.span);
        }
      });
    };
  }

  let khoiPhucNgaySauIn = null;
  window.addEventListener("beforeprint", function () {
    if (!khoiPhucNgaySauIn) khoiPhucNgaySauIn = thayNgayBangVanBan();
  });
  window.addEventListener("afterprint", function () {
    if (khoiPhucNgaySauIn) {
      khoiPhucNgaySauIn();
      khoiPhucNgaySauIn = null;
    }
  });

  function taoDongHang(hang, index) {
    const tr = document.createElement("tr");
    const ten = hang.TenHang ?? hang.tenHang ?? "";
    const dvt = hang.DonViTinh ?? hang.dvt ?? "";
    const soLuong = Number(hang.SoLuong ?? hang.soLuong ?? 0) || 0;
    const donGia = laySo(hang.DonGia ?? hang.donGia ?? 0);
    const thanhTien = Math.round(donGia * soLuong);
    const giaTri = [
      index + 1,
      ten,
      dvt,
      soLuong,
      dinhDangTien(donGia),
      dinhDangTien(thanhTien),
    ];

    giaTri.forEach(function (value) {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    });
    return tr;
  }

  function capNhatConLai() {
    const tongThanhToan = laySo(
      phieu.querySelector('[data-field="tongThanhToan"]')?.dataset.raw || 0,
    );
    const tamUngText = oTamUng.value.trim();
    const tamUng = laySo(tamUngText);
    const conLai = tongThanhToan - tamUng;
    ganText("tienConLai", dinhDangTien(conLai));
  }

  function dinhDangOtamUng() {
    const so = laySo(oTamUng.value);
    oTamUng.value =
      oTamUng.value.trim() === "" ? "" : so.toLocaleString("vi-VN");
    capNhatConLai();
  }

  function napDuLieu() {
    let data = null;
    try {
      const raw = sessionStorage.getItem("duLieuThanhToan");
      if (raw) data = JSON.parse(raw);
    } catch (error) {
      console.error("Không đọc được dữ liệu thanh toán:", error);
    }

    if (!data) {
      ganText("ngayLap", layNgay());
      return;
    }

    ganText(
      "tenCongTy",
      data.tenCongTy || "CÔNG TY CỔ PHẦN THIẾT BỊ XÂY DỰNG ĐÔNG DƯƠNG",
    );
    ganText(
      "tenCongTyEN",
      data.tenCongTyEN ||
        "Dong Duong Construction Equipment Joint Stock Company",
    );
    ganText(
      "diaChiCongTy",
      data.diaChiCongTy || "ĐỊA CHỈ : 145 Tây Thạnh, Phường Tây Thạnh, TP.HCM",
    );
    ganText(
      "dienThoaiCongTy",
      data.dienThoaiCongTy || "ĐIỆN THOẠI : 0986.007.646 (Hà Thị Thủy)",
    );
    ganText("soDonHang", data.soDonHang || "");
    ganText("ngayLap", layNgay());
    ganText("khachHang", data.khachHang || "");
    ganText("diaChi", data.diaChi || "");
    ganText("dienThoai", data.dienThoai || "");

    const tongTienHang = laySo(data.tongTienHang);
    const tienVAT = laySo(data.tienVAT);
    // VAT được truyền vào là số tiền trực tiếp, không tính theo phần trăm.
    const tongThanhToan = tongTienHang + tienVAT;

    ganText("tongTienHang", dinhDangTien(tongTienHang));
    ganText("tienVAT", dinhDangTien(tienVAT));
    const elTong = phieu.querySelector('[data-field="tongThanhToan"]');
    if (elTong) {
      elTong.dataset.raw = String(tongThanhToan);
      elTong.textContent = dinhDangTien(tongThanhToan);
    }

    tbody.innerHTML = "";
    (Array.isArray(data.danhSachHang) ? data.danhSachHang : []).forEach(
      function (hang, index) {
        tbody.appendChild(taoDongHang(hang, index));
      },
    );

    // Ô tạm ứng luôn để trống khi mở phiếu.
    oTamUng.value = "";
    capNhatConLai();
  }

  oTamUng.addEventListener("input", dinhDangOtamUng);

  if (btnPDF) {
    btnPDF.addEventListener("click", xuatPDF);
  }

  async function xuatPDF() {
    if (typeof window.html2pdf !== "function") {
      alert("Chưa tải được thư viện html2pdf.");
      return;
    }
    if (!window.PDFChung || typeof window.PDFChung.xuat !== "function") {
      alert("Chưa tải được PDFChung.js. Vui lòng kiểm tra đường dẫn.");
      return;
    }
    try {
      btnPDF.disabled = true;
      btnPDF.textContent = "ĐANG TẠO PDF...";

      const soDon = (
        phieu.querySelector('[data-field="soDonHang"]')?.textContent ||
        "ThanhToan"
      ).replace(/[\\/:*?"<>|]/g, "_");

      // Chỉ dịch logo và dòng giám đốc trong lúc xuất PDF trên điện thoại.
      const laDienThoai =
        window.matchMedia("(max-width: 600px)").matches ||
        (window.screen && window.screen.width <= 600);

      const logoWrap = phieu.querySelector(".ben-cong-ty .logo-wrap");
      const giamDoc = phieu.querySelector(".ben-cong-ty .thong-tin-giam-doc");
      const styleLogoCu = logoWrap ? logoWrap.getAttribute("style") : null;
      const styleGiamDocCu = giamDoc ? giamDoc.getAttribute("style") : null;

      // Các phần chữ đầu phiếu: chỉ tăng cỡ trong lúc tạo PDF.
      // Lưu style ban đầu để khôi phục chính xác sau khi xuất xong.
      // Lưu cỡ chữ bảng hàng hóa để chỉ tăng lên 12px trong lúc xuất PDF.
      const cacOTrongBangPDF = Array.from(
        phieu.querySelectorAll(".bang-hang th, .bang-hang td")
      ).map((el) => ({
        el,
        styleCu: el.getAttribute("style")
      }));

      // Lưu riêng style tiêu đề để căn giữa các nhãn cột trong PDF.
      const cacTieuDeCotPDF = Array.from(
        phieu.querySelectorAll(".bang-hang thead th")
      ).map((el) => ({
        el,
        styleCu: el.getAttribute("style")
      }));

      // Lưu style 3 dòng tổng tiền để tăng cỡ chữ trong PDF rồi khôi phục.
      const cacDongTongTienPDF = Array.from(
        phieu.querySelectorAll(
          ".tong-ket > .dong-tien:not(.tam-ung):not(.con-lai)"
        )
      ).map((el) => ({
        el,
        styleCu: el.getAttribute("style")
      }));

      // Lưu style ô nhập tiền tạm ứng để tăng 3px riêng trong PDF.
      const oTamUngPDF = phieu.querySelector(".tong-ket .tam-ung input");
      const styleOTamUngPDFCu = oTamUngPDF
        ? oTamUngPDF.getAttribute("style")
        : null;

      // Lưu style hai hàng thông tin tài khoản để tăng 2px riêng trong PDF.
      const cacDongTaiKhoanPDF = Array.from(
        phieu.querySelectorAll(
          ".thong-tin-chuyen-khoan .dong-ten-tai-khoan, " +
          ".thong-tin-chuyen-khoan .dong-so-tai-khoan"
        )
      ).map((el) => ({
        el,
        styleCu: el.getAttribute("style")
      }));

      // Lưu style hàng đề nghị thanh toán để tăng 2px riêng trong PDF.
      const dongDeNghiPDF = phieu.querySelector(
        ".thong-tin-chuyen-khoan .de-nghi-thanh-toan"
      );
      const styleDongDeNghiPDFCu = dongDeNghiPDF
        ? dongDeNghiPDF.getAttribute("style")
        : null;

      const cacPhanDauPDF = [
        { el: phieu.querySelector(".dau-phieu .thong-tin-cong-ty h1"), size: "18px" },
        { el: phieu.querySelector('.dau-phieu [data-field="diaChiCongTy"]'), size: "15px" },
        { el: phieu.querySelector(".dau-phieu .ma-so-thue"), size: "14px" },
        { el: phieu.querySelector(".thong-tin-mau > strong"), size: "17px" },
        ...Array.from(phieu.querySelectorAll(".thong-tin-mau p")).map((el) => ({ el, size: "13px" })),
      ];
      cacPhanDauPDF.forEach((item) => {
        item.styleCu = item.el ? item.el.getAttribute("style") : null;
      });

      let khoiPhucNgayPDF = null;
      try {
        // Chuyển hai ô ngày thành chữ dd/mm/yyyy trong bản PDF.
        khoiPhucNgayPDF = thayNgayBangVanBan();

        // Khóa 2 hàng thông tin tài khoản trong lúc xuất PDF;
        // giao diện xem trên điện thoại vẫn được phép tự xuống dòng.
        phieu.classList.add("pdf-xuat");

        // Áp dụng trực tiếp để html2canvas chụp được cỡ chữ mới trên cả máy tính và điện thoại.
        cacPhanDauPDF.forEach(({ el, size }) => {
          if (el) el.style.setProperty("font-size", size, "important");
        });

        // Bảng hàng hóa luôn dùng chữ 12px trong PDF, bất kể thiết bị.
        cacOTrongBangPDF.forEach(({ el }) => {
          el.style.setProperty("font-size", "14px", "important");
        });

        // Các tiêu đề STT, Tên hàng hóa, ĐVT, Số lượng, Đơn giá, Thành tiền nằm giữa cột.
        cacTieuDeCotPDF.forEach(({ el }) => {
          el.style.setProperty("text-align", "center", "important");
          el.style.setProperty("vertical-align", "middle", "important");
        });

        // Tổng tiền hàng và VAT: 12px -> 14px.
        // Tổng số tiền thanh toán: 14px -> 16px.
        cacDongTongTienPDF.forEach(({ el }) => {
          const size = el.classList.contains("tong-cong") ? "16px" : "14px";
          el.style.setProperty("font-size", size, "important");
        });

        // Ô chứa số tiền tạm ứng: tăng 3px (12px -> 15px) khi xuất PDF.
        if (oTamUngPDF) {
          oTamUngPDF.style.setProperty("font-size", "15px", "important");
        }

        // Hai hàng Tên Tài Khoản và Số Tài Khoản tăng 2px: 13px -> 15px.
        cacDongTaiKhoanPDF.forEach(({ el }) => {
          el.style.setProperty("font-size", "15px", "important");
        });

        // Hàng đề nghị thanh toán: tăng từ 13px lên 15px trong PDF.
        if (dongDeNghiPDF) {
          dongDeNghiPDF.style.setProperty("font-size", "15px", "important");
        }

        if (laDienThoai) {
          // Gắn trực tiếp inline !important để html2canvas/PDFChung lấy đúng vị trí.
          if (logoWrap) {
            logoWrap.style.setProperty("position", "relative", "important");
            logoWrap.style.setProperty("top", "-10px", "important");
            logoWrap.style.setProperty("margin-top", "0", "important");
          }
          if (giamDoc) {
            giamDoc.style.setProperty("position", "relative", "important");
            giamDoc.style.setProperty("top", "-35px", "important");
          }
        }

        await window.PDFChung.xuat({
          element: phieu,
          options: {
            margin: [8, 8, 8, 8],
            filename: "Phieu_Thanh_Toan_" + soDon + ".pdf",
            image: { type: "jpeg", quality: 0.98 },
            html2canvas: {
              scale: 2,
              useCORS: true,
              backgroundColor: "#ffffff",
              scrollY: 0,
              windowWidth: document.documentElement.clientWidth,
            },
            jsPDF: {
              unit: "mm",
              format: "a4",
              orientation: "portrait",
            },
            pagebreak: { mode: ["css", "legacy"] },
          },
          mode: "auto",
        });
      } finally {
        // Khôi phục hai ô chọn ngày sau khi tạo PDF.
        if (khoiPhucNgayPDF) khoiPhucNgayPDF();

        // Gỡ chế độ PDF để giao diện điện thoại trở lại cách xuống dòng bình thường.
        phieu.classList.remove("pdf-xuat");

        // Khôi phục style ban đầu sau khi PDF đã được tạo.
        if (logoWrap) {
          if (styleLogoCu === null) logoWrap.removeAttribute("style");
          else logoWrap.setAttribute("style", styleLogoCu);
        }
        if (giamDoc) {
          if (styleGiamDocCu === null) giamDoc.removeAttribute("style");
          else giamDoc.setAttribute("style", styleGiamDocCu);
        }
        // Khôi phục toàn bộ style đầu phiếu như trước khi xuất PDF.
        cacPhanDauPDF.forEach(({ el, styleCu }) => {
          if (!el) return;
          if (styleCu === null) el.removeAttribute("style");
          else el.setAttribute("style", styleCu);
        });

        // Khôi phục cỡ chữ bảng đúng như giao diện ban đầu (10px/9px trên điện thoại).
        cacOTrongBangPDF.forEach(({ el, styleCu }) => {
          if (styleCu === null) el.removeAttribute("style");
          else el.setAttribute("style", styleCu);
        });

        // Khôi phục căn lề tiêu đề cột như trước khi xuất PDF.
        cacTieuDeCotPDF.forEach(({ el, styleCu }) => {
          if (styleCu === null) el.removeAttribute("style");
          else el.setAttribute("style", styleCu);
        });

        // Khôi phục cỡ chữ 3 dòng tổng tiền như giao diện ban đầu.
        cacDongTongTienPDF.forEach(({ el, styleCu }) => {
          if (styleCu === null) el.removeAttribute("style");
          else el.setAttribute("style", styleCu);
        });

        // Khôi phục cỡ chữ ô tạm ứng sau khi xuất PDF.
        if (oTamUngPDF) {
          if (styleOTamUngPDFCu === null) oTamUngPDF.removeAttribute("style");
          else oTamUngPDF.setAttribute("style", styleOTamUngPDFCu);
        }

        // Khôi phục cỡ chữ hai hàng tài khoản sau khi xuất PDF.
        cacDongTaiKhoanPDF.forEach(({ el, styleCu }) => {
          if (styleCu === null) el.removeAttribute("style");
          else el.setAttribute("style", styleCu);
        });

        // Khôi phục cỡ chữ hàng đề nghị thanh toán sau khi xuất PDF.
        if (dongDeNghiPDF) {
          if (styleDongDeNghiPDFCu === null) dongDeNghiPDF.removeAttribute("style");
          else dongDeNghiPDF.setAttribute("style", styleDongDeNghiPDFCu);
        }
      }

      if (window.parent !== window) {
        window.parent.postMessage(
          { type: "thanhToanDaXuat" },
          window.location.origin,
        );
      }
    } catch (error) {
      console.error("Lỗi xuất PDF:", error);
      alert("Không thể xuất PDF: " + (error.message || error));
    } finally {
      btnPDF.disabled = false;
      btnPDF.textContent = "XUẤT PDF";
    }
  }

  khoiTaoNgayChungTu();
  napDuLieu();
});
