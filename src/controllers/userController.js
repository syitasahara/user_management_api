import pool from '../config/db.js';
import cloudinary from '../config/cloudinary.js';
import streamifier from 'streamifier';

export const getUsers = async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, username, email, role, avatar_url, created_at, updated_at FROM users');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users', error: err.message });
  }
};

export const getUserById = async (req, res) => {
  try {
    const id = req.params.id;
    const { rows } = await pool.query('SELECT id, username, email, role, avatar_url, created_at, updated_at FROM users WHERE id = $1', [id]);
    if (!rows.length) return res.status(404).json({ message: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error', error: err.message });
  }
};

// update user (only owner allowed — middleware should already check)
export const updateUser = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { username, email, password } = req.body;

    // build dynamic update query but always set updated_at
    const fields = [];
    const values = [];
    let idx = 1;
    if (username) { fields.push(`username = $${idx++}`); values.push(username); }
    if (email) { fields.push(`email = $${idx++}`); values.push(email); }
    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      fields.push(`password = $${idx++}`);
      values.push(hashed);
    }

    if (!fields.length && !req.file) return res.status(400).json({ message: 'Nothing to update' });

    // handle avatar upload if file present
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      fields.push(`avatar_url = $${idx++}`);
      values.push(result.secure_url);
    }

    // updated_at
    fields.push(`updated_at = NOW()`);

    const query = `UPDATE users SET ${fields.join(', ')} WHERE id = $${idx} RETURNING id, username, email, role, avatar_url, updated_at`;
    values.push(id);
    const { rows } = await pool.query(query, values);
    res.json({ message: 'User updated', user: rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'Username or email already used' });
    res.status(500).json({ message: 'Update failed', error: err.message });
  }
};

// helper: upload buffer to cloudinary using stream
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: 'avatars' }, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
    streamifier.createReadStream(fileBuffer).pipe(stream);
  });
};

export const deleteUser = async (req, res) => {
  try {
    const id = Number(req.params.id);
    await pool.query('DELETE FROM users WHERE id = $1', [id]);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Delete failed', error: err.message });
  }
};
