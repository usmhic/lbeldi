/** Where a page of a list starts, for Prisma, and what the answer says about it. */
export function pageOf(page: number | undefined, pageSize: number) {
  const current = Math.max(1, page ?? 1);
  return { page: current, pageSize, skip: (current - 1) * pageSize, take: pageSize };
}
