import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createUser(username: string, password: string, role: string = 'user') {
    const hashed = await bcrypt.hash(password, 10);
    const [result]: any = await this.pool().execute(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, hashed, role],
    );

    return { id: result.insertId, username, role };
  }

  async findByUsername(username: string) {
    const [rows]: any = await this.pool().execute(
      'SELECT id, username, password, role, refresh_token FROM users WHERE username = ?',
      [username],
    );
    return rows[0];
  }

  async findById(id: number) {
    const [rows]: any = await this.pool().execute(
      'SELECT id, username, role, refresh_token, created_at FROM users WHERE id = ?',
      [id],
    );
    return rows[0];
  }

  async getAll() {
    const [rows]: any = await this.pool().execute(
      'SELECT id, username, role, created_at FROM users',
    );
    return rows;
  }

  async updateUser(id: number, partial: { username?: string; password?: string; role?: string }) {
    const values: any[] = [];
    const sets: string[] = [];

    if (partial.username) {
      sets.push('username = ?');
      values.push(partial.username);
    }

    if (partial.password) {
      const hashed = await bcrypt.hash(partial.password, 10);
      sets.push('password = ?');
      values.push(hashed);
    }

    if (partial.role) {
      sets.push('role = ?');
      values.push(partial.role);
    }

    if (!sets.length) return await this.findById(id);

    values.push(id);
    const sql = `UPDATE users SET ${sets.join(', ')} WHERE id = ?`;
    await this.pool().execute(sql, values);
    return await this.findById(id);
  }

  async deleteUser(id: number) {
    await this.pool().execute('DELETE FROM users WHERE id = ?', [id]);
    return { deleted: true };
  }

  async setRefreshToken(userId: number, refreshToken: string | null) {
    await this.pool().execute(
      'UPDATE users SET refresh_token = ? WHERE id = ?',
      [refreshToken, userId],
    );
  }

  async findByRefreshToken(refreshToken: string) {
    const [rows]: any = await this.pool().execute(
      'SELECT id, username, role FROM users WHERE refresh_token = ?',
      [refreshToken],
    );
    return rows[0];
  }
}
