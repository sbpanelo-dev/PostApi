import { Injectable } from '@nestjs/common';
import * as mysql from 'mysql2/promise';

@Injectable()
export class DatabaseService {
  private poolInstance: mysql.Pool;

  constructor() {
    const host = process.env.DB_HOST;
    const port = process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined;
    const user = process.env.DB_USER;
    const password = process.env.DB_PASSWORD;
    const database = process.env.DB_NAME;

    if (!host || !port || !user || !database) {
      throw new Error('Missing DB configuration in environment variables');
    }

    this.poolInstance = mysql.createPool({
      host,
      port,
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }

  getPool() {
    return this.poolInstance;
  }
}
