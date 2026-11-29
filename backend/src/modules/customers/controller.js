import { parsePagination } from '../../lib/pagination.js';
import * as service from './service.js';

export async function list(req, res, next) {
  try {
    const pagination = parsePagination(req.query);
    const { items, total } = await service.list(req.ctx, pagination);
    res.json({
      ok: true,
      data: items,
      meta: { page: pagination.page, limit: pagination.limit, total },
    });
  } catch (err) {
    next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const data = await service.getById(req.ctx, req.params.id);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const data = await service.create(req.ctx, req.body);
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const data = await service.update(req.ctx, req.params.id, req.body);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getLedger(req, res, next) {
  try {
    const pagination = parsePagination(req.query);
    const { items, total } = await service.getLedger(req.ctx, req.params.id, {
      ...pagination,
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
