/* =========================================================================
   AL FARES (شركة الفارس) — Luxury Private AI Concierge & Official Ordering (V3.2)
   - Mandatory Customer Login Gate (VIP Concierge)
   - Multimodal Image Upload in Chat (Watch Matching + Vision)
   - Fixed Shipping Company & Branch Cascade (commerce.js company/branch schema)
   - Full In-Chat Official Order Flow + ShamCash Vision Verification
   ========================================================================= */
(() => {
  const AI_WORKER_URL = "https://alfares-ai.morhaf-ali-5r.workers.dev";

  const QUICK_CHIPS = [
    "رشحلي أفخم ساعة",
    "عروض اليوم",
    "فروع الشحن بمحافظتي",
    "بدي أطلب ساعة",
  ];

  const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
  const ALLOWED_IMG_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);

  const aiState = {
    isOpen: false,
    isSending: false,
    history: [], // { role: 'user' | 'model', text: string }
    pendingImage: null, // { file, base64, mimeType, dataUrl, name }
    orderDraft: null,
    lastAuthId: null,
  };

  // -------------------------------------------------------------------------
  // Storefront Bridge Helpers
  // -------------------------------------------------------------------------
  function appApi() {
    return window.ALFARES_APP || {};
  }

  function commerceApi() {
    return window.ALFARES_COMMERCE || {};
  }

  function getCustomer() {
    return typeof commerceApi().getCustomer === "function" ? commerceApi().getCustomer() : null;
  }

  function getCustomerToken() {
    if (typeof commerceApi().getToken === "function") {
      return commerceApi().getToken() || "";
    }
    try {
      return localStorage.getItem("ALFARES_CUST_TOKEN") || "";
    } catch (_e) {
      return "";
    }
  }

  function isLoggedIn() {
    return Boolean(getCustomer() && getCustomerToken());
  }

  function getFirstName() {
    const c = getCustomer();
    if (!c || !c.fullName) return "";
    return String(c.fullName).trim().split(/\s+/)[0] || c.fullName;
  }

  function escHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getExchangeRate() {
    if (typeof appApi().getExchangeRate === "function") {
      return Number(appApi().getExchangeRate()) || 11500;
    }
    return 11500;
  }

  function extractUsd(priceStr) {
    if (typeof appApi().extractUsdNumeric === "function") {
      return Number(appApi().extractUsdNumeric(priceStr)) || 0;
    }
    const m = String(priceStr || "").replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
    return m ? parseFloat(m[1]) : 0;
  }

  function formatSyp(usd) {
    const val = Math.round((Number(usd) || 0) * getExchangeRate());
    return `${val.toLocaleString("en-US")} ل.س`;
  }

  function getProducts() {
    let list = [];
    if (typeof appApi().getProducts === "function") {
      list = appApi().getProducts() || [];
    } else {
      const st = typeof appApi().getState === "function" ? appApi().getState() : null;
      list = st?.data?.products || [];
    }
    return list.filter((p) => p && !p.hidden && p.status !== "hidden");
  }

  function findProductById(id) {
    if (!id) return null;
    const needle = String(id).trim().toLowerCase();
    return (
      getProducts().find(
        (p) =>
          String(p.id || "").toLowerCase() === needle ||
          String(p.ref || "").toLowerCase() === needle
      ) || null
    );
  }

  function getProductColors(item) {
    if (!item) return [];
    if (typeof appApi().getProductColorsList === "function") {
      const list = appApi().getProductColorsList(item);
      if (Array.isArray(list) && list.length) {
        return list.map((c) => (typeof c === "string" ? c : c.name || c.label || "")).filter(Boolean);
      }
    }
    if (Array.isArray(item.colors)) {
      return item.colors
        .map((c) => (typeof c === "string" ? c : c?.name || c?.label || ""))
        .filter(Boolean);
    }
    return [];
  }

  function getShippingCarriers() {
    if (typeof appApi().getShippingCarriers === "function") {
      return appApi().getShippingCarriers() || [];
    }
    const st = typeof appApi().getState === "function" ? appApi().getState() : null;
    return st?.data?.shipping?.carriers || [];
  }

  function normalizeAr(str) {
    return String(str || "")
      .trim()
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/\s+/g, " ")
      .toLowerCase();
  }

  function fuzzyMatchText(a, b) {
    const na = normalizeAr(a);
    const nb = normalizeAr(b);
    if (!na || !nb) return false;
    return na === nb || na.includes(nb) || nb.includes(na);
  }

  function getGovernorates() {
    if (typeof commerceApi().getAvailableGovernorates === "function") {
      const govs = commerceApi().getAvailableGovernorates();
      if (Array.isArray(govs) && govs.length) return govs;
    }
    return [
      "حلب", "دمشق", "ريف دمشق", "حمص", "حماة",
      "اللاذقية", "طرطوس", "إدلب", "درعا", "السويداء",
      "دير الزور", "الرقة", "الحسكة", "القنيطرة",
    ];
  }

  // Normalized return shape: [{ company: string, branches: [{ branch, gov, address, phone, hours, delivery }] }]
  function getCompaniesByGov(gov) {
    const target = String(gov || "").trim();
    if (!target) return [];

    if (typeof commerceApi().getCompaniesForGovernorate === "function") {
      const res = commerceApi().getCompaniesForGovernorate(target);
      if (Array.isArray(res) && res.length) {
        return res.map((c) => ({
          company: String(c.company || c.name || "شركة شحن").trim(),
          branches: (Array.isArray(c.branches) ? c.branches : []).map((br) => ({
            branch: String(br.branch || br.name || br.address || "فرع").trim(),
            gov: String(br.gov || br.governorate || target).trim(),
            address: String(br.address || "").trim(),
            phone: String(br.phone || "").trim(),
            hours: String(br.hours || "").trim(),
            delivery: String(br.delivery || "").trim(),
          })),
        }));
      }
    }

    // Fallback: parse carriers directly supporting both carrier.governorates and carrier.branches
    const normTarget = normalizeAr(target);
    const byCompany = new Map();
    for (const carrier of getShippingCarriers()) {
      const cname = String(carrier.company || carrier.name || "شركة شحن")
        .replace(/\s*\([^)]*\)\s*/g, "")
        .trim();

      if (carrier.governorates && typeof carrier.governorates === "object") {
        for (const [govName, brList] of Object.entries(carrier.governorates)) {
          const ng = normalizeAr(govName);
          if (ng === normTarget || ng.includes(normTarget) || normTarget.includes(ng)) {
            if (!byCompany.has(cname)) byCompany.set(cname, []);
            for (const br of Array.isArray(brList) ? brList : []) {
              byCompany.get(cname).push({
                branch: String(br.branch || br.name || "فرع").trim(),
                gov: govName,
                address: String(br.address || "").trim(),
                phone: String(br.phone || "").trim(),
                hours: String(br.hours || "").trim(),
                delivery: String(br.delivery || "").trim(),
              });
            }
          }
        }
      } else if (Array.isArray(carrier.branches)) {
        const matched = carrier.branches.filter((br) =>
          fuzzyMatchText(br.governorate || br.gov || br.city || "", target)
        );
        if (matched.length) {
          byCompany.set(
            cname,
            matched.map((br) => ({
              branch: String(br.branch || br.name || "فرع").trim(),
              gov: target,
              address: String(br.address || "").trim(),
              phone: String(br.phone || "").trim(),
              hours: String(br.hours || "").trim(),
              delivery: String(br.delivery || "").trim(),
            }))
          );
        }
      }
    }
    return Array.from(byCompany.entries()).map(([company, branches]) => ({ company, branches }));
  }

  function getWhatsAppNumber(override = "") {
    const raw =
      override ||
      (typeof appApi().getWhatsAppNumber === "function" ? appApi().getWhatsAppNumber() : "") ||
      "963984869135";
    return String(raw).replace(/[^\d]/g, "") || "963984869135";
  }

  function getInstagramHandle(override = "") {
    const st = typeof appApi().getState === "function" ? appApi().getState() : null;
    const raw =
      override ||
      st?.data?.settings?.instagram ||
      "@al.fares_company";
    const clean = String(raw).trim().replace(/^@+/, "");
    return clean ? `@${clean}` : "@al.fares_company";
  }

  function getProductImage(item) {
    if (!item) return "";
    if (typeof appApi().getProductSelection === "function") {
      const sel = appApi().getProductSelection(item);
      if (sel?.activeImage) return sel.activeImage;
    }
    if (item.image) return item.image;
    if (typeof appApi().getProductGallery === "function") {
      const gal = appApi().getProductGallery(item);
      if (Array.isArray(gal) && gal[0]?.url) return gal[0].url;
    }
    if (Array.isArray(item.images) && item.images[0]) {
      return typeof item.images[0] === "string" ? item.images[0] : item.images[0]?.url || "";
    }
    if (Array.isArray(item.colors)) {
      const cImg = item.colors.find((c) => c && c.imageUrl);
      if (cImg) return cImg.imageUrl;
    }
    return "";
  }

  function getShamCashConfig() {
    if (typeof commerceApi().getShamCashConfig === "function") {
      return commerceApi().getShamCashConfig();
    }
    return {
      address: "846173c744e301172ef589d6fe12629e",
      name: "شركة الفارس (عبدالملك الفارس)",
      qrUrl: "./assets/shamcash-qr.webp",
    };
  }

  function toast(msg) {
    if (typeof appApi().showCopyToast === "function") {
      appApi().showCopyToast(msg);
    }
  }

  // -------------------------------------------------------------------------
  // UI Construction (Luxury Floating Trigger + Obsidian Gold Glass Drawer)
  // -------------------------------------------------------------------------
  let els = {};

  function buildUI() {
    if (document.getElementById("af-ai-fab")) return;

    const fab = document.createElement("button");
    fab.id = "af-ai-fab";
    fab.className = "af-ai-fab";
    fab.type = "button";
    fab.setAttribute("aria-label", "فتح المستشار الخاص لشركة الفارس");
    fab.innerHTML = `
      <span class="af-ai-fab-glow" aria-hidden="true"></span>
      <svg class="af-ai-fab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>
        <path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z"/>
      </svg>
      <span class="af-ai-fab-label">المستشار الخاص</span>
    `;

    const drawer = document.createElement("aside");
    drawer.id = "af-ai-drawer";
    drawer.className = "af-ai-drawer";
    drawer.setAttribute("dir", "rtl");
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-label", "المستشار الخاص — شركة الفارس");
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML = `
      <div class="af-ai-header">
        <div class="af-ai-header-brand">
          <div class="af-ai-avatar" aria-hidden="true">✦</div>
          <div>
            <div class="af-ai-title">المستشار الخاص — الفارس</div>
            <div class="af-ai-subtitle">ترشيح فاخر • بحث بالصور • طلب رسمي فوري</div>
          </div>
        </div>
        <div class="af-ai-header-actions">
          <button type="button" id="af-ai-new-order-btn" class="af-ai-icon-btn" title="طلب ساعة سريع" aria-label="طلب ساعة سريع">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
          </button>
          <button type="button" id="af-ai-reset-btn" class="af-ai-icon-btn" title="محادثة جديدة" aria-label="محادثة جديدة">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="1 4 1 10 7 10"></polyline>
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
            </svg>
          </button>
          <button type="button" id="af-ai-close-btn" class="af-ai-icon-btn" title="إغلاق" aria-label="إغلاق">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>

      <!-- VIP Mandatory Login Gate -->
      <div id="af-ai-vip-lock" class="af-ai-vip-lock" style="display:none;">
        <div class="af-ai-vip-crest" aria-hidden="true">✦</div>
        <div class="af-ai-vip-kicker">AL FARES PRIVATE CONCIERGE</div>
        <h3 class="af-ai-vip-heading">خدمة المستشار الخاص للأعضاء فقط</h3>
        <p class="af-ai-vip-desc">
          سجّل دخولك أو أنشئ حسابك الشخصي للاستمتاع بتجربة استشارة فاخرة، البحث عن الساعات بالصور، وتجهيز طلباتك الرسمية مع الشام كاش بضغطة زر.
        </p>
        <div class="af-ai-vip-perks">
          <span>✦ ترشيح ساعات حسب ذوقك وميزانيتك</span>
          <span>✦ ارفع صورة أي ساعة لإيجاد أقرب موديل</span>
          <span>✦ بطاقة طلب رسمية متكاملة مع الشحن والشام كاش</span>
        </div>
        <div class="af-ai-vip-actions">
          <button type="button" id="af-ai-gate-login" class="af-ai-btn-gold af-ai-btn-full">تسجيل الدخول ✦</button>
          <button type="button" id="af-ai-gate-register" class="af-ai-btn-ghost af-ai-btn-full">إنشاء حساب جديد</button>
        </div>
      </div>

      <!-- Active Draft Resume Pill (keeps chat 100% clean when chatting about other topics) -->
      <div id="af-ai-draft-bar" class="af-ai-draft-bar" style="display:none;">
        <div class="af-ai-draft-bar-info">
          <span class="af-ai-draft-dot">✦</span>
          <span id="af-ai-draft-bar-label">طلب قيد التجهيز</span>
        </div>
        <div class="af-ai-draft-bar-actions">
          <button type="button" id="af-ai-draft-resume" class="af-ai-draft-resume-btn">إكمال الطلب والدفع</button>
          <button type="button" id="af-ai-draft-discard" class="af-ai-draft-discard-btn" title="إلغاء المسودة" aria-label="إلغاء المسودة">×</button>
        </div>
      </div>

      <!-- Authenticated Chat Body -->
      <div id="af-ai-messages" class="af-ai-messages"></div>

      <div id="af-ai-chips" class="af-ai-chips">
        ${QUICK_CHIPS.map((c) => `<button type="button" class="af-ai-chip" data-chip="${escHtml(c)}">${escHtml(c)}</button>`).join("")}
      </div>

      <!-- Pending Image Attachment Preview -->
      <div id="af-ai-img-preview" class="af-ai-img-preview" style="display:none;">
        <img id="af-ai-img-thumb" src="" alt="معاينة الصورة" />
        <div class="af-ai-img-meta">
          <strong id="af-ai-img-name">صورة مرفقة</strong>
          <span>جاهزة للإرسال للمستشار الذكي</span>
        </div>
        <button type="button" id="af-ai-img-remove" class="af-ai-icon-btn" title="إزالة الصورة" aria-label="إزالة الصورة">×</button>
      </div>

      <form id="af-ai-form" class="af-ai-input-bar">
        <label for="af-ai-chat-file" id="af-ai-attach-btn" class="af-ai-attach-btn" title="إرفاق صورة ساعة أو إشعار" aria-label="إرفاق صورة">
          <input id="af-ai-chat-file" type="file" accept="image/jpeg,image/png,image/webp" hidden />
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="3" ry="3"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <polyline points="21 15 16 10 5 21"></polyline>
          </svg>
        </label>
        <input
          id="af-ai-input"
          type="text"
          class="af-ai-input"
          placeholder="اسأل عن ساعة، أرفق صورة، أو اطلب مباشرة..."
          autocomplete="off"
          maxlength="600"
        />
        <button type="submit" id="af-ai-send-btn" class="af-ai-send-btn" aria-label="إرسال">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </form>
    `;

    // Dedicated Luxury Order & Payment Modal Window (keeps chat uncluttered)
    const orderModal = document.createElement("div");
    orderModal.id = "af-ai-order-modal";
    orderModal.className = "af-ai-order-modal";
    orderModal.setAttribute("dir", "rtl");
    orderModal.setAttribute("role", "dialog");
    orderModal.setAttribute("aria-modal", "true");
    orderModal.setAttribute("aria-hidden", "true");
    orderModal.innerHTML = `
      <div class="af-ai-order-modal-backdrop" id="af-ai-order-modal-backdrop"></div>
      <div class="af-ai-order-modal-sheet">
        <div class="af-ai-order-modal-head">
          <div class="af-ai-order-modal-title-wrap">
            <span class="af-ai-order-modal-crest">✦</span>
            <div>
              <div class="af-ai-order-modal-title">نافذة الطلب والدفع الرسمي</div>
              <div class="af-ai-order-modal-sub">شركة الفارس • شحن معتمد وتحقق ذكي عبر الشام كاش</div>
            </div>
          </div>
          <button type="button" id="af-ai-order-modal-close" class="af-ai-icon-btn" title="إغلاق النافذة والعودة للمحادثة" aria-label="إغلاق">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div id="af-ai-order-modal-body" class="af-ai-order-modal-body"></div>
      </div>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(drawer);
    document.body.appendChild(orderModal);

    els = {
      orderModal,
      orderModalBody: orderModal.querySelector("#af-ai-order-modal-body"),
      orderModalClose: orderModal.querySelector("#af-ai-order-modal-close"),
      orderModalBackdrop: orderModal.querySelector("#af-ai-order-modal-backdrop"),
      draftBar: drawer.querySelector("#af-ai-draft-bar"),
      draftBarLabel: drawer.querySelector("#af-ai-draft-bar-label"),
      draftResume: drawer.querySelector("#af-ai-draft-resume"),
      draftDiscard: drawer.querySelector("#af-ai-draft-discard"),
      fab,
      drawer,
      vipLock: drawer.querySelector("#af-ai-vip-lock"),
      gateLogin: drawer.querySelector("#af-ai-gate-login"),
      gateRegister: drawer.querySelector("#af-ai-gate-register"),
      messages: drawer.querySelector("#af-ai-messages"),
      chips: drawer.querySelector("#af-ai-chips"),
      imgPreview: drawer.querySelector("#af-ai-img-preview"),
      imgThumb: drawer.querySelector("#af-ai-img-thumb"),
      imgName: drawer.querySelector("#af-ai-img-name"),
      imgRemove: drawer.querySelector("#af-ai-img-remove"),
      chatFile: drawer.querySelector("#af-ai-chat-file"),
      form: drawer.querySelector("#af-ai-form"),
      input: drawer.querySelector("#af-ai-input"),
      sendBtn: drawer.querySelector("#af-ai-send-btn"),
      closeBtn: drawer.querySelector("#af-ai-close-btn"),
      resetBtn: drawer.querySelector("#af-ai-reset-btn"),
      newOrderBtn: drawer.querySelector("#af-ai-new-order-btn"),
    };

    fab.addEventListener("click", () => toggleDrawer());
    els.closeBtn.addEventListener("click", () => closeDrawer());
    els.resetBtn.addEventListener("click", () => {
      if (!isLoggedIn()) return syncAuthGateUI();
      resetConversation();
    });
    els.newOrderBtn.addEventListener("click", () => {
      if (!isLoggedIn()) return syncAuthGateUI();
      startGuidedOrder(null, {});
    });

    els.gateLogin.addEventListener("click", () => {
      closeDrawer();
      if (typeof commerceApi().openAuthForAI === "function") {
        commerceApi().openAuthForAI("login");
      } else if (typeof commerceApi().openAuthModal === "function") {
        commerceApi().openAuthModal("login");
      }
    });

    els.gateRegister.addEventListener("click", () => {
      closeDrawer();
      if (typeof commerceApi().openAuthForAI === "function") {
        commerceApi().openAuthForAI("register");
      } else if (typeof commerceApi().openAuthModal === "function") {
        commerceApi().openAuthModal("register");
      }
    });

    els.chips.addEventListener("click", (e) => {
      const btn = e.target.closest(".af-ai-chip");
      if (!btn || !isLoggedIn()) return;
      const text = btn.dataset.chip || btn.textContent.trim();
      if (text === "بدي أطلب ساعة") {
        // Open official order card directly — no unnecessary back-and-forth!
        if (els.chips) els.chips.style.display = "none";
        startGuidedOrder(null, {});
        return;
      }
      if (text) sendMessage(text);
    });

    els.chatFile.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const mimeType = (file.type || "").toLowerCase();
      if (!ALLOWED_IMG_MIMES.has(mimeType)) {
        toast("يرجى اختيار صورة بصيغة JPG أو PNG أو WebP");
        els.chatFile.value = "";
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        toast("حجم الصورة يتجاوز 5 ميغابايت");
        els.chatFile.value = "";
        return;
      }
      try {
        const compressed = await compressImageForAI(file, 1024, 0.82);
        aiState.pendingImage = {
          file,
          base64: compressed.base64,
          mimeType: compressed.mimeType,
          dataUrl: compressed.dataUrl,
          name: file.name || "صورة مرفقة",
        };
        els.imgThumb.src = dataUrl;
        els.imgName.textContent = aiState.pendingImage.name;
        els.imgPreview.style.display = "flex";
        els.input?.focus();
      } catch (_err) {
        toast("تعذر قراءة الصورة المختارة");
      }
    });

    els.imgRemove.addEventListener("click", () => clearPendingImage());

    els.form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!isLoggedIn()) {
        syncAuthGateUI();
        return;
      }
      const text = els.input.value.trim();
      if ((!text && !aiState.pendingImage) || aiState.isSending) return;
      els.input.value = "";
      sendMessage(text);
    });

    els.orderModalClose.addEventListener("click", () => closeOrderModal());
    els.orderModalBackdrop.addEventListener("click", () => closeOrderModal());
    els.draftResume.addEventListener("click", () => reopenOrderModal());
    els.draftDiscard.addEventListener("click", () => {
      aiState.orderDraft = null;
      closeOrderModal();
      syncDraftBar();
      toast("تم إلغاء مسودة الطلب");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (els.orderModal?.classList.contains("open")) {
          closeOrderModal();
        } else if (aiState.isOpen) {
          closeDrawer();
        }
      }
    });

    // React instantly whenever customer logs in or logs out
    window.addEventListener("alfares:auth-changed", () => {
      syncAuthGateUI();
    });

    syncAuthGateUI();
  }

  function clearPendingImage() {
    aiState.pendingImage = null;
    if (els.chatFile) els.chatFile.value = "";
    if (els.imgPreview) els.imgPreview.style.display = "none";
    if (els.imgThumb) els.imgThumb.src = "";
  }

  function openOrderModal() {
    if (!els.orderModal) return;
    els.orderModal.classList.add("open");
    els.orderModal.setAttribute("aria-hidden", "false");
    syncDraftBar();
    if (els.orderModalBody) els.orderModalBody.scrollTop = 0;
  }

  function closeOrderModal() {
    if (!els.orderModal) return;
    els.orderModal.classList.remove("open");
    els.orderModal.setAttribute("aria-hidden", "true");
    syncDraftBar();
  }

  function reopenOrderModal() {
    const d = aiState.orderDraft;
    if (!d) {
      startGuidedOrder(null, {});
      return;
    }
    if (d.step === "payment") renderShamCashPaymentCard();
    else if (d.step === "confirm") renderOrderConfirmationCard();
    else renderOrderCollectionCard();
  }

  function syncDraftBar() {
    if (!els.draftBar) return;
    const d = aiState.orderDraft;
    const modalOpen = els.orderModal?.classList.contains("open");
    if (!d || !isLoggedIn() || modalOpen) {
      els.draftBar.style.display = "none";
      return;
    }
    const stepText =
      d.step === "payment" ? "بانتظار إشعار الشام كاش" :
      d.step === "confirm" ? "بانتظار التأكيد" :
      "قيد التجهيز";
    const title = d.name ? `${d.name} • ${stepText}` : `طلب ساعة جديد • ${stepText}`;
    if (els.draftBarLabel) els.draftBarLabel.textContent = title;
    els.draftBar.style.display = "flex";
  }

  function syncAuthGateUI() {
    if (!els.drawer) return;
    const authed = isLoggedIn();
    const cust = getCustomer();
    const currId = cust ? cust.id : null;

    if (!authed) {
      els.vipLock.style.display = "flex";
      els.messages.style.display = "none";
      els.chips.style.display = "none";
      els.form.style.display = "none";
      els.newOrderBtn.style.display = "none";
      els.resetBtn.style.display = "none";
      clearPendingImage();
      closeOrderModal();
      if (els.draftBar) els.draftBar.style.display = 'none';
      aiState.lastAuthId = null;
      return;
    }

    els.vipLock.style.display = "none";
    els.messages.style.display = "flex";
    els.form.style.display = "flex";
    els.newOrderBtn.style.display = "grid";
    els.resetBtn.style.display = "grid";

    if (aiState.lastAuthId !== currId || aiState.history.length === 0) {
      aiState.lastAuthId = currId;
      if (aiState.history.length === 0) {
        els.chips.style.display = "flex";
        renderWelcomeMessage();
      }
    }
  }

  function openDrawer() {
    aiState.isOpen = true;
    syncAuthGateUI();
    els.drawer.classList.add("open");
    els.drawer.setAttribute("aria-hidden", "false");
    els.fab.classList.add("is-hidden");
    if (typeof appApi().syncScrollLock === "function") appApi().syncScrollLock();
    if (isLoggedIn()) {
      setTimeout(() => els.input?.focus(), 220);
    }
  }

  function closeDrawer() {
    aiState.isOpen = false;
    els.drawer.classList.remove("open");
    els.drawer.setAttribute("aria-hidden", "true");
    els.fab.classList.remove("is-hidden");
    if (typeof appApi().syncScrollLock === "function") appApi().syncScrollLock();
  }

  function toggleDrawer() {
    if (aiState.isOpen) closeDrawer();
    else openDrawer();
  }

  function scrollToBottom() {
    if (!els.messages) return;
    requestAnimationFrame(() => {
      els.messages.scrollTop = els.messages.scrollHeight;
    });
  }

  function renderWelcomeMessage() {
    els.messages.innerHTML = "";
    const firstName = getFirstName();
    const greeting = firstName
      ? `أهلاً بك أستاذ ${firstName} ✦\nأنا مستشارك الخاص في شركة الفارس — اسألني عن أي ساعة، أرفق صورة لأي موديل يعجبك، أو اطلب ساعتك مباشرة داخل المحادثة.`
      : `أهلاً بك في شركة الفارس ✦\nاسألني عن الساعات والأسعار أو أرفق صورة وسأساعدك فوراً.`;
    appendBubble("model", greeting);
  }

  function resetConversation() {
    aiState.history = [];
    aiState.orderDraft = null;
    aiState.isSending = false;
    closeOrderModal();
    clearPendingImage();
    if (els.chips) els.chips.style.display = "flex";
    renderWelcomeMessage();
  }

  // -------------------------------------------------------------------------
  // Clean Text Sanitizer (NEVER corrupts prices like 1,713,500 or 2,530,000!)
  // -------------------------------------------------------------------------
  function dedupeReplyLoops(text) {
    const raw = String(text || "").trim();
    if (!raw) return "";
    const parts = raw.split(/(?<=[.؛!؟\n])\s+/);
    const seen = new Set();
    const kept = [];
    for (const part of parts) {
      const cleanPart = part.trim();
      if (!cleanPart) continue;
      const norm = cleanPart
        .replace(/[.,،؛!؟\s]+/g, " ")
        .replace(/أستاذي|آنستي|أستاذ|آنسة/g, "")
        .trim()
        .toLowerCase();
      if (norm.length >= 8 && seen.has(norm)) continue;
      if (norm.length >= 8) seen.add(norm);
      kept.push(cleanPart);
      if (kept.length >= 4) break;
    }
    let res = kept.join(" ").trim();
    if (res.length > 520) res = res.slice(0, 517).replace(/\s+\S*$/, "").trim();
    return res;
  }

  function cleanBotText(raw) {
    let t = String(raw || "");
    const m = t.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    if (m && m[1]) {
      t = m[1].replace(/\\n/g, "\n").replace(/\\"/g, '"');
    }
    t = t
      .replace(/["']?(?:productIds|action|suggestedProductId|extractedFields|shippingCompany|branchName|fullName|governorate|phone)\s*[:=][\s\S]*$/i, "")
      .replace(/<\/?assistant[\s\S]*$/i, "")
      .replace(/\/assistant[\s\S]*$/i, "")
      .replace(/<\|[\s\S]*$/i, "")
      .replace(/https?:\/\/\S+/gi, "")
      .replace(/www\.\S+/gi, "")
      .replace(/```[\s\S]*?```/g, "")
      .replace(/[{}\[\]`*#<>\\]/g, "")
      .replace(/\b(?:null|undefined|true|false|none|start_order|collect_details|ready_for_confirm|open_payment)\b/gi, "")
      .replace(/[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FFa-zA-Z0-9\s.,،؛؟!?:()\-–—$%✦•+@_]/g, "")
      .replace(/(?:،\s*)?على راسي(?:\s+أستاذي|\s+آنستي)?(?:\s*،)?/g, "")
      .replace(/^[\s"':,،.\-]+|[\s"':,،\-]+$/g, "")
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    return dedupeReplyLoops(t);
  }

  function appendBubble(role, text, imageDataUrl = "") {
    const wrap = document.createElement("div");
    wrap.className = `af-ai-msg af-ai-msg-${role}`;
    const bubble = document.createElement("div");
    bubble.className = "af-ai-bubble";

    if (imageDataUrl) {
      const img = document.createElement("img");
      img.src = imageDataUrl;
      img.alt = "صورة مرفقة";
      img.className = "af-ai-chat-img-bubble";
      bubble.appendChild(img);
    }

    if (text) {
      const txtEl = document.createElement("div");
      txtEl.innerHTML = escHtml(text).replace(/\n/g, "<br>");
      bubble.appendChild(txtEl);
    }

    wrap.appendChild(bubble);
    els.messages.appendChild(wrap);
    scrollToBottom();
    return wrap;
  }

  function appendTypingIndicator(label = "") {
    const wrap = document.createElement("div");
    wrap.className = "af-ai-msg af-ai-msg-model af-ai-typing-wrap";
    wrap.innerHTML = `
      <div class="af-ai-bubble af-ai-typing">
        <span></span><span></span><span></span>
        ${label ? `<small class="af-ai-typing-lbl">${escHtml(label)}</small>` : ""}
      </div>
    `;
    els.messages.appendChild(wrap);
    scrollToBottom();
    return wrap;
  }

  // -------------------------------------------------------------------------
  // Live Luxury Product Cards Inside Chat
  // -------------------------------------------------------------------------
  function appendProductCards(productIds) {
    if (!Array.isArray(productIds) || !productIds.length) return;
    const products = productIds.map(findProductById).filter(Boolean).slice(0, 3);
    if (!products.length) return;

    const listEl = document.createElement("div");
    listEl.className = "af-ai-products-list";

    for (const item of products) {
      const usd = extractUsd(item.price);
      const sypStr = formatSyp(usd);
      const offerHtml = item.offerBadge
        ? `<span class="af-ai-offer-badge">${escHtml(item.offerBadge)}</span>`
        : "";
      const oldPriceHtml = item.oldPrice
        ? `<span class="af-ai-old-price">${escHtml(item.oldPrice)}</span>`
        : "";

      const card = document.createElement("div");
      card.className = "af-ai-product-card";
      card.innerHTML = `
        <div class="af-ai-prod-img-wrap">
          ${offerHtml}
          <img src="${escHtml(getProductImage(item))}" alt="${escHtml(item.name)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid';" />
          <div class="af-ai-img-fallback" style="display:none;" aria-hidden="true">✦</div>
        </div>
        <div class="af-ai-prod-info">
          <div class="af-ai-prod-name">${escHtml(item.name)}</div>
          <div class="af-ai-prod-en">${escHtml(item.nameEn || item.ref || "")}</div>
          <div class="af-ai-prod-prices">
            <span class="af-ai-price-usd">${escHtml(item.price || `$${usd}`)}</span>
            ${oldPriceHtml}
            <span class="af-ai-price-syp">${escHtml(sypStr)}</span>
          </div>
          <div class="af-ai-prod-actions">
            <button type="button" class="af-ai-btn-ghost" data-view-id="${escHtml(item.id)}">التفاصيل</button>
            <button type="button" class="af-ai-btn-gold" data-order-id="${escHtml(item.id)}">اطلب الآن ✦</button>
          </div>
        </div>
      `;

      card.querySelector("[data-view-id]")?.addEventListener("click", () => {
        if (typeof appApi().openProductModal === "function") {
          closeDrawer();
          appApi().openProductModal(item.id);
        }
      });

      card.querySelector("[data-order-id]")?.addEventListener("click", () => {
        startGuidedOrder(item, {});
      });

      listEl.appendChild(card);
    }

    els.messages.appendChild(listEl);
    scrollToBottom();
  }


  // -------------------------------------------------------------------------
  // Luxury Interactive Contact Cards (WhatsApp & Instagram with Brand Logos)
  // -------------------------------------------------------------------------
  function formatSyrianPhoneDisplay(digits) {
    const d = String(digits || "").replace(/\D/g, "");
    if (d.startsWith("963") && d.length === 12) {
      return `+963 ${d.slice(3, 6)} ${d.slice(6, 9)} ${d.slice(9)}`;
    }
    return d ? `+${d}` : "+963 984 869 135";
  }

  function detectFallbackContactCards(userText, replyText) {
    const combined = `${userText || ""} ${replyText || ""}`;
    const cards = [];
    if (/(واتساب|واتس|رقم|الرقم|تواصل|اتصال|هاتف|بطاقة\s*(?:ل)?لاتصال|963984869135|whatsapp|phone|contact)/i.test(userText || "")) {
      cards.push("whatsapp");
    }
    if (/(انستا|انستغرام|انستقرام|إنستا|إنستغرام|instagram|insta)/i.test(userText || "")) {
      cards.push("instagram");
    }
    if (/(بطاقة\s*(?:ل)?لاتصال|طرق\s*التواصل|كيف\s*(?:اتواصل|أتواصل))/i.test(userText || "")) {
      if (!cards.includes("whatsapp")) cards.push("whatsapp");
      if (!cards.includes("instagram")) cards.push("instagram");
    }
    return cards;
  }

  function appendContactCards(cardTypes, storeContact = {}) {
    if (!Array.isArray(cardTypes) || !cardTypes.length) return;
    const unique = [...new Set(cardTypes.map((c) => String(c || "").toLowerCase()))].filter(
      (c) => c === "whatsapp" || c === "instagram"
    );
    if (!unique.length) return;

    const waDigits = getWhatsAppNumber(storeContact?.whatsapp);
    const waDisplay = formatSyrianPhoneDisplay(waDigits);
    const waMsg = encodeURIComponent("السلام عليكم، أتواصل معكم من متجر شركة الفارس للساعات ✦");
    const waUrl = `https://wa.me/${waDigits}?text=${waMsg}`;

    const igHandle = getInstagramHandle(storeContact?.instagram);
    const igUsername = igHandle.replace(/^@+/, "");
    const igUrl = `https://www.instagram.com/${encodeURIComponent(igUsername)}/`;

    const stack = document.createElement("div");
    stack.className = "af-ai-contact-stack";

    if (unique.includes("whatsapp")) {
      const waCard = document.createElement("div");
      waCard.className = "af-ai-contact-card is-whatsapp";
      waCard.innerHTML = `
        <div class="af-ai-contact-head">
          <div class="af-ai-brand-badge is-whatsapp" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="22" height="22" fill="currentColor">
              <path d="M16.004 2.667C8.65 2.667 2.667 8.65 2.667 16.004c0 2.352.615 4.648 1.784 6.672L2.56 29.44l6.94-1.82a13.28 13.28 0 0 0 6.504 1.696h.005c7.35 0 13.324-5.982 13.324-13.312 0-3.556-1.385-6.9-3.9-9.418a13.24 13.24 0 0 0-9.43-3.92zm7.768 18.88c-.324.91-1.91 1.744-2.64 1.852-.676.1-1.532.142-2.473-.156-.57-.182-1.303-.424-2.24-.83-3.943-1.703-6.518-5.676-6.715-5.94-.196-.263-1.602-2.132-1.602-4.066 0-1.935 1.013-2.885 1.373-3.278.36-.393.786-.492 1.048-.492.262 0 .524.003.753.014.242.012.566-.092.886.676.327.786 1.113 2.718 1.211 2.915.098.196.164.426.033.688-.131.262-.197.426-.393.655-.197.23-.414.513-.59.688-.196.196-.402.41-.173.803.23.393 1.018 1.68 2.186 2.72 1.503 1.34 2.77 1.755 3.164 1.952.393.196.623.164.852-.098.23-.262.984-1.148 1.246-1.54.262-.394.525-.328.886-.197.36.131 2.295 1.082 2.688 1.279.394.196.656.295.754.459.098.164.098.95-.226 1.86z"/>
            </svg>
          </div>
          <div class="af-ai-contact-meta">
            <div class="af-ai-contact-title">واتساب شركة الفارس</div>
            <div class="af-ai-contact-sub" dir="ltr">${escHtml(waDisplay)}</div>
          </div>
          <button type="button" class="af-ai-copy-mini" data-copy="${escHtml("+" + waDigits)}" title="نسخ الرقم">نسخ</button>
        </div>
        <a href="${escHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="af-ai-contact-cta is-whatsapp">
          <svg viewBox="0 0 32 32" width="17" height="17" fill="currentColor" aria-hidden="true">
            <path d="M16.004 2.667C8.65 2.667 2.667 8.65 2.667 16.004c0 2.352.615 4.648 1.784 6.672L2.56 29.44l6.94-1.82a13.28 13.28 0 0 0 6.504 1.696h.005c7.35 0 13.324-5.982 13.324-13.312 0-3.556-1.385-6.9-3.9-9.418a13.24 13.24 0 0 0-9.43-3.92zm7.768 18.88c-.324.91-1.91 1.744-2.64 1.852-.676.1-1.532.142-2.473-.156-.57-.182-1.303-.424-2.24-.83-3.943-1.703-6.518-5.676-6.715-5.94-.196-.263-1.602-2.132-1.602-4.066 0-1.935 1.013-2.885 1.373-3.278.36-.393.786-.492 1.048-.492.262 0 .524.003.753.014.242.012.566-.092.886.676.327.786 1.113 2.718 1.211 2.915.098.196.164.426.033.688-.131.262-.197.426-.393.655-.197.23-.414.513-.59.688-.196.196-.402.41-.173.803.23.393 1.018 1.68 2.186 2.72 1.503 1.34 2.77 1.755 3.164 1.952.393.196.623.164.852-.098.23-.262.984-1.148 1.246-1.54.262-.394.525-.328.886-.197.36.131 2.295 1.082 2.688 1.279.394.196.656.295.754.459.098.164.098.95-.226 1.86z"/>
          </svg>
          <span>بدء المحادثة عبر واتساب فوراً</span>
        </a>
      `;
      stack.appendChild(waCard);
    }

    if (unique.includes("instagram")) {
      const igCard = document.createElement("div");
      igCard.className = "af-ai-contact-card is-instagram";
      igCard.innerHTML = `
        <div class="af-ai-contact-head">
          <div class="af-ai-brand-badge is-instagram" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
            </svg>
          </div>
          <div class="af-ai-contact-meta">
            <div class="af-ai-contact-title">إنستغرام شركة الفارس</div>
            <div class="af-ai-contact-sub" dir="ltr">${escHtml(igHandle)}</div>
          </div>
          <button type="button" class="af-ai-copy-mini" data-copy="${escHtml(igHandle)}" title="نسخ الحساب">نسخ</button>
        </div>
        <a href="${escHtml(igUrl)}" target="_blank" rel="noopener noreferrer" class="af-ai-contact-cta is-instagram">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
          </svg>
          <span>فتح حساب إنستغرام الرسمي</span>
        </a>
      `;
      stack.appendChild(igCard);
    }

    stack.querySelectorAll(".af-ai-copy-mini").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.copy || "";
        if (!val) return;
        if (typeof appApi().copyTextToClipboard === "function") {
          appApi().copyTextToClipboard(val);
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(val).catch(() => {});
        }
        toast(`تم النسخ: ${val} ✦`);
      });
    });

    els.messages.appendChild(stack);
    scrollToBottom();
  }

  // -------------------------------------------------------------------------
  // Conversational API Call (/api/chat) with Optional Image Upload
  // -------------------------------------------------------------------------
  async function sendMessage(text) {
    if (!isLoggedIn()) {
      syncAuthGateUI();
      return;
    }
    if (aiState.isSending) return;

    const img = aiState.pendingImage;
    const cleanText = String(text || "").trim();
    if (!cleanText && !img) return;

    aiState.isSending = true;
    els.sendBtn.disabled = true;
    if (els.chips) els.chips.style.display = "none";

    clearPendingImage();
    appendBubble("user", cleanText || "ابحث لي عن أقرب ساعة لهذه الصورة", img ? img.dataUrl : "");

    aiState.history.push({
      role: "user",
      text: cleanText || "[أرفق العميل صورة ساعة]",
    });
    if (aiState.history.length > 16) {
      aiState.history = aiState.history.slice(-16);
    }

    const typingEl = appendTypingIndicator(img ? "جاري تحليل الصورة..." : "");

    try {
      const payload = {
        message: cleanText || "ما هي أقرب ساعة لهذه الصورة في متجركم؟",
        history: aiState.history.slice(-6),
        orderDraft: aiState.orderDraft
          ? {
              productId: aiState.orderDraft.productId,
              name: aiState.orderDraft.name,
              color: aiState.orderDraft.color,
              qty: aiState.orderDraft.qty,
              fullName: aiState.orderDraft.fullName,
              phone: aiState.orderDraft.phone,
              governorate: aiState.orderDraft.governorate,
              shippingCompany: aiState.orderDraft.shippingCompany,
              branchName: aiState.orderDraft.branchName,
              step: aiState.orderDraft.step,
            }
          : null,
      };

      if (img) {
        payload.imageBase64 = img.base64;
        payload.imageMimeType = img.mimeType;
      }

      const res = await fetch(`${AI_WORKER_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Customer-Token": getCustomerToken(),
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      typingEl.remove();

      if (res.status === 401 || data.requireAuth) {
        syncAuthGateUI();
        toast("يرجى تسجيل الدخول للاستفادة من المستشار الخاص");
        return;
      }

      if (!res.ok) {
        appendBubble("model", data.error || "عذراً، تعذر الاتصال بالمستشار الخاص حالياً. يرجى المحاولة بعد لحظات.");
        return;
      }

      const replyText = cleanBotText(data.reply) || `أهلاً بك أستاذ ${getFirstName() || "الكريم"} ✦ كيف يمكنني مساعدتك اليوم؟`;
      appendBubble("model", replyText);
      aiState.history.push({ role: "model", text: replyText });

      if (Array.isArray(data.productIds) && data.productIds.length) {
        appendProductCards(data.productIds);
      }

      const cardsToShow =
        Array.isArray(data.contactCards) && data.contactCards.length
          ? data.contactCards
          : detectFallbackContactCards(cleanText, replyText);
      if (cardsToShow.length) {
        appendContactCards(cardsToShow, data.storeContact || {});
      }

      handleOrderIntentFromAI(data);
    } catch (_err) {
      typingEl.remove();
      appendBubble("model", "تعذر الاتصال بخادم المستشار الذكي حالياً. يرجى التأكد من اتصالك والمحاولة مجدداً.");
    } finally {
      aiState.isSending = false;
      els.sendBtn.disabled = false;
      els.input?.focus();
    }
  }

  // -------------------------------------------------------------------------
  // Order Intent Handling (Always Opens Real Interactive Order Card)
  // -------------------------------------------------------------------------
  function resolveFuzzyShipping(d) {
    const govs = getGovernorates();
    if (d.governorate) {
      const matchedGov = govs.find((g) => fuzzyMatchText(g, d.governorate));
      if (matchedGov) d.governorate = matchedGov;
    }
    if (d.governorate && d.shippingCompany) {
      const comps = getCompaniesByGov(d.governorate);
      const matchedComp = comps.find((c) => fuzzyMatchText(c.company, d.shippingCompany));
      if (matchedComp) {
        d.shippingCompany = matchedComp.company;
        if (d.branchName) {
          const matchedBr = matchedComp.branches.find((br) =>
            fuzzyMatchText(br.branch || br.address || "", d.branchName)
          );
          if (matchedBr) d.branchName = matchedBr.branch;
        }
      }
    }
  }

  function handleOrderIntentFromAI(data) {
    const action = data?.action || "none";
    const ef = data?.extractedFields || {};
    const suggested = data?.suggestedProductId ? findProductById(data.suggestedProductId) : null;

    // Never reopen or intrude with the order modal when the user is chatting about another topic!
    if (action === "none") {
      syncDraftBar();
      return;
    }

    if (!aiState.orderDraft) {
      startGuidedOrder(suggested || null, ef);
      return;
    }

    // Update existing active draft and open the dedicated Order Modal
    const d = aiState.orderDraft;
    if (suggested && suggested.id !== d.productId) {
      applyProductToDraft(d, suggested, ef.color || "");
    }
    if (ef.color) d.color = ef.color;
    if (ef.qty) d.qty = ef.qty;
    if (ef.fullName) d.fullName = ef.fullName;
    if (ef.phone) d.phone = ef.phone;
    if (ef.governorate) d.governorate = ef.governorate;
    if (ef.shippingCompany) d.shippingCompany = ef.shippingCompany;
    if (ef.branchName) d.branchName = ef.branchName;
    if (ef.notes) d.notes = ef.notes;
    resolveFuzzyShipping(d);

    if ((action === "ready_for_confirm" || action === "open_payment") && isOrderDraftComplete(d)) {
      d.step = "confirm";
      renderOrderConfirmationCard();
    } else {
      d.step = "collect";
      renderOrderCollectionCard();
    }
  }

  function applyProductToDraft(d, item, preferredColor = "") {
    if (!item) {
      d.productId = "";
      d.ref = "";
      d.name = "";
      d.nameEn = "";
      d.image = "";
      d.unitPriceUsd = 0;
      d.unitPriceLabel = "$0";
      d.availableColors = [];
      d.color = "اللون القياسي";
      return;
    }
    const colors = getProductColors(item);
    const usd = extractUsd(item.price);
    d.productId = item.id;
    d.ref = item.ref || item.id;
    d.name = item.name;
    d.nameEn = item.nameEn || "";
    d.image = getProductImage(item);
    d.unitPriceUsd = usd;
    d.unitPriceLabel = item.price || `$${usd}`;
    d.availableColors = colors;
    d.color = (preferredColor && colors.includes(preferredColor)) ? preferredColor : (colors[0] || "اللون القياسي");
  }

  // -------------------------------------------------------------------------
  // Guided Order Flow: Step 1 (Watch + Details + Shipping Cascade)
  // -------------------------------------------------------------------------
  function startGuidedOrder(item, prefill = {}) {
    if (!isLoggedIn()) {
      syncAuthGateUI();
      return;
    }

    const cust = getCustomer();
    const products = getProducts();
    const chosenItem = item || (products.length === 1 ? products[0] : null);

    const draft = {
      productId: "",
      ref: "",
      name: "",
      nameEn: "",
      image: "",
      unitPriceUsd: 0,
      unitPriceLabel: "$0",
      availableColors: [],
      color: "اللون القياسي",
      qty: prefill.qty || 1,
      fullName: prefill.fullName || cust?.fullName || "",
      phone: prefill.phone || cust?.phone || "",
      governorate: prefill.governorate || cust?.governorate || "",
      shippingCompany: prefill.shippingCompany || "",
      branchName: prefill.branchName || "",
      branchMeta: null,
      notes: prefill.notes || "",
      step: "collect",
      verification: null,
      receiptUpload: null,
      allowMismatchProceed: false,
      officialOrder: null,
    };

    if (chosenItem) {
      applyProductToDraft(draft, chosenItem, prefill.color || "");
    }

    aiState.orderDraft = draft;
    resolveFuzzyShipping(aiState.orderDraft);
    renderOrderCollectionCard();
  }

  function isOrderDraftComplete(d) {
    return Boolean(
      d &&
        d.productId &&
        d.fullName.trim().length >= 2 &&
        d.phone.replace(/\D/g, "").length >= 7 &&
        d.governorate &&
        d.branchName
    );
  }

  function renderStepperHeader(activeStep) {
    const steps = [
      { idx: 1, label: "الطلب والشحن" },
      { idx: 2, label: "التأكيد" },
      { idx: 3, label: "الشام كاش" },
    ];
    return `
      <div class="af-ai-stepper">
        ${steps
          .map(
            (s) => `
          <div class="af-ai-step-item ${s.idx === activeStep ? "is-active" : s.idx < activeStep ? "is-done" : ""}">
            <span class="af-ai-step-num">${s.idx < activeStep ? "✓" : s.idx}</span>
            <span>${s.label}</span>
          </div>`
          )
          .join("")}
      </div>
    `;
  }

  function renderOrderCollectionCard() {
    const d = aiState.orderDraft;
    if (!d) return;

    if (els.orderModalBody) els.orderModalBody.innerHTML = "";

    const products = getProducts();
    const govs = getGovernorates();
    const totalUsd = d.unitPriceUsd * d.qty;
    const totalSyp = formatSyp(totalUsd);

    const card = document.createElement("div");
    card.className = "af-ai-order-card af-ai-luxury-card af-ai-active-step";

    card.innerHTML = `
      ${renderStepperHeader(1)}

      <div class="af-ai-field">
        <label for="af-ai-watch-sel">الساعة المختارة *</label>
        <select id="af-ai-watch-sel" class="af-ai-field-input">
          <option value="">اختر الساعة من الكتالوج...</option>
          ${products
            .map((p) => {
              const pUsd = extractUsd(p.price);
              const sel = String(p.id) === String(d.productId) ? "selected" : "";
              return `<option value="${escHtml(p.id)}" ${sel}>${escHtml(p.name)} (${escHtml(p.ref || "")}) — $${pUsd}</option>`;
            })
            .join("")}
        </select>
      </div>

      <div id="af-ai-mini-prod-box" class="af-ai-order-mini-prod" style="${d.productId ? "" : "display:none;"}">
        <div class="af-ai-mini-img-wrap">
          <img id="af-ai-mini-img" src="${escHtml(d.image)}" alt="${escHtml(d.name)}" style="${d.image ? "" : "display:none;"}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid';" />
          <div id="af-ai-mini-img-fb" class="af-ai-img-fallback" style="${d.image ? "display:none;" : "display:grid;"}" aria-hidden="true">✦</div>
        </div>
        <div>
          <strong id="af-ai-mini-name">${escHtml(d.name)}</strong>
          <div id="af-ai-mini-sub" class="af-ai-muted">${escHtml(d.ref)} • ${escHtml(d.unitPriceLabel)}</div>
        </div>
      </div>

      <div id="af-ai-colors-wrap" class="af-ai-field" style="${d.availableColors.length ? "" : "display:none;"}">
        <label>اللون المختار</label>
        <div class="af-ai-color-pills" id="af-ai-color-pills"></div>
      </div>

      <div class="af-ai-field-row">
        <div class="af-ai-field">
          <label>الكمية</label>
          <div class="af-ai-qty-stepper">
            <button type="button" id="af-ai-qty-minus" aria-label="إنقاص">−</button>
            <span id="af-ai-qty-val">${d.qty}</span>
            <button type="button" id="af-ai-qty-plus" aria-label="زيادة">+</button>
          </div>
        </div>
        <div class="af-ai-field af-ai-live-total">
          <label>إجمالي الفاتورة</label>
          <div id="af-ai-calc-total">
            <strong>$${totalUsd.toLocaleString("en-US")}</strong>
            <span>${escHtml(totalSyp)}</span>
          </div>
        </div>
      </div>

      <div class="af-ai-divider-gold"></div>

      <div class="af-ai-field">
        <label for="af-ai-name">الاسم الكامل *</label>
        <input id="af-ai-name" type="text" class="af-ai-field-input" value="${escHtml(d.fullName)}" placeholder="الاسم الثلاثي" required />
      </div>

      <div class="af-ai-field">
        <label for="af-ai-phone">رقم الهاتف / واتساب *</label>
        <input id="af-ai-phone" type="tel" dir="ltr" class="af-ai-field-input" value="${escHtml(d.phone)}" placeholder="09xxxxxxxx" required />
      </div>

      <div class="af-ai-field">
        <label for="af-ai-gov">المحافظة *</label>
        <select id="af-ai-gov" class="af-ai-field-input">
          <option value="">اختر المحافظة...</option>
          ${govs
            .map((g) => `<option value="${escHtml(g)}" ${fuzzyMatchText(g, d.governorate) ? "selected" : ""}>${escHtml(g)}</option>`)
            .join("")}
        </select>
      </div>

      <div class="af-ai-field">
        <label for="af-ai-comp">شركة الشحن *</label>
        <select id="af-ai-comp" class="af-ai-field-input" disabled>
          <option value="">اختر المحافظة أولاً...</option>
        </select>
      </div>

      <div class="af-ai-field">
        <label for="af-ai-branch">الفرع المعتمد *</label>
        <select id="af-ai-branch" class="af-ai-field-input" disabled>
          <option value="">اختر شركة الشحن أولاً...</option>
        </select>
      </div>

      <div id="af-ai-branch-preview" class="af-ai-branch-preview" style="display:none;"></div>

      <div class="af-ai-field">
        <label for="af-ai-note">ملاحظة إضافية (تغليف هدية / توصيل — اختياري)</label>
        <input id="af-ai-note" type="text" class="af-ai-field-input" value="${escHtml(d.notes)}" placeholder="مثال: تغليف هدية فاخر" />
      </div>

      <div id="af-ai-form-err" class="af-ai-err-inline" style="display:none;"></div>

      <button type="button" id="af-ai-to-confirm" class="af-ai-btn-gold af-ai-btn-full">
        مراجعة وتأكيد الطلب ✦
      </button>
    `;

    if (els.orderModalBody) els.orderModalBody.appendChild(card);
    openOrderModal();

    // References
    const watchSel = card.querySelector("#af-ai-watch-sel");
    const miniBox = card.querySelector("#af-ai-mini-prod-box");
    const miniImg = card.querySelector("#af-ai-mini-img");
    const miniName = card.querySelector("#af-ai-mini-name");
    const miniSub = card.querySelector("#af-ai-mini-sub");
    const colorsWrap = card.querySelector("#af-ai-colors-wrap");
    const colorPillsEl = card.querySelector("#af-ai-color-pills");
    const govSel = card.querySelector("#af-ai-gov");
    const compSel = card.querySelector("#af-ai-comp");
    const branchSel = card.querySelector("#af-ai-branch");
    const branchPreview = card.querySelector("#af-ai-branch-preview");

    const updateTotalsUI = () => {
      const tUsd = d.unitPriceUsd * d.qty;
      const valEl = card.querySelector("#af-ai-qty-val");
      const totEl = card.querySelector("#af-ai-calc-total");
      if (valEl) valEl.textContent = String(d.qty);
      if (totEl) {
        totEl.innerHTML = `<strong>$${tUsd.toLocaleString("en-US")}</strong><span>${escHtml(formatSyp(tUsd))}</span>`;
      }
    };

    const renderColorsUI = () => {
      if (!d.availableColors.length) {
        colorsWrap.style.display = "none";
        colorPillsEl.innerHTML = "";
        return;
      }
      colorsWrap.style.display = "flex";
      colorPillsEl.innerHTML = d.availableColors
        .map(
          (c) => `
        <button type="button" class="af-ai-color-pill ${c === d.color ? "active" : ""}" data-color="${escHtml(c)}">
          ${escHtml(c)}
        </button>`
        )
        .join("");

      colorPillsEl.querySelectorAll(".af-ai-color-pill").forEach((pill) => {
        pill.addEventListener("click", () => {
          colorPillsEl.querySelectorAll(".af-ai-color-pill").forEach((p) => p.classList.remove("active"));
          pill.classList.add("active");
          d.color = pill.dataset.color || d.color;
        });
      });
    };

    renderColorsUI();

    // Watch selector change handler
    watchSel.addEventListener("change", () => {
      const item = findProductById(watchSel.value);
      applyProductToDraft(d, item);
      if (item) {
        miniBox.style.display = "flex";
        const miniFb = card.querySelector("#af-ai-mini-img-fb");
        if (d.image) {
          miniImg.style.display = "block";
          miniImg.src = d.image;
          miniImg.alt = d.name;
          if (miniFb) miniFb.style.display = "none";
        } else {
          miniImg.style.display = "none";
          if (miniFb) miniFb.style.display = "grid";
        }
        miniName.textContent = d.name;
        miniSub.textContent = `${d.ref} • ${d.unitPriceLabel}`;
      } else {
        miniBox.style.display = "none";
      }
      renderColorsUI();
      updateTotalsUI();
    });

    // Quantity Stepper
    card.querySelector("#af-ai-qty-minus")?.addEventListener("click", () => {
      if (d.qty > 1) {
        d.qty -= 1;
        updateTotalsUI();
      }
    });
    card.querySelector("#af-ai-qty-plus")?.addEventListener("click", () => {
      if (d.qty < 20) {
        d.qty += 1;
        updateTotalsUI();
      }
    });

    // Branch Preview Renderer
    let currentBranchesList = [];
    function renderBranchInfo(brObj) {
      d.branchMeta = brObj || null;
      if (!brObj) {
        branchPreview.style.display = "none";
        branchPreview.innerHTML = "";
        return;
      }
      const lines = [];
      if (brObj.address) lines.push(`<div><span>العنوان:</span> ${escHtml(brObj.address)}</div>`);
      if (brObj.phone) lines.push(`<div><span>الهاتف:</span> <strong dir="ltr">${escHtml(brObj.phone)}</strong></div>`);
      if (brObj.delivery) lines.push(`<div><span>التوصيل:</span> ${escHtml(brObj.delivery)}</div>`);
      if (!lines.length) {
        branchPreview.style.display = "none";
        return;
      }
      branchPreview.innerHTML = lines.join("");
      branchPreview.style.display = "block";
    }

    // FIXED Cascading Shipping Selectors (uses c.company and br.branch)
    function populateBranches(companies, selectedCompany, preselectBranch = "") {
      const compObj = companies.find((c) => c.company === selectedCompany);
      const branches = compObj ? compObj.branches : [];
      currentBranchesList = branches;

      branchSel.innerHTML = `<option value="">اختر الفرع المعتمد...</option>`;
      branches.forEach((br, idx) => {
        const opt = document.createElement("option");
        opt.value = br.branch;
        opt.dataset.brIdx = String(idx);
        opt.textContent = br.phone ? `${br.branch} — ${br.phone}` : br.branch;
        if (preselectBranch && fuzzyMatchText(br.branch, preselectBranch)) {
          opt.selected = true;
        }
        branchSel.appendChild(opt);
      });

      branchSel.disabled = !branches.length;

      if (branches.length === 1 && !branchSel.value) {
        branchSel.selectedIndex = 1;
        d.branchName = branchSel.value;
        renderBranchInfo(branches[0]);
      } else if (branchSel.value) {
        d.branchName = branchSel.value;
        const chosenIdx = Number(branchSel.options[branchSel.selectedIndex]?.dataset?.brIdx ?? -1);
        renderBranchInfo(chosenIdx >= 0 ? branches[chosenIdx] : null);
      } else {
        renderBranchInfo(null);
      }
    }

    function populateCompanies(selectedGov, preselectComp = "", preselectBranch = "") {
      const companies = selectedGov ? getCompaniesByGov(selectedGov) : [];
      if (!companies.length) {
        compSel.innerHTML = `<option value="تنسيق مباشر مع المتجر">تنسيق مباشر مع المتجر</option>`;
        compSel.disabled = false;
        d.shippingCompany = "تنسيق مباشر مع المتجر";
        branchSel.innerHTML = `<option value="سيتم تحديد أقرب فرع عبر واتساب">سيتم تحديد أقرب فرع عبر واتساب</option>`;
        branchSel.disabled = false;
        d.branchName = "سيتم تحديد أقرب فرع عبر واتساب";
        renderBranchInfo(null);
        return;
      }

      compSel.innerHTML = `<option value="">اختر شركة الشحن...</option>`;
      for (const c of companies) {
        const opt = document.createElement("option");
        opt.value = c.company;
        opt.textContent = `${c.company} (${c.branches.length} ${c.branches.length > 1 ? "فروع" : "فرع"})`;
        if (preselectComp && fuzzyMatchText(c.company, preselectComp)) {
          opt.selected = true;
        }
        compSel.appendChild(opt);
      }
      compSel.disabled = false;
      branchSel.innerHTML = `<option value="">اختر شركة الشحن أولاً...</option>`;
      branchSel.disabled = true;
      renderBranchInfo(null);

      if (compSel.value) {
        d.shippingCompany = compSel.value;
        populateBranches(companies, compSel.value, preselectBranch);
      } else if (companies.length === 1) {
        compSel.selectedIndex = 1;
        d.shippingCompany = compSel.value;
        populateBranches(companies, compSel.value, preselectBranch);
      }
    }

    govSel.addEventListener("change", () => {
      d.governorate = govSel.value;
      d.shippingCompany = "";
      d.branchName = "";
      populateCompanies(d.governorate);
    });

    compSel.addEventListener("change", () => {
      d.shippingCompany = compSel.value;
      d.branchName = "";
      populateBranches(getCompaniesByGov(d.governorate), d.shippingCompany);
    });

    branchSel.addEventListener("change", () => {
      d.branchName = branchSel.value;
      const opt = branchSel.options[branchSel.selectedIndex];
      const idx = opt && opt.dataset.brIdx !== undefined ? Number(opt.dataset.brIdx) : -1;
      renderBranchInfo(idx >= 0 ? currentBranchesList[idx] : null);
    });

    // Auto-populate immediately if governorate is pre-selected from customer profile
    if (govSel.value) {
      d.governorate = govSel.value;
      populateCompanies(d.governorate, d.shippingCompany, d.branchName);
    }

    // Proceed to Step 2: Order Confirmation Gate
    card.querySelector("#af-ai-to-confirm")?.addEventListener("click", () => {
      d.fullName = card.querySelector("#af-ai-name").value.trim();
      d.phone = card.querySelector("#af-ai-phone").value.trim();
      d.governorate = govSel.value.trim();
      d.shippingCompany = compSel.value.trim();
      d.branchName = branchSel.value.trim();
      d.notes = card.querySelector("#af-ai-note").value.trim();

      const errEl = card.querySelector("#af-ai-form-err");
      if (!d.productId) {
        errEl.textContent = "يرجى اختيار الساعة المطلوبة من القائمة أولاً.";
        errEl.style.display = "block";
        return;
      }
      if (d.fullName.length < 2) {
        errEl.textContent = "يرجى إدخال الاسم الكامل.";
        errEl.style.display = "block";
        return;
      }
      if (d.phone.replace(/\D/g, "").length < 7) {
        errEl.textContent = "يرجى إدخال رقم هاتف / واتساب صحيح.";
        errEl.style.display = "block";
        return;
      }
      if (!d.governorate || !d.shippingCompany || !d.branchName) {
        errEl.textContent = "يرجى اختيار المحافظة وشركة الشحن والفرع المعتمد.";
        errEl.style.display = "block";
        return;
      }

      errEl.style.display = "none";
      d.step = "confirm";
      renderOrderConfirmationCard();
    });

    scrollToBottom();
  }

  // -------------------------------------------------------------------------
  // Step 2: Luxury Order Confirmation Card
  // -------------------------------------------------------------------------
  function renderOrderConfirmationCard() {
    const d = aiState.orderDraft;
    if (!d) return;

    if (els.orderModalBody) els.orderModalBody.innerHTML = "";

    const totalUsd = d.unitPriceUsd * d.qty;
    const totalSyp = formatSyp(totalUsd);
    const rate = getExchangeRate();

    const card = document.createElement("div");
    card.className = "af-ai-order-card af-ai-confirm-card af-ai-luxury-card af-ai-active-step";
    card.innerHTML = `
      ${renderStepperHeader(2)}
      <div class="af-ai-confirm-title">ملخص وتأكيد الطلب الرسمي ✦</div>
      <div class="af-ai-summary-rows">
        <div class="af-ai-summary-row"><span>الساعة</span><strong>${escHtml(d.name)} (${escHtml(d.ref)})</strong></div>
        <div class="af-ai-summary-row"><span>اللون</span><strong>${escHtml(d.color)}</strong></div>
        <div class="af-ai-summary-row"><span>الكمية</span><strong>${d.qty}</strong></div>
        <div class="af-ai-summary-row"><span>الإجمالي بالدولار</span><strong class="af-ai-gold-txt">$${totalUsd.toLocaleString("en-US")}</strong></div>
        <div class="af-ai-summary-row"><span>الإجمالي بالليرة</span><strong class="af-ai-gold-txt">${escHtml(totalSyp)}</strong></div>
        <div class="af-ai-summary-row"><span>سعر الصرف</span><strong>1$ = ${rate.toLocaleString("en-US")} ل.س</strong></div>
        <div class="af-ai-summary-row"><span>العميل</span><strong>${escHtml(d.fullName)}</strong></div>
        <div class="af-ai-summary-row"><span>الهاتف</span><strong dir="ltr">${escHtml(d.phone)}</strong></div>
        <div class="af-ai-summary-row"><span>الشحن</span><strong>${escHtml(d.governorate)} — ${escHtml(d.shippingCompany)} (${escHtml(d.branchName)})</strong></div>
        ${d.notes ? `<div class="af-ai-summary-row"><span>ملاحظة</span><strong>${escHtml(d.notes)}</strong></div>` : ""}
      </div>
      <div class="af-ai-confirm-actions">
        <button type="button" id="af-ai-confirm-pay" class="af-ai-btn-gold af-ai-btn-full">تأكيد والمتابعة للدفع عبر الشام كاش ✦</button>
        <button type="button" id="af-ai-edit-order" class="af-ai-btn-ghost af-ai-btn-full">تعديل البيانات</button>
      </div>
    `;

    if (els.orderModalBody) els.orderModalBody.appendChild(card);
    openOrderModal();

    card.querySelector("#af-ai-edit-order")?.addEventListener("click", () => {
      d.step = "collect";
      renderOrderCollectionCard();
    });

    card.querySelector("#af-ai-confirm-pay")?.addEventListener("click", () => {
      d.step = "payment";
      renderShamCashPaymentCard();
    });

    scrollToBottom();
  }

  // -------------------------------------------------------------------------
  // Step 3: ShamCash Payment & Vision AI Receipt Verification
  // -------------------------------------------------------------------------
  function renderShamCashPaymentCard() {
    const d = aiState.orderDraft;
    if (!d) return;

    if (els.orderModalBody) els.orderModalBody.innerHTML = "";

    const sc = getShamCashConfig();
    const totalUsd = d.unitPriceUsd * d.qty;
    const totalSypNum = Math.round(totalUsd * getExchangeRate());

    const card = document.createElement("div");
    card.className = "af-ai-order-card af-ai-verify-card af-ai-luxury-card af-ai-active-step";
    card.innerHTML = `
      ${renderStepperHeader(3)}
      <div class="af-ai-confirm-title">الدفع عبر الشام كاش والتحقق الذكي ✦</div>
      <div class="af-ai-sc-box">
        <div class="af-ai-sc-name">${escHtml(sc.name)}</div>
        <img src="${escHtml(sc.qrUrl)}" alt="ShamCash QR" class="af-ai-sc-qr" loading="lazy" />
        <button type="button" id="af-ai-copy-sc" class="af-ai-sc-pill" title="نسخ عنوان الشام كاش">
          <span>${escHtml(sc.address)}</span>
          <small>اضغط للنسخ</small>
        </button>
        <div class="af-ai-sc-due">
          المبلغ المطلوب: <strong>$${totalUsd.toLocaleString("en-US")}</strong> أو <strong>${totalSypNum.toLocaleString("en-US")} ل.س</strong>
        </div>
      </div>

      <label class="af-ai-upload-zone" for="af-ai-receipt-input">
        <input id="af-ai-receipt-input" type="file" accept="image/jpeg,image/png,image/webp" />
        <span class="af-ai-upload-icon" aria-hidden="true">⬆</span>
        <span class="af-ai-upload-text">ارفع صورة إشعار الشام كاش لتسجيل طلبك فوراً</span>
        <small>JPG • PNG • WEBP (حد أقصى 5 MB)</small>
      </label>

      <div id="af-ai-verify-status" class="af-ai-verify-status" style="display:none;"></div>

      <button type="button" id="af-ai-back-confirm" class="af-ai-btn-ghost af-ai-btn-full" style="margin-top:6px;">
        العودة لملخص الطلب
      </button>
    `;

    if (els.orderModalBody) els.orderModalBody.appendChild(card);
    openOrderModal();

    card.querySelector("#af-ai-copy-sc")?.addEventListener("click", () => {
      if (typeof appApi().copyTextToClipboard === "function") {
        appApi().copyTextToClipboard(sc.address);
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(sc.address).catch(() => {});
      }
      toast("تم نسخ عنوان الشام كاش بنجاح ✦");
    });

    card.querySelector("#af-ai-back-confirm")?.addEventListener("click", () => {
      d.step = "confirm";
      renderOrderConfirmationCard();
    });

    const fileInput = card.querySelector("#af-ai-receipt-input");
    const statusBox = card.querySelector("#af-ai-verify-status");

    fileInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const mimeType = (file.type || "").toLowerCase();
      if (!ALLOWED_IMG_MIMES.has(mimeType)) {
        showVerifyBox(statusBox, "error", "يرجى اختيار صورة واضحة بصيغة JPG أو PNG أو WebP لإشعار الشام كاش.");
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        showVerifyBox(statusBox, "error", "حجم الصورة يتجاوز 5 ميغابايت. يرجى رفع صورة أصغر حجماً.");
        return;
      }

      statusBox.style.display = "block";
      statusBox.className = "af-ai-verify-status is-loading";
      statusBox.innerHTML = `
        <div class="af-ai-spinner" aria-hidden="true"></div>
        <div>جاري فحص إشعار الشام كاش بالذكاء الاصطناعي...</div>
      `;
      scrollToBottom();

      try {
        const compressed = await compressImageForAI(file, 1024, 0.82);

        const res = await fetch(`${AI_WORKER_URL}/api/verify-receipt`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Customer-Token": getCustomerToken(),
          },
          body: JSON.stringify({
            imageBase64: compressed.base64,
            mimeType: compressed.mimeType,
            expectedUsd: totalUsd,
            expectedSyp: totalSypNum,
            recipientName: sc.name,
          }),
        });

        const v = await res.json().catch(() => ({}));
        if (res.status === 401) {
          syncAuthGateUI();
          return;
        }
        if (!res.ok) {
          showVerifyBox(statusBox, "error", v.error || "تعذر التحقق من الإشعار حالياً. يرجى المحاولة مجدداً.");
          return;
        }

        d.verification = v;

        if (!v.isValidShamCash || v.isBlurryOrUnreadable) {
          const reason = v.reasonAr || "الصورة المرفوعة لا تبدو كإشعار تحويل شام كاش واضح وصالح.";
          showVerifyBox(
            statusBox,
            "error",
            `<strong>تعذر قبول الإشعار:</strong> ${escHtml(reason)}<br><small>يرجى رفع لقطة شاشة واضحة وكاملة لإشعار الشام كاش.</small>`
          );
          return;
        }

        if (!v.amountMatchesOrder) {
          const extAmt =
            v.extractedAmount !== null && v.extractedAmount !== undefined
              ? `${Number(v.extractedAmount).toLocaleString("en-US")} ${v.extractedCurrency || ""}`
              : "غير واضح";
          statusBox.className = "af-ai-verify-status is-warning";
          statusBox.innerHTML = `
            <div class="af-ai-v-title">⚠ تم التعرف على إشعار شام كاش مع ملاحظة في المبلغ</div>
            <div class="af-ai-v-meta">
              <div>المبلغ المقروء: <strong>${escHtml(extAmt)}</strong></div>
              <div>المطلوب: <strong>$${totalUsd.toLocaleString("en-US")} (${totalSypNum.toLocaleString("en-US")} ل.س)</strong></div>
              ${v.referenceNumber ? `<div>رقم المرجع: <strong dir="ltr">${escHtml(v.referenceNumber)}</strong></div>` : ""}
              <div class="af-ai-v-reason">${escHtml(v.reasonAr || "")}</div>
            </div>
            <div class="af-ai-v-warn-actions">
              <button type="button" id="af-ai-proceed-mismatch" class="af-ai-btn-gold">متابعة وتسجيل الطلب للمراجعة ✦</button>
              <button type="button" id="af-ai-reupload-btn" class="af-ai-btn-ghost">رفع إشعار آخر</button>
            </div>
          `;
          statusBox.querySelector("#af-ai-reupload-btn")?.addEventListener("click", () => {
            fileInput.value = "";
            fileInput.click();
          });
          statusBox.querySelector("#af-ai-proceed-mismatch")?.addEventListener("click", async () => {
            d.allowMismatchProceed = true;
            await finalizeVerifiedReceiptUpload(file, statusBox);
          });
          scrollToBottom();
          return;
        }

        d.allowMismatchProceed = false;
        await finalizeVerifiedReceiptUpload(file, statusBox);
      } catch (_err) {
        showVerifyBox(statusBox, "error", "حدث خطأ أثناء الاتصال بخدمة التحقق. يرجى المحاولة مرة أخرى.");
      }
    });

    scrollToBottom();
  }

  async function finalizeVerifiedReceiptUpload(file, statusBox) {
    const d = aiState.orderDraft;
    if (!d) return;

    statusBox.className = "af-ai-verify-status is-loading";
    statusBox.innerHTML = `
      <div class="af-ai-spinner" aria-hidden="true"></div>
      <div>تم التحقق من الإشعار ✓ — جاري رفع الإيصال وتسجيل طلبك رسمياً...</div>
    `;
    scrollToBottom();

    d.receiptUpload = null;
    if (typeof commerceApi().uploadReceiptToGoogleDrive === "function") {
      try {
        d.receiptUpload = await commerceApi().uploadReceiptToGoogleDrive(file);
      } catch (uploadErr) {
        showVerifyBox(statusBox, "error", `تعذر رفع صورة الإيصال: ${escHtml(uploadErr?.message || "يرجى المحاولة مجدداً")}`);
        return;
      }
    }

    if (!d.receiptUpload || !d.receiptUpload.url) {
      showVerifyBox(statusBox, "error", "تعذر حفظ رابط الإيصال. يرجى المحاولة مرة أخرى.");
      return;
    }

    const totalUsd = d.unitPriceUsd * d.qty;
    const totalSyp = Math.round(totalUsd * getExchangeRate());
    const fullBranchLabel = `${d.shippingCompany} — ${d.governorate} — ${d.branchName}`;

    try {
      const res = await commerceApi().submitOrderFromAI({
        items: [
          {
            productId: d.productId,
            name: d.name,
            nameEn: d.nameEn || "",
            ref: d.ref || d.productId,
            image: d.image || "",
            colorName: d.color || "",
            optionsText: "",
            unitUsd: d.unitPriceUsd,
            unitPriceLabel: d.unitPriceLabel || `$${d.unitPriceUsd}`,
            qty: d.qty,
          },
        ],
        totalUsd,
        totalSyp,
        fullName: d.fullName,
        phone: d.phone,
        governorate: d.governorate,
        shippingCompany: d.shippingCompany,
        branchName: fullBranchLabel,
        address: fullBranchLabel,
        notes: d.notes || "",
        receiptUrl: d.receiptUpload.url,
        receiptDownloadUrl: d.receiptUpload.downloadUrl || d.receiptUpload.url,
        receiptFileId: d.receiptUpload.fileId || "",
      });

      d.officialOrder = res?.order || null;
      d.step = "handoff";
      renderOfficialOrderSuccessCard();
    } catch (submitErr) {
      showVerifyBox(
        statusBox,
        "error",
        `تعذر تسجيل الطلب حالياً: ${escHtml(submitErr?.message || "يرجى المحاولة مجدداً.")}`
      );
    }
  }

  function renderOfficialOrderSuccessCard() {
    const d = aiState.orderDraft;
    if (!d) return;

    if (els.orderModalBody) els.orderModalBody.innerHTML = "";

    const order = d.officialOrder || {};
    const orderNum = order.orderNumber || "تم التسجيل";
    const totalUsd = d.unitPriceUsd * d.qty;
    const totalSyp = formatSyp(totalUsd);
    const firstName = getFirstName() || "أستاذي";
    const waNumber = getWhatsAppNumber();
    const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(buildVerifiedWhatsAppMessage(d, orderNum))}`;

    const card = document.createElement("div");
    card.className = "af-ai-order-card af-ai-wa-card af-ai-luxury-card af-ai-active-step";
    card.innerHTML = `
      <div class="af-ai-verified-badge">
        <span>✓</span>
        <span>تم تسجيل طلبك رسمياً وإرساله للإدارة</span>
      </div>

      <div class="af-ai-success-note">
        نوّرتونا أستاذ ${escHtml(firstName)} ✦ طلبك الآن قيد المراجعة ويمكنك متابعته لحظة بلحظة من «طلباتي».
      </div>

      <div class="af-ai-summary-rows">
        <div class="af-ai-summary-row"><span>رقم الطلب الرسمي</span><strong dir="ltr" class="af-ai-gold-txt">${escHtml(orderNum)}</strong></div>
        <div class="af-ai-summary-row"><span>الساعة</span><strong>${escHtml(d.name)} × ${d.qty}</strong></div>
        <div class="af-ai-summary-row"><span>الإجمالي</span><strong>$${totalUsd.toLocaleString("en-US")} (${escHtml(totalSyp)})</strong></div>
        <div class="af-ai-summary-row"><span>الشحن</span><strong>${escHtml(d.governorate)} — ${escHtml(d.shippingCompany)} (${escHtml(d.branchName)})</strong></div>
        ${
          d.receiptUpload?.url
            ? `<div class="af-ai-summary-row"><span>إشعار الشام كاش</span><a href="${escHtml(d.receiptUpload.url)}" target="_blank" rel="noopener noreferrer" class="af-ai-link">تم التوثيق ↗</a></div>`
            : ""
        }
      </div>

      <div class="af-ai-confirm-actions" style="margin-top:10px;">
        <button type="button" id="af-ai-view-my-orders" class="af-ai-btn-gold af-ai-btn-full">
          متابعة طلبي في «طلباتي» ✦
        </button>
        <a href="${escHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="af-ai-btn-ghost af-ai-btn-full">
          نسخة اختيارية عبر واتساب
        </a>
      </div>
    `;

    if (els.orderModalBody) els.orderModalBody.appendChild(card);
    openOrderModal();
    scrollToBottom();
    toast(`تم تسجيل طلبك رقم ${orderNum} بنجاح ✦`);

    card.querySelector("#af-ai-view-my-orders")?.addEventListener("click", () => {
      closeOrderModal();
      closeDrawer();
      if (typeof commerceApi().openHubModal === "function") {
        commerceApi().openHubModal("orders");
      }
    });

    // Clear active draft so next order starts fresh
    aiState.orderDraft = null;
    syncDraftBar();
  }

  function buildVerifiedWhatsAppMessage(d, orderNum) {
    const rate = getExchangeRate();
    const totalUsd = d.unitPriceUsd * d.qty;
    const totalSyp = Math.round(totalUsd * rate);
    return [
      `السلام عليكم، تأكيد طلب رسمي #${orderNum} من شركة الفارس ✦`,
      `• الساعة: ${d.name} (${d.ref}) | اللون: ${d.color} | الكمية: ${d.qty}`,
      `• الإجمالي: $${totalUsd.toLocaleString("en-US")} (${totalSyp.toLocaleString("en-US")} ل.س)`,
      `• العميل: ${d.fullName} — ${d.phone}`,
      `• الشحن: ${d.governorate} — ${d.shippingCompany} (${d.branchName})`,
      d.receiptUpload?.url ? `• إيصال الشام كاش: ${d.receiptUpload.url}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  function showVerifyBox(boxEl, type, htmlContent) {
    boxEl.style.display = "block";
    boxEl.className = `af-ai-verify-status is-${type}`;
    boxEl.innerHTML = htmlContent;
    scrollToBottom();
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });
  }

  async function compressImageForAI(file, maxDim = 1024, quality = 0.82) {
    const rawDataUrl = await readFileAsDataUrl(file);
    return new Promise((resolve) => {
      const img = new Image();
      img.onerror = () => {
        const commaIdx = rawDataUrl.indexOf(",");
        resolve({
          dataUrl: rawDataUrl,
          base64: commaIdx !== -1 ? rawDataUrl.slice(commaIdx + 1) : rawDataUrl,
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
            dataUrl: outUrl,
            base64: commaIdx !== -1 ? outUrl.slice(commaIdx + 1) : outUrl,
            mimeType: "image/jpeg",
          });
        } catch (_cErr) {
          const commaIdx = rawDataUrl.indexOf(",");
          resolve({
            dataUrl: rawDataUrl,
            base64: commaIdx !== -1 ? rawDataUrl.slice(commaIdx + 1) : rawDataUrl,
            mimeType: (file.type || "image/jpeg").toLowerCase(),
          });
        }
      };
      img.src = rawDataUrl;
    });
  }

  // -------------------------------------------------------------------------
  // Bootstrap & Public Handle
  // -------------------------------------------------------------------------
  window.ALFARES_AI = {
    open: openDrawer,
    close: closeDrawer,
    startOrderForProduct: (productId) => {
      openDrawer();
      if (!isLoggedIn()) return;
      const item = findProductById(productId);
      startGuidedOrder(item || null, {});
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildUI);
  } else {
    buildUI();
  }
})();
