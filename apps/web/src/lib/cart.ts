export interface CartLine {
  productId: string;
  quantity: number;
  /** Snapshot for display; the API recalculates prices at checkout. */
  title: Record<string, string>;
  priceMad: number;
  cooperativeSlug: string;
  cooperativeName: string;
  image?: string;
  stock: number;
}

export function addLine(lines: CartLine[], line: CartLine): CartLine[] {
  const existing = lines.find((l) => l.productId === line.productId);
  if (!existing) return [...lines, { ...line, quantity: Math.min(line.quantity, line.stock) }];
  return lines.map((l) =>
    l.productId === line.productId
      ? { ...l, quantity: Math.min(l.quantity + line.quantity, line.stock) }
      : l,
  );
}

export function setQuantity(lines: CartLine[], productId: string, quantity: number): CartLine[] {
  if (quantity <= 0) return lines.filter((l) => l.productId !== productId);
  return lines.map((l) =>
    l.productId === productId ? { ...l, quantity: Math.min(quantity, l.stock) } : l,
  );
}

export function subtotalMad(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.priceMad * l.quantity, 0);
}

export function groupByCooperative(lines: CartLine[]): Map<string, CartLine[]> {
  const groups = new Map<string, CartLine[]>();
  for (const line of lines)
    groups.set(line.cooperativeName, [...(groups.get(line.cooperativeName) ?? []), line]);
  return groups;
}
