export function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_SECRET || 'admin';
  const provided = req.headers['x-admin-secret'];

  if (!provided || provided !== expected) {
    return res.status(401).json({ error: 'Unauthorized: Invalid admin secret' });
  }
  next();
}
