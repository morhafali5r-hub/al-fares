/* =========================================================================
   AL FARES V2 COMMERCE MODULE (Accounts, Unique Codes, Cart, ShamCash, Drive, 6-Stage Tracker & V1 Envelope)
   ========================================================================= */
(() => {
  const WORKER_BASE = "https://alfares.morhaf-ali-5r.workers.dev";
  const DEFAULT_SHAMCASH_ADDRESS = "846173c744e301172ef589d6fe12629e";
  const DEFAULT_SHAMCASH_NAME = "شـركــة الــفــارس (عبدالملك الفارس)";
  const DEFAULT_THANKYOU_LETTER = `عميلنا العزيز،
شكراً لاختيارك شركة الفارس لتكون جزءاً من أناقتك ولحظاتك المميزة.
نتمنى أن ترافقك هذه الساعة في أجمل أوقاتك وتضيف لحضورك فخامة تليق بك.

مع خالص التقدير والمحبة،
فريق شركة الفارس للساعات`;

  const SHAMCASH_QR_URL = "./assets/shamcash-qr.webp";

  const DRIVE_STORAGE = {
    scriptUrl: "https://script.google.com/macros/s/AKfycbwD3Qw4gJfeq_PU7Uay2LsrDZB4y9JxzLuPJ8BCOyevw26v0wAE3VLJorMc_QzTzT2r/exec",
    proxyUrl: "https://lingering-flower-db63.morhaf-ali-5r.workers.dev/"
  };

  const SHAMCASH_LOGO_SVG = `<svg width="24" height="24" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path d="M29 10L49 22V34L35 26L43 21.5L29 13.5V10Z" fill="#8fa8e8"/>
    <path d="M29 10L49 22L38 28.5L29 23V10Z" fill="#7c96df"/>
    <path d="M35 54L15 42V30L29 38L21 42.5L35 50.5V54Z" fill="#63d1b7"/>
    <path d="M35 54L15 42L26 35.5L35 41V54Z" fill="#4cc2a6"/>
  </svg>`;

  const STAGES = [
    { key: "verifying",        num: 1, label: "جاري التحقق" },
    { key: "verified",         num: 2, label: "تم التحقق" },
    { key: "preparing",        num: 3, label: "التحضير والفحص" },
    { key: "shipped",          num: 4, label: "تم الشحن" },
    { key: "ready_for_pickup", num: 5, label: "جاهز للاستلام" },
    { key: "delivered",        num: 6, label: "تم الاستلام" }
  ];

  const cState = {
    token: localStorage.getItem("ALFARES_CUST_TOKEN") || "",
    customer: null,
    cart: JSON.parse(localStorage.getItem("ALFARES_CART_V2") || "[]"),
    orders: [],
    notifications: [],
    hubTab: "orders",
    uploadedReceipt: null,
    pendingCheckoutAfterAuth: false
  };

  function appApi() {
    return window.ALFARES_APP || {};
  }

  function toast(msg) {
    if (appApi().showCopyToast) appApi().showCopyToast(msg);
    else alert(msg);
  }

  function copyStr(txt, msg) {
    if (appApi().copyTextToClipboard) {
      appApi().copyTextToClipboard(txt);
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(txt);
    }
    toast(msg || "تم النسخ بنجاح");
  }

  function saveCart() {
    localStorage.setItem("ALFARES_CART_V2", JSON.stringify(cState.cart));
    updateNavbarBadges();
    renderCartDrawer();
  }

  function getSettings() {
    return (appApi().getActiveSettings && appApi().getActiveSettings()) || {};
  }

  function getRate() {
    return (appApi().getExchangeRate && appApi().getExchangeRate()) || 11500;
  }

  function fmtSyp(usd) {
    const syp = Math.round((Number(usd) || 0) * getRate());
    return `${syp.toLocaleString("en-US")} ل.س`;
  }

  function escHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // =========================================================================
  // SHIPPING HELPERS (GOVERNORATE -> COMPANY -> BRANCH)
  // =========================================================================
  const ALL_SYRIAN_GOVS = [
    "حلب", "دمشق", "ريف دمشق", "دمشق وريفها", "حمص", "حماة",
    "اللاذقية", "طرطوس", "إدلب", "درعا", "السويداء",
    "دير الزور", "الرقة", "الحسكة", "القنيطرة"
  ];

  function normalizeArGov(str) {
    return String(str || "")
      .trim()
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/\s+/g, " ");
  }

  function getShippingCarriers() {
    const api = appApi();
    if (api.getShippingCarriers) return api.getShippingCarriers();
    const st = api.getState && api.getState();
    return (st && st.data && st.data.shipping && Array.isArray(st.data.shipping.carriers))
      ? st.data.shipping.carriers
      : [];
  }

  function getAvailableGovernorates() {
    const carriers = getShippingCarriers();
    const set = new Set();
    carriers.forEach((c) => {
      Object.keys(c.governorates || {}).forEach((g) => {
        if (g && g.trim()) set.add(g.trim());
      });
    });
    const list = [];
    ALL_SYRIAN_GOVS.forEach((g) => {
      if (set.has(g) || !set.size) list.push(g);
    });
    set.forEach((g) => {
      if (!list.includes(g)) list.push(g);
    });
    // Ensure standard governorates are always selectable
    ["حلب", "دمشق", "ريف دمشق", "حمص", "حماة", "اللاذقية", "طرطوس", "إدلب", "درعا", "السويداء", "دير الزور", "الرقة", "الحسكة", "القنيطرة"].forEach((g) => {
      if (!list.includes(g)) list.push(g);
    });
    return list;
  }

  // Returns [{ company, branches: [{ branch, gov, address, phone, hours, delivery, value }] }]
  function getCompaniesForGovernorate(govInput) {
    const target = normalizeArGov(govInput);
    if (!target) return [];
    const carriers = getShippingCarriers();
    const byCompany = new Map();

    carriers.forEach((carrier) => {
      const cleanComp = String(carrier.company || "").replace(/\s*\([^)]*\)\s*/g, "").trim() || "شركة شحن";
      const govs = carrier.governorates || {};
      Object.entries(govs).forEach(([govName, branchList]) => {
        const normGov = normalizeArGov(govName);
        const isMatch = Boolean(
          normGov === target ||
          normGov.includes(target) ||
          target.includes(normGov) ||
          (target.includes("دمشق") && normGov.includes("دمشق"))
        );
        if (!isMatch) return;
        const list = Array.isArray(branchList) ? branchList : [];
        if (!list.length) return;
        if (!byCompany.has(cleanComp)) byCompany.set(cleanComp, []);
        const dest = byCompany.get(cleanComp);
        list.forEach((b) => {
          const brName = b.branch || b.name || "";
          const value = `${cleanComp} — ${govName} — ${brName}`;
          dest.push({
            company: cleanComp,
            gov: govName,
            branch: brName,
            address: b.address || "",
            phone: b.phone || "",
            hours: b.hours || "",
            delivery: b.delivery || "",
            centerCode: b.centerCode || "",
            value
          });
        });
      });
    });

    return Array.from(byCompany.entries()).map(([company, branches]) => ({ company, branches }));
  }

  const SHIPPING_TAG_RE = /\[الشحن المختار:\s*([^\]]+)\]/;

  function parseShippingFromNote(note) {
    const m = String(note || "").match(SHIPPING_TAG_RE);
    return m ? m[1].trim() : "";
  }

  function stripShippingTagFromNote(note) {
    return String(note || "").replace(SHIPPING_TAG_RE, "").trim();
  }

  function getLocalShippingOverrides() {
    try {
      return JSON.parse(localStorage.getItem("ALFARES_ORDER_SHIP_OVERRIDES") || "{}");
    } catch (_e) {
      return {};
    }
  }

  function saveLocalShippingOverride(orderId, branchValue) {
    try {
      const map = getLocalShippingOverrides();
      map[orderId] = branchValue;
      localStorage.setItem("ALFARES_ORDER_SHIP_OVERRIDES", JSON.stringify(map));
    } catch (_e) {}
  }

  function resolveOrderShipping(order) {
    if (!order) return "";
    const ov = getLocalShippingOverrides()[order.id];
    if (ov) return ov;
    if (order.branchName && order.branchName.trim()) return order.branchName.trim();
    const fromNote = parseShippingFromNote(order.customerNote);
    if (fromNote) return fromNote;
    return "";
  }

  function canCustomerEditShipping(order) {
    if (!order) return false;
    return order.status === "verifying" || order.status === "verified";
  }

  function bindShippingCascade(govSel, compSel, branchSel, previewEl, initialBranchValue = "") {
    function renderBranchPreview(brObj) {
      if (!previewEl) return;
      if (!brObj) {
        previewEl.classList.remove("show");
        previewEl.innerHTML = "";
        return;
      }
      const parts = [];
      if (brObj.address) parts.push(`<div><strong>العنوان:</strong> ${escHtml(brObj.address)}</div>`);
      if (brObj.hours) parts.push(`<div><strong>الدوام:</strong> <span class="font-num">${escHtml(brObj.hours)}</span></div>`);
      if (brObj.phone) parts.push(`<div><strong>هاتف الفرع:</strong> <span class="font-num" dir="ltr">${escHtml(brObj.phone)}</span></div>`);
      if (brObj.delivery) parts.push(`<div><strong>التوصيل للمنزل:</strong> ${escHtml(brObj.delivery)}</div>`);
      previewEl.innerHTML = parts.join("") || `<div>الفرع المختار: <strong>${escHtml(brObj.branch)}</strong></div>`;
      previewEl.classList.add("show");
    }

    function populateBranches(companies, selectedCompany, preselectBranchVal = "") {
      const compObj = companies.find((c) => c.company === selectedCompany);
      if (!compObj || !compObj.branches.length) {
        branchSel.innerHTML = `<option value="">يرجى اختيار شركة الشحن أولاً...</option>`;
        branchSel.disabled = true;
        renderBranchPreview(null);
        return;
      }
      branchSel.disabled = false;
      branchSel.innerHTML = `<option value="">يرجى اختيار الفرع...</option>` + compObj.branches.map((b, idx) => {
        const extra = b.delivery ? ` (${b.delivery})` : "";
        const sel = preselectBranchVal && (b.value === preselectBranchVal || b.branch === preselectBranchVal) ? "selected" : "";
        return `<option value="${escHtml(b.value)}" data-br-idx="${idx}" ${sel}>${escHtml(b.branch)}${escHtml(extra)}</option>`;
      }).join("");

      const activeOpt = branchSel.options[branchSel.selectedIndex];
      const bIdx = activeOpt && activeOpt.dataset.brIdx !== undefined ? Number(activeOpt.dataset.brIdx) : -1;
      renderBranchPreview(bIdx >= 0 ? compObj.branches[bIdx] : null);

      branchSel.onchange = () => {
        const opt = branchSel.options[branchSel.selectedIndex];
        const i = opt && opt.dataset.brIdx !== undefined ? Number(opt.dataset.brIdx) : -1;
        renderBranchPreview(i >= 0 ? compObj.branches[i] : null);
      };
    }

    function populateCompanies(preselectVal = "") {
      const gov = govSel.value;
      const companies = getCompaniesForGovernorate(gov);
      if (!companies.length) {
        compSel.innerHTML = `<option value="">لا توجد شركات مضافة لهذه المحافظة (سيتم التنسيق معك)</option>`;
        compSel.disabled = true;
        branchSel.innerHTML = `<option value="">سيتم التنسيق معك على أقرب فرع</option>`;
        branchSel.disabled = true;
        renderBranchPreview(null);
        return;
      }
      compSel.disabled = false;
      let matchedComp = "";
      if (preselectVal) {
        for (const c of companies) {
          if (c.branches.some((b) => b.value === preselectVal) || preselectVal.startsWith(c.company)) {
            matchedComp = c.company;
            break;
          }
        }
      }
      compSel.innerHTML = `<option value="">يرجى اختيار شركة الشحن...</option>` + companies.map((c) => {
        const sel = matchedComp === c.company ? "selected" : "";
        return `<option value="${escHtml(c.company)}" ${sel}>${escHtml(c.company)} (${c.branches.length} ${c.branches.length === 1 ? "فرع" : "فروع"})</option>`;
      }).join("");

      populateBranches(companies, compSel.value, preselectVal);

      compSel.onchange = () => {
        populateBranches(companies, compSel.value, "");
      };
    }

    govSel.onchange = () => populateCompanies("");
    populateCompanies(initialBranchValue);
  }

  async function apiFetch(path, method = "GET", body = null) {
    const headers = { "Content-Type": "application/json" };
    if (cState.token) headers["X-Customer-Token"] = cState.token;
    const res = await fetch(`${WORKER_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `خطأ في الاتصال (${res.status})`);
    return data;
  }

  // Same Google Drive chunked upload pipeline as Admin (reversed: Customer -> Drive -> Admin!)

  const AI_WORKER_VERIFY_URL = "https://alfares-ai.morhaf-ali-5r.workers.dev/api/verify-receipt";

  function compressImageForAI(file, maxDim = 1024, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("تعذر قراءة الصورة المختارة."));
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        const img = new Image();
        img.onerror = () => {
          const commaIdx = dataUrl.indexOf(",");
          resolve({
            base64: commaIdx !== -1 ? dataUrl.slice(commaIdx + 1) : dataUrl,
            mimeType: (file.type || "image/jpeg").toLowerCase(),
          });
        };
        img.onload = () => {
          try {
            let w = img.naturalWidth || img.width;
            let h = img.naturalHeight || img.height;
            if (w > maxDim || h > maxDim) {
              const scale = Math.min(maxDim / w, maxDim / h);
              w = Math.max(1, Math.round(w * scale));
              h = Math.max(1, Math.round(h * scale));
            }
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, w, h);
            const outUrl = canvas.toDataURL("image/jpeg", quality);
            const commaIdx = outUrl.indexOf(",");
            resolve({
              base64: commaIdx !== -1 ? outUrl.slice(commaIdx + 1) : outUrl,
              mimeType: "image/jpeg",
            });
          } catch (_cErr) {
            const commaIdx = dataUrl.indexOf(",");
            resolve({
              base64: commaIdx !== -1 ? dataUrl.slice(commaIdx + 1) : dataUrl,
              mimeType: (file.type || "image/jpeg").toLowerCase(),
            });
          }
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  async function verifyShamCashReceiptWithAI(file, expectedUsd, expectedSyp, recipientName) {
    const compressed = await compressImageForAI(file, 1024, 0.82);
    const headers = { "Content-Type": "application/json" };
    if (cState.token) headers["X-Customer-Token"] = cState.token;

    const res = await fetch(AI_WORKER_VERIFY_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({
        imageBase64: compressed.base64,
        mimeType: compressed.mimeType,
        expectedUsd: Number(expectedUsd || 0),
        expectedSyp: Number(expectedSyp || 0),
        recipientName: String(recipientName || ""),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "تعذر التحقق من إشعار الشام كاش عبر الذكاء الاصطناعي حالياً.");
    }
    return data;
  }

  async function uploadReceiptToGoogleDrive(file, onProgress) {
    const r1 = await fetch(DRIVE_STORAGE.scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "getUploadUrl",
        fileName: `receipt_${Date.now()}_${file.name}`,
        mimeType: file.type || "image/jpeg"
      }),
      redirect: "follow"
    });
    const d1 = await r1.json();
    if (!d1.uploadUrl) throw new Error(d1.error || "فشل تهيئة رفع الإشعار");

    const uploadUrl = d1.uploadUrl;
    const chunkSize = 20 * 1024 * 1024;
    let start = 0;
    let fileId = null;

    while (start < file.size) {
      const end = Math.min(start + chunkSize, file.size);
      const chunk = file.slice(start, end);
      const res = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", DRIVE_STORAGE.proxyUrl, true);
        xhr.setRequestHeader("Upload-Url", uploadUrl);
        xhr.setRequestHeader("Content-Range", `bytes ${start}-${end - 1}/${file.size}`);
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable && onProgress) {
            onProgress(Math.round(((start + ev.loaded) / file.size) * 100));
          }
        };
        xhr.onload = () => {
          if (xhr.status === 308) resolve({ done: false });
          else if (xhr.status === 200 || xhr.status === 201) {
            try { fileId = JSON.parse(xhr.responseText).id || null; } catch (_e) {}
            resolve({ done: true });
          } else {
            reject(new Error(`خطأ أثناء الرفع (${xhr.status})`));
          }
        };
        xhr.onerror = () => reject(new Error("تعذر الاتصال بخادم الرفع"));
        xhr.send(chunk);
      });
      start = end;
      if (res.done) break;
    }

    if (!fileId) throw new Error("لم يتم استلام معرف الصورة من Google Drive");

    const r2 = await fetch(DRIVE_STORAGE.scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "getPublicLink", fileId }),
      redirect: "follow"
    });
    const d2 = await r2.json();
    const directUrl = d2.directLink || `https://lh3.googleusercontent.com/d/${fileId}`;
    const downloadUrl = `https://drive.usercontent.google.com/download?id=${fileId}&export=download&confirm=t`;
    return { fileId, url: directUrl, downloadUrl };
  }

  // =========================================================================
  // CART LOGIC
  // =========================================================================
  function addProductToCart(productId) {
    const api = appApi();
    const products = (api.getState && api.getState().data.products) || [];
    const item = products.find((p) => p.id === productId);
    if (!item) return;

    const sel = api.getProductSelection(item);
    const gallery = api.getProductGallery(item);
    const img = sel.activeImage || item.image || (gallery[0] && gallery[0].url) || "";
    const priceLabel = api.resolveActivePrice(item, sel);
    const unitUsd = api.extractUsdNumeric(priceLabel);
    const colorName = item.colors && sel.colorIdx >= 0 && item.colors[sel.colorIdx] ? item.colors[sel.colorIdx].name : "";
    const optParts = [];
    if (item.options && item.options.length) {
      item.options.forEach((grp, gi) => {
        const vi = sel.optionIdxByGroup[gi];
        if (vi !== undefined && grp.values[vi]) optParts.push(`${grp.name}: ${grp.values[vi].label}`);
      });
    }
    const optionsText = optParts.join(" • ");
    const cartKey = `${item.id}||${colorName}||${optionsText}`;

    const existing = cState.cart.find((c) => c.cartKey === cartKey);
    if (existing) {
      existing.qty += 1;
    } else {
      cState.cart.push({
        cartKey,
        productId: item.id,
        name: item.name,
        nameEn: item.nameEn || "",
        ref: item.ref || "",
        image: img,
        colorName,
        optionsText,
        unitUsd,
        unitPriceLabel: priceLabel,
        qty: 1
      });
    }
    saveCart();
    toast(`تمت إضافة "${item.name}" إلى السلة ✦`);
    openCartDrawer();
  }

  function calcCartTotals() {
    const totalUsd = cState.cart.reduce((sum, it) => sum + (Number(it.unitUsd) || 0) * (it.qty || 1), 0);
    return {
      totalUsd: Math.round(totalUsd * 100) / 100,
      totalSyp: Math.round(totalUsd * getRate())
    };
  }

  function updateNavbarBadges() {
    const totalCount = cState.cart.reduce((sum, it) => sum + (it.qty || 1), 0);
    const badge = document.getElementById("nav-cart-count");
    if (badge) {
      badge.textContent = totalCount;
      badge.classList.toggle("is-hidden", totalCount === 0);
    }
    const accLbl = document.getElementById("nav-account-label");
    if (accLbl) {
      accLbl.textContent = cState.customer
        ? cState.customer.fullName.split(" ")[0]
        : "حسابي";
    }
    const unread = (cState.notifications || []).filter((n) => !n.read).length;
    const dot = document.getElementById("nav-notif-dot");
    if (dot) dot.classList.toggle("is-hidden", unread === 0);
    try {
      window.dispatchEvent(new CustomEvent("alfares:auth-changed", { detail: { customer: cState.customer, hasToken: Boolean(cState.token) } }));
    } catch (_e) {}
  }

  function renderCartDrawer() {
    const wrap = document.getElementById("af-cart-items");
    const usdEl = document.getElementById("af-cart-total-usd");
    const sypEl = document.getElementById("af-cart-total-syp");
    const checkoutBtn = document.getElementById("af-cart-checkout-btn");
    if (!wrap) return;

    const { totalUsd, totalSyp } = calcCartTotals();
    if (usdEl) usdEl.textContent = `$${totalUsd.toLocaleString("en-US")}`;
    if (sypEl) sypEl.textContent = `${totalSyp.toLocaleString("en-US")} ل.س`;
    if (checkoutBtn) checkoutBtn.disabled = cState.cart.length === 0;

    if (!cState.cart.length) {
      wrap.innerHTML = `
        <div style="text-align:center;padding:44px 16px;color:var(--text-champagne);">
          <div style="font-size:2.4rem;margin-bottom:10px;opacity:0.7;">⌚</div>
          <div style="font-family:var(--font-sub);font-size:1.05rem;color:var(--gold-light);margin-bottom:6px;">سلة المشتريات فارغة</div>
          <p style="font-size:0.86rem;color:var(--text-muted);">اختر ساعتك المفضلة من التشكيلة واضغط على أيقونة السلة للطلب والدفع عبر الشام كاش.</p>
        </div>
      `;
      return;
    }

    wrap.innerHTML = cState.cart.map((it, idx) => `
      <div class="af-cart-item">
        <img src="${escHtml(it.image)}" alt="${escHtml(it.name)}">
        <div class="af-cart-item-info">
          <div style="font-family:var(--font-sub);color:var(--gold-light);font-size:0.94rem;">${escHtml(it.name)}</div>
          <div style="font-size:0.76rem;color:var(--text-muted);margin-top:2px;">
            ${it.colorName ? `اللون: ${escHtml(it.colorName)}` : ""}
            ${it.optionsText ? ` • ${escHtml(it.optionsText)}` : ""}
          </div>
          <div style="margin-top:6px;">
            <span class="cart-price-thmanyah" style="color:#F3E5AB;font-size:0.98rem;">$${(it.unitUsd * it.qty).toLocaleString("en-US")}</span>
            <span class="cart-price-thmanyah" style="color:var(--text-champagne);font-size:0.8rem;margin-right:8px;">(${fmtSyp(it.unitUsd * it.qty)})</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;">
            <div class="af-cart-qty">
              <button type="button" data-cart-dec="${idx}">-</button>
              <span class="font-num" style="min-width:18px;text-align:center;font-size:0.86rem;">${it.qty}</span>
              <button type="button" data-cart-inc="${idx}">+</button>
            </div>
            <button type="button" data-cart-del="${idx}" style="background:none;border:none;color:#fca5a5;font-size:0.8rem;cursor:pointer;">حذف</button>
          </div>
        </div>
      </div>
    `).join("");
  }

  function openCartDrawer() {
    renderCartDrawer();
    document.getElementById("af-cart-backdrop")?.classList.add("open");
    document.getElementById("af-cart-drawer")?.classList.add("open");
  }

  function closeCartDrawer() {
    document.getElementById("af-cart-backdrop")?.classList.remove("open");
    document.getElementById("af-cart-drawer")?.classList.remove("open");
  }

  // =========================================================================
  // AUTH MODAL & SESSION SYNC
  // =========================================================================
  function openAuthModal(defaultTab = "login") {
    switchAuthTab(defaultTab);
    document.getElementById("af-auth-modal")?.classList.add("open");
  }

  function closeAuthModal() {
    document.getElementById("af-auth-modal")?.classList.remove("open");
  }

  function switchAuthTab(tab) {
    document.querySelectorAll("[data-auth-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.authTab === tab);
    });
    document.getElementById("af-login-form").style.display = tab === "login" ? "block" : "none";
    document.getElementById("af-register-form").style.display = tab === "register" ? "block" : "none";
  }

  async function syncCustomerSession(showBannerIfUnread = false) {
    if (!cState.token) {
      cState.customer = null;
      cState.orders = [];
      cState.notifications = [];
      updateNavbarBadges();
      return;
    }
    try {
      const res = await apiFetch("/api/orders/my");
      cState.customer = res.customer;
      cState.orders = res.orders || [];
      cState.notifications = res.notifications || [];
      updateNavbarBadges();

      if (showBannerIfUnread) {
        const unreadOrderNotif = cState.notifications.find(
          (n) => !n.read && (n.type === "ready_for_pickup" || n.type === "delivered")
        );
        if (unreadOrderNotif) {
          showLiveBanner(unreadOrderNotif.title, unreadOrderNotif.message);
        }
      }
    } catch (_err) {
      // Token invalid/expired
      cState.token = "";
      localStorage.removeItem("ALFARES_CUST_TOKEN");
      cState.customer = null;
      updateNavbarBadges();
    }
  }

  function showLiveBanner(title, msg) {
    const el = document.getElementById("af-live-banner");
    if (!el) return;
    document.getElementById("af-live-banner-title").textContent = title;
    document.getElementById("af-live-banner-msg").textContent = msg;
    el.classList.add("show");
  }

  // =========================================================================
  // SHAMCASH CHECKOUT & GOOGLE DRIVE RECEIPT UPLOAD
  // =========================================================================
  function openCheckoutModal() {
    if (!cState.cart.length) {
      toast("سلة المشتريات فارغة حالياً");
      return;
    }
    if (!cState.customer) {
      cState.pendingCheckoutAfterAuth = true;
      closeCartDrawer();
      toast("يرجى تسجيل الدخول أو إنشاء حساب أولاً لإتمام الطلب");
      openAuthModal("register");
      return;
    }
    closeCartDrawer();
    cState.uploadedReceipt = null;
        cState.receiptVerification = null;
    renderCheckoutModal();
    document.getElementById("af-checkout-modal")?.classList.add("open");
  }

  function closeCheckoutModal() {
    document.getElementById("af-checkout-modal")?.classList.remove("open");
  }

  function renderCheckoutModal() {
    const body = document.getElementById("af-checkout-body");
    if (!body || !cState.customer) return;
    const s = getSettings();
    const scAddr = (s.shamcashAddress || DEFAULT_SHAMCASH_ADDRESS).trim();
    const scName = (s.shamcashName || DEFAULT_SHAMCASH_NAME).trim();
    const { totalUsd, totalSyp } = calcCartTotals();

    body.innerHTML = `
      <h3 id="af-checkout-title" class="gold-text" style="font-family:var(--font-display);font-size:1.55rem;margin-bottom:6px;">إتمـــام الطلب عبر الشـــام كاش</h3>
      <p style="color:var(--text-champagne);font-size:0.86rem;margin-bottom:14px;">
        كود حسابك المربوط بالطلب: <strong style="color:var(--gold-light);font-family:Cinzel,monospace;direction:ltr;">${escHtml(cState.customer.code)}</strong>
      </p>

      <div style="padding:14px 16px;border-radius:16px;background:rgba(255,255,255,0.04);border:1px solid rgba(212,175,55,0.2);margin-bottom:14px;">
        <div style="font-family:var(--font-sub);color:var(--gold-light);margin-bottom:8px;font-size:0.92rem;">ملخص الساعات المختارة (${cState.cart.length})</div>
        ${cState.cart.map((it) => `
          <div style="display:flex;justify-content:space-between;gap:10px;font-size:0.86rem;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
            <span>${escHtml(it.name)} × ${it.qty} ${it.colorName ? `(${escHtml(it.colorName)})` : ""}</span>
            <span class="checkout-total-thmanyah" style="color:var(--gold-light);">$${(it.unitUsd * it.qty).toLocaleString("en-US")}</span>
          </div>
        `).join("")}
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">
          <span style="font-family:var(--font-sub);">المبلغ المطلوب تحويله:</span>
          <div style="text-align:left;">
            <div class="checkout-total-thmanyah gold-text" style="font-size:1.35rem;">$${totalUsd.toLocaleString("en-US")}</div>
            <div class="checkout-total-thmanyah" style="font-size:0.95rem;color:var(--gold-light);">${totalSyp.toLocaleString("en-US")} ل.س</div>
          </div>
        </div>
      </div>

      <div class="shamcash-box">
        <div style="display:inline-flex;align-items:center;gap:8px;color:#7ee2ca;font-family:var(--font-sub);font-size:0.9rem;margin-bottom:4px;">
          ${SHAMCASH_LOGO_SVG}
          <span>التحويل المباشر عبر الشام كاش</span>
        </div>
        <div style="font-family:var(--font-display);font-size:1.18rem;color:#F3E5AB;margin-top:4px;">${escHtml(scName)}</div>
        <img src="${SHAMCASH_QR_URL}" alt="ShamCash QR Code" class="shamcash-qr-img" loading="lazy">
        <div class="shamcash-address-pill" id="sc-addr-display">${escHtml(scAddr)}</div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
          <button type="button" id="btn-shamcash-direct" class="btn-shamcash-pay">
            ${SHAMCASH_LOGO_SVG}
            <span>الدفع عبر الشام كاش (نسخ الحساب وفتح التطبيق)</span>
          </button>
          <span style="font-size:0.78rem;color:#94a3b8;">بعد التحويل، التقط صورة لإشعار التحويل وارفعها بالأسفل ليتم التحقق الفوري من طلبك.</span>
        </div>
      </div>

      <div class="af-form-grid" style="margin-top:14px;">
        <div class="af-field">
          <label>المحافظة *</label>
          <select id="chk-gov" class="af-input">
            <option value="">اختر المحافظة...</option>
            ${getAvailableGovernorates().map((g) => {
              const isSel = normalizeArGov(g) === normalizeArGov(cState.customer.governorate);
              return `<option value="${escHtml(g)}" ${isSel ? "selected" : ""}>${escHtml(g)}</option>`;
            }).join("")}
          </select>
        </div>
        <div class="af-field">
          <label>رقم التواصل (واتساب)</label>
          <input id="chk-phone" class="af-input" type="tel" dir="ltr" value="${escHtml(cState.customer.phone)}">
        </div>
      </div>

      <div class="af-shipping-picker-box">
        <div class="af-shipping-picker-title">
          <span>✦ اختيار شركة الشحن والفرع حسب محافظتك</span>
        </div>
        <div class="af-form-grid">
          <div class="af-field">
            <label>شركة الشحن *</label>
            <select id="chk-ship-company" class="af-input">
              <option value="">يرجى اختيار شركة الشحن...</option>
            </select>
          </div>
          <div class="af-field">
            <label>فرع الاستلام *</label>
            <select id="chk-ship-branch" class="af-input" disabled>
              <option value="">يرجى اختيار الفرع...</option>
            </select>
          </div>
        </div>
        <div id="chk-branch-preview" class="af-branch-preview-pill"></div>
        <div style="font-size:0.76rem;color:var(--text-muted);margin-top:8px;">
          يمكنك تعديل شركة الشحن أو الفرع لاحقاً من صفحة «طلباتي النشطة» قبل بدء تجهيز الطلب.
        </div>
      </div>

      <div class="af-form-grid" style="margin-top:14px;">
        <div class="af-field full">
          <label>العنوان التفصيلي</label>
          <input id="chk-addr" class="af-input" type="text" value="${escHtml(cState.customer.address)}">
        </div>
        <div class="af-field full">
          <label>ملاحظة إضافية (اختياري)</label>
          <input id="chk-note" class="af-input" type="text" placeholder="مثال: تغليف هدية أو وقت مفضّل للاستلام...">
        </div>
      </div>

      <div style="margin-top:16px;">
        <label style="display:block;font-family:var(--font-sub);font-size:0.88rem;color:var(--gold-light);margin-bottom:8px;">رفع صورة إشعار التحويل (مطلوب) *</label>
        <div class="af-receipt-drop" id="chk-receipt-drop">
          <div id="chk-receipt-status" style="font-family:var(--font-sub);color:var(--gold-light);font-size:0.94rem;">اضغط هنا لاختيار صورة إشعار التحويل</div>
          <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">يتم رفع الإشعار بشكل آمن وإرساله مباشرة إلى إدارة شركة الفارس</div>
          <input id="chk-receipt-file" type="file" accept="image/*">
          <div id="chk-upload-bar" class="af-upload-bar"><div id="chk-upload-fill" class="af-upload-fill"></div></div>
        </div>
        <div id="chk-receipt-preview" style="display:none;margin-top:10px;text-align:center;">
          <img id="chk-receipt-img" src="" alt="معاينة الإشعار" style="max-height:180px;border-radius:12px;border:1px solid rgba(212,175,55,0.4);">
        </div>
      </div>

      <div id="chk-err" style="color:#fca5a5;font-size:0.86rem;margin-top:10px;"></div>
      <button id="chk-submit-order" type="button" class="btn-add-cart-modal" style="margin-top:16px;">تأكيد وإرسال الطلب للإدارة ✦</button>
    `;

    // Bind Governorate -> Shipping Company -> Branch Cascade
    bindShippingCascade(
      document.getElementById("chk-gov"),
      document.getElementById("chk-ship-company"),
      document.getElementById("chk-ship-branch"),
      document.getElementById("chk-branch-preview")
    );

    // Bind ShamCash Direct Pay Button
    document.getElementById("btn-shamcash-direct").addEventListener("click", () => {
      copyStr(scAddr, "تم نسخ عنوان حساب الشام كاش! الصقه في تطبيق الشام كاش لإتمام التحويل");
      // Try opening ShamCash app scheme gently without breaking browser state
      try {
        const iframe = document.createElement("iframe");
        iframe.style.display = "none";
        iframe.src = `shamcash://transfer?address=${encodeURIComponent(scAddr)}`;
        document.body.appendChild(iframe);
        setTimeout(() => iframe.remove(), 1200);
      } catch (_e) {}
    });

    // Bind Receipt File Upload: Step 1 AI ShamCash Verification -> Step 2 Google Drive Upload
    document.getElementById("chk-receipt-file").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const statusEl = document.getElementById("chk-receipt-status");
      const bar = document.getElementById("chk-upload-bar");
      const fill = document.getElementById("chk-upload-fill");
      const errEl = document.getElementById("chk-err");
      const prevWrap = document.getElementById("chk-receipt-preview");
      const prevImg = document.getElementById("chk-receipt-img");

      errEl.textContent = "";
      cState.uploadedReceipt = null;
        cState.receiptVerification = null;
      cState.receiptVerification = null;
      if (prevWrap) prevWrap.style.display = "none";

      const mime = (file.type || "").toLowerCase();
      if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) {
        statusEl.textContent = "يرجى اختيار صورة بصيغة JPG أو PNG أو WebP";
        errEl.textContent = "صيغة الملف غير مدعومة — يرجى رفع لقطة شاشة واضحة لإشعار الشام كاش.";
        e.target.value = "";
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        statusEl.textContent = "حجم الصورة كبير جداً (الحد الأقصى 5MB)";
        errEl.textContent = "حجم الصورة يتجاوز 5 ميغابايت. يرجى رفع صورة أصغر حجماً.";
        e.target.value = "";
        return;
      }

      statusEl.textContent = "جاري فحص إشعار الشام كاش بالذكاء الاصطناعي...";
      bar.classList.add("active");
      fill.style.width = "20%";

      try {
        // Step 1: Verify receipt with AI before uploading to Google Drive
        const totals = calcCartTotals();
        const verification = await verifyShamCashReceiptWithAI(
          file,
          totals.totalUsd,
          totals.totalSyp,
          scName
        );
        cState.receiptVerification = verification;

        if (!verification.isValidShamCash || verification.isBlurryOrUnreadable) {
          cState.uploadedReceipt = null;
        cState.receiptVerification = null;
          statusEl.textContent = "✕ الصورة لا تبدو كإشعار شام كاش صالح — اضغط لرفع الإشعار الصحيح";
          errEl.textContent =
            verification.reasonAr ||
            "تعذر قبول الصورة: يرجى رفع لقطة شاشة واضحة وحقيقية لإشعار التحويل من تطبيق شام كاش.";
          e.target.value = "";
          return;
        }

        // Step 2: Verified by AI -> Upload original clear receipt to Google Drive for Admin
        fill.style.width = "55%";
        statusEl.textContent = "✓ تم التحقق من إشعار الشام كاش بالذكاء الاصطناعي — جاري الرفع للإدارة...";

        const uploaded = await uploadReceiptToGoogleDrive(file, (pct) => {
          fill.style.width = `${Math.max(55, Math.round(55 + pct * 0.45))}%`;
        });
        cState.uploadedReceipt = uploaded;

        if (!verification.amountMatchesOrder) {
          const extAmt =
            verification.extractedAmount !== null && verification.extractedAmount !== undefined
              ? `${Number(verification.extractedAmount).toLocaleString("en-US")} ${verification.extractedCurrency || ""}`
              : "غير محدد";
          statusEl.textContent = "✓ تم التحقق من إشعار شام كاش ورفعه (مع ملاحظة لمراجعة المبلغ من الإدارة)";
          errEl.textContent = `ملاحظة الذكاء الاصطناعي: المبلغ المقروء (${extAmt}) قد يختلف عن إجمالي الطلب — سيتم توثيقه ومراجعته من الإدارة.`;
        } else {
          statusEl.textContent = "✓ تم التحقق من إشعار الشام كاش بالذكاء الاصطناعي ورفعه بنجاح! يمكنك الآن إرسال الطلب";
        }

        prevImg.src = URL.createObjectURL(file);
        prevWrap.style.display = "block";
        toast("تم التحقق من إشعار الشام كاش ورفعه بنجاح ✦");
      } catch (err) {
        cState.uploadedReceipt = null;
        cState.receiptVerification = null;
        statusEl.textContent = "تعذر التحقق أو الرفع — اضغط للمحاولة مجدداً";
        errEl.textContent = err.message;
        e.target.value = "";
      } finally {
        setTimeout(() => bar.classList.remove("active"), 700);
      }
    });

    // Bind Final Order Submission
    document.getElementById("chk-submit-order").addEventListener("click", async () => {
      const errEl = document.getElementById("chk-err");
      errEl.textContent = "";
      const govVal = (document.getElementById("chk-gov")?.value || "").trim();
      const compSel = document.getElementById("chk-ship-company");
      const branchSel = document.getElementById("chk-ship-branch");
      const hasCarriers = compSel && !compSel.disabled;
      const chosenCompany = hasCarriers ? compSel.value.trim() : "";
      const chosenBranchFull = (branchSel && !branchSel.disabled) ? branchSel.value.trim() : "";

      if (!govVal) {
        errEl.textContent = "يرجى اختيار المحافظة أولاً.";
        return;
      }
      if (hasCarriers && !chosenCompany) {
        errEl.textContent = "يرجى اختيار شركة الشحن المناسبة لمحافظتك.";
        return;
      }
      if (hasCarriers && !chosenBranchFull) {
        errEl.textContent = "يرجى اختيار فرع الاستلام التابع لشركة الشحن.";
        return;
      }
      if (!cState.uploadedReceipt || !cState.uploadedReceipt.url) {
        errEl.textContent = "يرجى رفع صورة إشعار التحويل أولاً قبل إرسال الطلب.";
        return;
      }
      const btn = document.getElementById("chk-submit-order");
      btn.disabled = true;
      btn.textContent = "جاري إرسال طلبك...";
      try {
        const totals = calcCartTotals();
        const rawNote = document.getElementById("chk-note").value.trim();
        const noteParts = [];
        if (rawNote) noteParts.push(rawNote);
        if (chosenBranchFull) noteParts.push(`[الشحن المختار: ${chosenBranchFull}]`);
        if (cState.receiptVerification && cState.receiptVerification.isValidShamCash) {
          const rv = cState.receiptVerification;
          const amtTxt = rv.extractedAmount ? `${rv.extractedAmount} ${rv.extractedCurrency || ""}`.trim() : "";
          const refTxt = rv.referenceNumber ? ` | مرجع: ${rv.referenceNumber}` : "";
          const statusIcon = rv.amountMatchesOrder ? "✓" : "⚠";
          noteParts.push(`[AI ${statusIcon} إشعار شام كاش${amtTxt ? `: ${amtTxt}` : ""}${refTxt}]`);
        }
        const taggedNote = noteParts.join(" | ");
        const payload = {
          items: cState.cart,
          totalUsd: totals.totalUsd,
          exchangeRate: getRate(),
          totalSyp: totals.totalSyp,
          governorate: govVal,
          shippingCompany: chosenCompany,
          branchName: chosenBranchFull,
          customerPhone: document.getElementById("chk-phone").value.trim(),
          address: document.getElementById("chk-addr").value.trim(),
          customerNote: taggedNote,
          receiptUrl: cState.uploadedReceipt.url,
          receiptDownloadUrl: cState.uploadedReceipt.downloadUrl,
          receiptFileId: cState.uploadedReceipt.fileId
        };
        await apiFetch("/api/orders", "POST", payload);
        cState.cart = [];
        cState.uploadedReceipt = null;
        cState.receiptVerification = null;
        saveCart();
        closeCheckoutModal();
        await syncCustomerSession(false);
        toast("تم إرسال طلبك بنجاح! يمكنك متابعة حالته لحظة بلحظة ✦");
        openHubModal("orders");
      } catch (err) {
        errEl.textContent = err.message;
        btn.disabled = false;
        btn.textContent = "تأكيد وإرسال الطلب للإدارة ✦";
      }
    });
  }

  // =========================================================================
  // CUSTOMER HUB MODAL (ACTIVE ORDERS, MY PURCHASES + V1 ENVELOPE, PROFILE)
  // =========================================================================
  async function openHubModal(tab = "orders") {
    if (!cState.customer) {
      openAuthModal("login");
      return;
    }
    cState.hubTab = tab;
    document.getElementById("af-hub-modal")?.classList.add("open");
    await syncCustomerSession(false);
    renderHub();
    // Mark notifications as read
    if ((cState.notifications || []).some((n) => !n.read)) {
      apiFetch("/api/customers/notifications/read", "POST").then(() => {
        cState.notifications = cState.notifications.map((n) => ({ ...n, read: true }));
        updateNavbarBadges();
      }).catch(() => {});
    }
  }

  function closeHubModal() {
    document.getElementById("af-hub-modal")?.classList.remove("open");
  }

  function getStageIndex(status) {
    const idx = STAGES.findIndex((s) => s.key === status);
    return idx === -1 ? 0 : idx;
  }

  function renderHub() {
    document.querySelectorAll("[data-hub-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.hubTab === cState.hubTab);
    });
    const wrap = document.getElementById("af-hub-content");
    if (!wrap || !cState.customer) return;

    if (cState.hubTab === "orders") {
      const activeOrders = cState.orders.filter((o) => o.status !== "delivered");
      if (!activeOrders.length) {
        wrap.innerHTML = `
          <div style="text-align:center;padding:36px 14px;color:var(--text-champagne);">
            <div style="font-size:2rem;margin-bottom:8px;">✦</div>
            <div style="font-family:var(--font-sub);color:var(--gold-light);margin-bottom:6px;">لا توجد طلبات قيد التنفيذ حالياً</div>
            <p style="font-size:0.86rem;color:var(--text-muted);">عند إتمام أي طلب جديد، سيظهر هنا تتبع مراحله الست لحظة بلحظة.</p>
          </div>
        `;
        return;
      }

      wrap.innerHTML = activeOrders.map((o) => {
        const curIdx = getStageIndex(o.status);
        const isRejected = o.status === "rejected";
        const stepperHtml = isRejected
          ? `<div style="padding:12px;border-radius:12px;background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.35);color:#fca5a5;margin:12px 0;font-size:0.88rem;">تم رفض / إلغاء هذا الطلب${o.adminNote ? `: ${escHtml(o.adminNote)}` : ""}</div>`
          : `<div class="af-stepper">
              ${STAGES.map((st, idx) => {
                const cls = idx < curIdx ? "done" : idx === curIdx ? "current" : "";
                const vAnim = (st.key === "verifying" && o.status === "verifying") ? " verifying-anim" : "";
                return `
                  <div class="af-step ${cls}${vAnim}">
                    <div class="af-step-dot">${idx < curIdx ? "✓" : st.num}</div>
                    <div class="af-step-lbl">${st.label}</div>
                  </div>
                `;
              }).join("")}
            </div>`;

        const readyBox = o.status === "ready_for_pickup" ? `
          <div style="padding:14px;border-radius:14px;background:rgba(52,211,153,0.1);border:1px solid rgba(52,211,153,0.38);margin-top:10px;">
            <div style="font-family:var(--font-sub);color:#6ee7b7;font-size:0.95rem;margin-bottom:4px;">✦ طلبك جاهز للاستلام الآن!</div>
            ${o.branchName ? `<div style="font-size:0.88rem;color:#fff;margin-bottom:4px;">فرع الاستلام: <strong>${escHtml(o.branchName)}</strong></div>` : ""}
            ${o.adminNote ? `<div style="font-size:0.84rem;color:var(--text-champagne);margin-bottom:8px;">${escHtml(o.adminNote)}</div>` : ""}
            ${o.customerConfirmedDelivery
              ? `<div style="font-size:0.85rem;color:var(--gold-light);font-weight:600;">✓ قمت بتأكيد الاستلام — بانتظار الاعتماد النهائي من الإدارة لنقل الساعة إلى «مشترياتي».</div>`
              : `<button type="button" class="btn-add-cart-modal" style="margin-top:8px;padding:10px 14px;" data-cust-confirm-order="${o.id}">تأكيد الاستلام — تم استلام الساعة ✓</button>`
            }
          </div>
        ` : (o.adminNote ? `<div style="font-size:0.84rem;color:var(--text-champagne);margin-top:8px;">ملاحظة الإدارة: ${escHtml(o.adminNote)}</div>` : "");

        const resolvedShip = resolveOrderShipping(o);
        const editableShip = canCustomerEditShipping(o);
        const shippingBarHtml = `
          <div class="af-order-shipping-bar">
            <div style="min-width:0;flex:1;">
              <div style="font-size:0.75rem;color:var(--text-muted);">شركة وفرع الشحن (${escHtml(o.governorate || "—")}):</div>
              <div style="color:var(--gold-light);font-weight:700;margin-top:2px;">${resolvedShip ? escHtml(resolvedShip) : "لم يتم اختيار فرع بعد"}</div>
            </div>
            ${editableShip
              ? `<button type="button" class="btn-glass" style="padding:7px 12px;font-size:0.78rem;" data-edit-shipping-order="${escHtml(o.id)}">تغيير الشركة / الفرع</button>`
              : `<span class="af-shipping-locked-note">تم تثبيت الشحن لبدء التجهيز</span>`
            }
          </div>
        `;

        return `
          <div class="af-order-card" data-hub-order-id="${escHtml(o.id)}" data-hub-order-num="${escHtml(o.orderNumber)}">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <span style="font-family:Cinzel,monospace;color:var(--gold-light);font-weight:700;">#${escHtml(o.orderNumber)}</span>
                <span style="font-size:0.78rem;color:var(--text-muted);margin-right:8px;">${new Date(o.createdAt).toLocaleDateString("ar-SY")}</span>
              </div>
              <div>
                <span class="order-price-thmanyah gold-text" style="font-size:1.05rem;">$${Number(o.totalUsd || 0).toLocaleString("en-US")}</span>
                <span class="order-price-thmanyah" style="font-size:0.82rem;color:var(--gold-light);margin-right:6px;">(${Number(o.totalSyp || 0).toLocaleString("en-US")} ل.س)</span>
              </div>
            </div>
            <div style="margin-top:10px;display:flex;flex-direction:column;gap:6px;">
              ${(o.items || []).map((it) => `
                <div style="display:flex;align-items:center;gap:10px;font-size:0.86rem;">
                  <img src="${escHtml(it.image)}" style="width:42px;height:42px;border-radius:8px;object-fit:cover;border:1px solid rgba(212,175,55,0.25);">
                  <span>${escHtml(it.name)} × ${it.qty} ${it.colorName ? `• ${escHtml(it.colorName)}` : ""}</span>
                </div>
              `).join("")}
            </div>
            ${shippingBarHtml}
            ${stepperHtml}
            ${readyBox}
            <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
              <button type="button" class="btn-glass" style="flex:1;justify-content:center;padding:9px 12px;font-size:0.82rem;" data-open-invoice="${escHtml(o.id)}">عرض الفاتورة الإلكترونية</button>
            </div>
          </div>
        `;
      }).join("");

      wrap.querySelectorAll("[data-edit-shipping-order]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ord = activeOrders.find((x) => x.id === btn.dataset.editShippingOrder);
          if (ord) openChangeShippingModal(ord);
        });
      });

      wrap.querySelectorAll("[data-open-invoice]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ord = activeOrders.find((x) => x.id === btn.dataset.openInvoice);
          if (ord) openInvoiceModal(ord);
        });
      });

      wrap.querySelectorAll("[data-cust-confirm-order]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          btn.disabled = true;
          btn.textContent = "جاري تأكيد الاستلام...";
          try {
            await apiFetch(`/api/orders/${encodeURIComponent(btn.dataset.custConfirmOrder)}/confirm-delivery`, "POST");
            toast("تم تسجيل تأكيدك! ستقوم الإدارة بالاعتماد النهائي حالاً ✦");
            await syncCustomerSession(false);
            renderHub();
          } catch (err) {
            toast(err.message);
            btn.disabled = false;
          }
        });
      });
      return;
    }

    if (cState.hubTab === "purchases") {
      const deliveredOrders = cState.orders.filter((o) => o.status === "delivered");
      if (!deliveredOrders.length) {
        wrap.innerHTML = `
          <div style="text-align:center;padding:38px 14px;color:var(--text-champagne);">
            <div style="font-size:2.2rem;margin-bottom:8px;">⌚</div>
            <div style="font-family:var(--font-sub);color:var(--gold-light);margin-bottom:6px;">قائمة «مشترياتي» فارغة حالياً</div>
            <p style="font-size:0.86rem;color:var(--text-muted);">فور إتمام استلام ساعتك واعتمادها من الإدارة، ستنتقل تلقائياً إلى هنا مع رسالة خاصة من شركة الفارس.</p>
          </div>
        `;
        return;
      }

      wrap.innerHTML = deliveredOrders.map((o) => `
        <div class="af-order-card" style="border-color:rgba(212,175,55,0.45);background:linear-gradient(145deg,rgba(74,14,23,0.42),rgba(15,2,4,0.85));">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <span style="font-family:var(--font-sub);color:#6ee7b7;font-size:0.86rem;">✓ تم الاقتناء والاستلام • #${escHtml(o.orderNumber)}</span>
            <span style="font-size:0.78rem;color:var(--text-muted);">${new Date(o.adminConfirmedAt || o.updatedAt).toLocaleDateString("ar-SY")}</span>
          </div>
          ${(o.items || []).map((it) => `
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
              <img src="${escHtml(it.image)}" style="width:62px;height:62px;border-radius:12px;object-fit:cover;border:1px solid rgba(212,175,55,0.4);">
              <div>
                <div style="font-family:var(--font-display);color:var(--gold-light);font-size:1.05rem;">${escHtml(it.name)}</div>
                <div style="font-size:0.8rem;color:var(--text-champagne);">${it.colorName ? `اللون: ${escHtml(it.colorName)} • ` : ""}الكمية: ${it.qty}</div>
              </div>
            </div>
          `).join("")}
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-add-cart-modal" style="flex:1;padding:11px 14px;" data-open-envelope="${o.id}">
              <span>✉ افتح رسالة شركة الفارس الخاصة</span>
            </button>
            <button type="button" class="btn-glass" style="padding:11px 14px;font-size:0.84rem;" data-open-invoice="${o.id}">الفاتورة</button>
          </div>
        </div>
      `).join("");

      wrap.querySelectorAll("[data-open-envelope]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ord = deliveredOrders.find((x) => x.id === btn.dataset.openEnvelope);
          if (ord) openEnvelopeModal(ord);
        });
      });
      wrap.querySelectorAll("[data-open-invoice]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ord = deliveredOrders.find((x) => x.id === btn.dataset.openInvoice);
          if (ord) openInvoiceModal(ord);
        });
      });
      return;
    }

    // Profile & Unique Code Tab
    const c = cState.customer;
    wrap.innerHTML = `
      <div class="af-code-vip-card">
        <div>
          <div style="font-size:0.8rem;color:var(--text-champagne);margin-bottom:4px;">كودك الشخصي الخاص في شركة الفارس</div>
          <div class="af-code-badge">${escHtml(c.code)}</div>
        </div>
        <button type="button" id="btn-copy-my-code" class="btn-gold" style="padding:10px 16px;font-size:0.86rem;">نسخ الكود</button>
      </div>

      <div class="af-form-grid">
        <div class="af-field full">
          <label>الاسم الثلاثي</label>
          <input id="prof-name" class="af-input" value="${escHtml(c.fullName)}">
        </div>
        <div class="af-field">
          <label>رقم الهاتف</label>
          <input id="prof-phone" class="af-input" dir="ltr" value="${escHtml(c.phone)}">
        </div>
        <div class="af-field">
          <label>المحافظة</label>
          <input id="prof-gov" class="af-input" value="${escHtml(c.governorate)}">
        </div>
        <div class="af-field full">
          <label>العنوان التفصيلي</label>
          <input id="prof-addr" class="af-input" value="${escHtml(c.address)}">
        </div>
      </div>

      <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;">
        <button type="button" id="btn-save-profile" class="btn-gold" style="flex:1;justify-content:center;">حفظ التعديلات</button>
        <button type="button" id="btn-cust-logout" class="btn-glass" style="color:#fca5a5;border-color:rgba(239,68,68,0.4);">تسجيل الخروج</button>
      </div>
    `;

    document.getElementById("btn-copy-my-code").addEventListener("click", () => {
      copyStr(c.code, `تم نسخ كودك الشخصي: ${c.code}`);
    });
    document.getElementById("btn-save-profile").addEventListener("click", async () => {
      try {
        const res = await apiFetch("/api/customers/me", "PUT", {
          fullName: document.getElementById("prof-name").value.trim(),
          phone: document.getElementById("prof-phone").value.trim(),
          governorate: document.getElementById("prof-gov").value.trim(),
          address: document.getElementById("prof-addr").value.trim()
        });
        cState.customer = res.customer;
        updateNavbarBadges();
        toast("تم تحديث بيانات حسابك بنجاح");
      } catch (err) {
        toast(err.message);
      }
    });
    document.getElementById("btn-cust-logout").addEventListener("click", () => {
      cState.token = "";
      cState.customer = null;
      cState.orders = [];
      cState.notifications = [];
      localStorage.removeItem("ALFARES_CUST_TOKEN");
      updateNavbarBadges();
      closeHubModal();
      toast("تم تسجيل الخروج بنجاح");
    });
  }

  // =========================================================================
  // LUXURY WAX-SEAL ENVELOPE MODAL (WAITS FOR QALAM / V1 FONT TO LOAD!)
  // =========================================================================
  async function openEnvelopeModal(order) {
    const modal = document.getElementById("af-envelope-modal");
    const body = document.getElementById("af-envelope-body");
    if (!modal || !body) return;

    const s = getSettings();
    const letterText = (order.thankYouMessage && order.thankYouMessage.trim())
      || (s.defaultThankYouMessage && s.defaultThankYouMessage.trim())
      || DEFAULT_THANKYOU_LETTER;

    const isLoaded = (() => {
      try {
        return Boolean(document.fonts && document.fonts.check("20px 'V1'", "شركة الفارس"));
      } catch (_e) {
        return false;
      }
    })();

    modal.classList.add("open");

    if (!isLoaded) {
      body.innerHTML = `
        <div class="af-letter-loading">
          <div class="af-gold-spinner"></div>
          <div style="font-family:var(--font-display);font-size:1.25rem;color:var(--gold-light);">جاري التحميل...</div>
          <div style="font-size:0.84rem;color:var(--text-champagne);">جاري تجهيز خط الرسالة الفاخر قبل فتح الظرف</div>
        </div>
      `;
      if (appApi().ensureQalamFontLoaded) {
        await appApi().ensureQalamFontLoaded(8000);
      } else if (document.fonts && document.fonts.load) {
        await Promise.race([
          document.fonts.load("400 22px 'V1'", "شركة الفارس").catch(() => {}),
          new Promise((r) => setTimeout(r, 8000))
        ]);
      }
      // If user closed modal while waiting, abort render
      if (!modal.classList.contains("open")) return;
    }

    body.innerHTML = `
      <div class="af-envelope-stage">
        <div class="af-envelope-wrap">
          <div class="af-envelope-flap"></div>
          <div class="af-wax-seal">AF</div>
          <div class="af-letter-paper">
            <div style="font-family:Cinzel,serif;font-size:0.75rem;letter-spacing:0.22em;color:#8a6209;margin-bottom:6px;">AL FARES HOROLOGY</div>
            <div class="af-letter-text my-custom-text">${escHtml(letterText)}</div>
            <div class="af-letter-sign my-custom-text">إلى: ${escHtml(order.customerName)} • طلب #${escHtml(order.orderNumber)}</div>
          </div>
        </div>
      </div>
    `;
  }

  function closeEnvelopeModal() {
    document.getElementById("af-envelope-modal")?.classList.remove("open");
  }

  // =========================================================================
  // CHANGE SHIPPING COMPANY / BRANCH MODAL (ALLOWED BEFORE PREPARATION)
  // =========================================================================
  function openChangeShippingModal(order) {
    if (!canCustomerEditShipping(order)) {
      toast("لا يمكن تغيير شركة الشحن بعد بدء تجهيز الطلب");
      return;
    }
    const modal = document.getElementById("af-change-shipping-modal");
    const body = document.getElementById("af-chg-ship-body");
    if (!modal || !body) return;

    const currentShip = resolveOrderShipping(order);
    body.innerHTML = `
      <h3 id="af-chg-ship-title" class="gold-text" style="font-family:var(--font-display);font-size:1.4rem;margin-bottom:6px;">تعديل شركة وفرع الشحن</h3>
      <p style="color:var(--text-champagne);font-size:0.84rem;margin-bottom:14px;">
        الطلب <strong style="color:var(--gold-light);font-family:Cinzel,monospace;">#${escHtml(order.orderNumber)}</strong> — يمكنك تغيير شركة الشحن والفرع قبل بدء التحضير.
      </p>

      <div class="af-form-grid">
        <div class="af-field full">
          <label>المحافظة</label>
          <select id="chg-ship-gov" class="af-input">
            <option value="">اختر المحافظة...</option>
            ${getAvailableGovernorates().map((g) => {
              const isSel = normalizeArGov(g) === normalizeArGov(order.governorate);
              return `<option value="${escHtml(g)}" ${isSel ? "selected" : ""}>${escHtml(g)}</option>`;
            }).join("")}
          </select>
        </div>
        <div class="af-field full">
          <label>شركة الشحن *</label>
          <select id="chg-ship-company" class="af-input">
            <option value="">يرجى اختيار شركة الشحن...</option>
          </select>
        </div>
        <div class="af-field full">
          <label>فرع الاستلام *</label>
          <select id="chg-ship-branch" class="af-input" disabled>
            <option value="">يرجى اختيار الفرع...</option>
          </select>
        </div>
      </div>

      <div id="chg-branch-preview" class="af-branch-preview-pill"></div>
      <div id="chg-ship-err" style="color:#fca5a5;font-size:0.84rem;margin-top:10px;"></div>
      <div id="chg-ship-wa-wrap" style="display:none;margin-top:10px;"></div>

      <button type="button" id="chg-ship-save" class="btn-add-cart-modal" style="margin-top:16px;">حفظ شركة الشحن الجديدة ✦</button>
    `;

    modal.classList.add("open");

    bindShippingCascade(
      document.getElementById("chg-ship-gov"),
      document.getElementById("chg-ship-company"),
      document.getElementById("chg-ship-branch"),
      document.getElementById("chg-branch-preview"),
      currentShip
    );

    document.getElementById("chg-ship-save").addEventListener("click", async () => {
      const errEl = document.getElementById("chg-ship-err");
      errEl.textContent = "";
      const gov = document.getElementById("chg-ship-gov").value.trim();
      const compSel = document.getElementById("chg-ship-company");
      const branchSel = document.getElementById("chg-ship-branch");
      if (!gov) { errEl.textContent = "يرجى اختيار المحافظة."; return; }
      if (!compSel.disabled && !compSel.value.trim()) { errEl.textContent = "يرجى اختيار شركة الشحن."; return; }
      if (!branchSel.disabled && !branchSel.value.trim()) { errEl.textContent = "يرجى اختيار الفرع."; return; }

      const newBranch = branchSel.value.trim();
      const saveBtn = document.getElementById("chg-ship-save");
      saveBtn.disabled = true;
      saveBtn.textContent = "جاري حفظ التعديل...";

      try {
        await apiFetch(`/api/orders/${encodeURIComponent(order.id)}/shipping`, "PUT", {
          governorate: gov,
          shippingCompany: compSel.value.trim(),
          branchName: newBranch
        });
        saveLocalShippingOverride(order.id, newBranch);
        toast("تم تحديث شركة وفرع الشحن بنجاح وإبلاغ الإدارة ✦");
        closeChangeShippingModal();
        await syncCustomerSession(false);
        renderHub();
      } catch (_err) {
        // Fallback if Worker route not yet deployed: store locally and offer 1-click WhatsApp notice to Admin
        saveLocalShippingOverride(order.id, newBranch);
        const s = getSettings();
        const waNum = String(s.whatsappNumber || "963984869135").replace(/[^0-9]/g, "");
        const waText = encodeURIComponent(`مرحباً شركة الفارس، أرغب بتعديل فرع الشحن للطلب #${order.orderNumber} (كود العميل: ${cState.customer?.code || ""})
المحافظة: ${gov}
الشركة والفرع الجديد: ${newBranch}`);
        const waWrap = document.getElementById("chg-ship-wa-wrap");
        waWrap.style.display = "block";
        waWrap.innerHTML = `
          <div style="padding:12px;border-radius:12px;background:rgba(212,175,55,0.12);border:1px solid rgba(212,175,55,0.35);font-size:0.82rem;color:var(--text-champagne);">
            تم حفظ اختيارك الجديد (${escHtml(newBranch)}) في طلبك. لتأكيده فوراً لدى الإدارة اضغط أدناه:
            <a href="https://wa.me/${waNum}?text=${waText}" target="_blank" rel="noopener" class="btn-gold" style="display:inline-flex;margin-top:8px;padding:8px 14px;font-size:0.82rem;">إرسال التعديل للإدارة عبر واتساب</a>
          </div>
        `;
        renderHub();
        saveBtn.disabled = false;
        saveBtn.textContent = "تم الحفظ محلياً ✓";
      }
    });
  }

  function closeChangeShippingModal() {
    document.getElementById("af-change-shipping-modal")?.classList.remove("open");
  }

  // =========================================================================
  // ELECTRONIC INVOICE MODAL
  // =========================================================================
  function openInvoiceModal(order) {
    const modal = document.getElementById("af-invoice-modal");
    const body = document.getElementById("af-invoice-body");
    if (!modal || !body || !order) return;

    const stageObj = STAGES.find((s) => s.key === order.status);
    const statusLabel = order.status === "rejected" ? "ملغى" : (stageObj ? stageObj.label : order.status);
    const shipDisplay = resolveOrderShipping(order) || "سيتم التنسيق مع الإدارة";
    const cleanNote = stripShippingTagFromNote(order.customerNote);

    body.innerHTML = `
      <div class="af-invoice-paper">
        <div class="af-invoice-head">
          <div>
            <div style="font-family:Cinzel,serif;font-size:1.15rem;letter-spacing:0.18em;" class="gold-text">AL FARES HOROLOGY</div>
            <div style="font-size:0.82rem;color:var(--text-champagne);margin-top:2px;">فاتورة إلكترونية معتمدة • شركة الفارس للساعات</div>
          </div>
          <div style="text-align:left;">
            <div style="font-family:Cinzel,monospace;color:var(--gold-light);font-weight:700;font-size:1.05rem;">#${escHtml(order.orderNumber)}</div>
            <div style="font-size:0.76rem;color:var(--text-muted);">${new Date(order.createdAt).toLocaleString("ar-SY")}</div>
          </div>
        </div>

        <div class="af-invoice-meta-grid">
          <div><strong style="color:var(--gold-light);">العميل:</strong> ${escHtml(order.customerName || cState.customer?.fullName || "—")}</div>
          <div><strong style="color:var(--gold-light);">الكود الخاص:</strong> <span style="font-family:Cinzel,monospace;">${escHtml(order.customerCode || cState.customer?.code || "—")}</span></div>
          <div><strong style="color:var(--gold-light);">المحافظة:</strong> ${escHtml(order.governorate || "—")}</div>
          <div><strong style="color:var(--gold-light);">الحالة:</strong> <span style="color:#6ee7b7;font-weight:700;">${escHtml(statusLabel)}</span></div>
          <div style="grid-column:1/-1;"><strong style="color:var(--gold-light);">شركة وفرع الشحن:</strong> ${escHtml(shipDisplay)}</div>
          ${order.address ? `<div style="grid-column:1/-1;"><strong style="color:var(--gold-light);">العنوان:</strong> ${escHtml(order.address)}</div>` : ""}
          ${order.adminNote ? `<div style="grid-column:1/-1;"><strong style="color:var(--gold-light);">ملاحظة الإدارة:</strong> ${escHtml(order.adminNote)}</div>` : ""}
          ${cleanNote ? `<div style="grid-column:1/-1;"><strong style="color:var(--gold-light);">ملاحظة العميل:</strong> ${escHtml(cleanNote)}</div>` : ""}
        </div>

        <div class="af-invoice-items">
          ${(order.items || []).map((it) => `
            <div class="af-invoice-item-row">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                ${it.image ? `<img src="${escHtml(it.image)}" style="width:44px;height:44px;border-radius:10px;object-fit:cover;border:1px solid rgba(212,175,55,0.3);">` : ""}
                <div>
                  <div style="color:var(--gold-light);font-weight:700;font-size:0.9rem;">${escHtml(it.name)} × ${it.qty || 1}</div>
                  <div style="font-size:0.76rem;color:var(--text-muted);">${it.colorName ? `اللون: ${escHtml(it.colorName)}` : ""}${it.optionsText ? ` • ${escHtml(it.optionsText)}` : ""}</div>
                </div>
              </div>
              <div class="order-price-thmanyah" style="color:#fff;font-size:0.95rem;flex-shrink:0;">$${(Number(it.unitUsd || 0) * (it.qty || 1)).toLocaleString("en-US")}</div>
            </div>
          `).join("")}
        </div>

        <div class="af-invoice-total-box">
          <span style="font-family:var(--font-sub);color:var(--gold-light);font-weight:700;">الإجمالي النهائي:</span>
          <div style="text-align:left;">
            <div class="order-price-thmanyah gold-text" style="font-size:1.3rem;">$${Number(order.totalUsd || 0).toLocaleString("en-US")}</div>
            <div class="order-price-thmanyah" style="font-size:0.88rem;color:var(--gold-light);">${Number(order.totalSyp || 0).toLocaleString("en-US")} ل.س</div>
          </div>
        </div>
      </div>

      <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;">
        <button type="button" id="af-inv-goto-track" class="btn-gold" style="flex:1;justify-content:center;">تتبع مراحل الطلب</button>
        <button type="button" id="af-inv-close-btn" class="btn-glass">إغلاق</button>
      </div>
    `;

    modal.classList.add("open");
    document.getElementById("af-inv-close-btn")?.addEventListener("click", closeInvoiceModal);
    document.getElementById("af-inv-goto-track")?.addEventListener("click", () => {
      closeInvoiceModal();
      openHubModal(order.status === "delivered" ? "purchases" : "orders");
    });
  }

  function closeInvoiceModal() {
    document.getElementById("af-invoice-modal")?.classList.remove("open");
  }

  // =========================================================================
  // DIRECT MAGIC SHARE LINK AUTO-LOGIN (CREATED FROM ADMIN PANEL)
  // =========================================================================
  function decodeSharePayload(b64url) {
    try {
      const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64url.length + 3) % 4);
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      const jsonStr = new TextDecoder().decode(bytes);
      return JSON.parse(jsonStr);
    } catch (_e) {
      return null;
    }
  }

  async function handleMagicShareLink() {
    let raw = "";
    const hash = window.location.hash || "";
    const hashMatch = hash.match(/af_share=([^&]+)/);
    if (hashMatch) raw = decodeURIComponent(hashMatch[1]);
    if (!raw) {
      const sp = new URLSearchParams(window.location.search);
      raw = sp.get("af_share") || "";
    }
    if (!raw) return false;

    const payload = decodeSharePayload(raw);
    if (!payload) return false;

    // Clean URL immediately so token/credentials don't remain visible in address bar
    try {
      window.history.replaceState(null, "", window.location.pathname);
    } catch (_e) {}

    // Dismiss splash screen immediately so customer lands directly in their account & order
    if (appApi().dismissSplashForMagicLink) {
      appApi().dismissSplashForMagicLink();
    }

    let loggedIn = false;
    if (payload.t) {
      cState.token = payload.t;
      localStorage.setItem("ALFARES_CUST_TOKEN", payload.t);
      await syncCustomerSession(false);
      loggedIn = Boolean(cState.customer);
    }

    // Plaintext password login via URL payload.p removed for security (token-only magic links).

    if (!loggedIn) {
      toast("تعذر فتح رابط الحساب تلقائياً — يمكنك تسجيل الدخول بكودك الخاص");
      openAuthModal("login");
      return true;
    }

    const targetOrd = payload.ord
      ? cState.orders.find((o) => o.id === payload.ord || o.orderNumber === payload.ord)
      : cState.orders[0];

    const dest = payload.tab || "orders";
    if (dest === "invoice" && targetOrd) {
      await openHubModal(targetOrd.status === "delivered" ? "purchases" : "orders");
      openInvoiceModal(targetOrd);
    } else if (dest === "purchases") {
      await openHubModal("purchases");
    } else if (dest === "profile") {
      await openHubModal("profile");
    } else {
      const tabToOpen = (targetOrd && targetOrd.status === "delivered") ? "purchases" : "orders";
      await openHubModal(tabToOpen);
      if (targetOrd) {
        setTimeout(() => {
          const el = document.querySelector(`[data-hub-order-id="${targetOrd.id}"]`);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.classList.add("af-order-highlight");
            setTimeout(() => el.classList.remove("af-order-highlight"), 3200);
          }
        }, 250);
      }
    }

    toast(`أهلاً بك يا ${(cState.customer.fullName || "").split(" ")[0]} — تم فتح حسابك وطلبك بنجاح ✦`);
    return true;
  }

  // =========================================================================
  // BIND ALL EVENTS ON DOM READY
  // =========================================================================
  function initCommerce() {
    updateNavbarBadges();

    // Quick add-to-cart delegation on product cards
    document.addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-quick-add-cart]");
      if (addBtn) {
        e.stopPropagation();
        addProductToCart(addBtn.dataset.quickAddCart);
      }
    });

    // Navbar & Mobile buttons
    document.getElementById("nav-account-btn")?.addEventListener("click", () => {
      if (cState.customer) openHubModal("orders");
      else openAuthModal("login");
    });
    document.getElementById("nav-cart-btn")?.addEventListener("click", openCartDrawer);
    document.getElementById("mob-open-account")?.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById("mobile-drawer")?.classList.remove("open");
      if (cState.customer) openHubModal("orders");
      else openAuthModal("login");
    });
    document.getElementById("mob-open-cart")?.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById("mobile-drawer")?.classList.remove("open");
      openCartDrawer();
    });

    // Cart Drawer controls
    document.getElementById("af-cart-close")?.addEventListener("click", closeCartDrawer);
    document.getElementById("af-cart-backdrop")?.addEventListener("click", closeCartDrawer);
    document.getElementById("af-cart-checkout-btn")?.addEventListener("click", openCheckoutModal);
    document.getElementById("af-cart-items")?.addEventListener("click", (e) => {
      const inc = e.target.closest("[data-cart-inc]");
      if (inc) {
        cState.cart[Number(inc.dataset.cartInc)].qty += 1;
        return saveCart();
      }
      const dec = e.target.closest("[data-cart-dec]");
      if (dec) {
        const i = Number(dec.dataset.cartDec);
        if (cState.cart[i].qty > 1) cState.cart[i].qty -= 1;
        else cState.cart.splice(i, 1);
        return saveCart();
      }
      const del = e.target.closest("[data-cart-del]");
      if (del) {
        cState.cart.splice(Number(del.dataset.cartDel), 1);
        return saveCart();
      }
    });

    // Auth modal controls
    document.getElementById("af-auth-close")?.addEventListener("click", closeAuthModal);
    document.querySelectorAll("[data-auth-tab]").forEach((b) => {
      b.addEventListener("click", () => switchAuthTab(b.dataset.authTab));
    });

    document.getElementById("af-login-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("af-login-err");
      const btn = document.getElementById("af-login-submit");
      errEl.textContent = "";
      btn.disabled = true;
      try {
        const res = await apiFetch("/api/customers/login", "POST", {
          identifier: document.getElementById("af-login-id").value.trim(),
          password: document.getElementById("af-login-pass").value
        });
        cState.token = res.token;
        cState.customer = res.customer;
        localStorage.setItem("ALFARES_CUST_TOKEN", res.token);
        closeAuthModal();
        await syncCustomerSession(true);
        toast(`أهلاً بك مجدداً يا ${res.customer.fullName.split(" ")[0]} ✦`);
        if (cState.pendingAiAfterAuth) {
          cState.pendingAiAfterAuth = false;
          if (window.ALFARES_AI && typeof window.ALFARES_AI.open === "function") window.ALFARES_AI.open();
        } else if (cState.pendingCheckoutAfterAuth) {
          cState.pendingCheckoutAfterAuth = false;
          openCheckoutModal();
        } else {
          openHubModal("orders");
        }
      } catch (err) {
        errEl.textContent = err.message;
      } finally {
        btn.disabled = false;
      }
    });

    document.getElementById("af-register-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("af-reg-err");
      const btn = document.getElementById("af-reg-submit");
      errEl.textContent = "";
      btn.disabled = true;
      try {
        const res = await apiFetch("/api/customers/register", "POST", {
          username: document.getElementById("af-reg-user").value.trim(),
          password: document.getElementById("af-reg-pass").value,
          fullName: document.getElementById("af-reg-name").value.trim(),
          phone: document.getElementById("af-reg-phone").value.trim(),
          governorate: document.getElementById("af-reg-gov").value,
          address: document.getElementById("af-reg-addr").value.trim()
        });
        cState.token = res.token;
        cState.customer = res.customer;
        localStorage.setItem("ALFARES_CUST_TOKEN", res.token);
        closeAuthModal();
        await syncCustomerSession(false);
        toast(`تم إنشاء حسابك! كودك الخاص: ${res.customer.code}`);
        if (cState.pendingAiAfterAuth) {
          cState.pendingAiAfterAuth = false;
          if (window.ALFARES_AI && typeof window.ALFARES_AI.open === "function") window.ALFARES_AI.open();
        } else if (cState.pendingCheckoutAfterAuth) {
          cState.pendingCheckoutAfterAuth = false;
          openCheckoutModal();
        } else {
          openHubModal("profile");
        }
      } catch (err) {
        errEl.textContent = err.message;
      } finally {
        btn.disabled = false;
      }
    });

    // Checkout, Hub, Envelope, Banner controls
    document.getElementById("af-checkout-close")?.addEventListener("click", closeCheckoutModal);
    document.getElementById("af-hub-close")?.addEventListener("click", closeHubModal);
    document.getElementById("af-hub-refresh")?.addEventListener("click", async () => {
      await syncCustomerSession(false);
      renderHub();
      toast("تم تحديث حالة الطلبات");
    });
    document.querySelectorAll("[data-hub-tab]").forEach((b) => {
      b.addEventListener("click", () => {
        cState.hubTab = b.dataset.hubTab;
        renderHub();
      });
    });
    document.getElementById("af-envelope-close")?.addEventListener("click", closeEnvelopeModal);
    document.getElementById("af-chg-ship-close")?.addEventListener("click", closeChangeShippingModal);
    document.getElementById("af-invoice-close")?.addEventListener("click", closeInvoiceModal);
    document.getElementById("af-live-banner-close")?.addEventListener("click", () => {
      document.getElementById("af-live-banner")?.classList.remove("show");
    });
    document.getElementById("af-live-banner-open")?.addEventListener("click", () => {
      document.getElementById("af-live-banner")?.classList.remove("show");
      openHubModal("orders");
    });

    // Check if opened via Admin Direct Share Link, otherwise normal session sync
    handleMagicShareLink().then((handled) => {
      if (!handled) syncCustomerSession(true);
    });
    setInterval(() => {
      if (!document.hidden && cState.token) syncCustomerSession(true);
    }, 45000);
  }

  function prepareCartFromAI(items) {
    const api = appApi();
    const products = (api.getState && api.getState().data.products) || [];
    if (Array.isArray(items) && items.length) {
      for (const req of items) {
        const needle = String(req.productId || "").trim().toLowerCase();
        const item = products.find(
          (p) =>
            String(p.id || "").toLowerCase() === needle ||
            String(p.ref || "").toLowerCase() === needle
        );
        if (!item) continue;
        const sel = api.getProductSelection ? api.getProductSelection(item) : { colorIdx: -1, optionIdxByGroup: {} };
        const gallery = api.getProductGallery ? api.getProductGallery(item) : [];
        const img = sel.activeImage || item.image || (gallery[0] && gallery[0].url) || "";
        const priceLabel = api.resolveActivePrice ? api.resolveActivePrice(item, sel) : (item.price || "$0");
        const unitUsd = api.extractUsdNumeric ? api.extractUsdNumeric(priceLabel) : 0;
        const colorName = String(req.colorName || "").trim();
        const qty = Math.max(1, Math.min(20, parseInt(req.qty, 10) || 1));
        const cartKey = `${item.id}||${colorName}||`;
        const existing = cState.cart.find((c) => c.cartKey === cartKey);
        if (existing) {
          existing.qty = qty;
        } else {
          cState.cart.push({
            cartKey,
            productId: item.id,
            name: item.name,
            nameEn: item.nameEn || "",
            ref: item.ref || "",
            image: img,
            colorName,
            optionsText: "",
            unitUsd,
            unitPriceLabel: priceLabel,
            qty
          });
        }
      }
      saveCart();
    }
    openCheckoutModal();
    return true;
  }

  async function submitOrderFromAI(orderData) {
    if (!cState.customer || !cState.token) {
      throw new Error("يرجى تسجيل الدخول أو إنشاء حساب أولاً لتسجيل الطلب رسمياً.");
    }
    const chosenBranchFull = String(orderData.branchName || "").trim();
    const rawNote = String(orderData.notes || "").trim();
    const taggedNote = chosenBranchFull
      ? (rawNote ? `${rawNote} | [الشحن المختار: ${chosenBranchFull}]` : `[الشحن المختار: ${chosenBranchFull}]`)
      : rawNote;

    const payload = {
      items: Array.isArray(orderData.items) ? orderData.items : [],
      totalUsd: Number(orderData.totalUsd) || 0,
      exchangeRate: getRate(),
      totalSyp: Number(orderData.totalSyp) || Math.round((Number(orderData.totalUsd) || 0) * getRate()),
      customerName: String(orderData.fullName || cState.customer.fullName || "").trim(),
      customerPhone: String(orderData.phone || cState.customer.phone || "").trim(),
      governorate: String(orderData.governorate || cState.customer.governorate || "").trim(),
      shippingCompany: String(orderData.shippingCompany || "").trim(),
      branchName: chosenBranchFull,
      address: String(orderData.address || cState.customer.address || chosenBranchFull || "").trim(),
      customerNote: taggedNote,
      receiptUrl: String(orderData.receiptUrl || "").trim(),
      receiptDownloadUrl: String(orderData.receiptDownloadUrl || "").trim(),
      receiptFileId: String(orderData.receiptFileId || "").trim()
    };

    const res = await apiFetch("/api/orders", "POST", payload);
    await syncCustomerSession(false);
    return res;
  }

  function openRegisterPrefilled(info = {}) {
    openAuthModal("register");
    setTimeout(() => {
      const nameEl = document.getElementById("af-reg-name");
      const phoneEl = document.getElementById("af-reg-phone");
      const govEl = document.getElementById("af-reg-gov");
      if (nameEl && info.fullName && !nameEl.value) nameEl.value = info.fullName;
      if (phoneEl && info.phone && !phoneEl.value) phoneEl.value = info.phone;
      if (govEl && info.governorate) {
        const target = normalizeArGov(info.governorate);
        for (const opt of govEl.options) {
          if (normalizeArGov(opt.value) === target) {
            govEl.value = opt.value;
            break;
          }
        }
      }
    }, 80);
  }

  window.ALFARES_COMMERCE = {
    submitOrderFromAI,
    openRegisterPrefilled,
    addProductToCart,
    prepareCartFromAI,
    openCheckoutModal,
    getCartCount: () => cState.cart.reduce((s, it) => s + (it.qty || 1), 0),
    openCartDrawer,
    openHubModal,
    openAuthModal,
    openInvoiceModal,
    getCustomer: () => cState.customer,
    getToken: () => cState.token,
    openAuthForAI: (tab = "login") => {
      cState.pendingAiAfterAuth = true;
      openAuthModal(tab);
    },
    uploadReceiptToGoogleDrive,
    getShamCashConfig: () => {
      const s = getSettings();
      return {
        address: (s.shamcashAddress || DEFAULT_SHAMCASH_ADDRESS).trim(),
        name: (s.shamcashName || DEFAULT_SHAMCASH_NAME).trim(),
        qrUrl: SHAMCASH_QR_URL
      };
    },
    getAvailableGovernorates,
    getCompaniesForGovernorate
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCommerce);
  } else {
    initCommerce();
  }
})();
