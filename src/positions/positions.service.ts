import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class PositionsService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createPosition(data: {
    position_code: string;
    position_name: string;
    id: number;
  }) {
    if (!data.position_code || !data.position_name || !data.id) {
      throw new Error('Missing required fields: position_code, position_name, or id');
    }

    const [result]: any = await this.pool().execute(
      `INSERT INTO positions (position_code, position_name, id)
       VALUES (?, ?, ?)`,
      [data.position_code, data.position_name, data.id],
    );

    return {
      position_id: result.insertId,
      position_code: data.position_code,
      position_name: data.position_name,
      id: data.id,
    };
  }

  async getAll() {
    const [rows]: any = await this.pool().execute(
      'SELECT position_id, position_code, position_name, id, created_at, updated_at FROM positions',
    );
    return rows;
  }

  async findById(id: number) {
    const [rows]: any = await this.pool().execute(
      'SELECT position_id, position_code, position_name, id, created_at, updated_at FROM positions WHERE position_id = ?',
      [id],
    );

    const position = rows[0];
    if (!position) throw new NotFoundException(`Position with ID ${id} not found`);
    return position;
  }

  async updatePosition(
    id: number,
    partial: { position_code?: string; position_name?: string },
  ) {
    const updates: string[] = [];
    const values: any[] = [];

    if (partial.position_code) {
      updates.push('position_code = ?');
      values.push(partial.position_code);
    }

    if (partial.position_name) {
      updates.push('position_name = ?');
      values.push(partial.position_name);
    }

    if (!updates.length) return this.findById(id);

    values.push(id);
    const sql = `UPDATE positions SET ${updates.join(', ')} WHERE position_id = ?`;
    await this.pool().execute(sql, values);

    return this.findById(id);
  }

  async deletePosition(id: number) {
    await this.pool().execute('DELETE FROM positions WHERE position_id = ?', [id]);
    return { deleted: true };
  }
}
