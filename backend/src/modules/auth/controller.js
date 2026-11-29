import * as service from './service.js';

export async function registerShop(req, res, next) {
  try {
    const data = await service.registerShop(req.body);
    res.status(201).json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const data = await service.login({ ...req.body, ip: req.ip });
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const data = await service.refresh(req.body);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    const data = await service.logout(req.body);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const data = await service.getMe(req.ctx);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

export async function updateMyLanguage(req, res, next) {
  try {
    const data = await service.updateMyLanguage(req.ctx, req.body);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}
