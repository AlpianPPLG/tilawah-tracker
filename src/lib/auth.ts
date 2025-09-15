import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { executeQuery } from './db';
import { User } from './types';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function updateUser(
  id: string,
  fields: { name?: string; email?: string; password?: string }
): Promise<User | null> {
  try {
    const updates: string[] = [];
    const params: any[] = [];

    if (typeof fields.name === 'string') {
      updates.push('name = ?');
      params.push(fields.name);
    }

    if (typeof fields.email === 'string') {
      updates.push('email = ?');
      params.push(fields.email);
    }

    if (typeof fields.password === 'string' && fields.password.length > 0) {
      const hashed = await hashPassword(fields.password);
      updates.push('password = ?');
      params.push(hashed);
    }

    if (updates.length === 0) {
      return await getUserById(id);
    }

    params.push(id);
    const query = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
    await executeQuery(query, params);
    return await getUserById(id);
  } catch (error: any) {
    console.error('Error updating user:', error);
    throw new Error(`Failed to update user: ${error.message}`);
  }
}

export async function deleteUser(id: string): Promise<boolean> {
  try {
    const result: any = await executeQuery('DELETE FROM users WHERE id = ?', [id]);
    return typeof result.affectedRows === 'number' ? result.affectedRows > 0 : true;
  } catch (error: any) {
    console.error('Error deleting user:', error);
    throw new Error(`Failed to delete user: ${error.message}`);
  }
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export function generateToken(user: Pick<User, 'id' | 'email' | 'name'>): string {
  return jwt.sign(
    { 
      id: user.id, 
      email: user.email, 
      name: user.name 
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const results = await executeQuery(
      'SELECT * FROM users WHERE email = ?',
      [email]
    ) as User[];
    
    return results.length > 0 ? results[0] : null;
  } catch (error: any) {
    console.error('Error getting user by email:', error);
    throw new Error(`Failed to get user by email: ${error.message}`);
  }
}

export async function getUserById(id: string): Promise<User | null> {
  try {
    const results = await executeQuery(
      'SELECT * FROM users WHERE id = ?',
      [id]
    ) as User[];
    
    return results.length > 0 ? results[0] : null;
  } catch (error: any) {
    console.error('Error getting user by id:', error);
    throw new Error(`Failed to get user by id: ${error.message}`);
  }
}

export async function createUser(name: string, email: string, password: string): Promise<User | null> {
  try {
    const hashedPassword = await hashPassword(password);
    
    const result: any = await executeQuery(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword]
    );

    // With UUID primary keys, there is no numeric insertId.
    // Check affectedRows instead, then fetch the user by email.
    if (result && typeof result.affectedRows === 'number' && result.affectedRows > 0) {
      return await getUserByEmail(email);
    }
    
    // As a fallback, try to fetch by email anyway
    return await getUserByEmail(email);
  } catch (error: any) {
    console.error('Error creating user:', error);
    throw new Error(`Failed to create user: ${error.message}`);
  }
}