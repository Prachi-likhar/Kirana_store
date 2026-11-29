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

export async function search(req, res, next) {
  try {
    const items = await service.search(req.ctx, req.query.q || '');
    res.json({ ok: true, data: items });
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

export async function remove(req, res, next) {
  try {
    const data = await service.softDelete(req.ctx, req.params.id);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function addAlias(req, res, next) {
  try {
    const data = await service.addAlias(req.ctx, req.params.id, req.body);
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}
