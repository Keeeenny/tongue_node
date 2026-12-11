import dbPool from "../database/connection";
import { RowDataPacket } from "mysql2";

export abstract class BaseRepository<T extends RowDataPacket> {
  protected abstract tableName: string;

  async findById(id: number): Promise<T | undefined> {
    const sql = `SELECT * FROM ${this.tableName} WHERE id = ?`;
    const [rows]: any = await dbPool.execute<(T & RowDataPacket)[]>(sql, [id]);

    return rows[0] as T | undefined;
  }

  async findByField(field: string, value: any): Promise<T | undefined> {
    const sql = `SELECT * FROM ${this.tableName} WHERE ${field} = ?`;
    const [rows]: any = await dbPool.execute<(T & RowDataPacket)[]>(sql, [value]);
    return rows[0] as T | undefined;
  }

  async getAll(): Promise<T[]> {
    const sql = `SELECT * FROM ${this.tableName}`;
    const [rows]: any = await dbPool.execute<(T & RowDataPacket)[]>(sql);
    return rows as T[];
  }

  async delete(id: number): Promise<number | boolean> {
    const sql = `DELETE FROM ${this.tableName}  WHERE id = ?`;
    const [result]: any = await dbPool.execute(sql, [id]);

    if (result.affectedRows === 0) return false;
    return true;
  }
}
