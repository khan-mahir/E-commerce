"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  closeStaffAccount,
  hasStaffSession,
  LOGIN_PATH,
} from "../lib/accounts";
import { data } from "../lib/data";
import {
  addDemoPurchases,
  demoCustomers,
  demoCustomersById,
} from "../lib/demo-customers";
import type { CartItem, Order } from "../lib/types";

type Store = {
  cart: CartItem[];
  saved: string[];
  inventory: Record<string, number>;
  orders: Order[];
  demoCustomersLoaded?: boolean;
};

const STORAGE_KEY = "shopmate-commerce-demo-v1";
const steps: Order["status"][] = [
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
];
const { categories, products, sampleOrders } = data;
const navItems = [
  {
    id: "overview",
    label: "Overview",
    icon: "grid",
    description: "A clear view of what’s happening in your demo store.",
  },
  {
    id: "orders",
    label: "Orders",
    icon: "orders",
    description: "Review orders and move them through fulfillment.",
  },
  {
    id: "inventory",
    label: "Inventory",
    icon: "inventory",
    description: "Keep an eye on stock and update available units.",
  },
  {
    id: "customers",
    label: "Customers",
    icon: "customers",
    description: "Browse fictional customer records for this demo store.",
  },
] as const;
type PortalPage = (typeof navItems)[number]["id"];

const freshStore = (): Store => ({
  cart: [],
  saved: [],
  inventory: {},
  orders: sampleOrders,
});

const money = (cents: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
};

const orderTotal = (order: Order) =>
  order.shipping +
  order.items.reduce((total, item) => total + item.price * item.qty, 0);

function Icon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    box: (
      <>
        <path d="m12 3 9 4.5v9L12 21l-9-4.5v-9L12 3Z" />
        <path d="m3 7.5 9 4.5 9-4.5M12 12v9" />
      </>
    ),
    orders: (
      <>
        <rect x="4" y="4" width="16" height="17" rx="2" />
        <path d="M8 4V2m8 2V2M8 10h8M8 14h8M8 18h5" />
      </>
    ),
    inventory: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
        <circle cx="8" cy="7" r="2" />
        <circle cx="16" cy="12" r="2" />
        <circle cx="9" cy="17" r="2" />
      </>
    ),
    customers: (
      <>
        <circle cx="12" cy="8" r="3.2" />
        <path d="M5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2" />
      </>
    ),
    check: <path d="m5 12 5 5 9-10" />,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    back: <path d="M19 12H5m6-6-6 6 6 6" />,
    logout: (
      <>
        <path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m16 16 4 4" />
      </>
    ),
    alert: (
      <>
        <path d="M12 3 2.8 20h18.4L12 3Z" />
        <path d="M12 9v4m0 3h.01" />
      </>
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
    bag: (
      <>
        <path d="M5 8h14l2 13H3L5 8Z" />
        <path d="M9 10V6a3 3 0 0 1 6 0v4" />
      </>
    ),
  };

  return (
    <svg
      className="admin-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function Brand() {
  return (
    <div className="admin-brand">
      <span className="admin-brand-mark">
        <Icon name="bag" />
      </span>
      <span>
        Shop<span>Mate</span>
      </span>
    </div>
  );
}

function Status({ status }: { status: string }) {
  const style =
    status === "Delivered"
      ? "good"
      : status === "Cancelled"
        ? "cancelled"
        : status === "Shipped"
          ? "shipped"
          : "pending";

  return <span className={`admin-status ${style}`}> {status} </span>;
}

function loadStore(): Store {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return freshStore();

  const parsed = JSON.parse(raw);
  if (
    !parsed ||
    !Array.isArray(parsed.cart) ||
    !Array.isArray(parsed.saved) ||
    !Array.isArray(parsed.orders) ||
    parsed.orders.some(
      (order: Order | null) =>
        !order ||
        typeof order.id !== "string" ||
        typeof order.date !== "string" ||
        typeof order.method !== "string" ||
        !Number.isFinite(order.shipping) ||
        !Array.isArray(order.items) ||
        order.items.some(
          (item) =>
            !item ||
            typeof item.name !== "string" ||
            typeof item.option !== "string" ||
            !Number.isFinite(item.price) ||
            !Number.isInteger(item.qty),
        ),
    ) ||
    !parsed.inventory ||
    typeof parsed.inventory !== "object" ||
    Array.isArray(parsed.inventory) ||
    Object.values(parsed.inventory).some(
      (quantity) =>
        typeof quantity !== "number" ||
        !Number.isInteger(quantity) ||
        quantity < 0,
    )
  ) {
    throw new Error("The saved store data is invalid.");
  }
  return parsed as Store;
}

function withDemoPurchases(store: Store): Store {
  if (store.demoCustomersLoaded !== true) return store;
  const orders = addDemoPurchases(store.orders);
  return orders === store.orders ? store : { ...store, orders };
}

function orderCustomer(order: Order) {
  return order.customerId ? demoCustomersById.get(order.customerId) : undefined;
}

function OrderRows({
  orders,
  onView,
}: {
  orders: Order[];
  onView: (id: string) => void;
}) {
  if (!orders.length) {
    return (
      <div className="admin-empty">
        <span className="empty-icon">
          <Icon name="orders" />
        </span>
        <strong> No orders found </strong>
        <p>
          {" "}
          Try a different search or filter, or place a demo order in the shop.
        </p>
        <Link className="admin-button secondary" href="/">
          Go to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th scope="col"> Order </th>
            <th scope="col"> Date </th>
            <th scope="col"> Items </th>
            <th scope="col"> Status </th>
            <th scope="col"> Total </th>
            <th scope="col">
              <span className="admin-sr"> Details </span>
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>
                <strong>{order.id} </strong>
                {order.demo && (
                  <small>{orderCustomer(order)?.name ?? "Sample order"}</small>
                )}
              </td>
              <td> {formatDate(order.date)} </td>
              <td>
                {order.items.reduce((sum, item) => sum + item.qty, 0)} items
              </td>
              <td>
                <Status status={order.status} />
              </td>
              <td> {money(orderTotal(order))} </td>
              <td>
                <button
                  className="admin-text-button"
                  onClick={() => onView(order.id)}
                >
                  View <span className="admin-sr"> {order.id} </span>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminPortal() {
  const [ready, setReady] = useState(false);
  const [store, setStore] = useState<Store>(freshStore);
  const [page, setPage] = useState<PortalPage>("overview");
  const [storageError, setStorageError] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [orderFilter, setOrderFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});
  const orderDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!hasStaffSession()) {
      window.location.replace(LOGIN_PATH);
      return;
    }
    function restoreStore() {
      try {
        const saved = loadStore();
        const restored = withDemoPurchases(saved);
        setStore(restored);
        if (restored !== saved)
          localStorage.setItem(STORAGE_KEY, JSON.stringify(restored));
        setStorageError("");
      } catch {
        setStorageError(
          "Saved store data could not be loaded or updated. Check browser storage.",
        );
      }
    }
    restoreStore();
    setReady(true);

    const sync = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) restoreStore();
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const inventory = useMemo(
    () =>
      products.flatMap((product) =>
        product.variants.map((variant) => ({
          product,
          variant,
          category:
            categories.find((category) => category.id === product.category)
              ?.name ?? product.category,
          key: `${product.id}/${variant.id}`,
          quantity:
            store.inventory[`${product.id}/${variant.id}`] ?? variant.stock,
        })),
      ),
    [store.inventory],
  );

  const lowStock = inventory.filter((item) => item.quantity <= 5);
  const openOrders = store.orders.filter((order) =>
    ["Confirmed", "Processing"].includes(order.status),
  );
  const totalSales = store.orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((total, order) => total + orderTotal(order), 0);
  const currentOrder = store.orders.find((order) => order.id === selectedOrder);
  const currentOrderId = currentOrder?.id;
  const currentOrderCustomer = currentOrder && orderCustomer(currentOrder);

  useEffect(() => {
    const dialog = orderDialog.current;
    if (currentOrderId && dialog && !dialog.open) dialog.showModal();
    if (!currentOrderId && dialog?.open) dialog.close();
  }, [currentOrderId]);

  function saveStore(update: (latest: Store) => Store | null, success: string) {
    try {
      const latest = withDemoPurchases(loadStore());
      const next = update(latest);
      if (!next) {
        setStore(latest);
        setMessage(
          "The order changed in another tab. Review its current status.",
        );
        return false;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setStore(next);
      setStorageError("");
      setMessage(success);
      return true;
    } catch {
      setMessage("");
      setStorageError(
        "Changes could not be saved. Check your browser storage settings.",
      );
      return false;
    }
  }

  function signOut() {
    try {
      closeStaffAccount();
    } catch {
      setStorageError("The browser could not end this session.");
      return;
    }
    setReady(false);
    window.location.replace(LOGIN_PATH);
  }

  function updateOrder(id: string) {
    const order = store.orders.find((item) => item.id === id);
    if (!order) return;
    const step = steps.indexOf(order.status);
    const nextStatus = steps[step + 1];
    if (step < 0 || !nextStatus) return;

    saveStore((latest) => {
      if (latest.orders.find((item) => item.id === id)?.status !== order.status)
        return null;
      return {
        ...latest,
        orders: latest.orders.map((item) =>
          item.id === id ? { ...item, status: nextStatus } : item,
        ),
      };
    }, `${id} is now marked ${nextStatus.toLowerCase()}.`);
  }

  function updateStock(key: string, current: number) {
    const raw = stockDrafts[key] ?? String(current);
    if (!/^\d+$/.test(raw) || Number(raw) > 9999) {
      setMessage("Enter a whole number between 0 and 9,999.");
      return;
    }

    const saved = saveStore(
      (latest) => ({
        ...latest,
        inventory: { ...latest.inventory, [key]: Number(raw) },
      }),
      "Inventory updated in this browser.",
    );
    if (!saved) return;
    setStockDrafts((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  function navigate(next: typeof page) {
    setPage(next);
    setQuery("");
    setOrderFilter("All");
    setMessage("");
  }

  const demoCustomersLoaded = store.demoCustomersLoaded === true;
  const loadCustomersLabel = `Load ${demoCustomers.length} demo customers`;

  function openDemoCustomers() {
    navigate("customers");
    if (!demoCustomersLoaded) {
      saveStore(
        (latest) => withDemoPurchases({ ...latest, demoCustomersLoaded: true }),
        `Loaded ${demoCustomers.length} demo customers and their orders.`,
      );
    }
  }

  if (!ready) {
    return (
      <main className="admin-root admin-loading" aria-busy="true">
        <div className="admin-spinner" />
        <p>Loading ShopMate staff portal…</p>
      </main>
    );
  }

  const orderList = store.orders.filter((order) => {
    const match =
      `${order.id} ${orderCustomer(order)?.name ?? ""} ${order.items.map((item) => item.name).join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase());
    return match && (orderFilter === "All" || order.status === orderFilter);
  });

  const inventoryList = inventory.filter((item) =>
    `${item.product.name} ${item.category} ${item.variant.name}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  const activePage = navItems.find((item) => item.id === page) ?? navItems[0];
  const ordersById = new Map(store.orders.map((order) => [order.id, order]));

  return (
    <div className="admin-root admin-app">
      <aside className="admin-sidebar">
        <Brand />
        <div className="workspace-label">
          <span>SM </span>
          <div>
            <strong>ShopMate Commerce </strong>
            <small> Demo workspace </small>
          </div>
        </div>
        <div className="sidebar-caption"> WORKSPACE </div>
        <nav className="admin-nav" aria-label="Staff navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? "active" : ""}
              onClick={() => navigate(item.id)}
              aria-current={page === item.id ? "page" : undefined}
            >
              <Icon name={item.icon} />
              {item.label}
              {item.id === "orders" && openOrders.length > 0 && (
                <span className="nav-count"> {openOrders.length} </span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link href="/" className="sidebar-link">
            <Icon name="back" /> Back to shop
          </Link>
          <button className="sidebar-link" onClick={signOut}>
            <Icon name="logout" /> Sign out
          </button>
          <div className="staff-profile">
            <span>SM </span>
            <div>
              <strong>Demo staff </strong>
              <small> Store manager </small>
            </div>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <span>
            ShopMate <span className="topbar-slash"> /</span>{" "}
            <strong>{activePage.label}</strong>
          </span>
          <div className="topbar-actions">
            <span className="demo-badge"> DEMO STORE </span>
            <Link href="/" className="admin-button secondary compact">
              View shop <Icon name="arrow" />
            </Link>
            <button className="mobile-signout" onClick={signOut}>
              Sign out
            </button>
          </div>
        </header>

        <main className="admin-content">
          <div className="admin-page-heading">
            <div>
              <div className="admin-eyebrow"> SHOPMATE OPERATIONS </div>
              <h1>
                {page === "overview"
                  ? "Your store, at a glance."
                  : activePage.label}
              </h1>
              <p className="admin-muted">{activePage.description}</p>
            </div>
            {page === "overview" && (
              <div className="admin-heading-actions">
                <button
                  className="admin-button secondary"
                  onClick={() => navigate("orders")}
                >
                  Manage orders <Icon name="arrow" />
                </button>
                <button
                  className="admin-button primary"
                  onClick={openDemoCustomers}
                >
                  {demoCustomersLoaded
                    ? "View demo customers"
                    : loadCustomersLabel}
                </button>
              </div>
            )}
          </div>

          {storageError && (
            <div className="admin-banner error-banner" role="alert">
              <Icon name="alert" /> {storageError}
            </div>
          )}
          {message && (
            <div className="admin-banner success-banner" role="status">
              <Icon name="check" /> {message}
              <button
                onClick={() => setMessage("")}
                aria-label="Dismiss message"
              >
                <Icon name="close" />
              </button>
            </div>
          )}

          {page === "overview" && (
            <>
              <section className="metric-grid" aria-label="Store metrics">
                <div className="metric-card">
                  <div className="metric-top">
                    <span>Order total </span>
                    <span className="metric-icon">
                      <Icon name="orders" />
                    </span>
                  </div>
                  <strong> {money(totalSales)} </strong>
                  <small>All non-cancelled demo orders</small>
                </div>
                <div className="metric-card">
                  <div className="metric-top">
                    <span>Orders to fulfill </span>
                    <span className="metric-icon">
                      <Icon name="box" />
                    </span>
                  </div>
                  <strong> {openOrders.length} </strong>
                  <small> Confirmed or processing </small>
                </div>
                <div className="metric-card">
                  <div className="metric-top">
                    <span>Low-stock variants</span>
                    <span className="metric-icon">
                      <Icon name="alert" />
                    </span>
                  </div>
                  <strong> {lowStock.length} </strong>
                  <small> Five units or fewer </small>
                </div>
                <div className="metric-card">
                  <div className="metric-top">
                    <span>Catalog products </span>
                    <span className="metric-icon">
                      <Icon name="grid" />
                    </span>
                  </div>
                  <strong> {products.length} </strong>
                  <small> {inventory.length} color variants </small>
                </div>
              </section>

              <div className="overview-grid">
                <section className="admin-card">
                  <div className="card-heading">
                    <div>
                      <h2>Recent orders </h2>
                      <p> Keep fulfillment moving.</p>
                    </div>
                    <button
                      className="admin-text-button"
                      onClick={() => navigate("orders")}
                    >
                      View all <Icon name="arrow" />
                    </button>
                  </div>
                  <OrderRows
                    orders={store.orders.slice(0, 5)}
                    onView={setSelectedOrder}
                  />
                </section>

                <section className="admin-card">
                  <div className="card-heading">
                    <div>
                      <h2>Stock watch </h2>
                      <p> Variants that need attention.</p>
                    </div>
                    <button
                      className="admin-text-button"
                      onClick={() => navigate("inventory")}
                    >
                      View all <Icon name="arrow" />
                    </button>
                  </div>
                  {lowStock.length ? (
                    <div className="stock-list">
                      {lowStock.slice(0, 5).map((item) => (
                        <div className="stock-row" key={item.key}>
                          <span className="stock-product-icon">
                            <Icon name="box" />
                          </span>
                          <div>
                            <strong>{item.product.name} </strong>
                            <small> {item.variant.name} </small>
                          </div>
                          <span
                            className={`stock-count ${item.quantity === 0 ? "out" : ""}`}
                          >
                            {item.quantity === 0
                              ? "Out of stock"
                              : `${item.quantity} left`}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="admin-empty">
                      <span className="empty-icon">
                        <Icon name="check" />
                      </span>
                      <strong> Stock looks good </strong>
                      <p> No variants currently need attention.</p>
                    </div>
                  )}
                </section>
              </div>

              <div className="admin-info-strip">
                <Icon name="alert" />
                <p>
                  <strong>Demo workspace: </strong> Orders and inventory are
                  stored in this browser. No payments or shipments are
                  processed.
                </p>
              </div>
            </>
          )}

          {page === "customers" && (
            <section
              className="admin-card"
              aria-labelledby="demo-customers-title"
            >
              <div className="card-heading">
                <h2 id="demo-customers-title">Demo customers</h2>
                {demoCustomersLoaded && (
                  <span>{demoCustomers.length} customers</span>
                )}
              </div>
              {demoCustomersLoaded ? (
                <div className="admin-table-wrap">
                  <table
                    className="admin-table"
                    aria-labelledby="demo-customers-title"
                  >
                    <thead>
                      <tr>
                        <th scope="col">Name</th>
                        <th scope="col">Email</th>
                        <th scope="col">Location</th>
                        <th scope="col">Purchased</th>
                        <th scope="col">Order total</th>
                        <th scope="col">Order</th>
                      </tr>
                    </thead>
                    <tbody>
                      {demoCustomers.map(
                        ({ name, email, location, orderId }) => {
                          const order = ordersById.get(orderId);
                          return (
                            <tr key={email}>
                              <td>
                                <strong>{name}</strong>
                              </td>
                              <td>{email}</td>
                              <td>{location}</td>
                              <td>
                                {order?.items
                                  .map((item) => `${item.name} ×${item.qty}`)
                                  .join(", ") ?? "—"}
                              </td>
                              <td>{order ? money(orderTotal(order)) : "—"}</td>
                              <td>
                                {order && (
                                  <button
                                    className="admin-text-button"
                                    onClick={() => setSelectedOrder(order.id)}
                                  >
                                    View {order.id}
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        },
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="admin-empty">
                  <span className="empty-icon">
                    <Icon name="customers" />
                  </span>
                  <p>No demo customers loaded yet.</p>
                  <button
                    className="admin-button primary"
                    onClick={openDemoCustomers}
                  >
                    {loadCustomersLabel}
                  </button>
                </div>
              )}
            </section>
          )}

          {page === "orders" && (
            <section className="admin-card">
              <div className="list-toolbar">
                <label className="admin-search">
                  <Icon name="search" />
                  <span className="admin-sr"> Search orders </span>
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search order, customer, or product"
                  />
                </label>
                <label className="admin-select">
                  <span className="admin-sr"> Filter by status </span>
                  <select
                    value={orderFilter}
                    onChange={(event) => setOrderFilter(event.target.value)}
                  >
                    {["All", ...steps, "Cancelled"].map((status) => (
                      <option key={status} value={status}>
                        {status === "All" ? "All statuses" : status}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="list-count">
                  {orderList.length}{" "}
                  {orderList.length === 1 ? "order" : "orders"}
                </span>
              </div>
              <OrderRows orders={orderList} onView={setSelectedOrder} />
            </section>
          )}

          {page === "inventory" && (
            <section className="admin-card">
              <div className="list-toolbar">
                <label className="admin-search">
                  <Icon name="search" />
                  <span className="admin-sr"> Search inventory </span>
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search product, color or category"
                  />
                </label>
                <span className="list-count">
                  {inventoryList.length} variants
                </span>
              </div>
              {inventoryList.length ? (
                <div className="admin-table-wrap">
                  <table className="admin-table inventory-table">
                    <thead>
                      <tr>
                        <th scope="col"> Product </th>
                        <th scope="col"> Variant </th>
                        <th scope="col"> Availability </th>
                        <th scope="col"> Available units </th>
                      </tr>
                    </thead>
                    <tbody>
                      {inventoryList.map((item) => (
                        <tr key={item.key}>
                          <td>
                            <strong>{item.product.name} </strong>
                            <small>
                              {item.category} · {money(item.product.price)}
                            </small>
                          </td>
                          <td> {item.variant.name} </td>
                          <td>
                            <span
                              className={`admin-status ${
                                item.quantity === 0
                                  ? "cancelled"
                                  : item.quantity <= 5
                                    ? "pending"
                                    : "good"
                              }`}
                            >
                              {item.quantity === 0
                                ? "Out of stock"
                                : item.quantity <= 5
                                  ? "Low stock"
                                  : "In stock"}
                            </span>
                          </td>
                          <td>
                            <form
                              className="stock-edit"
                              onSubmit={(event) => {
                                event.preventDefault();
                                updateStock(item.key, item.quantity);
                              }}
                            >
                              <label className="admin-sr" htmlFor={item.key}>
                                Units for {item.product.name},{" "}
                                {item.variant.name}
                              </label>
                              <input
                                id={item.key}
                                type="number"
                                min="0"
                                max="9999"
                                step="1"
                                required
                                value={stockDrafts[item.key] ?? item.quantity}
                                onChange={(event) =>
                                  setStockDrafts((previous) => ({
                                    ...previous,
                                    [item.key]: event.target.value,
                                  }))
                                }
                              />
                              <button
                                className="admin-button secondary compact"
                                disabled={Boolean(storageError)}
                                type="submit"
                              >
                                Save
                              </button>
                            </form>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="admin-empty">
                  <span className="empty-icon">
                    <Icon name="search" />
                  </span>
                  <strong> No variants found </strong>
                  <p> Try another product, category, or color.</p>
                  <button
                    className="admin-button secondary"
                    onClick={() => setQuery("")}
                  >
                    Clear search
                  </button>
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      <dialog
        ref={orderDialog}
        className="admin-modal"
        aria-labelledby="order-dialog-title"
        onClose={() => setSelectedOrder(null)}
        onClick={(event) => {
          const dialog = event.currentTarget;
          if (event.target === dialog) {
            const { left, right, top, bottom } = dialog.getBoundingClientRect();
            if (
              event.clientX < left ||
              event.clientX > right ||
              event.clientY < top ||
              event.clientY > bottom
            ) {
              dialog.close();
            }
          }
        }}
      >
        {currentOrder && (
          <>
            <div className="modal-heading">
              <div>
                <div className="admin-eyebrow"> ORDER DETAILS </div>
                <h2 id="order-dialog-title"> {currentOrder.id} </h2>
                {currentOrderCustomer && (
                  <p className="admin-muted">
                    {currentOrderCustomer.name} · {currentOrderCustomer.email}
                  </p>
                )}
              </div>
              <button
                className="admin-icon-button"
                onClick={() => orderDialog.current?.close()}
                aria-label="Close order details"
                autoFocus
              >
                <Icon name="close" />
              </button>
            </div>
            <div className="order-meta">
              <Status status={currentOrder.status} />
              <span>
                {formatDate(currentOrder.date)} · {currentOrder.method} delivery
              </span>
            </div>
            <div className="order-items">
              {currentOrder.items.map((item, index) => (
                <div
                  className="order-item"
                  key={`${item.product}-${item.variant}-${index}`}
                >
                  <div>
                    <strong>{item.name} </strong>
                    <small>
                      {item.option} · Qty {item.qty}
                    </small>
                  </div>
                  <strong> {money(item.price * item.qty)} </strong>
                </div>
              ))}
              <div className="order-item">
                <span>Shipping </span>
                <span> {money(currentOrder.shipping)} </span>
              </div>
              <div className="order-item total">
                <strong>Total </strong>
                <strong> {money(orderTotal(currentOrder))}</strong>
              </div>
            </div>
            <div className="modal-note">
              Fulfillment is simulated. Updating this order does not create a
              shipment or charge a payment.
            </div>
            <div className="modal-actions">
              <button
                className="admin-button secondary"
                onClick={() => orderDialog.current?.close()}
              >
                Close
              </button>
              {steps.indexOf(currentOrder.status) >= 0 &&
                steps.indexOf(currentOrder.status) < steps.length - 1 && (
                  <button
                    className="admin-button primary"
                    disabled={Boolean(storageError)}
                    onClick={() => updateOrder(currentOrder.id)}
                  >
                    Mark{" "}
                    {steps[
                      steps.indexOf(currentOrder.status) + 1
                    ].toLowerCase()}
                    <Icon name="arrow" />
                  </button>
                )}
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
