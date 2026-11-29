import { parsePagination } from '../../lib/pagination.js';
import * as service from './service.js';

export async function stockIn(req, res, next) {
  try {
    const data = await service.stockIn(req.ctx, req.body);
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function adjust(req, res, next) {
  try {
    const data = await service.adjust(req.ctx, req.body);
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function listTransactions(req, res, next) {
  try {
    const pagination = parsePagination(req.query);
    const { items, total } = await service.listTransactions(req.ctx, {
      ...pagination,
      productId: req.query.productId,
      from: req.query.from,
      to: req.query.to,
    });
    res.json({
      ok: true,
      data: items,
      meta: { page: pagination.page, limit: pagination.limit, total },
    });
  } catch (err) {
    next(err);
  }
}

export async function listLow(req, res, next) {
  try {
    const items = await service.listLow(req.ctx);
    res.json({ ok: true, data: items });
  } catch (err) {
    next(err);
  }
}
