export const PAGE_LIMIT = 8;

export function readPage(req) {
  const parsed = Number.parseInt(req.query.page, 10);
  const page = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  return { page, limit: PAGE_LIMIT, skip: (page - 1) * PAGE_LIMIT };
}

export function pageMeta(total, page, limit) {
  return {
    page,
    limit,
    total,
    pages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
