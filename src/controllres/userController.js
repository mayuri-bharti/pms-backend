import bcrypt from 'bcrypt';
import { createUser, getAllUsers, updateUser } from '../models/userModel.js';

export async function createUserController(req, res) {
  const { email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await createUser(email, hashedPassword);
    res.status(201).json({ message: 'User created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getUsersController(req, res) {
  try {
    const users = await getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function updateUserController(req, res) {
  const { email, password } = req.body;
  try {
    const hashedPassword = password ? await bcrypt.hash(password, 10) : null;
    await updateUser(req.params.id, email, hashedPassword);
    res.json({ message: 'User updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
