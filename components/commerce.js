import {
  AccountError,
  closeCustomerAccount,
  currentCustomer,
  openAccount,
  STAFF_DEMO,
} from "../lib/accounts";

export function mount(root, data) {
  const { products, categories, reviews, shipping, sampleOrders } = data;
  const $ = (s, el = root) => el.querySelector(s);
  const paths = {
    bag: '<path d="M5 8h14l2 13H3L5 8Z"/><path d="M9 10V6a3 3 0 1 1 6 0v4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    user: '<circle cx="12" cy="8" r="3.2"/><path d="M5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/>',
    heart:
      '<path d="M20.9 8.6c0 4.6-8.9 9.7-8.9 9.7S3.1 13.2 3.1 8.6a4.5 4.5 0 0 1 8.9-1 4.5 4.5 0 0 1 8.9 1Z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    headphones:
      '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="5" height="7" rx="2"/><rect x="16" y="13" width="5" height="7" rx="2"/>',
    home: '<path d="m3 10 9-7 9 7v10H3zM9 20v-6h6v6"/>',
    keyboard:
      '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h1m4 0h1m4 0h1M6 13h1m4 0h1m4 0h1m-8 3h6"/>',
    backpack:
      '<rect x="5" y="6" width="14" height="15" rx="4"/><path d="M9 6V5a3 3 0 1 1 6 0v1M5 14h14m-9 3h4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    spark:
      '<path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Zm7 0v4m-2-2h4"/>',
    star: '<path d="m12 2.5 3 6 6.6 1-4.8 4.7 1.1 6.6L12 17.6l-5.9 3.2 1.1-6.6L2.4 9.5l6.6-1Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    sliders:
      '<path d="M4 7h4m4 0h8M4 17h8m4 0h4"/><circle cx="10" cy="7" r="2"/><circle cx="14" cy="17" r="2"/>',
    compare:
      '<path d="M12 3v18m-5 0h10M4 7h16M6 7l-3 7h6L6 7Zm12 0-3 7h6l-3-7Z"/>',
    truck:
      '<path d="M2 5h13v12H2zm13 5h4l3 4v3h-7"/><circle cx="7" cy="18" r="2.5" fill="white"/><circle cx="18" cy="18" r="2.5" fill="white"/>',
    return: '<path d="M8 6 3 11l5 5M3 11h12a5 5 0 1 1 0 10h-4"/>',
    shield: '<path d="m12 3 8 3v6c0 3-3 7-8 9-5-2-8-6-8-9V6zM9 12l2 2 4-4"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    box: '<path d="m12 3 9 4v10l-9 4-9-4V7l9-4zm0 8 9-4m-9 4L3 7m9 4v10"/>',
  };
  const icon = (n) =>
    `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n] || ""}</svg>`;
  const esc = (s = "") =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const money = (n) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(n / 100);
  const date = (s) =>
    new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(s));
  const find = (id) => products.find((p) => p.id === id);
  const category = (id) =>
    categories.find((c) => c.id === id)?.name || "All products";
  const variant = (p, id) =>
    p.variants.find((v) => v.id === id) || p.variants[0];
  let serial = 0;
  function art(kind, c) {
    const id = `sm-art-${++serial}`,
      g = `url(#${id}-g)`,
      w = `url(#${id}-w)`,
      d = `url(#${id}-d)`,
      shadow = `url(#${id}-shadow)`;
    let shape = "";
    if (kind === "headphones")
      shape = `<ellipse cx="183" cy="236" rx="113" ry="16" fill="${shadow}"/><path d="M79 151C61 77 98 23 159 17c71-7 126 46 124 108l-4 36" fill="none" stroke="#10121c" stroke-width="26"/><path d="M79 149C66 75 102 29 160 24c67-6 117 41 115 101l-4 33" fill="none" stroke="${g}" stroke-width="23"/><path d="M84 114c5-51 38-82 79-86 50-4 88 24 103 61" fill="none" stroke="#bbbfec" stroke-opacity=".53" stroke-width="2"/><path d="M83 142C79 78 112 40 161 36c61-4 103 37 103 94" stroke="#090a12" stroke-width="10" fill="none"/><path d="M75 132l17 45m183-48-14 49" stroke="${w}" stroke-width="13" stroke-linecap="round"/><g transform="rotate(-16 96 185)"><rect x="66" y="139" width="67" height="99" rx="29" fill="#0f1020"/><rect x="76" y="143" width="61" height="92" rx="26" fill="${d}" stroke="#787d9a" stroke-opacity=".38"/><rect x="67" y="145" width="52" height="86" rx="24" fill="${g}" stroke="#9299bc" stroke-opacity=".4"/><path d="M77 169c4-13 9-16 19-17" stroke="white" stroke-opacity=".32" stroke-width="2" fill="none"/><circle cx="82" cy="206" r="2.5" fill="#b6b8f5"/></g><g transform="rotate(19 246 184)"><rect x="211" y="139" width="70" height="100" rx="30" fill="#10121d"/><rect x="209" y="142" width="59" height="94" rx="25" fill="${d}" stroke="#9093af" stroke-opacity=".45"/><rect x="230" y="143" width="54" height="90" rx="24" fill="${g}" stroke="#979ebd" stroke-opacity=".42"/><path d="M240 159c8-11 25-10 33 1" stroke="white" stroke-opacity=".36" stroke-width="2" fill="none"/><path d="M245 222h12" stroke="#0c101d" stroke-width="2" stroke-linecap="round"/></g>`;
    if (kind === "backpack")
      shape = `<ellipse cx="181" cy="225" rx="111" ry="19" fill="${shadow}"/><path d="M103 68c-36 36-33 96-24 133m169-128c25 31 32 81 22 127M146 59V48q0-13 16-13h26q14 0 14 14v10" fill="none" stroke="${d}" stroke-width="10" stroke-linecap="round"/><path d="M105 99q0-45 41-48h60q40 4 42 46l13 94q2 27-32 32h-99q-33-2-33-28Z" fill="${g}" stroke="#332b2d" stroke-opacity=".5" stroke-width="2"/><path d="M106 110q9-52 39-53h60q26 3 38 35l3 27q-61-16-140-3Z" fill="white" opacity=".16"/><path d="M107 116q60-14 139 1M113 118v14" fill="none" stroke="#302822" stroke-opacity=".7" stroke-width="3"/><path d="M123 151q2-10 14-12h74q13 2 16 15l5 38q1 13-15 15h-83q-15 0-14-15Z" fill="${g}" stroke="#396057" stroke-opacity=".35" stroke-width="2"/><path d="M127 155h95m-17 0v12" stroke="#322821" stroke-opacity=".65" stroke-width="3" stroke-linecap="round"/><rect x="162" y="84" width="31" height="17" rx="3" fill="#372e28" opacity=".8"/><path d="M168 93h18" stroke="#f2e0c3" stroke-width="1.5"/>`;
    if (kind === "keyboard") {
      let caps = "";
      for (let r = 0; r < 5; r++) {
        for (let k = 0; k < 14; k++) {
          if (r === 4 && k > 3 && k < 9) continue;
          caps += `<rect x="${49 + k * 18.4}" y="${76 + r * 19}" width="${r === 4 && k === 3 ? 107 : 15}" height="15" rx="3" fill="${k === 0 || k >= 12 || (r === 0 && k % 4 === 1) ? c : "#f3edf8"}" stroke="#352c50" stroke-opacity=".22"/><path d="M${53 + k * 18.4} ${82 + r * 19}h3" stroke="#403554" stroke-opacity=".48" stroke-linecap="round"/>`;
        }
      }
      shape = `<ellipse cx="177" cy="197" rx="145" ry="22" fill="${shadow}"/><g transform="rotate(-12 174 132) skewX(-5)"><rect x="38" y="67" width="281" height="112" rx="12" fill="${d}"/><rect x="38" y="63" width="281" height="111" rx="11" fill="${g}" stroke="#6c6388" stroke-width="1.5"/>${caps}<path d="M54 68h245" stroke="#fff" opacity=".5"/></g>`;
    }
    if (kind === "bottle")
      shape = `<ellipse cx="180" cy="225" rx="83" ry="15" fill="${shadow}"/><g transform="rotate(13 181 132)"><path d="M185 51c-2-25 24-30 30-9l2 11" fill="none" stroke="${d}" stroke-width="7"/><path d="M147 80q0-15 16-20h34q19 5 19 20l7 121q0 16-14 18h-59q-15-3-15-18Z" fill="${g}" stroke="#2d5143" stroke-opacity=".38" stroke-width="2"/><path d="M148 91h67m-78 108h85" stroke="#273b33" stroke-opacity=".24" stroke-width="2"/><path d="M151 96l-4 89" stroke="white" stroke-width="4" stroke-linecap="round" opacity=".24"/><rect x="148" y="47" width="67" height="31" rx="8" fill="${d}"/><path d="M153 56h55m-55 6h55" stroke="white" opacity=".21"/><path d="m168 165 10-12 12 12m-20 6h18" fill="none" stroke="#fff" stroke-opacity=".73" stroke-width="2" stroke-linecap="round"/></g>`;
    if (kind === "lamp")
      shape = `<ellipse cx="181" cy="219" rx="108" ry="15" fill="${shadow}"/><ellipse cx="183" cy="205" rx="77" ry="17" fill="${d}"/><ellipse cx="183" cy="202" rx="77" ry="14" fill="${g}"/><path d="M182 201v-96" stroke="${g}" stroke-width="18"/><ellipse cx="181" cy="119" rx="69" ry="16" fill="#ffe0a6"/><path d="M110 117c2-45 33-78 70-78 37 0 67 32 71 78-28 16-114 17-141 0Z" fill="${g}" stroke="#645146" stroke-opacity=".43" stroke-width="2"/><path d="M128 91c11-24 27-35 48-38" fill="none" stroke="#fff6db" stroke-linecap="round" stroke-width="3" opacity=".58"/><circle cx="218" cy="202" r="3" fill="#3b2921" opacity=".64"/>`;
    if (kind === "speaker") {
      let dots = "";
      for (let y = 87; y <= 171; y += 6)
        for (let x = 107; x <= 247; x += 6)
          dots += `<circle cx="${x}" cy="${y}" r="1.25" fill="${(x + y) % 12 ? "#1c1229" : "white"}" opacity=".28"/>`;
      shape = `<ellipse cx="178" cy="206" rx="103" ry="19" fill="${shadow}"/><g transform="rotate(-12 179 130)"><path d="M252 109q44-26 46-3t-40 34" stroke="${d}" fill="none" stroke-width="8"/><rect x="92" y="70" width="177" height="121" rx="29" fill="${d}"/><rect x="91" y="69" width="169" height="114" rx="28" fill="${g}" stroke="#422640" stroke-opacity=".4" stroke-width="2"/>${dots}<path d="M136 122h14m-7-7v14m62-7h14" stroke="white" stroke-opacity=".85" stroke-width="3" stroke-linecap="round"/><circle cx="175" cy="161" r="2.2" fill="#f5e7f1"/></g>`;
    }
    if (kind === "watch")
      shape = `<ellipse cx="182" cy="224" rx="88" ry="17" fill="${shadow}"/><g transform="rotate(-17 180 130)"><rect x="150" y="27" width="61" height="202" rx="22" fill="${g}" stroke="#20304d" stroke-opacity=".48" stroke-width="2"/><path d="M178 46h5m-5 13h5m-5 137h5m-5 13h5" stroke="#1a2132" opacity=".54" stroke-width="4" stroke-linecap="round"/><path d="M225 123h10v15h-10" fill="${w}"/><circle cx="180" cy="129" r="51" fill="${w}" stroke="#5b6274" stroke-width="2"/><circle cx="180" cy="129" r="44" fill="${d}" stroke="#1c2843" stroke-width="2"/><path d="M180 94v5m0 60v5m-35-35h5m60 0h5m-35 0 15-19m-15 19-16-12" fill="none" stroke="#e5edf4" stroke-width="2.5" stroke-linecap="round"/><circle cx="180" cy="129" r="3" fill="#f5d5a2"/></g>`;
    if (kind === "camera")
      shape = `<ellipse cx="178" cy="210" rx="115" ry="20" fill="${shadow}"/><g transform="rotate(-9 180 135)"><path d="M110 94V77h44l10 17m62 0V81h28v13" fill="${d}"/><rect x="76" y="94" width="210" height="105" rx="14" fill="${d}" stroke="#c2c6d1" stroke-width="2"/><path d="M78 114q0-18 14-18h178q14 0 14 18v16H78Z" fill="${g}"/><circle cx="187" cy="147" r="52" fill="${w}" stroke="#4b5262" stroke-width="2"/><circle cx="187" cy="147" r="41" fill="#272d41" stroke="#101626" stroke-width="5"/><circle cx="187" cy="147" r="30" fill="${d}" stroke="#7682a7" stroke-width="2"/><circle cx="180" cy="140" r="12" fill="#7182bd" opacity=".55"/><rect x="244" y="106" width="23" height="10" rx="3" fill="#e4e7ed"/><path d="M94 151v25" stroke="white" opacity=".28" stroke-width="3" stroke-linecap="round"/></g>`;
    return `<svg class="art" viewBox="0 0 360 252" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}-g" x2="1" y2="1"><stop stop-color="${c}"/><stop offset=".2" stop-color="${c}"/><stop offset=".51" stop-color="${c}"/><stop offset="1" stop-color="#141b29"/></linearGradient><linearGradient id="${id}-w" x2="1" y2="1"><stop stop-color="#dce2f1"/><stop offset=".48" stop-color="#777f97"/><stop offset="1" stop-color="#2d3346"/></linearGradient><linearGradient id="${id}-d"><stop stop-color="#151a2b"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="#171926"/></linearGradient><radialGradient id="${id}-shadow"><stop stop-color="#172237" stop-opacity=".36"/><stop offset="1" stop-color="#172237" stop-opacity="0"/></radialGradient></defs>${shape}</svg>`;
  }
  const key = "shopmate-commerce-demo-v1";
  const fresh = () => ({
    cart: [],
    saved: [],
    orders: sampleOrders.map((o) => ({ ...o })),
    inventory: {},
  });
  let db = fresh(),
    storageIssue = false;
  let customer = currentCustomer();
  let accountBusy = false;
  let mounted = true;

  function shoppingLists() {
    if (!customer) return db;
    db.customerLists ??= {};
    return (db.customerLists[customer.id] ??= { cart: [], saved: [] });
  }

  function canViewOrder(order) {
    return !order.demo && order.customerId === customer?.id;
  }

  function cleanCart(cart) {
    return cart.filter(
      (item) =>
        find(item?.product)?.variants.some(
          (option) => option.id === item.variant,
        ) &&
        Number.isInteger(item.qty) &&
        item.qty > 0,
    );
  }

  function readStore() {
    const raw = localStorage.getItem(key);
    if (raw === null) return fresh();
    const stored = JSON.parse(raw);
    if (
      !Array.isArray(stored?.cart) ||
      !Array.isArray(stored.saved) ||
      !Array.isArray(stored.orders) ||
      !stored.inventory ||
      typeof stored.inventory !== "object" ||
      Array.isArray(stored.inventory)
    ) {
      throw new Error("The saved store data is invalid.");
    }
    stored.cart = cleanCart(stored.cart);
    stored.customerLists = Object.fromEntries(
      Object.entries(stored.customerLists ?? {})
        .filter(
          ([, lists]) =>
            Array.isArray(lists?.cart) && Array.isArray(lists.saved),
        )
        .map(([id, lists]) => [
          id,
          { cart: cleanCart(lists.cart), saved: lists.saved },
        ]),
    );
    return stored;
  }

  try {
    db = readStore();
  } catch {
    storageIssue = true;
  }
  let route = "",
    cat = "all",
    q = "",
    sort = "featured",
    stockOnly = false,
    ceiling = 0,
    topRated = false,
    filters = false,
    collection = "all",
    compare = [],
    detail = { id: "", v: "", qty: 1, view: 0, tab: "specs" },
    dialog = "",
    orderId = "",
    shippingId = "standard",
    checkoutBusy = false,
    checkoutError = "",
    checkoutDraft = {},
    chat = [],
    toastTimer;
  const supportRequests = new AbortController();
  let supportMode = null;
  let chatPending = false;
  let chatDraft = "";
  let chatError = "";
  const stock = (p, v) => db.inventory[`${p.id}/${v.id}`] ?? v.stock;
  const persist = () => {
    try {
      localStorage.setItem(key, JSON.stringify(db));
    } catch {
      if (!storageIssue)
        notify(
          "Browser storage is unavailable. Changes last for this session only.",
        );
      storageIssue = true;
    }
  };
  const totalItems = () => shoppingLists().cart.reduce((n, i) => n + i.qty, 0);
  const subtotal = () =>
    shoppingLists().cart.reduce((n, i) => n + find(i.product).price * i.qty, 0);
  const method = () => shipping.find((s) => s.id === shippingId) || shipping[0];
  const orderTotal = (o) =>
    o.shipping + o.items.reduce((n, i) => n + i.qty * i.price, 0);
  const readRoute = () => location.hash.replace(/^#\/?/, "") || "shop";
  const active = (name) => route === name || route.startsWith(name + "/");
  const action = (name, txt, cls = "btn light", value = "", extra = "") =>
    `<button type="button" class="${cls}" data-act="${name}" data-value="${esc(value)}" ${extra}>${txt}</button>`;
  const iAction = (act, n, label, val = "", on = false, extra = "") =>
    action(
      act,
      icon(n),
      `icon-btn${on ? " on" : ""}`,
      val,
      `aria-label="${esc(label)}" title="${esc(label)}" ${extra}`,
    );
  const goButton = (r, label, cls = "text-btn") =>
    `<a href="#/${esc(r)}" class="${cls}" data-act="go" data-value="${esc(r)}">${label}</a>`;
  const brand = () =>
    goButton(
      "shop",
      `<span class="logo">${icon("bag")}</span><span>Shop<span>Mate</span></span>`,
      "brand",
    );
  function notify(text) {
    const toast = $("#sm-toast");
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.hidden = false;
    toast.textContent = text;
    toastTimer = setTimeout(() => {
      toast.hidden = true;
      toast.textContent = "";
    }, 3800);
  }
  root.classList.add("site");
  root.innerHTML = `<a class="skip btn" href="#shopmate-main">Skip to content</a><header id="sm-header"></header><main id="shopmate-main" class="main" tabindex="-1"></main><footer class="footer" id="sm-footer"></footer><div id="sm-compare"></div>${action("help", icon("spark") + " AI support", "btn support-launcher", "", 'aria-haspopup="dialog"')}<div id="sm-toast" role="status" aria-live="polite" class="toast" hidden></div><dialog class="modal" id="sm-dialog" aria-labelledby="sm-dialog-title"></dialog>`;
  const box = $("#sm-dialog");
  const main = $("#shopmate-main");
  const skip = $(".skip");
  function skipMain(e) {
    e.preventDefault();
    main.focus();
  }
  skip.addEventListener("click", skipMain);
  function header() {
    $("#sm-header").innerHTML =
      `<div class="announcement">US delivery <b>·</b> 30-day returns</div><div class="wrap head-row">${brand()}<form class="search" id="sm-search" role="search"><label class="sr" for="sm-query">Search products</label><input type="search" id="sm-query" name="q" value="${esc(q)}" placeholder="Search products, brands and more" autocomplete="off"><kbd aria-hidden="true">/</kbd><button type="submit" aria-label="Search">${icon("search")}</button><div class="suggest" id="sm-suggest" hidden></div></form><div class="flex head-actions">${goButton(customer ? "account" : "login", icon("user") + `<span class="nav-label">${customer ? "My account" : "Log in"}</span>`, "nav-link account-link")}${goButton("account/saved", icon("heart"), "nav-link").replace("href=", 'aria-label="Saved items" href=')}${action("cart", `${icon("bag")}<span class="nav-label">Cart</span><span class="bag-count">${totalItems()}</span>`, "nav-link", "", 'aria-label="Open cart, ' + totalItems() + ' items"')}</div></div><div class="nav-border"><nav class="wrap category-nav" aria-label="Shop categories">${categories.map((c) => action("category", (c.id === "all" ? icon(c.icon) : "") + (c.id === "all" ? "Shop all" : c.name), `nav-link${cat === c.id && active("shop") ? " on" : ""}`, c.id)).join("")}${action("collection", "New arrivals " + icon("arrow"), "nav-link", "new")}</nav></div>`;
  }
  $("#sm-footer").innerHTML = `<div class="wrap footer-details">
    <section>
      <h2>About ShopMate</h2>
      <p>ShopMate Commerce offers everyday essentials for home, work, and travel.</p>
    </section>
    <section>
      <h2>Contact</h2>
      <p>Email <a href="mailto:support@shopmate.demo">support@shopmate.demo</a></p>
      <p>Demo contact address</p>
    </section>
  </div>`;
  function setTray() {
    $("#sm-compare").innerHTML = compare.length
      ? `<div class="compare-tray"><strong>${compare.length}/3 to compare</strong>${action("compare-open", "Compare", "btn small", "", compare.length < 2 ? "disabled" : "")}${action("compare-clear", "Clear", "text-btn")}</div>`
      : "";
  }
  function matches(p, term) {
    return term
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .every((k) =>
        `${p.name} ${p.brand} ${category(p.category)} ${p.description}`
          .toLowerCase()
          .includes(k),
      );
  }
  function selection() {
    let visible = products.filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        matches(p, q) &&
        (!stockOnly || p.variants.some((v) => stock(p, v) > 0)) &&
        (!ceiling || p.price <= ceiling) &&
        (!topRated || p.rating >= 4.7) &&
        (collection !== "new" || p.badge === "New"),
    );
    if (sort === "price") visible.sort((a, b) => a.price - b.price);
    if (sort === "price-high") visible.sort((a, b) => b.price - a.price);
    if (sort === "rating")
      visible.sort(
        (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
      );
    if (sort === "popular")
      visible.sort((a, b) => b.reviewCount - a.reviewCount);
    return visible;
  }
  const rating = (p) =>
    `<span class="rating" aria-label="Rated ${p.rating} out of 5, ${p.reviewCount} ratings">${icon("star")}${p.rating}<small>(${p.reviewCount})</small></span>`;
  const productPhoto = (p, v) =>
    `<button type="button" class="product-photo" style="--tint:${p.tint}" data-act="go" data-value="item/${p.id}" aria-label="View ${esc(p.name)}">${art(p.art, v.color)}</button>`;
  const status = (s) =>
    `<span class="label ${s === "Delivered" ? "good" : s === "Cancelled" ? "warn" : ""}">${esc(s)}</span>`;
  const card = (p) => {
    const defaultV = p.variants.find((v) => stock(p, v) > 0) || p.variants[0];
    return `<article class="product"><div class="product-visual">${productPhoto(p, p.variants[0])}${p.badge ? `<span class="tag">${esc(p.badge)}</span>` : ""}${iAction("save", "heart", shoppingLists().saved.includes(p.id) ? "Remove from saved" : "Save " + p.name, p.id, shoppingLists().saved.includes(p.id), `aria-pressed="${shoppingLists().saved.includes(p.id)}"`)}</div><div class="product-info"><div class="eyebrow">${esc(p.brand)} · ${esc(category(p.category))}</div><h3>${action("go", esc(p.name), "", `item/${p.id}`)}</h3><div class="flex stretch"><span class="price">${money(p.price)}</span>${rating(p)}</div><div class="product-actions">${stock(p, defaultV) > 0 ? action("quick", icon("plus") + "Add to cart", "btn small", p.id) : action("go", "View details", "btn light small", `item/${p.id}`)}${iAction("compare-toggle", "compare", (compare.includes(p.id) ? "Remove from comparison: " : "Compare ") + p.name, p.id, compare.includes(p.id), `aria-pressed="${compare.includes(p.id)}"`)}</div></div></article>`;
  };
  const cards = (items) =>
    `<div class="products">${items.map(card).join("")}</div>`;
  const empty = (glyph, title, copy, cta) =>
    `<div class="panel empty"><div class="emblem">${icon(glyph)}</div><h2>${title}</h2><p>${copy}</p>${cta || ""}</div>`;
  const services = () =>
    `<div class="service-row"><div class="service">${icon("truck")}<div><strong>US delivery</strong><p>Standard and express options at checkout.</p></div></div><div class="service">${icon("return")}<div><strong>30-day returns</strong><p>For eligible items after delivery.</p></div></div><div class="service">${icon("shield")}<div><strong>Checkout preview</strong><p>No payment details needed.</p></div></div></div>`;
  function catalog() {
    const found = selection();
    return `<section class="catalog" id="catalog" aria-label="Product catalog"><div class="section-heading"><div class="eyebrow">THE SHOPMATE EDIT</div><h2 id="sm-catalog-title" tabindex="-1">${q ? `Results for “${esc(q)}”` : collection === "new" ? "New arrivals" : cat === "all" ? "Find your next favorite" : esc(category(cat))}</h2></div><div class="collection-bar" aria-label="Filter by category">${categories.map((c) => action("category", icon(c.icon) + esc(c.name), `chip${c.id === cat && collection === "all" ? " on" : ""}`, c.id, `aria-pressed="${c.id === cat && collection === "all"}"`)).join("")}</div><div class="toolbar"><div class="flex"><span class="result-count" role="status">${found.length} ${found.length === 1 ? "item" : "items"}</span>${action("filter-open", icon("sliders") + "Filters", "btn light small", "", `aria-expanded="${filters}"`)}${q || cat !== "all" || stockOnly || ceiling || topRated || collection !== "all" ? action("reset-filters", "Clear all", "text-btn accent") : ""}</div><label class="flex"><span class="sr">Sort products</span><select id="sm-sort" class="sort">${[
      ["featured", "Sort: Featured"],
      ["popular", "Best sellers"],
      ["price", "Price: Low to high"],
      ["price-high", "Price: High to low"],
      ["rating", "Top rated"],
    ]
      .map(
        ([k, t]) =>
          `<option value="${k}" ${sort === k ? "selected" : ""}>${t}</option>`,
      )
      .join("")}</select></label></div>${
      filters
        ? `<div class="filters-box"><label><input id="sm-stock" type="checkbox" ${stockOnly ? "checked" : ""}> In stock only</label><label><input id="sm-rated" type="checkbox" ${topRated ? "checked" : ""}> 4.7 stars and up</label><label>Maximum price <select id="sm-ceiling" class="sort">${[
            [0, "Any price"],
            [5000, "$50"],
            [7500, "$75"],
            [10000, "$100"],
          ]
            .map(
              ([n, t]) =>
                `<option value="${n}" ${n === ceiling ? "selected" : ""}>${t}</option>`,
            )
            .join("")}</select></label></div>`
        : ""
    }${found.length ? cards(found) : empty("search", "No products found", "Try another search or clear your filters.", action("reset-filters", "Reset filters", "btn"))}</section>`;
  }
  function shop() {
    return `<div class="wrap"><section class="hero-layout" aria-label="Featured collections"><div class="hero"><div class="hero-art" aria-hidden="true"><div class="orbit"></div><div class="hero-stars">✦</div>${art("headphones", "#3d415f")}<span class="photo-note">01 / CLOUDLINE STUDIO</span></div><div class="hero-copy"><div class="hero-label eyebrow">${icon("spark")} THE SOUND EDIT</div><h1>Good sound.<br>Great company.</h1><p>Find your focus with Cloudline Studio wireless headphones.</p>${goButton("item/cloudline", "Shop headphones " + icon("arrow"), "btn light")}</div></div><div class="hero-cards"><button class="tile peach" data-act="category" data-value="carry" type="button"><span class="eyebrow">THE COMMUTE EDIT</span><h2>Pack for every day</h2><span>Shop bags ${icon("arrow")}</span>${art("backpack", "#b08258")}</button><button class="tile lilac" data-act="category" data-value="desk" type="button"><span class="eyebrow">THE DESK EDIT</span><h2>Work in your element</h2><span>Shop desk gear ${icon("arrow")}</span>${art("keyboard", "#a999cb")}</button></div></section>${catalog()}${services()}</div>`;
  }
  const crumb = (...segments) =>
    `<nav class="crumb" aria-label="Breadcrumb">${goButton("shop", "Shop")}${segments.map((s) => icon("chev") + s).join("")}</nav>`;
  const quantity = (act, key, qty, max) =>
    `<div class="qty" role="group" aria-label="Quantity">${action(act, "−", "", key, 'aria-label="Decrease quantity" ' + (act === "detail-qty" && qty <= 1 ? "disabled" : ""))}<strong>${qty}</strong>${action(act, "+", "", key, 'aria-label="Increase quantity" ' + (qty >= max ? "disabled" : "") + ' data-plus="1"')}</div>`;
  function productDetail(p) {
    const v = variant(p, detail.v),
      max = stock(p, v),
      related = products
        .filter((x) => x.id !== p.id)
        .sort(
          (a, b) =>
            Number(b.category === p.category) -
            Number(a.category === p.category),
        )
        .slice(0, 4);
    return `<div class="wrap subpage">${crumb(action("category", esc(category(p.category)), "text-btn", p.category), `<span>${esc(p.name)}</span>`)}<div class="detail-grid"><div class="detail-media"><div class="photo${detail.view ? " zoom" : ""}" style="--tint:${p.tint}" role="img" aria-label="${esc(v.name + " " + p.name + (detail.view ? ", close-up" : ""))}">${art(p.art, v.color)}</div><div class="thumbs" aria-label="Gallery views">${[0, 1].map((i) => action("gallery", art(p.art, v.color), detail.view === i ? "on" : "", i, `style="--tint:${p.tint}" aria-pressed="${detail.view === i}" aria-label="${i ? "Close-up" : "Full view"}"`)).join("")}</div></div><div class="detail-copy"><div class="eyebrow">${esc(p.brand)} · ${esc(category(p.category))}</div><h1>${esc(p.name)}</h1>${rating(p)}<div class="price">${money(p.price)}</div><p class="muted">${esc(p.description)}</p><div><strong>Color:</strong> ${esc(v.name)}<div class="options">${p.variants.map((x) => action("variant", `<span aria-hidden="true" style="background:${x.color};width:13px;height:13px;border-radius:50%"></span>${esc(x.name)}`, `chip${x.id === v.id ? " on" : ""}`, x.id, `aria-pressed="${x.id === v.id}"`)).join("")}</div></div><div class="stock${max ? "" : " out"}">${max ? (max <= 5 ? `Only ${max} left in this color` : "In stock") : "Out of stock in this color"}</div><div class="detail-actions">${quantity("detail-qty", "", detail.qty, max)}${action("detail-add", icon("bag") + "Add to cart", "btn", "", max ? "" : "disabled")}${iAction("save", "heart", shoppingLists().saved.includes(p.id) ? "Remove from saved" : "Save " + p.name, p.id, shoppingLists().saved.includes(p.id), `aria-pressed="${shoppingLists().saved.includes(p.id)}"`)}${iAction("compare-toggle", "compare", "Compare " + p.name, p.id, compare.includes(p.id), `aria-pressed="${compare.includes(p.id)}"`)}</div><p class="notice">Ships within the US. Review delivery options and the full total at checkout.</p></div></div><section class="detail-info panel" aria-label="Product information"><div class="tabs">${[
      ["specs", "Specifications"],
      ["reviews", "Customer reviews"],
      ["shipping", "Shipping & returns"],
    ]
      .map(([id, t]) =>
        action(
          "product-tab",
          t,
          `chip${detail.tab === id ? " on" : ""}`,
          id,
          `aria-pressed="${detail.tab === id}"`,
        ),
      )
      .join("")}</div>${
      detail.tab === "reviews"
        ? reviews
            .filter((r) => r.product === p.id)
            .map(
              (r) =>
                `<article class="review"><strong>${esc(r.name)}</strong> <small>· ${r.stars}/5 stars · Sample review</small><p>${esc(r.text)}</p></article>`,
            )
            .join("")
        : detail.tab === "shipping"
          ? "<p>Choose Standard (3–5 business days) or Express (1–2 business days) at checkout. Eligible items can be returned within 30 days of delivery.</p>"
          : `<dl class="specs">${Object.entries(p.specs)
              .map(
                ([k, x]) => `<div><dt>${esc(k)}</dt><dd>${esc(x)}</dd></div>`,
              )
              .join("")}</dl>`
    }</section><section aria-label="Related products"><div class="section-heading"><div class="eyebrow">KEEP EXPLORING</div><h2>You might also like</h2></div>${cards(related)}</section></div>`;
  }
  function cartLines() {
    return shoppingLists()
      .cart.map((i) => {
        const p = find(i.product),
          v = variant(p, i.variant),
          k = `${p.id}/${v.id}`;
        return `<article class="cart-line">${productPhoto(p, v)}<div><h3>${esc(p.name)}</h3><p>${esc(v.name)}</p><div class="flex">${quantity("cart-qty", k, i.qty, stock(p, v))}${action("remove", "Remove", "text-btn", k, `aria-label="Remove ${esc(p.name)} ${esc(v.name)}"`)}</div>${i.qty > stock(p, v) ? '<p class="error">Not enough stock. Reduce quantity.</p>' : ""}</div><strong class="price">${money(p.price * i.qty)}</strong></article>`;
      })
      .join("");
  }
  function summary(isCheckout = false) {
    const ship = method().price;
    return `<aside class="summary panel"><h2>Order summary</h2>${
      isCheckout
        ? shoppingLists()
            .cart.map(
              (i) =>
                `<div class="order-line"><span>${esc(find(i.product).name)} · ×${i.qty}</span><span>${money(find(i.product).price * i.qty)}</span></div>`,
            )
            .join("")
        : ""
    }<dl><div><dt>Subtotal</dt><dd>${money(subtotal())}</dd></div><div><dt>${isCheckout ? "Shipping" : "Shipping estimate"}</dt><dd>${money(ship)}</dd></div><div class="total"><dt>${isCheckout ? "Total" : "Estimated total"}</dt><dd>${money(subtotal() + ship)}</dd></div></dl>${isCheckout ? "<p>No card is collected and no payment is processed.</p>" : `${goButton("checkout", "Continue to checkout " + icon("arrow"), "btn full")}<p>Shipping options are available at checkout.</p>`}</aside>`;
  }
  function cartPage() {
    return `<div class="wrap subpage">${crumb("<span>Cart</span>")}<div class="sub-head"><h1>Your cart</h1><p>${totalItems()} ${totalItems() === 1 ? "item" : "items"}</p></div>${shoppingLists().cart.length ? `<div class="split-grid"><section class="panel" aria-label="Cart items">${cartLines()}</section>${summary()}</div>` : empty("bag", "Your cart is empty", "Browse the shop to find something you like.", goButton("shop", "Explore products", "btn"))}</div>`;
  }
  const states =
    "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(
      " ",
    );
  function field(n, label, auto, opts = "") {
    return `<label class="field ${["email", "address"].includes(n) ? "wide" : ""}">${label}<input name="${n}" autocomplete="${auto}" value="${esc(checkoutDraft[n] || "")}" maxlength="150" required ${opts}></label>`;
  }
  function checkout() {
    return `<div class="wrap subpage">${crumb(goButton("cart", "Cart"), "<span>Checkout</span>")}<div class="sub-head"><h1>Checkout</h1><p>Place a test order. Nothing is charged or shipped.</p></div>${!shoppingLists().cart.length ? empty("bag", "Your cart is empty", "Add a product before starting checkout.", goButton("shop", "Back to shop", "btn")) : `<div class="split-grid checkout-grid"><form id="sm-checkout" class="panel form-section"><h2>Shipping details</h2><div class="form-fields">${field("email", "Email address", "email", 'type="email"')}${field("first", "First name", "given-name")}${field("last", "Last name", "family-name")}${field("address", "Street address", "street-address")}${field("city", "City", "address-level2")}<label class="field">State<select name="state" required autocomplete="address-level1"><option value="">Select state</option>${states.map((s) => `<option ${s === checkoutDraft.state ? "selected" : ""}>${s}</option>`).join("")}</select></label>${field("zip", "ZIP code", "postal-code", 'inputmode="numeric" pattern="[0-9]{5}(-[0-9]{4})?" title="Enter a 5-digit ZIP code or ZIP+4"')}<label class="field">Country<input value="United States" readonly></label></div><fieldset><legend>Delivery method</legend>${shipping.map((s) => `<label class="shipping-choice"><input type="radio" name="shipping" value="${s.id}" ${s.id === shippingId ? "checked" : ""}><span><strong>${esc(s.name)}</strong> <small>${esc(s.eta)}</small></span><b>${money(s.price)}</b></label>`).join("")}</fieldset><p class="notice">Use fictional contact and address details for this demo. These details are not saved.</p><p id="sm-checkout-error" class="notice error" role="alert" ${checkoutError ? "" : "hidden"}>${esc(checkoutError)}</p><button type="submit" class="btn full" ${checkoutBusy ? 'disabled aria-busy="true"' : ""}>${checkoutBusy ? "Placing demo order…" : "Place demo order " + icon("arrow")}</button></form><div id="sm-checkout-summary">${summary(true)}</div></div>`}</div>`;
  }
  function confirmed(id) {
    const o = db.orders.find((order) => order.id === id && canViewOrder(order));
    return `<div class="wrap subpage">${o ? `<section class="panel confirmation"><div class="emblem">${icon("check")}</div><div class="eyebrow">ORDER ${esc(o.id)}</div><h1>Demo order confirmed</h1><p>Your test order total is <strong>${money(orderTotal(o))}</strong>. No payment was collected, and no email or shipment was sent.</p><div class="flex">${customer ? goButton("account/orders", "View your orders", "btn") : ""}${goButton("shop", "Keep shopping", customer ? "btn light" : "btn")}</div></section>` : empty("box", "Order not found", "This order isn’t available in this browser.", goButton("account/orders", "View orders", "btn"))}</div>`;
  }
  const orderCard = (o) =>
    `<article class="order-card"><div><strong>${esc(o.id)}</strong><small>${date(o.date)}${o.demo ? " · Sample order" : ""}</small></div><div class="flex">${status(o.status)}<strong>${money(orderTotal(o))}</strong>${action("order", "View details", "btn light small", o.id)}</div></article>`;

  function accountSection(path) {
    const section = path.split("/")[1];
    return section === "orders" || section === "saved" ? "/" + section : "";
  }

  function login(signup) {
    const section = accountSection(route);
    const title = signup ? "Create an account" : "Log in";
    const switchLink = signup
      ? goButton("login" + section, "Log in")
      : goButton("signup" + section, "Create an account");
    return `<div class="wrap subpage">
      ${crumb(`<span>${title}</span>`)}
      <section class="panel customer-login" aria-labelledby="customer-login-title">
        <div class="sub-head">
          <h1 id="customer-login-title">${title}</h1>
          <p>${signup ? "Save your favorites and view your demo orders." : "Use your ShopMate email and password."}</p>
        </div>
        <form id="sm-customer-account" data-mode="${signup ? "signup" : "login"}">
          ${signup ? '<label class="field">Name<input name="name" autocomplete="name" maxlength="80" required></label>' : ""}
          <label class="field">Email address<input name="email" type="email" maxlength="254" autocomplete="username" required></label>
          <label class="field">Password<input name="password" type="password" autocomplete="${signup ? "new-password" : "current-password"}" ${signup ? 'minlength="8" aria-describedby="customer-password-hint"' : ""} maxlength="128" required></label>
          ${signup ? '<p id="customer-password-hint" class="muted">Use at least 8 characters.</p>' : ""}
          <p class="notice error" role="alert" hidden></p>
          <button class="btn full" type="submit">${title}</button>
        </form>
        <p>${signup ? "Already have an account?" : "New to ShopMate?"} ${switchLink}</p>
        ${
          signup
            ? ""
            : `<details class="demo-login-details">
          <summary>Demo admin credentials</summary>
          <dl><dt>Email</dt><dd>${esc(STAFF_DEMO.email)}</dd><dt>Password</dt><dd>${esc(STAFF_DEMO.password)}</dd></dl>
        </details>`
        }
        <p class="muted">Demo accounts are saved in this browser. Use test credentials.</p>
      </section>
    </div>`;
  }

  function transferGuestLists() {
    if (!db.cart.length && !db.saved.length) return;
    const lists = shoppingLists();
    for (const item of db.cart) {
      const product = find(item.product);
      const option = variant(product, item.variant);
      const existing = lists.cart.find(
        (line) =>
          line.product === item.product && line.variant === item.variant,
      );
      const quantity = Math.min(
        item.qty,
        stock(product, option) - (existing?.qty ?? 0),
      );
      if (quantity <= 0) continue;
      if (existing) existing.qty += quantity;
      else lists.cart.push({ ...item, qty: quantity });
    }
    lists.saved = [...new Set([...lists.saved, ...db.saved])];
    db.cart = [];
    db.saved = [];
    persist();
  }

  async function submitAccount(form, values) {
    if (accountBusy) return;
    const mode = form.dataset.mode === "signup" ? "signup" : "login";
    const button = form.querySelector('[type="submit"]');
    const error = form.querySelector('[role="alert"]');
    const next = "account" + accountSection(route);
    accountBusy = true;
    button.disabled = true;
    form.setAttribute("aria-busy", "true");
    error.hidden = true;
    try {
      const signedIn = await openAccount(
        mode,
        values.email,
        values.password,
        values.name,
      );
      if (!mounted) return;
      if (signedIn.role === "staff") {
        location.replace("/admin");
        return;
      }
      customer = signedIn.customer;
      transferGuestLists();
      if (root.contains(form)) go(next);
      else render();
    } catch (problem) {
      error.textContent =
        problem instanceof AccountError
          ? problem.message
          : "Account access is unavailable. Open the demo on localhost with browser storage enabled.";
      error.hidden = false;
    } finally {
      accountBusy = false;
      button.disabled = false;
      form.removeAttribute("aria-busy");
    }
  }

  function signOutCustomer() {
    try {
      closeCustomerAccount();
    } catch {
      notify("The browser could not end this session.");
      return;
    }
    customer = null;
    checkoutDraft = {};
    checkoutError = "";
    shippingId = "standard";
    go("login");
    notify("You’re logged out.");
  }

  function account() {
    const menu = route.split("/")[1] || "overview";
    const orders = db.orders.filter(
      (order) => order.customerId === customer.id,
    );
    const saved = products.filter((p) => shoppingLists().saved.includes(p.id));
    let content =
      menu === "saved"
        ? saved.length
          ? cards(saved)
          : empty(
              "heart",
              "No saved items",
              "Tap a heart on a product to save it here.",
              goButton("shop", "Explore products", "btn"),
            )
        : `<section class="panel account-content"><h2>${menu === "orders" ? "Order history" : "Recent orders"}</h2>${orders.length ? (menu === "orders" ? orders : orders.slice(0, 3)).map((o) => orderCard(o)).join("") : empty("box", "No orders yet", "Your orders will appear here.", goButton("shop", "Explore products", "btn"))}</section>`;
    return `<div class="wrap subpage">${crumb("<span>Account</span>")}<div class="sub-head account-heading"><div><h1>Your account</h1><p>${esc(customer.name)} · ${esc(customer.email)}</p></div>${action("customer-signout", "Log out", "btn light")}</div><nav class="tabs" aria-label="Account sections">${[
      ["overview", "Overview", "account"],
      ["orders", "Orders", "account/orders"],
      ["saved", "Saved items", "account/saved"],
    ]
      .map(([k, t, r]) => goButton(r, t, `chip${k === menu ? " on" : ""}`))
      .join(
        "",
      )}</nav>${menu === "overview" ? `<div class="kpis"><div class="panel kpi"><p>Orders</p><strong>${orders.length}</strong></div><div class="panel kpi"><p>Awaiting shipment</p><strong>${orders.filter((o) => o.status === "Confirmed" || o.status === "Processing").length}</strong></div><div class="panel kpi"><p>Saved items</p><strong>${saved.length}</strong></div></div>` : ""}${content}</div>`;
  }
  function render() {
    header();
    setTray();
    const [view, id] = route.split("/");
    const p = view === "item" ? find(id) : null;
    if (p && detail.id !== p.id)
      detail = {
        id: p.id,
        v: (p.variants.find((v) => stock(p, v) > 0) || p.variants[0]).id,
        qty: 1,
        view: 0,
        tab: "specs",
      };
    main.innerHTML =
      view === "shop"
        ? shop()
        : p
          ? productDetail(p)
          : view === "cart"
            ? cartPage()
            : view === "checkout"
              ? checkout()
              : view === "confirmed"
                ? confirmed(id)
                : view === "account"
                  ? account()
                  : view === "login" || view === "signup"
                    ? login(view === "signup")
                    : `<div class="wrap subpage">${empty("search", "Page not found", "This ShopMate page isn’t available.", goButton("shop", "Back to shop", "btn"))}</div>`;
    document.title = p
      ? p.name + " · ShopMate"
      : ({
          cart: "Cart",
          checkout: "Checkout",
          account: "Account",
          login: "Log in",
          signup: "Create an account",
          confirmed: "Order confirmed",
        }[view] || "Everyday finds, better by design") + " · ShopMate";
  }
  const stopDialog = () => {
    dialog = "";
    if (box.open) box.close();
  };

  function permittedRoute(path) {
    const view = path.split("/")[0];
    if (view === "account" && !customer) return "login" + accountSection(path);
    if ((view === "login" || view === "signup") && customer)
      return "account" + accountSection(path);
    return path;
  }

  function go(next, { catalogFocus = false } = {}) {
    if (next === "admin" || next.startsWith("admin/")) {
      location.replace("/admin");
      return;
    }
    const permitted = permittedRoute(next);
    if (permitted !== next && readRoute() === next) {
      history.replaceState(history.state, "", "#/" + permitted);
    }
    next = permitted;
    stopDialog();
    const changed = route !== next;
    route = next;
    if (readRoute() !== next) location.hash = `/${next}`;
    if (changed || catalogFocus) render();
    if (catalogFocus) {
      $("#sm-catalog-title")?.focus({ preventScroll: true });
      $("#catalog")?.scrollIntoView({ block: "start" });
    } else {
      window.scrollTo(0, 0);
      if (changed) main.focus({ preventScroll: true });
    }
  }
  const refreshPage = (act, value) => {
    render();
    if (act) {
      [...main.querySelectorAll("[data-act]")]
        .find((el) => el.dataset.act === act && el.dataset.value === value)
        ?.focus({ preventScroll: true });
    }
  };
  const orderSteps = ["Confirmed", "Processing", "Shipped", "Delivered"];
  const supportNotices = {
    checking: "Connecting to support…",
    demo: "The demo assistant can answer store FAQs. Messages stay in this browser.",
    invalid:
      "The ChatterMate.ai connection needs configuration. The local assistant can still answer store FAQs.",
    offline:
      "AI support is temporarily unavailable. The demo assistant can still answer store FAQs.",
    test: "ChatterMate.ai test mode returns sample replies. Use fictional details.",
    live: "Powered by ChatterMate.ai. Messages are sent to ChatterMate.ai. Keep payment and account details out of chat.",
  };
  const localSupportNotices = {
    not_configured:
      "AI support is currently off. This reply is from the local store assistant.",
    configuration_error:
      "AI support needs configuration. This reply is from the local store assistant.",
    provider_access:
      "ChatterMate.ai declined the request. This reply is from the local store assistant.",
    provider_unavailable:
      "ChatterMate.ai is unavailable. This reply is from the local store assistant.",
  };
  const chatBody = () =>
    `<p class="notice">${supportNotices[supportMode ?? "checking"]}</p><div class="chat-log" role="log" aria-live="polite"><div class="bubble">Ask about ShopMate products, shipping, or returns.</div>${chat
      .map(
        (m) =>
          `<div class="bubble${m.you ? " you" : ""}">${m.notice ? `<small class="chat-source">${esc(m.notice)}</small>` : ""}<p>${esc(m.text)}</p>${
            m.ids?.length
              ? `<div class="chat-picks">${m.ids
                  .map((id) => {
                    const p = find(id);
                    return goButton(
                      "item/" + id,
                      esc(p.name) + " · " + money(p.price),
                      "chip",
                    );
                  })
                  .join("")}</div>`
              : ""
          }</div>`,
      )
      .join(
        "",
      )}${chatPending ? '<div class="bubble">Waiting for ChatterMate.ai…</div>' : ""}</div>
      ${chatError ? `<p class="notice error" role="alert">${esc(chatError)}</p>` : ""}
      <div class="options">${["Headphones", "Travel gear under $75", "What is your return policy?"].map((t) => action("suggest-chat", t, "chip", t, chatPending || supportMode === "checking" ? "disabled" : "")).join("")}</div>
      <form class="chat-form" id="sm-chat">
        <label class="sr" for="sm-message">Ask support</label>
        <input id="sm-message" name="message" placeholder="Ask about the shop…" value="${esc(chatDraft)}" maxlength="250" ${chatPending || supportMode === "checking" ? "disabled" : ""} required>
        <button class="btn small" type="submit" ${chatPending || supportMode === "checking" ? "disabled" : ""}>Send</button>
      </form>`;

  function refreshChat(focusInput = false) {
    if (dialog !== "help" || !box.open) return;
    openDialog("help");
    const log = $(".chat-log", box);
    log.scrollTop = log.scrollHeight;
    if (focusInput) $("#sm-message", box)?.focus();
  }

  async function loadSupportMode() {
    if (supportMode !== null) return;
    supportMode = "checking";
    try {
      const result = await fetch("/api/support", {
        signal: supportRequests.signal,
      });
      if (!result.ok) throw new Error("Could not check support mode.");
      const { mode } = await result.json();
      supportMode = ["demo", "test", "live", "invalid"].includes(mode)
        ? mode
        : "offline";
    } catch {
      supportMode = "offline";
    }
    if (mounted) refreshChat();
  }

  function demoReply(message) {
    const s = message.toLowerCase();
    let answer;
    if (/return|refund/.test(s))
      answer = {
        text: "Eligible items can be returned within 30 days of delivery. This demo cannot create a real return or refund.",
      };
    else if (/ship|deliver|tracking/.test(s))
      answer = {
        text: "Standard US delivery is $6.00 (3–5 business days). Express is $14.00 (1–2 business days). Demo orders don’t ship.",
      };
    else {
      let cap = Number(
        s.match(/(?:under|below|up to|max)\s*\$?\s*(\d+(?:\.\d{1,2})?)/)?.[1] ||
          0,
      );
      let keywords = /headphone|noise.cancel/.test(s)
        ? ["headphones"]
        : /travel|backpack|carry|bags/.test(s)
          ? ["backpack"]
          : /desk|office|keyboard/.test(s)
            ? ["keyboard", "lamp"]
            : /outside|outdoor|bottle/.test(s)
              ? ["bottle", "watch"]
              : /speaker|music|tech/.test(s)
                ? ["headphones", "speaker"]
                : /camera|photo/.test(s)
                  ? ["camera"]
                  : [];
      let pool = products.filter(
        (p) =>
          (!keywords.length || keywords.includes(p.art)) &&
          (!cap || p.price <= cap * 100) &&
          p.variants.some((v) => stock(p, v) > 0),
      );
      answer =
        pool.length && (keywords.length || cap)
          ? {
              text: "Here are the in-stock matches from the ShopMate catalog:",
              ids: pool.slice(0, 3).map((p) => p.id),
            }
          : {
              text:
                keywords.length || cap
                  ? "No in-stock items match that request. Try a higher budget or a different category."
                  : "Try asking for headphones, a desk lamp, travel gear under $75, or our return policy.",
            };
    }
    return answer;
  }

  async function chatReply(raw) {
    const text = raw.trim().slice(0, 250);
    if (!text || chatPending || supportMode === "checking") return;
    chatError = "";
    chatDraft = "";
    chat.push({ you: true, text });
    if (supportMode !== "test" && supportMode !== "live") {
      chat.push(demoReply(text));
      chat = chat.slice(-20);
      refreshChat(true);
      return;
    }

    chatPending = true;
    refreshChat();
    try {
      const messages = chat.slice(-9).map((turn) => ({
        role: turn.you ? "user" : "assistant",
        content: turn.text,
      }));
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages }),
        signal: supportRequests.signal,
      });
      if (response.status === 429) {
        chatError =
          "AI support is busy. Try sending your message again in a minute.";
        return;
      }
      const result = await response.json();
      if (!response.ok && Object.hasOwn(localSupportNotices, result.code)) {
        chat.push({
          ...demoReply(text),
          notice: localSupportNotices[result.code],
        });
      } else if (
        response.ok &&
        typeof result.reply === "string" &&
        result.reply.trim()
      ) {
        chat.push({ text: result.reply });
      } else {
        throw new Error("No reply received.");
      }
      chat = chat.slice(-20);
    } catch {
      chatError = "AI support couldn’t reply. Try sending your message again.";
    } finally {
      chatPending = false;
      if (chatError) {
        chat.pop();
        chatDraft = text;
      }
      if (mounted) refreshChat(true);
    }
  }
  function openDialog(which) {
    dialog = which;
    let title = "",
      body = "";
    box.className =
      "modal" +
      (["cart", "help"].includes(which)
        ? " drawer"
        : which === "compare"
          ? " wide-modal"
          : "");
    if (which === "cart") {
      title = `Your cart (${totalItems()})`;
      body = shoppingLists().cart.length
        ? `<div class="cart-lines">${cartLines()}</div><div class="flex stretch" style="margin:16px 0"><strong>Subtotal</strong><strong class="price">${money(subtotal())}</strong></div><div class="detail-actions">${goButton("cart", "View cart", "btn light")}${goButton("checkout", "Checkout " + icon("arrow"), "btn")}</div>`
        : empty(
            "bag",
            "Your cart is empty",
            "Add something from the shop to get started.",
            action("close-dialog", "Continue shopping", "btn"),
          );
    }
    if (which === "help") {
      title = "AI customer support";
      void loadSupportMode();
      body = chatBody();
    }
    if (which === "policy") {
      title = "Shipping & returns";
      body = `<dl class="specs"><div><dt>Standard US shipping</dt><dd>$6.00 · 3–5 business days</dd></div><div><dt>Express US shipping</dt><dd>$14.00 · 1–2 business days</dd></div></dl><p style="margin-top:12px">Eligible items can be returned within 30 days after delivery. This is a store preview: payments, shipments, and returns are not processed.</p>`;
    }
    if (which === "compare") {
      const picks = compare.map(find).filter(Boolean);
      title = "Compare products";
      body = `<div class="table-shell"><table><thead><tr><th scope="col">Feature</th>${picks.map((p) => `<th scope="col">${goButton("item/" + p.id, esc(p.name))}</th>`).join("")}</tr></thead><tbody>${[
        ["Price", (p) => money(p.price)],
        ["Rating", (p) => `${p.rating}/5 (${p.reviewCount})`],
        ["Colors", (p) => p.variants.map((v) => esc(v.name)).join(", ")],
        [
          "Availability",
          (p) =>
            p.variants.some((v) => stock(p, v) > 0)
              ? "In stock"
              : "Out of stock",
        ],
        [
          "Key specs",
          (p) =>
            Object.entries(p.specs)
              .slice(0, 3)
              .map(([k, v]) => `${esc(k)}: ${esc(v)}`)
              .join("<br>"),
        ],
      ]
        .map(
          ([label, f]) =>
            `<tr><th scope="row">${label}</th>${picks.map((p) => `<td>${f(p)}</td>`).join("")}</tr>`,
        )
        .join("")}</tbody></table></div>`;
    }
    if (which === "order") {
      const o = db.orders.find(
        (order) => order.id === orderId && canViewOrder(order),
      );
      if (!o) return;
      const index = orderSteps.indexOf(o.status);
      title = o.id;
      body = `<div class="flex stretch">${status(o.status)}<small>${date(o.date)} · ${esc(o.method)} delivery</small></div>${o.items.map((i) => `<div class="order-line"><span>${esc(i.name)} · ${esc(i.option)} · ×${i.qty}</span><span>${money(i.price * i.qty)}</span></div>`).join("")}<div class="order-line"><strong>Total including shipping</strong><strong>${money(orderTotal(o))}</strong></div>${o.status !== "Cancelled" ? `<ol class="timeline" aria-label="Order progress">${orderSteps.map((s, i) => `<li class="${i <= index ? "done" : ""}" ${s === o.status ? 'aria-current="step"' : ""}>${i <= index ? "✓ " : ""}${s}</li>`).join("")}</ol>` : '<p class="notice">This demo order was cancelled.</p>'}<p class="notice">Payment and shipment changes are simulated.</p><div class="flex actions-wrap">${["Confirmed"].includes(o.status) ? action("cancel-ask", "Cancel order", "btn light", o.id) : ""}</div>`;
    }
    if (which === "cancel") {
      title = "Cancel this order?";
      body = `<p class="notice">Order ${esc(orderId)} will be marked cancelled and its units returned to demo inventory.</p><div class="flex actions-wrap">${action("order", "Keep order", "btn light", orderId)}${action("cancel-do", "Confirm cancellation", "btn", orderId)}</div>`;
    }
    box.innerHTML = `<div class="modal-head"><h2 id="sm-dialog-title">${esc(title)}</h2>${iAction("close-dialog", "close", "Close dialog")}</div><div class="modal-body">${body}</div>`;
    if (!box.open) {
      box.showModal();
    } else if (which !== "help") {
      $('[data-act="close-dialog"]', box)?.focus({ preventScroll: true });
    }
  }
  function add(p, v, qty) {
    const item = shoppingLists().cart.find(
      (i) => i.product === p.id && i.variant === v.id,
    );
    if ((item?.qty || 0) + qty > stock(p, v)) {
      notify("Not enough stock for that quantity.");
      return false;
    }
    if (item) item.qty += qty;
    else shoppingLists().cart.push({ product: p.id, variant: v.id, qty });
    persist();
    header();
    openDialog("cart");
    return true;
  }
  function routeChange() {
    const next = readRoute();
    if (next !== route) go(next);
  }

  function syncStore(event) {
    if (
      event.storageArea !== localStorage ||
      (event.key !== key && event.key !== null)
    )
      return;
    try {
      db = readStore();
      storageIssue = false;
    } catch {
      return;
    }
    if (active("login") || active("signup")) {
      header();
      return;
    }
    const checkoutForm = $("#sm-checkout");
    if (checkoutForm) {
      checkoutDraft = Object.fromEntries(new FormData(checkoutForm));
    }
    render();
    if (dialog === "cart") openDialog("cart");
    if (dialog === "order" || dialog === "cancel") {
      if (
        db.orders.some((order) => order.id === orderId && canViewOrder(order))
      )
        openDialog("order");
      else stopDialog();
    }
  }
  function dialogClose() {
    if (!box.open) dialog = "";
  }
  function click(e) {
    const el = e.target.closest("[data-act]");
    if (!el || !root.contains(el) || el.disabled) return;
    if (
      el.tagName === "A" &&
      (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
    )
      return;
    e.preventDefault();
    const a = el.dataset.act,
      v = el.dataset.value || "";
    const p = find(detail.id),
      delta = el.dataset.plus ? 1 : -1;
    if (a === "go") {
      go(v);
      return;
    }
    if (a === "customer-signout") {
      signOutCustomer();
      return;
    }

    if (a === "category" || a === "collection" || a === "reset-filters") {
      q = "";
      cat = a === "category" ? v : "all";
      collection = a === "collection" ? v : "all";
      stockOnly = false;
      ceiling = 0;
      topRated = false;
      sort = "featured";
      go("shop", { catalogFocus: true });
      return;
    }
    if (a === "filter-open") {
      filters = !filters;
      updateCatalog('[data-act="filter-open"]');
      return;
    }
    if (a === "cart") {
      openDialog("cart");
      return;
    }
    if (a === "help" || a === "policy") {
      openDialog(a);
      return;
    }
    if (a === "close-dialog") {
      stopDialog();
      return;
    }
    if (a === "quick") {
      const x = find(v);
      if (x) {
        const option = x.variants.find(
          (y) =>
            stock(x, y) >
            (shoppingLists().cart.find(
              (i) => i.product === x.id && i.variant === y.id,
            )?.qty || 0),
        );
        if (option) add(x, option, 1);
        else notify("All available units are already in your cart.");
      }
      return;
    }
    if (a === "save") {
      const lists = shoppingLists();
      const saved = lists.saved.includes(v);
      lists.saved = saved
        ? lists.saved.filter((id) => id !== v)
        : [...lists.saved, v];
      persist();
      refreshPage(a, v);
      notify(saved ? "Removed from saved items." : "Added to saved items.");
      return;
    }
    if (a === "compare-toggle") {
      if (compare.includes(v)) compare = compare.filter((id) => id !== v);
      else if (compare.length === 3) {
        notify("Compare up to 3 products. Remove one to add another.");
        return;
      } else compare.push(v);
      refreshPage(a, v);
      return;
    }
    if (a === "compare-clear") {
      compare = [];
      refreshPage();
      main.focus({ preventScroll: true });
      return;
    }
    if (a === "compare-open") {
      openDialog("compare");
      return;
    }
    if (a === "gallery") {
      detail.view = Number(v);
      refreshPage(a, v);
      return;
    }
    if (a === "variant" && p) {
      detail.v = v;
      detail.qty = 1;
      refreshPage(a, v);
      return;
    }
    if (a === "product-tab") {
      detail.tab = v;
      refreshPage(a, v);
      return;
    }
    if (a === "detail-qty" && p) {
      detail.qty = Math.max(
        1,
        Math.min(stock(p, variant(p, detail.v)), detail.qty + delta),
      );
      refreshPage();
      (
        main.querySelector(
          delta > 0
            ? '[data-act="detail-qty"][data-plus]'
            : '[data-act="detail-qty"]:not([data-plus])',
        ) || main
      ).focus({ preventScroll: true });
      return;
    }
    if (a === "detail-add" && p) {
      add(p, variant(p, detail.v), detail.qty);
      return;
    }
    if (a === "remove" || a === "cart-qty") {
      const i = shoppingLists().cart.find(
        (x) => `${x.product}/${x.variant}` === v,
      );
      if (!i) return;
      if (a === "remove" || i.qty + delta === 0)
        shoppingLists().cart = shoppingLists().cart.filter((x) => x !== i);
      else i.qty += delta;
      persist();
      refreshPage();
      if (dialog === "cart") openDialog("cart");
      return;
    }
    if (a === "suggest-chat") {
      chatReply(v);
      return;
    }
    if (a === "order") {
      orderId = v;
      openDialog(a);
      return;
    }
    if (a === "cancel-ask") {
      orderId = v;
      openDialog("cancel");
      return;
    }
    if (a === "cancel-do") {
      const order = db.orders.find(
        (item) => item.id === v && canViewOrder(item),
      );
      if (order?.status !== "Confirmed") return;
      if (!order.demo) {
        for (const item of order.items) {
          const product = find(item.product);
          const option = product?.variants.find(
            (variant) => variant.id === item.variant,
          );
          if (option) {
            db.inventory[`${product.id}/${option.id}`] =
              stock(product, option) + item.qty;
          }
        }
      }
      order.status = "Cancelled";
      persist();
      render();
      openDialog("order");
      notify("Order updated: cancelled.");
    }
  }
  function updateSearch(t) {
    const el = $("#sm-suggest");
    if (!el) return;
    const hits = t.trim()
      ? products.filter((p) => matches(p, t)).slice(0, 4)
      : [];
    el.hidden = !hits.length;
    el.innerHTML = hits
      .map((p) =>
        action(
          "go",
          esc(p.name) + ` <small>· ${money(p.price)}</small>`,
          "",
          `item/${p.id}`,
        ),
      )
      .join("");
  }
  function input(e) {
    if (e.target.id === "sm-query") updateSearch(e.target.value);
  }
  function change(e) {
    const x = e.target;
    if (x.id === "sm-sort") {
      sort = x.value;
      updateCatalog("#sm-sort");
    }
    if (x.id === "sm-ceiling") {
      ceiling = Number(x.value);
      updateCatalog("#sm-ceiling");
    }
    if (x.id === "sm-stock") {
      stockOnly = x.checked;
      updateCatalog("#sm-stock");
    }
    if (x.id === "sm-rated") {
      topRated = x.checked;
      updateCatalog("#sm-rated");
    }
    if (x.name === "shipping" && x.form?.id === "sm-checkout") {
      shippingId = x.value;
      $("#sm-checkout-summary").innerHTML = summary(true);
    }
  }
  function keys(e) {
    if (
      e.key === "/" &&
      !box.open &&
      !["INPUT", "TEXTAREA", "SELECT"].includes(
        document.activeElement?.tagName,
      ) &&
      !document.activeElement?.isContentEditable
    ) {
      e.preventDefault();
      $("#sm-query")?.focus();
    }
    if (e.key === "Escape") {
      const s = $("#sm-suggest");
      if (s) s.hidden = true;
    }
  }
  function blurSearch(e) {
    if (
      e.target.closest("#sm-search") &&
      !e.relatedTarget?.closest?.("#sm-search")
    ) {
      const s = $("#sm-suggest");
      if (s) s.hidden = true;
    }
  }
  let pendingTimer;
  function submit(e) {
    const form = e.target;
    if (!(form instanceof HTMLFormElement)) return;
    e.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    if (form.id === "sm-customer-account") {
      void submitAccount(form, values);
      return;
    }
    if (form.id === "sm-search") {
      q = String(values.q || "")
        .trim()
        .slice(0, 100);
      cat = "all";
      collection = "all";
      stockOnly = false;
      ceiling = 0;
      topRated = false;
      go("shop", { catalogFocus: true });
      return;
    }
    if (form.id === "sm-chat") {
      chatReply(String(values.message || ""));
      return;
    }
    if (
      form.id !== "sm-checkout" ||
      checkoutBusy ||
      !shoppingLists().cart.length
    )
      return;
    checkoutDraft = Object.fromEntries(
      Object.entries(values).map(([k, v]) => [k, String(v).trim()]),
    );
    shippingId = String(values.shipping || "standard");
    const err = (t) => {
      checkoutError = t;
      const x = $("#sm-checkout-error");
      if (x) {
        x.textContent = t;
        x.hidden = false;
      }
    };
    if (
      ["email", "first", "last", "address", "city", "state", "zip"].some(
        (k) => !checkoutDraft[k],
      )
    ) {
      err("Fill in every shipping field before placing your order.");
      return;
    }
    if (
      shoppingLists().cart.some((i) => {
        const x = find(i.product);
        return i.qty > stock(x, variant(x, i.variant));
      })
    ) {
      err(
        "A cart item is no longer available in that quantity. Return to the cart to update it.",
      );
      return;
    }
    checkoutError = "";
    checkoutBusy = true;
    const checkoutCustomerId = customer?.id;
    const submittedCart = JSON.stringify(shoppingLists().cart);
    const btn = form.querySelector('[type="submit"]');
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    btn.textContent = "Placing demo order…";
    $("#sm-checkout-error").hidden = true;
    pendingTimer = setTimeout(() => {
      checkoutBusy = false;
      if (!active("checkout")) return;
      if (
        customer?.id !== checkoutCustomerId ||
        JSON.stringify(shoppingLists().cart) !== submittedCart ||
        shoppingLists().cart.some((i) => {
          const x = find(i.product);
          return i.qty > stock(x, variant(x, i.variant));
        })
      ) {
        render();
        err("Your cart changed. Review it before trying again.");
        return;
      }
      const id =
        "SM-" +
        Math.max(
          10428,
          ...db.orders.map((o) => Number(o.id.split("-")[1]) || 0),
        ) +
        "";
      const number = "SM-" + (Number(id.slice(3)) + 1);
      const items = shoppingLists().cart.map((i) => {
        const x = find(i.product),
          y = variant(x, i.variant);
        db.inventory[`${x.id}/${y.id}`] = stock(x, y) - i.qty;
        return { ...i, name: x.name, option: y.name, price: x.price };
      });
      db.orders.unshift({
        id: number,
        date: new Date().toISOString(),
        status: "Confirmed",
        method: method().name,
        shipping: method().price,
        items,
        demo: false,
        customerId: checkoutCustomerId,
      });
      shoppingLists().cart = [];
      checkoutDraft = {};
      shippingId = "standard";
      persist();
      go("confirmed/" + number);
    }, 550);
  }
  root.addEventListener("click", click);
  root.addEventListener("input", input);
  root.addEventListener("change", change);
  root.addEventListener("submit", submit);
  root.addEventListener("focusout", blurSearch);
  box.addEventListener("close", dialogClose);
  window.addEventListener("hashchange", routeChange);
  window.addEventListener("storage", syncStore);
  document.addEventListener("keydown", keys);
  const requested = readRoute();
  route = permittedRoute(requested);
  if (route !== requested)
    history.replaceState(history.state, "", "#/" + route);
  if (active("admin")) go(route);
  else render();
  if (storageIssue) notify("Browser storage is unavailable or was reset.");
  return () => {
    mounted = false;
    supportRequests.abort();
    clearTimeout(pendingTimer);
    clearTimeout(toastTimer);
    root.removeEventListener("click", click);
    root.removeEventListener("input", input);
    root.removeEventListener("change", change);
    root.removeEventListener("submit", submit);
    root.removeEventListener("focusout", blurSearch);
    box.removeEventListener("close", dialogClose);
    window.removeEventListener("hashchange", routeChange);
    window.removeEventListener("storage", syncStore);
    document.removeEventListener("keydown", keys);
    skip.removeEventListener("click", skipMain);
    if (box.open) box.close();
    root.replaceChildren();
  };
}
