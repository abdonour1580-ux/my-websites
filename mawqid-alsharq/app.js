// ============================================================
// موقد الشرق — app.js (النسخة النهائية)
// الترتيب: أدوات مساعدة ← المنيو ← السلة ← الطلب على واتساب ← تشغيل الصفحة
// ============================================================
"use strict";

const CART_KEY = "mawqid-cart-v1";
const CUSTOMER_KEY = "mawqid-customer-v1";
const THEME_KEY = "mawqid-theme";
const MAX_QTY = 99;

let activeCategory = "all";
let searchQuery = "";
let cart = [];            // كل عنصر: { id, qty }
let lastFocus = null;     // آخر عنصر كان عليه الفوكس قبل فتح السلة
let toastTimer = null;

// ---------- أدوات مساعدة ----------
const $ = (id) => document.getElementById(id);
const money = (n) => `${n} ${RESTAURANT.currency}`;
const itemById = (id) => MENU.find((m) => m.id === id);
const qtyOf = (id) => (cart.find((c) => c.id === id) || {}).qty || 0;
const iconName = (catId) => (CATEGORIES.find((c) => c.id === catId) || {}).icon || "utensils";
// الأيقونات بتتسحب من المكتبة (sprite) اللي في index.html وبتاخد لون النص الحالي
const icon = (name, cls = "") => `<svg class="icon ${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

// بنهرّب النصوص قبل ما نحطها في innerHTML
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// توحيد الحروف العربية عشان البحث يتجاهل التشكيل والهمزات: أ/إ/آ=ا ، ة=ه ، ى=ي
function norm(s) {
  return String(s)
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

// التخزين في المتصفح: لو متعطل (وضع الخصوصية مثلًا) الموقع يفضل شغال
function store(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* تجاهل */ } }
function load(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
  catch (e) { return fallback; }
}

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

// ---------- 1) الأقسام ----------
function renderCategories() {
  const box = $("categories");
  box.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cat-btn";
    btn.dataset.cat = cat.id;
    btn.innerHTML = `${cat.icon ? icon(cat.icon) : ""}<span>${esc(cat.label)}</span>`;
    btn.addEventListener("click", () => { activeCategory = cat.id; syncCategories(); renderMenu(); });
    box.appendChild(btn);
  });
  syncCategories();
}
function syncCategories() {
  document.querySelectorAll(".cat-btn").forEach((btn) => {
    const on = btn.dataset.cat === activeCategory;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-pressed", String(on));
  });
}

// ---------- 2) المنيو ----------
function controlsHTML(id) {
  const q = qtyOf(id);
  if (!q) return `<button class="add-btn" type="button" data-act="add">${icon("plus")}<span>أضف</span></button>`;
  return `<div class="stepper" role="group" aria-label="الكمية">
    <button type="button" data-act="dec" aria-label="تقليل الكمية">${icon("minus")}</button>
    <output>${q}</output>
    <button type="button" data-act="inc" aria-label="زيادة الكمية">${icon("plus")}</button>
  </div>`;
}

function renderMenu() {
  const grid = $("menuGrid");
  const q = norm(searchQuery);
  const words = q ? q.split(" ") : [];

  const list = MENU.filter((item) => {
    const inCategory =
      activeCategory === "all" ||
      (activeCategory === "popular" ? item.popular : item.category === activeCategory);
    const inSearch = words.every((w) => item._hay.includes(w));
    return inCategory && inSearch;
  });

  $("resultsInfo").textContent = `عرض ${list.length} من ${MENU.length} صنف`;
  $("emptyState").hidden = list.length !== 0;
  grid.innerHTML = "";

  list.forEach((item) => {
    const card = document.createElement("article");
    card.className = "card";
    card.dataset.id = item.id;
    card.innerHTML = `
      <div class="card-media">
        <span class="media-fallback">${icon(iconName(item.category), "icon-xl")}</span>
        <img src="${esc(item.image)}" alt="${esc(item.name)}" loading="lazy" decoding="async">
      </div>
      <div class="card-body">
        ${item.popular ? `<span class="badge">${icon("flame")}<span>الأكثر طلبًا</span></span>` : ""}
        <h3>${esc(item.name)}</h3>
        <p>${esc(item.desc)}</p>
        <div class="card-foot">
          <span class="price">${money(item.price)}</span>
          <div class="controls">${controlsHTML(item.id)}</div>
        </div>
      </div>`;
    // لو الصورة فشلت: نخفيها وتظهر أيقونة القسم مكانها
    card.querySelector("img").addEventListener("error", () => card.classList.add("no-img"));
    grid.appendChild(card);
  });
}

function updateCardControls(id) {
  const card = document.querySelector(`.card[data-id="${id}"]`);
  if (card) card.querySelector(".controls").innerHTML = controlsHTML(id);
}
function refreshAllControls() {
  document.querySelectorAll(".card").forEach((c) => updateCardControls(Number(c.dataset.id)));
}

// ---------- 3) السلة ----------
function setQty(id, qty) {
  qty = Math.max(0, Math.min(MAX_QTY, qty));
  const i = cart.findIndex((c) => c.id === id);
  if (qty === 0) { if (i > -1) cart.splice(i, 1); }
  else if (i > -1) cart[i].qty = qty;
  else cart.push({ id, qty });
  store(CART_KEY, cart);
  renderCart();
  updateCardControls(id);
}

function handleQtyAction(id, act) {
  const q = qtyOf(id);
  if (act === "add" || act === "inc") setQty(id, q + 1);
  else if (act === "dec") setQty(id, q - 1);
  else if (act === "remove") setQty(id, 0);
  if (act === "add") toast(`تمت إضافة ${itemById(id).name}`);
}

// بنرجّع الفوكس بعد إعادة الرسم عشان مستخدم الكيبورد ميتوهش
function refocus(root, act, fallbacks) {
  const target =
    (root && root.querySelector(`[data-act="${act}"]`)) ||
    (root && root.querySelector('[data-act="inc"]')) ||
    (root && root.querySelector('[data-act="add"]')) ||
    fallbacks.map((s) => document.querySelector(s)).find(Boolean);
  if (target) target.focus();
}

// السلة المحفوظة ممكن تتبوّظ أو يتغير المنيو — بننضفها
function loadCart() {
  const raw = load(CART_KEY, []);
  cart = Array.isArray(raw)
    ? raw
        .filter((e) => e && itemById(e.id) && Number.isInteger(e.qty) && e.qty > 0)
        .map((e) => ({ id: e.id, qty: Math.min(e.qty, MAX_QTY) }))
    : [];
}

function renderCart() {
  const count = cart.reduce((s, c) => s + c.qty, 0);
  const total = cart.reduce((s, c) => s + itemById(c.id).price * c.qty, 0);

  $("cartCount").textContent = count;
  $("cartCount").classList.toggle("is-empty", count === 0);
  $("cartBtn").setAttribute("aria-label", count ? `فتح سلة الطلب، ${count} صنف` : "فتح سلة الطلب");
  $("cartTotal").textContent = money(total);
  $("barCount").textContent = count;
  $("barTotal").textContent = money(total);
  $("cartBar").classList.toggle("show", count > 0);
  document.body.classList.toggle("has-cart-bar", count > 0);
  $("whatsappBtn").disabled = count === 0;
  $("clearCart").disabled = count === 0;

  const box = $("cartItems");
  if (!cart.length) {
    box.innerHTML = `<p class="cart-empty">السلة فاضية — اختار من المنيو.</p>`;
    return;
  }
  box.innerHTML = cart.map((entry) => {
    const item = itemById(entry.id);
    const n = esc(item.name);
    return `<div class="cart-row" data-id="${item.id}">
      <span class="cart-name">${n}</span>
      <strong class="cart-line">${money(item.price * entry.qty)}</strong>
      <div class="stepper" role="group" aria-label="كمية ${n}">
        <button type="button" data-act="dec" aria-label="تقليل كمية ${n}">${icon("minus")}</button>
        <output>${entry.qty}</output>
        <button type="button" data-act="inc" aria-label="زيادة كمية ${n}">${icon("plus")}</button>
      </div>
      <button type="button" class="link-btn" data-act="remove" aria-label="حذف ${n} من السلة">${icon("trash")}<span>حذف</span></button>
    </div>`;
  }).join("");
}

function openCart() {
  const d = $("cartDrawer");
  lastFocus = document.activeElement;
  d.inert = false;
  d.classList.add("open");
  d.setAttribute("aria-hidden", "false");
  $("overlay").hidden = false;
  document.body.classList.add("no-scroll");
  $("closeCart").focus();
}
function closeCart() {
  const d = $("cartDrawer");
  d.classList.remove("open");
  d.setAttribute("aria-hidden", "true");
  d.inert = true;
  $("overlay").hidden = true;
  document.body.classList.remove("no-scroll");
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
const isCartOpen = () => $("cartDrawer").classList.contains("open");

// ---------- 4) بيانات العميل + الإرسال على واتساب ----------
const getOrderType = () => document.querySelector('input[name="orderType"]:checked').value;
function syncOrderType() { $("addressField").hidden = getOrderType() !== "delivery"; }

function loadCustomer() {
  const c = load(CUSTOMER_KEY, {});
  $("customerName").value = c.name || "";
  $("customerAddress").value = c.address || "";
  const type = c.type === "pickup" ? "pickup" : "delivery";
  document.querySelector(`input[name="orderType"][value="${type}"]`).checked = true;
  syncOrderType();
}
function saveCustomer() {
  store(CUSTOMER_KEY, { name: $("customerName").value.trim(), address: $("customerAddress").value.trim(), type: getOrderType() });
}

function showFormError(msg, fieldId) {
  const el = $("formError");
  el.textContent = msg;
  el.hidden = !msg;
  ["customerName", "customerAddress"].forEach((id) => $(id).removeAttribute("aria-invalid"));
  if (msg && fieldId) { $(fieldId).setAttribute("aria-invalid", "true"); $(fieldId).focus(); }
}

function sendWhatsApp(e) {
  e.preventDefault();
  if (!cart.length) { showFormError("السلة فاضية — ضيف صنف الأول."); return; }

  const name = $("customerName").value.trim();
  const type = getOrderType();
  const address = $("customerAddress").value.trim();
  const notes = $("customerNotes").value.trim();

  if (!name) { showFormError("اكتب اسمك عشان نعرف ننادي عليك.", "customerName"); return; }
  if (type === "delivery" && !address) { showFormError("اكتب العنوان بالتفصيل للتوصيل.", "customerAddress"); return; }
  showFormError("");
  saveCustomer();

  let total = 0;
  const lines = cart.map((entry) => {
    const item = itemById(entry.id);
    const line = item.price * entry.qty;
    total += line;
    return `• ${item.name} × ${entry.qty} = ${money(line)}`;
  });

  const parts = [`طلب جديد من ${RESTAURANT.name}`, "", `الاسم: ${name}`, `نوع الطلب: ${type === "delivery" ? "توصيل" : "استلام من المطعم"}`];
  if (type === "delivery") parts.push(`العنوان: ${address}`);
  parts.push("", "الأصناف:", ...lines, "", `الإجمالي: ${money(total)}`);
  if (notes) parts.push("", `ملاحظات: ${notes}`);

  const number = String(RESTAURANT.whatsappNumber).replace(/\D/g, "");
  const url = `https://wa.me/${number}?text=${encodeURIComponent(parts.join("\n"))}`;
  const w = window.open(url, "_blank");
  if (w) w.opener = null; else window.location.href = url; // لو المتصفح منع النافذة
  toast("اتفتح الواتساب — اضغط إرسال لتأكيد الطلب");
}

// ---------- 5) الوضع النهاري / المظلم ----------
// الاختيار الأولي بيتحدد في <head> قبل الرسم (عشان مايحصلش وميض)، وهنا بنبدّل ونحفظ.
const currentTheme = () => (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", t === "light" ? "#fbf6ea" : "#14110d");
  $("themeBtn").setAttribute("aria-pressed", String(t === "dark"));
}
function initTheme() {
  applyTheme(currentTheme());
  $("themeBtn").addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    applyTheme(next);
    store(THEME_KEY, next);
  });
  // لو المستخدم ما اختارش بنفسه، بنتابع إعداد الجهاز
  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const follow = (e) => { if (load(THEME_KEY, null) == null) applyTheme(e.matches ? "light" : "dark"); };
    if (mq.addEventListener) mq.addEventListener("change", follow);
  }
}

// ---------- 6) بيانات صاحب المعرض ----------
function initPortfolio() {
  const n = String(PORTFOLIO.whatsapp || "").replace(/\D/g, "");
  document.querySelectorAll("[data-portfolio-cta]").forEach((a) => {
    if (!n) { a.hidden = true; return; }
    a.href = `https://wa.me/${n}?text=${encodeURIComponent(PORTFOLIO.ctaMessage)}`;
    a.hidden = false;
  });
  if (!n) { const s = document.querySelector(".portfolio-cta"); if (s) s.hidden = true; }
  if (PORTFOLIO.ownerName) $("ownerCredit").textContent = ` • تصميم وتنفيذ: ${PORTFOLIO.ownerName}`;
}

// ---------- 7) ربط الأحداث ----------
function bindEvents() {
  $("searchInput").addEventListener("input", (e) => { searchQuery = e.target.value; renderMenu(); });
  $("resetFilters").addEventListener("click", () => {
    searchQuery = ""; activeCategory = "all"; $("searchInput").value = "";
    syncCategories(); renderMenu(); $("searchInput").focus();
  });

  $("menuGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    const card = btn && btn.closest(".card");
    if (!card) return;
    const id = Number(card.dataset.id), act = btn.dataset.act;
    handleQtyAction(id, act);
    refocus(document.querySelector(`.card[data-id="${id}"]`), act, []);
  });

  $("cartItems").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    const row = btn && btn.closest(".cart-row");
    if (!row) return;
    const id = Number(row.dataset.id), act = btn.dataset.act;
    handleQtyAction(id, act);
    refocus($("cartItems").querySelector(`.cart-row[data-id="${id}"]`), act, ["#cartItems [data-act]", "#closeCart"]);
  });

  $("cartBtn").addEventListener("click", openCart);
  $("cartBar").addEventListener("click", openCart);
  $("closeCart").addEventListener("click", closeCart);
  $("overlay").addEventListener("click", closeCart);
  $("clearCart").addEventListener("click", () => {
    cart = []; store(CART_KEY, cart); renderCart(); refreshAllControls(); $("closeCart").focus();
  });

  $("orderForm").addEventListener("submit", sendWhatsApp);
  document.querySelectorAll('input[name="orderType"]').forEach((r) => r.addEventListener("change", () => { syncOrderType(); saveCustomer(); }));
  ["customerName", "customerAddress"].forEach((id) => $(id).addEventListener("input", () => { saveCustomer(); showFormError(""); }));

  // Escape يقفل السلة + حبس الفوكس جوه السلة وهي مفتوحة
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isCartOpen()) closeCart(); });
  $("cartDrawer").addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = [...$("cartDrawer").querySelectorAll("button, input, textarea")].filter((el) => !el.disabled && el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // ظل للهيدر بعد النزول + تمييز القسم الحالي في النافبار
  const header = document.querySelector(".header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const links = {};
  document.querySelectorAll('.nav a[href^="#"]').forEach((a) => { links[a.getAttribute("href").slice(1)] = a; });
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting || !links[en.target.id]) return;
        Object.values(links).forEach((a) => a.removeAttribute("aria-current"));
        links[en.target.id].setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-40% 0px -50% 0px" });
    Object.keys(links).forEach((id) => { const el = $(id); if (el) io.observe(el); });
  }
}

// ---------- التشغيل الأول ----------
MENU.forEach((item) => { item._hay = norm(`${item.name} ${item.desc}`); });
loadCart();
renderCategories();
renderMenu();
renderCart();
loadCustomer();
initTheme();
initPortfolio();
bindEvents();
