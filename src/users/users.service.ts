import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
    constructor(private db: DatabaseService) {}

    private pool =  () => this.db.getPool();
    
    // added error handling
    async createUser(username: string, password: string, role = 'user') {
        try { 
            const hashed = await bcrypt.hash(password, 10);
            const [result] = await this.pool().execute<OkPacket>(
                'INSERT INTO users (username, password, role) VALUES (?, ?, ?)', 
                [username, hashed, role],
            );
            return { id: result.insertId, username, role };
        } catch (error) {
            throw new InternalServerErrorException('Error creating user'); 
        }
    }
    // added error handling
    async findByUsername(username: string) {
        try { 
            const [rows] = await this.pool().execute<RowDataPacket[]>(
                'SELECT id, username, password, role, refresh_token FROM users WHERE username = ?',
                [username],
            );
            return rows[0];
        } catch (error) {
            throw new InternalServerErrorException('Error finding user by username');
        }
    }
    // added error handling
    async findById(id: number) {
        try { 
            const [rows] = await this.pool().execute<RowDataPacket[]>(
                'SELECT id, username, role, created_at FROM users WHERE id = ?',
                [id],
            );
            return rows[0];
        } catch (error) {
            throw new InternalServerErrorException('Error fetching user by ID');
        }
    }
    // added error handling
    async getALL() {
        try { 
            const [rows] = await this.pool().execute<RowDataPacket[]>(
                'SELECT id, username, role, created_at FROM users',
            );
            return rows;
        } catch (error) {
            throw new InternalServerErrorException('Error fetching all users');
        }
    }
    // added error handling
    async updateUser(id: number, partial: { username?: string; password?: string; role?: string }) {
        try { 
            const fields: string[] = [];
            const values: any[] = [];
            if (partial.username) {
                fields.push('username = ?');
                values.push(partial.username);
            }
            if (partial.password) {
                const hashed = await bcrypt.hash(partial.password, 10);
                fields.push('password = ?');
                values.push(hashed);
            }
            if (partial.role) {
                fields.push('role = ?');
                values.push(partial.role);
            }
            if (fields.length === 0) return await this.findById(id);
            values.push(id);
            const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
            const [res] = await this.pool().execute<OkPacket>(sql, values);
            if (res.affectedRows === 0) throw new NotFoundException(`User with ID ${id} not found`); 
            return this.findById(id);
        } catch (error) {
            throw error;
        }
    }
    // added error handling
    async deleteUser(id: number) {
        try { 
            const [res] = await this.pool().execute<OkPacket>('DELETE FROM users WHERE id = ?', [id]);
            return res.affectedRows > 0;
        } catch (error) {
            throw new InternalServerErrorException('Error deleting user');
        }
    }
    // added error handling
    async setRefreshToken(id: number, refreshToken: string | null) {
        try { 
            await this.pool().execute('UPDATE users SET refresh_token = ? WHERE id = ?', [refreshToken, id]);
        } catch (error) {
            throw new InternalServerErrorException('Error setting refresh token');
        }
    }
    // added error handling
    async findByRefreshToken(refreshToken: string) {
        try { 
            const [rows] = await this.pool().execute<RowDataPacket[]>(
                'SELECT id, username, role FROM users WHERE refresh_token = ?', 
                [refreshToken],
            );
            return rows[0];
        } catch (error) {
            throw new InternalServerErrorException('Error finding user by refresh token');
        }
    }
}
