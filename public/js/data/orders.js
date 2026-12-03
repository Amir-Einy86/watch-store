// Demo orders for the admin panel. They are generated from the demo products so they
// always match the catalog. These are NOT real orders.

export const ORDER_STATUSES = [
  { key: 'new', label: 'New' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'canceled', label: 'Cancelled' },
];

// [productId, qty][] and a default status for each demo order
const SEED = [
  ['+12025550101', [['men-03', 1]], 'delivered', 21],
  ['+12025550102', [['women-05', 2], ['women-13', 1]], 'delivered', 19],
  ['+12025550103', [['men-05', 1], ['men-14', 1]], 'shipped', 14],
  ['+12025550104', [['women-09', 1]], 'processing', 11],
  ['+12025550105', [['men-10', 1]], 'processing', 9],
  ['+12025550106', [['women-04', 1], ['women-12', 1]], 'new', 7],
  ['+12025550107', [['men-11', 1]], 'new', 5],
  ['+12025550108', [['smart-02', 1]], 'new', 4],
  ['+12025550109', [['men-13', 2]], 'canceled', 3],
  ['+12025550110', [['women-15', 1]], 'new', 2],
  ['+12025550111', [['men-06', 1], ['men-09', 1]], 'new', 1],
  ['+12025550112', [['smart-05', 1]], 'new', 0],
];

export function buildOrders(findProduct, now = Date.now()) {
  return SEED.map(([phone, lines, status, daysAgo], i) => {
    const items = lines
      .map(([id, qty]) => {
        const p = findProduct(id);
        return p ? { id, name: p.name, qty, unitPrice: p.price } : null;
      })
      .filter(Boolean);
    return {
      id: `KS-${1001 + i}`,
      phone,
      items,
      total: items.reduce((sum, it) => sum + it.qty * it.unitPrice, 0),
      status,
      createdAt: now - daysAgo * 86400000,
    };
  });
}
