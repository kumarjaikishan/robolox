const ADMIN_SECRET = 'kishan';

export function requireAdmin(req, res, next) {
  const provided = req.headers['x-admin-secret'];

  if (!provided || provided !== ADMIN_SECRET) {
    return res.status(401).json({ error: 'Unauthorized: Invalid admin secret' });
  }
  next();
}
