/* =========================================================================
   AL FARES (شركة الفارس) — In-Store Gemini AI Concierge & Guided WhatsApp Ordering
   Connects to standalone Gemini AI Worker (alfares-ai-worker.js)
   ========================================================================= */
(() => {
  // Replace with your deployed standalone Gemini AI Worker URL after deployment:
  const AI_WORKER_URL = "https://alfares-ai.morhaf-ali-5r.workers.dev";

  const QUICK_CHIPS = [
    "رشحلي ساعة فخمة",
    "عروض اليوم",
    "فروع الشحن بمحافظتي",
    "بدي أطلب ساعة",
  ];

  const MAX_RECEIPT_BYTES = 5 * 1024 * 1024; // 5 MB
  const ALLOWED_MIMES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
  ]);

  const aiState = {
    isOpen: false,
    isSending: false,
    history: [], // { role: 'user' | 'model', text: string }
    orderDraft: null,
    // orderDraft shape:
    // {
    //   productId, ref, name, nameEn, image, unitPriceUsd, unitPriceLabel,
    //   color, qty, fullName, phone, governorate, shippingCompany, branchName, notes,
    //   step: 'collect' | 'confirm' | 'payment' | 'handoff',
    //   verification: null, // Gemini Vision JSON result
    //   receiptUpload: null, // { fileId, url, downloadUrl }
    //   allowMismatchProceed: false
    // }
    autoRedirectTimer: null,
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
    if (typeof appApi().getProducts === "function") {
      return appApi().getProducts() || [];
    }
    const st = typeof appApi().getState === "function" ? appApi().getState() : null;
    return st?.data?.products || [];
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
    return [];
  }

  function getGovernorates() {
    if (typeof commerceApi().getAvailableGovernorates === "function") {
      const govs = commerceApi().getAvailableGovernorates();
      if (Array.isArray(govs) && govs.length) return govs;
    }
    const set = new Set();
    for (const c of getShippingCarriers()) {
      for (const br of c.branches || []) {
        const g = String(br.governorate || br.gov || br.city || "").trim();
        if (g) set.add(g);
      }
    }
    return Array.from(set);
  }

  function getCompaniesByGov(gov) {
    if (typeof commerceApi().getCompaniesForGovernorate === "function") {
      const res = commerceApi().getCompaniesForGovernorate(gov);
      if (Array.isArray(res) && res.length) return res;
    }
    const map = new Map();
    const target = String(gov || "").trim();
    for (const c of getShippingCarriers()) {
      const cname = c.name || c.company || "شركة شحن";
      const matched = (c.branches || []).filter(
        (br) => String(br.governorate || br.gov || br.city || "").trim() === target
      );
      if (matched.length) {
        map.set(cname, matched);
      }
    }
    return Array.from(map.entries()).map(([name, branches]) => ({ name, branches }));
  }

  function getWhatsAppNumber() {
    if (typeof appApi().getWhatsAppNumber === "function") {
      return appApi().getWhatsAppNumber();
    }
    return "963984869135";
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
  // UI Construction (Floating Trigger + Glassmorphic RTL Drawer)
  // -------------------------------------------------------------------------
  let els = {};

  function buildUI() {
    if (document.getElementById("af-ai-fab")) return;

    const fab = document.createElement("button");
    fab.id = "af-ai-fab";
    fab.className = "af-ai-fab";
    fab.type = "button";
    fab.setAttribute("aria-label", "فتح مستشار الساعات الذكي");
    fab.innerHTML = `
      <span class="af-ai-fab-glow" aria-hidden="true"></span>
      <svg class="af-ai-fab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>
        <path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z"/>
      </svg>
      <span class="af-ai-fab-label">مستشار الساعات</span>
    `;

    const drawer = document.createElement("aside");
    drawer.id = "af-ai-drawer";
    drawer.className = "af-ai-drawer";
    drawer.setAttribute("dir", "rtl");
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-label", "مستشار الساعات الذكي");
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML = `
      <div class="af-ai-header">
        <div class="af-ai-header-brand">
          <div class="af-ai-avatar" aria-hidden="true">✦</div>
          <div>
            <div class="af-ai-title">مستشار الساعات الذكي</div>
            <div class="af-ai-subtitle">ترشيح فوري • طلب موجه • تحقق شام كاش</div>
          </div>
        </div>
        <div class="af-ai-header-actions">
          <button type="button" id="af-ai-reset-btn" class="af-ai-icon-btn" title="محادثة جديدة" aria-label="محادثة جديدة">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="1 4 1 10 7 10"></polyline>
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
            </svg>
          </button>
          <button type="button" id="af-ai-close-btn" class="af-ai-icon-btn" title="إغلاق" aria-label="إغلاق">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>

      <div id="af-ai-messages" class="af-ai-messages"></div>

      <div id="af-ai-chips" class="af-ai-chips">
        ${QUICK_CHIPS.map((c) => `<button type="button" class="af-ai-chip" data-chip="${escHtml(c)}">${escHtml(c)}</button>`).join("")}
      </div>

      <form id="af-ai-form" class="af-ai-input-bar">
        <input
          id="af-ai-input"
          type="text"
          class="af-ai-input"
          placeholder="اسأل عن ساعة، سعر، عرض، أو اطلب مباشرة..."
          autocomplete="off"
          maxlength="600"
        />
        <button type="submit" id="af-ai-send-btn" class="af-ai-send-btn" aria-label="إرسال">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </form>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(drawer);

    els = {
      fab,
      drawer,
      messages: drawer.querySelector("#af-ai-messages"),
      chips: drawer.querySelector("#af-ai-chips"),
      form: drawer.querySelector("#af-ai-form"),
      input: drawer.querySelector("#af-ai-input"),
      sendBtn: drawer.querySelector("#af-ai-send-btn"),
      closeBtn: drawer.querySelector("#af-ai-close-btn"),
      resetBtn: drawer.querySelector("#af-ai-reset-btn"),
    };

    fab.addEventListener("click", () => toggleDrawer());
    els.closeBtn.addEventListener("click", () => closeDrawer());
    els.resetBtn.addEventListener("click", () => resetConversation());

    els.chips.addEventListener("click", (e) => {
      const btn = e.target.closest(".af-ai-chip");
      if (!btn) return;
      const text = btn.dataset.chip || btn.textContent.trim();
      if (text) sendMessage(text);
    });

    els.form.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = els.input.value.trim();
      if (!text || aiState.isSending) return;
      els.input.value = "";
      sendMessage(text);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && aiState.isOpen) closeDrawer();
    });

    renderWelcomeMessage();
  }

  function openDrawer() {
    aiState.isOpen = true;
    if (aiState.history.length === 0) renderWelcomeMessage();
    els.drawer.classList.add("open");
    els.drawer.setAttribute("aria-hidden", "false");
    els.fab.classList.add("is-hidden");
    if (typeof appApi().syncScrollLock === "function") appApi().syncScrollLock();
    setTimeout(() => els.input?.focus(), 220);
  }

  function closeDrawer() {
    aiState.isOpen = false;
    els.drawer.classList.remove("open");
    els.drawer.setAttribute("aria-hidden", "true");
    els.fab.classList.remove("is-hidden");
    if (aiState.autoRedirectTimer) {
      clearInterval(aiState.autoRedirectTimer);
      aiState.autoRedirectTimer = null;
    }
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

  const GUEST_PROFILE_KEY = "AF_AI_GUEST_PROFILE";

  function loadGuestProfile() {
    try {
      const raw = localStorage.getItem(GUEST_PROFILE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_e) {
      return {};
    }
  }

  function saveGuestProfile(patch) {
    try {
      const next = { ...loadGuestProfile(), ...patch };
      localStorage.setItem(GUEST_PROFILE_KEY, JSON.stringify(next));
      return next;
    } catch (_e) {
      return patch;
    }
  }

  function getCustomerProfilePayload() {
    const cust = typeof commerceApi().getCustomer === "function" ? commerceApi().getCustomer() : null;
    const guest = loadGuestProfile();
    if (cust && cust.fullName) {
      const firstName = String(cust.fullName).trim().split(/\s+/)[0] || cust.fullName;
      return {
        isLoggedIn: true,
        fullName: cust.fullName,
        firstName,
        preferredTitle: guest.preferredTitle || "",
      };
    }
    return {
      isLoggedIn: false,
      guestName: guest.guestName || "",
      preferredTitle: guest.preferredTitle || "",
    };
  }

  function renderWelcomeMessage() {
    els.messages.innerHTML = "";
    const prof = getCustomerProfilePayload();
    if (prof.isLoggedIn && prof.firstName) {
      const title = prof.preferredTitle || "أستاذ";
      appendBubble(
        "model",
        `مرحباً ${title} ${prof.firstName} ✦\nمعك مساعد شركة الفارس، كيف أخبارك اليوم؟ كيف فيني ساعدك؟`
      );
    } else if (prof.guestName) {
      const title = prof.preferredTitle || "أستاذي";
      appendBubble(
        "model",
        `أهلين ${title} ${prof.guestName} ✦\nمعك مساعد شركة الفارس، كيف فيني ساعدك اليوم؟`
      );
    } else {
      appendBubble(
        "model",
        "أهلاً وسهلاً فيك بشركة الفارس ✦\nمعك مساعدنا الذكي — كيف أخبارك اليوم؟ وكيف فيني ساعدك؟"
      );
    }
  }

  function resetConversation() {
    if (aiState.autoRedirectTimer) {
      clearInterval(aiState.autoRedirectTimer);
      aiState.autoRedirectTimer = null;
    }
    aiState.history = [];
    aiState.orderDraft = null;
    aiState.isSending = false;
    if (els.chips) els.chips.style.display = "flex";
    renderWelcomeMessage();
  }

  function dedupeReplyLoops(text) {
    const raw = String(text || "").trim();
    if (!raw) return "";
    const parts = raw.split(/(?<=[.،؛!؟\n])\s+/);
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
      if (norm.length >= 6 && seen.has(norm)) continue;
      if (norm.length >= 6) seen.add(norm);
      kept.push(cleanPart);
      if (kept.length >= 4) break;
    }
    let res = kept.join(" ").trim();
    if (res.length > 360) res = res.slice(0, 357).replace(/\s+\S*$/, "").trim();
    return res;
  }

  function cleanBotText(raw) {
    let t = String(raw || "");
    const m = t.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    if (m && m[1]) {
      t = m[1].replace(/\\n/g, "\n").replace(/\\"/g, '"');
    }
    t = t
      .replace(/["']?(?:productIds|action|suggestedProductId|extractedFields|guestName|guestTitle|shippingCompany|branchName|fullName|governorate|phone)\s*[:=][\s\S]*$/i, "")
      .replace(/<\/?assistant[\s\S]*$/i, "")
      .replace(/\/assistant[\s\S]*$/i, "")
      .replace(/<\|[\s\S]*$/i, "")
      .replace(/https?:\/\/\S+/gi, "")
      .replace(/www\.\S+/gi, "")
      .replace(/```[\s\S]*?```/g, "")
      .replace(/[{}\[\]`*#<>\\]/g, "")
      .replace(/\b(?:null|undefined|true|false|none|start_order|collect_details|ready_for_confirm|open_payment)\b/gi, "")
      .replace(/(?:,\s*[a-z0-9_-]{3,}){2,}/gi, "")
      .replace(/[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FFa-zA-Z0-9\s.,،؛؟!?:()\-–—$%✦•+@]/g, "")
      .replace(/(?:،\s*)?على راسي(?:\s+أستاذي|\s+آنستي)?(?:\s*،)?/g, "")
      .replace(/^[\s"':,،.\-]+|[\s"':,،\-]+$/g, "")
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    return dedupeReplyLoops(t);
  }

  function appendBubble(role, text) {
    const wrap = document.createElement("div");
    wrap.className = `af-ai-msg af-ai-msg-${role}`;
    const bubble = document.createElement("div");
    bubble.className = "af-ai-bubble";
    bubble.innerHTML = escHtml(text).replace(/\n/g, "<br>");
    wrap.appendChild(bubble);
    els.messages.appendChild(wrap);
    scrollToBottom();
    return wrap;
  }

  function appendTypingIndicator() {
    const wrap = document.createElement("div");
    wrap.className = "af-ai-msg af-ai-msg-model af-ai-typing-wrap";
    wrap.innerHTML = `
      <div class="af-ai-bubble af-ai-typing">
        <span></span><span></span><span></span>
      </div>
    `;
    els.messages.appendChild(wrap);
    scrollToBottom();
    return wrap;
  }

  // -------------------------------------------------------------------------
  // Live Product Cards Inside Chat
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
          <img src="${escHtml(item.image || "")}" alt="${escHtml(item.name)}" loading="lazy" />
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
            <button type="button" class="af-ai-btn-ghost" data-view-id="${escHtml(item.id)}">عرض التفاصيل</button>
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
        startGuidedOrder(item);
      });

      listEl.appendChild(card);
    }

    els.messages.appendChild(listEl);
    scrollToBottom();
  }

  // -------------------------------------------------------------------------
  // Conversational API Call (/api/chat)
  // -------------------------------------------------------------------------
  async function sendMessage(text) {
    if (aiState.isSending) return;
    aiState.isSending = true;
    els.sendBtn.disabled = true;
    if (els.chips) els.chips.style.display = "none";

    appendBubble("user", text);
    aiState.history.push({ role: "user", text });
    if (aiState.history.length > 16) {
      aiState.history = aiState.history.slice(-16);
    }

    const typingEl = appendTypingIndicator();

    try {
      const res = await fetch(`${AI_WORKER_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: aiState.history.slice(-6),
          customerProfile: getCustomerProfilePayload(),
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
        }),
      });

      const data = await res.json().catch(() => ({}));
      typingEl.remove();

      if (!res.ok) {
        appendBubble("model", data.error || "عذراً، تعذر الاتصال بالمستشار الذكي حالياً. يرجى المحاولة بعد لحظات.");
        return;
      }

      if (data.guestName || data.guestTitle) {
        const patch = {};
        if (data.guestName) patch.guestName = data.guestName;
        if (data.guestTitle) patch.preferredTitle = data.guestTitle;
        saveGuestProfile(patch);
      }

      const replyText = cleanBotText(data.reply) || "أهلين فيك ✦ كيف فيني ساعدك اليوم؟";
      appendBubble("model", replyText);
      aiState.history.push({ role: "model", text: replyText });

      if (Array.isArray(data.productIds) && data.productIds.length) {
        appendProductCards(data.productIds);
      }

      // Sync structured order intent & extracted fields
      handleOrderIntentFromAI(data);
    } catch (_err) {
      typingEl.remove();
      appendBubble("model", "تعذر الاتصال بخادم الذكاء الاصطناعي حالياً. يرجى التأكد من اتصالك والمحاولة مجدداً.");
    } finally {
      aiState.isSending = false;
      els.sendBtn.disabled = false;
      els.input?.focus();
    }
  }

  function getHonorificTitle() {
    const prof = getCustomerProfilePayload();
    return prof.preferredTitle || "أستاذي";
  }

  function renderQuickPaymentCard() {
    els.messages.querySelectorAll(".af-ai-active-step").forEach((el) => el.remove());
    const sc = getShamCashConfig();
    const cartCount = typeof commerceApi().getCartCount === "function" ? commerceApi().getCartCount() : 0;

    const card = document.createElement("div");
    card.className = "af-ai-order-card af-ai-confirm-card af-ai-active-step";
    card.innerHTML = `
      <div class="af-ai-confirm-title">طريقة الدفع الرسمية — الشام كاش ✦</div>
      <div class="af-ai-summary-rows">
        <div class="af-ai-summary-row"><span>اسم الحساب</span><strong>${escHtml(sc.name)}</strong></div>
        <div class="af-ai-summary-row"><span>سعر الصرف المعتمد</span><strong>1$ = ${getExchangeRate().toLocaleString("en-US")} ل.س</strong></div>
        <div class="af-ai-summary-row"><span>واتساب المتجر</span><strong dir="ltr">+${escHtml(getWhatsAppNumber())}</strong></div>
      </div>
      <div class="af-ai-confirm-actions" style="margin-top:10px;">
        ${
          cartCount > 0
            ? `<button type="button" id="af-ai-open-native-cart-pay" class="af-ai-btn-gold af-ai-btn-full">فتح واجهة الدفع لسلتك (${cartCount}) ✦</button>`
            : `<button type="button" id="af-ai-browse-for-pay" class="af-ai-btn-gold af-ai-btn-full">اختر ساعتك الآن لتجهيز الفاتورة ✦</button>`
        }
      </div>
    `;
    els.messages.appendChild(card);

    card.querySelector("#af-ai-open-native-cart-pay")?.addEventListener("click", () => {
      closeDrawer();
      if (typeof commerceApi().openCheckoutModal === "function") {
        commerceApi().openCheckoutModal();
      }
      toast(`نوّرتونا ${getHonorificTitle()} ✦ يمكنك إكمال الدفع من الواجهة النظامية`);
    });

    card.querySelector("#af-ai-browse-for-pay")?.addEventListener("click", () => {
      sendMessage("رشحلي أفضل الساعات المتوفرة");
    });

    scrollToBottom();
  }

  function renderInvoiceAndCheckoutCard() {
    const d = aiState.orderDraft;
    if (!d) return;

    els.messages.querySelectorAll(".af-ai-active-step").forEach((el) => el.remove());

    const rate = getExchangeRate();
    const totalUsd = d.unitPriceUsd * d.qty;
    const totalSyp = formatSyp(totalUsd);
    const sc = getShamCashConfig();

    const colorsHtml = d.availableColors.length
      ? `
        <div class="af-ai-field">
          <label>اللون المختار</label>
          <div class="af-ai-color-pills" id="af-ai-inv-colors">
            ${d.availableColors
              .map(
                (c) => `
              <button type="button" class="af-ai-color-pill ${c === d.color ? "active" : ""}" data-color="${escHtml(c)}">
                ${escHtml(c)}
              </button>`
              )
              .join("")}
          </div>
        </div>`
      : "";

    const card = document.createElement("div");
    card.className = "af-ai-order-card af-ai-confirm-card af-ai-active-step";
    card.innerHTML = `
      <div class="af-ai-card-head">
        <span class="af-ai-step-badge">فاتورة الطلب الرسمية ✦</span>
        <div class="af-ai-order-mini-prod">
          <img src="${escHtml(d.image)}" alt="${escHtml(d.name)}" />
          <div>
            <strong>${escHtml(d.name)}</strong>
            <div class="af-ai-muted">${escHtml(d.ref)} • ${escHtml(d.unitPriceLabel)}</div>
          </div>
        </div>
      </div>

      ${colorsHtml}

      <div class="af-ai-field-row">
        <div class="af-ai-field">
          <label>الكمية</label>
          <div class="af-ai-qty-stepper">
            <button type="button" id="af-ai-inv-minus" aria-label="إنقاص">−</button>
            <span id="af-ai-inv-qty">${d.qty}</span>
            <button type="button" id="af-ai-inv-plus" aria-label="زيادة">+</button>
          </div>
        </div>
        <div class="af-ai-field af-ai-live-total">
          <label>إجمالي الفاتورة</label>
          <div id="af-ai-inv-total"><strong>$${totalUsd.toLocaleString("en-US")}</strong><span>${escHtml(totalSyp)}</span></div>
        </div>
      </div>

      <div class="af-ai-summary-rows" style="margin-top:8px;">
        <div class="af-ai-summary-row"><span>سعر الصرف المعتمد</span><strong>1$ = ${rate.toLocaleString("en-US")} ل.س</strong></div>
        <div class="af-ai-summary-row"><span>حساب الشام كاش</span><strong>${escHtml(sc.name)}</strong></div>
      </div>

      <div class="af-ai-confirm-actions" style="margin-top:10px;">
        <button type="button" id="af-ai-open-native-checkout" class="af-ai-btn-gold af-ai-btn-full">
          فتح واجهة الدفع وإتمام الطلب ✦
        </button>
        <button type="button" id="af-ai-switch-wa-flow" class="af-ai-btn-ghost af-ai-btn-full">
          أو الطلب السريع عبر واتساب
        </button>
      </div>
    `;

    els.messages.appendChild(card);

    card.querySelectorAll(".af-ai-color-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        card.querySelectorAll(".af-ai-color-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        d.color = pill.dataset.color || d.color;
      });
    });

    const syncInvTotal = () => {
      const tUsd = d.unitPriceUsd * d.qty;
      const qEl = card.querySelector("#af-ai-inv-qty");
      const tEl = card.querySelector("#af-ai-inv-total");
      if (qEl) qEl.textContent = String(d.qty);
      if (tEl) tEl.innerHTML = `<strong>$${tUsd.toLocaleString("en-US")}</strong><span>${escHtml(formatSyp(tUsd))}</span>`;
    };

    card.querySelector("#af-ai-inv-minus")?.addEventListener("click", () => {
      if (d.qty > 1) {
        d.qty -= 1;
        syncInvTotal();
      }
    });
    card.querySelector("#af-ai-inv-plus")?.addEventListener("click", () => {
      if (d.qty < 20) {
        d.qty += 1;
        syncInvTotal();
      }
    });

    card.querySelector("#af-ai-open-native-checkout")?.addEventListener("click", () => {
      const title = getHonorificTitle();
      closeDrawer();
      if (typeof commerceApi().prepareCartFromAI === "function") {
        commerceApi().prepareCartFromAI([
          {
            productId: d.productId,
            colorName: d.color && d.color !== "اللون القياسي" ? d.color : "",
            qty: d.qty,
          },
        ]);
      } else if (typeof commerceApi().addProductToCart === "function") {
        commerceApi().addProductToCart(d.productId);
      }
      toast(`نوّرتونا ${title} ✦ تم تجهيز الفاتورة وفتح واجهة الدفع النظامية`);
    });

    card.querySelector("#af-ai-switch-wa-flow")?.addEventListener("click", () => {
      d.step = "collect";
      renderOrderCollectionCard();
    });

    scrollToBottom();
  }

  function fuzzyMatchText(a, b) {
    const norm = (s) => String(s || "").trim().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase();
    const na = norm(a);
    const nb = norm(b);
    if (!na || !nb) return false;
    return na === nb || na.includes(nb) || nb.includes(na);
  }

  function resolveFuzzyShipping(d) {
    const govs = getGovernorates();
    if (d.governorate) {
      const matchedGov = govs.find((g) => fuzzyMatchText(g, d.governorate));
      if (matchedGov) d.governorate = matchedGov;
    }
    if (d.governorate && d.shippingCompany) {
      const comps = getCompaniesByGov(d.governorate);
      const matchedComp = comps.find((c) => fuzzyMatchText(c.name, d.shippingCompany));
      if (matchedComp) {
        d.shippingCompany = matchedComp.name;
        if (d.branchName) {
          const matchedBr = matchedComp.branches.find((br) =>
            fuzzyMatchText(br.name || br.branch || br.address || "", d.branchName)
          );
          if (matchedBr) d.branchName = matchedBr.name || matchedBr.branch || matchedBr.address || d.branchName;
        }
      }
    }
  }

  function handleOrderIntentFromAI(data) {
    const action = data?.action || "none";
    const ef = data?.extractedFields || {};
    const suggested = data?.suggestedProductId ? findProductById(data.suggestedProductId) : null;

    if (action === "none" && !suggested) return;

    if (!aiState.orderDraft && suggested && action !== "none") {
      startGuidedOrder(suggested, ef, false);
      return;
    }

    if (aiState.orderDraft) {
      const d = aiState.orderDraft;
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
      return;
    }

    if (action === "open_payment" || action === "start_order") {
      renderQuickPaymentCard();
    }
  }

  // -------------------------------------------------------------------------
  // Guided Order Flow: Step 1-4 Collection Card
  // -------------------------------------------------------------------------
  function startGuidedOrder(item, prefill = {}, useInvoiceCard = false) {
    const cust = typeof commerceApi().getCustomer === "function" ? commerceApi().getCustomer() : null;
    const colors = getProductColors(item);
    const usd = extractUsd(item.price);

    aiState.orderDraft = {
      productId: item.id,
      ref: item.ref || item.id,
      name: item.name,
      nameEn: item.nameEn || "",
      image: item.image || "",
      unitPriceUsd: usd,
      unitPriceLabel: item.price || `$${usd}`,
      availableColors: colors,
      color: prefill.color || colors[0] || "اللون القياسي",
      qty: prefill.qty || 1,
      fullName: prefill.fullName || cust?.fullName || "",
      phone: prefill.phone || cust?.phone || "",
      governorate: prefill.governorate || cust?.governorate || "",
      shippingCompany: prefill.shippingCompany || "",
      branchName: prefill.branchName || "",
      notes: prefill.notes || "",
      step: "collect",
      verification: null,
      receiptUpload: null,
      allowMismatchProceed: false,
    };

    resolveFuzzyShipping(aiState.orderDraft);
    if (useInvoiceCard) {
      renderInvoiceAndCheckoutCard();
    } else {
      renderOrderCollectionCard();
    }
  }

  function isOrderDraftComplete(d) {
    return Boolean(
      d &&
        d.productId &&
        d.fullName.trim().length >= 2 &&
        d.phone.trim().length >= 7 &&
        d.governorate &&
        d.branchName
    );
  }

  function renderOrderCollectionCard() {
    const d = aiState.orderDraft;
    if (!d) return;

    // Remove previous active collection card so only one live form stays active
    els.messages.querySelectorAll(".af-ai-active-step").forEach((el) => el.remove());

    const govs = getGovernorates();
    const totalUsd = d.unitPriceUsd * d.qty;
    const totalSyp = formatSyp(totalUsd);

    const card = document.createElement("div");
    card.className = "af-ai-order-card af-ai-active-step";

    const colorsHtml = d.availableColors.length
      ? `
        <div class="af-ai-field">
          <label>اللون المختار</label>
          <div class="af-ai-color-pills" id="af-ai-color-pills">
            ${d.availableColors
              .map(
                (c) => `
              <button type="button" class="af-ai-color-pill ${c === d.color ? "active" : ""}" data-color="${escHtml(c)}">
                ${escHtml(c)}
              </button>`
              )
              .join("")}
          </div>
        </div>`
      : "";

    card.innerHTML = `
      <div class="af-ai-card-head">
        <span class="af-ai-step-badge">طلب موجه ✦</span>
        <div class="af-ai-order-mini-prod">
          <img src="${escHtml(d.image)}" alt="${escHtml(d.name)}" />
          <div>
            <strong>${escHtml(d.name)}</strong>
            <div class="af-ai-muted">${escHtml(d.ref)} • ${escHtml(d.unitPriceLabel)}</div>
          </div>
        </div>
      </div>

      ${colorsHtml}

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
          <label>الإجمالي التقديري</label>
          <div id="af-ai-calc-total"><strong>$${totalUsd.toLocaleString("en-US")}</strong><span>${escHtml(totalSyp)}</span></div>
        </div>
      </div>

      <div class="af-ai-field">
        <label for="af-ai-name">الاسم الكامل *</label>
        <input id="af-ai-name" type="text" class="af-ai-field-input" value="${escHtml(d.fullName)}" placeholder="مثال: محمد الأحمد" required />
      </div>

      <div class="af-ai-field">
        <label for="af-ai-phone">رقم الهاتف / واتساب *</label>
        <input id="af-ai-phone" type="tel" dir="ltr" class="af-ai-field-input" value="${escHtml(d.phone)}" placeholder="09xxxxxxxx" required />
      </div>

      <div class="af-ai-field">
        <label for="af-ai-gov">المحافظة *</label>
        <select id="af-ai-gov" class="af-ai-field-input">
          <option value="">اختر المحافظة...</option>
          ${govs.map((g) => `<option value="${escHtml(g)}" ${g === d.governorate ? "selected" : ""}>${escHtml(g)}</option>`).join("")}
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

      <div class="af-ai-field">
        <label for="af-ai-note">ملاحظة إضافية (تغليف هدية / توصيل — اختياري)</label>
        <input id="af-ai-note" type="text" class="af-ai-field-input" value="${escHtml(d.notes)}" placeholder="مثال: تغليف هدية فخم" />
      </div>

      <div id="af-ai-form-err" class="af-ai-err-inline" style="display:none;"></div>

      <button type="button" id="af-ai-to-confirm" class="af-ai-btn-gold af-ai-btn-full">
        مراجعة ملخص الطلب ✦
      </button>
    `;

    els.messages.appendChild(card);

    // Bind Color Pills
    card.querySelectorAll(".af-ai-color-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        card.querySelectorAll(".af-ai-color-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        d.color = pill.dataset.color || d.color;
      });
    });

    // Bind Qty Stepper
    const updateTotalsUI = () => {
      const tUsd = d.unitPriceUsd * d.qty;
      const valEl = card.querySelector("#af-ai-qty-val");
      const totEl = card.querySelector("#af-ai-calc-total");
      if (valEl) valEl.textContent = String(d.qty);
      if (totEl) {
        totEl.innerHTML = `<strong>$${tUsd.toLocaleString("en-US")}</strong><span>${escHtml(formatSyp(tUsd))}</span>`;
      }
    };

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

    // Bind Cascading Shipping Selectors
    const govSel = card.querySelector("#af-ai-gov");
    const compSel = card.querySelector("#af-ai-comp");
    const branchSel = card.querySelector("#af-ai-branch");

    function populateBranches(companies, selectedCompany, preselectBranch = "") {
      const compObj = companies.find((c) => c.name === selectedCompany);
      const branches = compObj ? compObj.branches : [];
      branchSel.innerHTML = `<option value="">اختر الفرع...</option>`;
      for (const br of branches) {
        const label = br.name || br.branch || br.address || "فرع";
        const opt = document.createElement("option");
        opt.value = label;
        opt.textContent = br.phone ? `${label} (${br.phone})` : label;
        if (label === preselectBranch) opt.selected = true;
        branchSel.appendChild(opt);
      }
      branchSel.disabled = !branches.length;
      if (branches.length === 1 && !preselectBranch) {
        branchSel.selectedIndex = 1;
        d.branchName = branchSel.value;
      }
    }

    function populateCompanies(selectedGov, preselectComp = "", preselectBranch = "") {
      const companies = selectedGov ? getCompaniesByGov(selectedGov) : [];
      compSel.innerHTML = `<option value="">اختر شركة الشحن...</option>`;
      for (const c of companies) {
        const opt = document.createElement("option");
        opt.value = c.name;
        opt.textContent = c.name;
        if (c.name === preselectComp) opt.selected = true;
        compSel.appendChild(opt);
      }
      compSel.disabled = !companies.length;
      branchSel.innerHTML = `<option value="">اختر شركة الشحن أولاً...</option>`;
      branchSel.disabled = true;

      if (preselectComp && companies.some((c) => c.name === preselectComp)) {
        populateBranches(companies, preselectComp, preselectBranch);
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
    });

    if (d.governorate) {
      populateCompanies(d.governorate, d.shippingCompany, d.branchName);
    }

    // Proceed to Mandatory Order Confirmation Gate
    card.querySelector("#af-ai-to-confirm")?.addEventListener("click", () => {
      d.fullName = card.querySelector("#af-ai-name").value.trim();
      d.phone = card.querySelector("#af-ai-phone").value.trim();
      d.governorate = govSel.value.trim();
      d.shippingCompany = compSel.value.trim();
      d.branchName = branchSel.value.trim();
      d.notes = card.querySelector("#af-ai-note").value.trim();

      const errEl = card.querySelector("#af-ai-form-err");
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
  // Step 4: Mandatory Order Confirmation Card (Gold-Bordered Gate)
  // -------------------------------------------------------------------------
  function renderOrderConfirmationCard() {
    const d = aiState.orderDraft;
    if (!d) return;

    els.messages.querySelectorAll(".af-ai-active-step").forEach((el) => el.remove());

    const totalUsd = d.unitPriceUsd * d.qty;
    const totalSyp = formatSyp(totalUsd);
    const rate = getExchangeRate();

    const card = document.createElement("div");
    card.className = "af-ai-order-card af-ai-confirm-card af-ai-active-step";
    card.innerHTML = `
      <div class="af-ai-confirm-title">ملخص وتأكيد الطلب ✦</div>
      <div class="af-ai-summary-rows">
        <div class="af-ai-summary-row"><span>الساعة</span><strong>${escHtml(d.name)} (${escHtml(d.ref)})</strong></div>
        <div class="af-ai-summary-row"><span>اللون</span><strong>${escHtml(d.color)}</strong></div>
        <div class="af-ai-summary-row"><span>الكمية</span><strong>${d.qty}</strong></div>
        <div class="af-ai-summary-row"><span>الإجمالي بالدولار</span><strong class="af-ai-gold-txt">$${totalUsd.toLocaleString("en-US")}</strong></div>
        <div class="af-ai-summary-row"><span>الإجمالي بالليرة السورية</span><strong class="af-ai-gold-txt">${escHtml(totalSyp)}</strong></div>
        <div class="af-ai-summary-row"><span>سعر الصرف المعتمد</span><strong>1$ = ${rate.toLocaleString("en-US")} ل.س</strong></div>
        <div class="af-ai-summary-row"><span>الاسم الكامل</span><strong>${escHtml(d.fullName)}</strong></div>
        <div class="af-ai-summary-row"><span>رقم الهاتف</span><strong dir="ltr">${escHtml(d.phone)}</strong></div>
        <div class="af-ai-summary-row"><span>الشحن</span><strong>${escHtml(d.governorate)} — ${escHtml(d.shippingCompany)} (${escHtml(d.branchName)})</strong></div>
        ${d.notes ? `<div class="af-ai-summary-row"><span>ملاحظة</span><strong>${escHtml(d.notes)}</strong></div>` : ""}
      </div>
      <div class="af-ai-confirm-actions">
        <button type="button" id="af-ai-confirm-pay" class="af-ai-btn-gold af-ai-btn-full">تأكيد الطلب والمتابعة للدفع ✦</button>
        <button type="button" id="af-ai-edit-order" class="af-ai-btn-ghost af-ai-btn-full">تعديل البيانات</button>
      </div>
    `;

    els.messages.appendChild(card);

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
  // Step 5: ShamCash Payment & Gemini Vision Receipt Verification
  // -------------------------------------------------------------------------
  function renderShamCashPaymentCard() {
    const d = aiState.orderDraft;
    if (!d) return;

    els.messages.querySelectorAll(".af-ai-active-step").forEach((el) => el.remove());

    const sc = getShamCashConfig();
    const totalUsd = d.unitPriceUsd * d.qty;
    const totalSypNum = Math.round(totalUsd * getExchangeRate());

    const card = document.createElement("div");
    card.className = "af-ai-order-card af-ai-verify-card af-ai-active-step";
    card.innerHTML = `
      <div class="af-ai-confirm-title">الدفع عبر الشام كاش والتحقق الذكي ✦</div>
      <div class="af-ai-sc-box">
        <div class="af-ai-sc-name">${escHtml(sc.name)}</div>
        <img src="${escHtml(sc.qrUrl)}" alt="ShamCash QR" class="af-ai-sc-qr" loading="lazy" />
        <button type="button" id="af-ai-copy-sc" class="af-ai-sc-pill" title="نسخ عنوان الشام كاش">
          <span>${escHtml(sc.address)}</span>
          <small>اضغط للنسخ</small>
        </button>
        <div class="af-ai-sc-due">
          المطلوب تحويله: <strong>$${totalUsd.toLocaleString("en-US")}</strong> أو <strong>${totalSypNum.toLocaleString("en-US")} ل.س</strong>
        </div>
      </div>

      <div id="af-ai-auth-gate" style="${typeof commerceApi().getCustomer === "function" && commerceApi().getCustomer() ? "display:none;" : ""}padding:10px 12px;border-radius:12px;background:rgba(212,175,55,0.12);border:1px solid rgba(212,175,55,0.45);margin-bottom:10px;text-align:center;">
        <div style="font-size:0.78rem;color:#F3E5AB;margin-bottom:8px;">
          لتسجيل طلبك رسمياً في <strong>«طلباتي»</strong> وإرساله للإدارة، سجّل دخولك أو أنشئ حساباً سريعاً أولاً:
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" id="af-ai-open-reg-btn" class="af-ai-btn-gold" style="flex:1;">إنشاء حساب / دخول ✦</button>
          <button type="button" id="af-ai-recheck-auth" class="af-ai-btn-ghost" style="flex:1;">تم الدخول ✓</button>
        </div>
      </div>

      <label class="af-ai-upload-zone" for="af-ai-receipt-input">
        <input id="af-ai-receipt-input" type="file" accept="image/jpeg,image/png,image/webp" />
        <span class="af-ai-upload-icon" aria-hidden="true">⬆</span>
        <span class="af-ai-upload-text">ارفق صورة إشعار الشام كاش لإرسال الطلب للإدارة</span>
        <small>JPG • PNG • WEBP (حد أقصى 5 MB)</small>
      </label>

      <div id="af-ai-verify-status" class="af-ai-verify-status" style="display:none;"></div>

      <button type="button" id="af-ai-back-confirm" class="af-ai-btn-ghost af-ai-btn-full" style="margin-top:8px;">
        العودة لملخص الطلب
      </button>
    `;

    els.messages.appendChild(card);

    card.querySelector("#af-ai-copy-sc")?.addEventListener("click", () => {
      if (typeof appApi().copyTextToClipboard === "function") {
        appApi().copyTextToClipboard(sc.address);
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(sc.address).catch(() => {});
      }
      toast("تم نسخ عنوان الشام كاش بنجاح ✦");
    });

    card.querySelector("#af-ai-open-reg-btn")?.addEventListener("click", () => {
      if (typeof commerceApi().openRegisterPrefilled === "function") {
        commerceApi().openRegisterPrefilled({
          fullName: d.fullName,
          phone: d.phone,
          governorate: d.governorate,
        });
      } else if (typeof commerceApi().openAuthModal === "function") {
        commerceApi().openAuthModal("register");
      }
    });

    card.querySelector("#af-ai-recheck-auth")?.addEventListener("click", () => {
      const cust = typeof commerceApi().getCustomer === "function" ? commerceApi().getCustomer() : null;
      const gate = card.querySelector("#af-ai-auth-gate");
      if (cust) {
        if (gate) gate.style.display = "none";
        toast(`أهلاً ${cust.fullName} ✦ ارفع إشعار الشام كاش الآن لإرسال طلبك`);
      } else {
        toast("يرجى إتمام تسجيل الدخول أولاً");
      }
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
      if (!ALLOWED_MIMES.has(mimeType)) {
        showVerifyBox(statusBox, "error", "نوع الملف غير مدعوم. يرجى اختيار صورة (JPG/PNG/WEBP) أو ملف PDF لإشعار الشام كاش.");
        return;
      }
      if (file.size > MAX_RECEIPT_BYTES) {
        showVerifyBox(statusBox, "error", "حجم الملف يتجاوز 5 ميغابايت. يرجى رفع صورة أصغر حجماً.");
        return;
      }

      // Animated verification state
      statusBox.style.display = "block";
      statusBox.className = "af-ai-verify-status is-loading";
      statusBox.innerHTML = `
        <div class="af-ai-spinner" aria-hidden="true"></div>
        <div>جاري التحقق من إشعار الشام كاش بالذكاء الاصطناعي...</div>
      `;
      scrollToBottom();

      try {
        const base64 = await readFileAsBase64(file);
        const res = await fetch(`${AI_WORKER_URL}/api/verify-receipt`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: base64,
            mimeType,
            expectedUsd: totalUsd,
            expectedSyp: totalSypNum,
            recipientName: sc.name,
          }),
        });

        const v = await res.json().catch(() => ({}));
        if (!res.ok) {
          showVerifyBox(statusBox, "error", v.error || "تعذر التحقق من الإشعار حالياً. يرجى المحاولة مجدداً.");
          return;
        }

        d.verification = v;

        // Case 1: INVALID or blurry/unreadable -> Block progression
        if (!v.isValidShamCash || v.isBlurryOrUnreadable) {
          const reason = v.reasonAr || "الصورة المرفوعة لا تبدو كإشعار تحويل شام كاش واضح وصالح.";
          showVerifyBox(
            statusBox,
            "error",
            `<strong>تعذر قبول الإشعار:</strong> ${escHtml(reason)}<br><small>يرجى التقاط لقطة شاشة واضحة وكاملة لإشعار الشام كاش وإعادة الرفع.</small>`
          );
          return;
        }

        // Case 2: VALID with amount mismatch warning -> Highlight & let user re-upload or proceed with mismatch note
        if (!v.amountMatchesOrder) {
          const extAmt = v.extractedAmount !== null && v.extractedAmount !== undefined
            ? `${Number(v.extractedAmount).toLocaleString("en-US")} ${v.extractedCurrency || ""}`
            : "غير واضح";
          statusBox.className = "af-ai-verify-status is-warning";
          statusBox.innerHTML = `
            <div class="af-ai-v-title">⚠ تم التعرف على إشعار شام كاش مع ملاحظة في المبلغ</div>
            <div class="af-ai-v-meta">
              <div>المبلغ المقروء في الإشعار: <strong>${escHtml(extAmt)}</strong></div>
              <div>إجمالي الطلب المطلوب: <strong>$${totalUsd.toLocaleString("en-US")} (${totalSypNum.toLocaleString("en-US")} ل.س)</strong></div>
              ${v.referenceNumber ? `<div>رقم المرجع: <strong dir="ltr">${escHtml(v.referenceNumber)}</strong></div>` : ""}
              <div class="af-ai-v-reason">${escHtml(v.reasonAr || "")}</div>
            </div>
            <div class="af-ai-v-warn-actions">
              <button type="button" id="af-ai-proceed-mismatch" class="af-ai-btn-gold">متابعة مع إرفاق ملاحظة للمراجعة ✦</button>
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

        // Case 3: VALID & amount matches -> Upload to Google Drive and unlock WhatsApp handoff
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

    const cust = typeof commerceApi().getCustomer === "function" ? commerceApi().getCustomer() : null;
    if (!cust) {
      showVerifyBox(
        statusBox,
        "warning",
        `<strong>تم التحقق من الإشعار ✓</strong> — لتسجيل الطلب رسمياً في حسابك وإرساله للإدارة، اضغط على زر «إنشاء حساب / دخول ✦» بالأعلى ثم أعد رفع الإشعار.`
      );
      return;
    }

    statusBox.className = "af-ai-verify-status is-loading";
    statusBox.innerHTML = `
      <div class="af-ai-spinner" aria-hidden="true"></div>
      <div>تم التحقق من الإشعار ✓ — جاري رفع الإيصال وتسجيل طلبك رسمياً للإدارة...</div>
    `;
    scrollToBottom();

    d.receiptUpload = null;
    if (typeof commerceApi().uploadReceiptToGoogleDrive === "function") {
      try {
        const uploaded = await commerceApi().uploadReceiptToGoogleDrive(file);
        d.receiptUpload = uploaded;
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
    const fullBranchLabel = d.shippingCompany ? `${d.shippingCompany} — ${d.branchName}` : d.branchName;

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

    els.messages.querySelectorAll(".af-ai-active-step").forEach((el) => el.remove());

    const order = d.officialOrder || {};
    const orderNum = order.orderNumber || "تم التسجيل";
    const totalUsd = d.unitPriceUsd * d.qty;
    const totalSyp = formatSyp(totalUsd);
    const title = getHonorificTitle();
    const waNumber = getWhatsAppNumber();
    const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(buildVerifiedWhatsAppMessage(d))}`;

    const card = document.createElement("div");
    card.className = "af-ai-order-card af-ai-wa-card af-ai-active-step";
    card.innerHTML = `
      <div class="af-ai-verified-badge">
        <span>✓</span>
        <span>تم تسجيل طلبك رسمياً وإرساله للإدارة</span>
      </div>

      <div style="text-align:center;margin:8px 0 10px;font-size:0.82rem;color:#F3E5AB;">
        نوّرتونا ${escHtml(title)} ✦ طلبك الآن بانتظار المراجعة وتقدر تتابعه لحظة بلحظة من «طلباتي».
      </div>

      <div class="af-ai-summary-rows">
        <div class="af-ai-summary-row"><span>رقم الطلب الرسمي</span><strong dir="ltr" class="af-ai-gold-txt">${escHtml(orderNum)}</strong></div>
        <div class="af-ai-summary-row"><span>الساعة</span><strong>${escHtml(d.name)} × ${d.qty}</strong></div>
        <div class="af-ai-summary-row"><span>الإجمالي</span><strong>$${totalUsd.toLocaleString("en-US")} (${escHtml(totalSyp)})</strong></div>
        <div class="af-ai-summary-row"><span>الشحن</span><strong>${escHtml(d.governorate)} — ${escHtml(d.shippingCompany)} (${escHtml(d.branchName)})</strong></div>
        ${
          d.receiptUpload?.url
            ? `<div class="af-ai-summary-row"><span>إشعار الشام كاش</span><a href="${escHtml(d.receiptUpload.url)}" target="_blank" rel="noopener noreferrer" class="af-ai-link">تم الحفظ والإرسال ↗</a></div>`
            : ""
        }
      </div>

      <div class="af-ai-confirm-actions" style="margin-top:10px;">
        <button type="button" id="af-ai-view-my-orders" class="af-ai-btn-gold af-ai-btn-full">
          عرض طلبي في «طلباتي» ✦
        </button>
        <a href="${escHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="af-ai-btn-ghost af-ai-btn-full" style="text-align:center;text-decoration:none;">
          نسخة اختيارية عبر واتساب
        </a>
      </div>
    `;

    els.messages.appendChild(card);
    scrollToBottom();
    toast(`تم تسجيل طلبك رقم ${orderNum} بنجاح ✦ نوّرتونا ${title}`);

    card.querySelector("#af-ai-view-my-orders")?.addEventListener("click", () => {
      closeDrawer();
      if (typeof commerceApi().openHubModal === "function") {
        commerceApi().openHubModal("orders");
      }
    });
  }

  function showVerifyBox(boxEl, type, htmlContent) {
    boxEl.style.display = "block";
    boxEl.className = `af-ai-verify-status is-${type}`;
    boxEl.innerHTML = htmlContent;
    scrollToBottom();
  }

  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || "");
        const idx = res.indexOf(",");
        resolve(idx !== -1 ? res.slice(idx + 1) : res);
      };
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });
  }

  // -------------------------------------------------------------------------
  // Step 6: Ready-to-Send WhatsApp Order Handoff
  // -------------------------------------------------------------------------
  function buildVerifiedWhatsAppMessage(d) {
    const rate = getExchangeRate();
    const totalUsd = d.unitPriceUsd * d.qty;
    const totalSyp = Math.round(totalUsd * rate);
    const v = d.verification || {};

    const extractedAmountStr =
      v.extractedAmount !== null && v.extractedAmount !== undefined
        ? `${Number(v.extractedAmount).toLocaleString("en-US")} ${v.extractedCurrency || ""}`.trim()
        : "غير محدد";

    const lines = [
      "السلام عليكم، طلب جديد من متجر شركة الفارس ✦",
      "",
      "⌚ تفاصيل الساعة:",
      `• الموديل: ${d.name}${d.nameEn ? ` (${d.nameEn})` : ""}`,
      `• المرجع (Ref): ${d.ref}`,
      `• اللون: ${d.color}`,
      `• الكمية: ${d.qty}`,
      `• سعر القطعة: $${d.unitPriceUsd.toLocaleString("en-US")}`,
      `• الإجمالي: $${totalUsd.toLocaleString("en-US")} (${totalSyp.toLocaleString("en-US")} ل.س بسعر صرف ${rate.toLocaleString("en-US")})`,
      "",
      "👤 بيانات العميل والشحن:",
      `• الاسم الكامل: ${d.fullName}`,
      `• رقم الهاتف: ${d.phone}`,
      `• المحافظة: ${d.governorate}`,
      `• شركة الشحن: ${d.shippingCompany}`,
      `• الفرع المعتمد: ${d.branchName}`,
    ];

    if (d.notes) {
      lines.push(`• ملاحظة العميل: ${d.notes}`);
    }

    lines.push(
      "",
      "💳 ملخص التحقق من إشعار الشام كاش:",
      d.allowMismatchProceed
        ? "• الحالة: تم التحقق المبدئي بالذكاء الاصطناعي (مع تنبيه فرق مبلغ للمراجعة ⚠)"
        : "• الحالة: تم التحقق المبدئي بالذكاء الاصطناعي ✓",
      `• المبلغ المستخرج: ${extractedAmountStr}`
    );

    if (v.referenceNumber) {
      lines.push(`• رقم المرجع / العملية: ${v.referenceNumber}`);
    }
    if (v.extractedDate) {
      lines.push(`• تاريخ التحويل: ${v.extractedDate}`);
    }
    if (d.receiptUpload?.url) {
      lines.push(`• رابط الإيصال الموثق: ${d.receiptUpload.url}`);
    } else {
      lines.push("• الإيصال: سيرفقه العميل مباشرة داخل هذه المحادثة.");
    }

    return lines.join("\n");
  }

  function renderWhatsAppHandoffCard() {
    const d = aiState.orderDraft;
    if (!d) return;

    els.messages.querySelectorAll(".af-ai-active-step").forEach((el) => el.remove());

    const v = d.verification || {};
    const waNumber = getWhatsAppNumber();
    const message = buildVerifiedWhatsAppMessage(d);
    const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;

    const extAmtStr =
      v.extractedAmount !== null && v.extractedAmount !== undefined
        ? `${Number(v.extractedAmount).toLocaleString("en-US")} ${v.extractedCurrency || ""}`.trim()
        : "—";

    const card = document.createElement("div");
    card.className = "af-ai-order-card af-ai-wa-card af-ai-active-step";
    card.innerHTML = `
      <div class="af-ai-verified-badge">
        <span>✓</span>
        <span>${d.allowMismatchProceed ? "تم التحقق المبدئي (مع ملاحظة للمراجعة)" : "تم التحقق من إشعار الشام كاش بنجاح"}</span>
      </div>

      <div class="af-ai-summary-rows">
        <div class="af-ai-summary-row"><span>المبلغ المستخرج</span><strong>${escHtml(extAmtStr)}</strong></div>
        ${v.referenceNumber ? `<div class="af-ai-summary-row"><span>رقم المرجع</span><strong dir="ltr">${escHtml(v.referenceNumber)}</strong></div>` : ""}
        ${v.extractedDate ? `<div class="af-ai-summary-row"><span>التاريخ</span><strong>${escHtml(v.extractedDate)}</strong></div>` : ""}
        ${
          d.receiptUpload?.url
            ? `<div class="af-ai-summary-row"><span>الإيصال الموثق</span><a href="${escHtml(d.receiptUpload.url)}" target="_blank" rel="noopener noreferrer" class="af-ai-link">عرض الرابط ↗</a></div>`
            : ""
        }
      </div>

      <a id="af-ai-wa-open-btn" href="${escHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="af-ai-btn-wa af-ai-btn-full">
        إرسال الطلب عبر واتساب الآن ✦
      </a>

      <div id="af-ai-wa-countdown" class="af-ai-wa-countdown">
        سيتم فتح واتساب تلقائياً خلال <strong id="af-ai-cd-sec">1.5</strong> ثانية...
        <button type="button" id="af-ai-cancel-cd" class="af-ai-link-btn">إلغاء الفتح التلقائي</button>
      </div>

      <div class="af-ai-wa-note">
        ملاحظة لطيفة: تم تضمين رابط الإيصال الموثق داخل رسالة الواتساب تلقائياً، ويمكنك أيضاً إرفاق لقطة شاشة الإشعار مباشرة داخل المحادثة إن أحببت.
      </div>
    `;

    els.messages.appendChild(card);
    scrollToBottom();

    // 1.5s auto-redirect with graceful popup-block fallback
    let cancelled = false;
    const cdBox = card.querySelector("#af-ai-wa-countdown");
    const cancelBtn = card.querySelector("#af-ai-cancel-cd");

    if (aiState.autoRedirectTimer) {
      clearTimeout(aiState.autoRedirectTimer);
    }

    cancelBtn?.addEventListener("click", () => {
      cancelled = true;
      if (aiState.autoRedirectTimer) clearTimeout(aiState.autoRedirectTimer);
      if (cdBox) cdBox.textContent = "اضغط على الزر أعلاه متى شئت لإرسال طلبك عبر واتساب.";
    });

    aiState.autoRedirectTimer = setTimeout(() => {
      if (cancelled) return;
      const win = window.open(waUrl, "_blank", "noopener,noreferrer");
      if (cdBox) {
        cdBox.textContent = win
          ? "تم فتح واتساب بنجاح — يمكنك الضغط على الزر أعلاه لإعادة الفتح."
          : "اضغط على زر «إرسال الطلب عبر واتساب الآن ✦» أعلاه لإتمام الإرسال.";
      }
    }, 1500);
  }

  // -------------------------------------------------------------------------
  // Bootstrap & Public Handle
  // -------------------------------------------------------------------------
  window.ALFARES_AI = {
    open: openDrawer,
    close: closeDrawer,
    startOrderForProduct: (productId) => {
      const item = findProductById(productId);
      openDrawer();
      if (item) startGuidedOrder(item);
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildUI);
  } else {
    buildUI();
  }
})();
