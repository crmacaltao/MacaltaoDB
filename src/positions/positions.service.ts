import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class PositionsService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  // Create position with error handling
  async createPosition(position_code: string, position_name: string, user_id: number) {
    try {
      const [result] = await this.pool().execute<OkPacket>(
        'INSERT INTO positions (position_code, position_name, id) VALUES (?, ?, ?)',
        [position_code, position_name, user_id],
      );
      return { position_id: result.insertId, position_code, position_name, user_id };
    } catch (error) {
      throw new InternalServerErrorException('Error creating position');
    }
  }

  // Get all positions with error handling
  async getALL() {
    try {
      const [rows] = await this.pool().execute<RowDataPacket[]>(
        `SELECT position_id, position_code, position_name, id, created_at, updated_at FROM positions`,
      );
      return rows;
    } catch (error) {
      throw new InternalServerErrorException('Error fetching positions');
    }
  }

  // Get position by ID with error handling
  async findById(id: number) {
    try {
      const [rows] = await this.pool().execute<RowDataPacket[]>(
        'SELECT position_id, position_code, position_name, id, created_at, updated_at FROM positions WHERE position_id = ?',
        [id],
      );
      return rows[0];
    } catch (error) {
      throw new InternalServerErrorException('Error fetching position by ID');
    }
  }

  // Update position with error handling
  async updatePosition(id: number, partial: { position_code?: string; position_name?: string }) {
    try {
      const fields: string[] = [];
      const values: any[] = [];

      if (partial.position_code) {
        fields.push('position_code = ?');
        values.push(partial.position_code);
      }
      if (partial.position_name) {
        fields.push('position_name = ?');
        values.push(partial.position_name);
      }

      if (fields.length === 0) return await this.findById(id);
      values.push(id);

      const sql = `UPDATE positions SET ${fields.join(', ')} WHERE position_id = ?`;
      const [res] = await this.pool().execute<OkPacket>(sql, values);
      if (res.affectedRows === 0) throw new NotFoundException(`Position with ID ${id} not found`);
      return this.findById(id);
    } catch (error) {
      throw error;
    }
  }

  // Delete position with error handling
  async deletePosition(id: number) {
    try {
      const [res] = await this.pool().execute<OkPacket>(
        'DELETE FROM positions WHERE position_id = ?',
        [id],
      );
      return res.affectedRows > 0;
    } catch (error) {
      throw new InternalServerErrorException('Error deleting position');
    }
  }
}
