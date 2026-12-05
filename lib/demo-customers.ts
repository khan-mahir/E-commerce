import { data } from "./data";
import type { Order, OrderStatus } from "./types";

export const demoCustomers = [
  ["Avery Brooks", "Seattle, WA"],
  ["Jordan Chen", "Portland, OR"],
  ["Maya Patel", "Austin, TX"],
  ["Cameron Reed", "Denver, CO"],
  ["Sofia Alvarez", "Phoenix, AZ"],
  ["Morgan Taylor", "Boston, MA"],
  ["Elliot Park", "San Diego, CA"],
  ["Nina Sullivan", "Raleigh, NC"],
  ["Devon James", "Columbus, OH"],
  ["Leah Nguyen", "Minneapolis, MN"],
  ["Noah Rivera", "Miami, FL"],
  ["Amira Hassan", "Detroit, MI"],
  ["Riley Foster", "Nashville, TN"],
  ["Zoe Carter", "Atlanta, GA"],
  ["Miles Bennett", "Tampa, FL"],
  ["Priya Shah", "Chicago, IL"],
  ["Jamie Ortiz", "Orlando, FL"],
  ["Tess Morgan", "Richmond, VA"],
  ["Theo Walker", "Baltimore, MD"],
  ["Lena Kim", "Salt Lake City, UT"],
].map(([name, location], index) => {
  const number = String(index + 1).padStart(2, "0");
  return {
    id: `demo-customer-${number}`,
    orderId: `SM-DEMO-${number}`,
    name,
    email: `customer${number}@example.com`,
    location,
  };
});

export const demoCustomersById = new Map(
  demoCustomers.map((customer) => [customer.id, customer]),
);

const purchasableVariants = data.products.flatMap((product) =>
  product.variants
    .filter((variant) => variant.stock > 0)
    .map((variant) => ({ product, variant })),
);
const statusByAge: OrderStatus[] = [
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
];

export function addDemoPurchases(orders: Order[], now = Date.now()): Order[] {
  const existingIds = new Set(orders.map((order) => order.id));
  const purchases = demoCustomers.flatMap((customer, index): Order[] => {
    if (existingIds.has(customer.orderId)) return [];
    const { product, variant } =
      purchasableVariants[index % purchasableVariants.length];
    const delivery = data.shipping[index % 4 === 0 ? 1 : 0];
    return [
      {
        id: customer.orderId,
        date: new Date(now - index * 86_400_000).toISOString(),
        status: statusByAge[Math.floor(index / 5)],
        method: delivery.name,
        shipping: delivery.price,
        items: [
          {
            product: product.id,
            variant: variant.id,
            name: product.name,
            option: variant.name,
            price: product.price,
            qty: index % 5 === 2 ? 2 : 1,
          },
        ],
        demo: true,
        customerId: customer.id,
      },
    ];
  });
  if (!purchases.length) return orders;
  return [...orders, ...purchases].sort(
    (first, second) =>
      (Date.parse(second.date) || 0) - (Date.parse(first.date) || 0),
  );
}
