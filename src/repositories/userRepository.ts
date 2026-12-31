import dbPool from "../database/connection";
import { BaseRepository } from "./baseRepository";
import { User } from "../types/interfaces";
import { Id, patchUserParams } from "../types/types";
import { UserFields } from "../types/enums";

class UserRepository extends BaseRepository<User> {
  protected tableName = "users";

  #patchUpdates(data: patchUserParams, values: Array<string | number>): string {
    const updates = [];

    const PATCHABLE_FIELDS = [
      UserFields.NICKNAME,
      UserFields.CITY,
      UserFields.AGE,
    ];

    for (const field of PATCHABLE_FIELDS) {
      if (data[field] !== undefined) {
        updates.push(`${field} = ?`);
        values.push(data[field]);
      }
    }

    return updates.join(", ");
  }

  async create(
    nickname: string,
    age: number,
    city: string,
  ): Promise<number | boolean> {
    const sql = `INSERT INTO ${this.tableName} (nickname, age, city) VALUES (?, ?, ?)`;
    const [result]: any = await dbPool.execute(sql, [nickname, age, city]);

    if (result.affectedRows === 0) return false;
    return result.insertId;
  }

  async patch(id: Id, data: patchUserParams): Promise<boolean> {
    const values: Array<string | number> = [];
    const updates: string = this.#patchUpdates(data, values);

    const sql = `UPDATE users SET ${updates} WHERE id = ?`;
    const [result]: any = await dbPool.execute(sql, [...values, id]);

    return result.affectedRows > 0;
  }
}

export const userRepository = new UserRepository();
