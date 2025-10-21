import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(403).json({ message: 'Token missing' });

  jwt.verify(token, process.env.JWT_SECRET, (err, payload) => {
    if (err) return res.status(401).json({ message: 'Invalid token' });
    req.user = payload; // payload should contain id, email, role
    next();
  });
};

// helper middleware: only owner or admin allowed
export const onlyOwnerOrAdmin = (req, res, next) => {
  const userId = Number(req.params.id) || null;
  if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
  if (req.user.role === 'admin' || req.user.id === userId) return next();
  return res.status(403).json({ message: 'Forbidden. Not allowed to modify this resource.' });
};
