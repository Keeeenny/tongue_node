import dbPool from "../database/connection";
import { BaseRepository } from "./baseRepository";
import { User } from "../types/interfaces";
import { Id, patchUserParams } from "../types/types";
import { UserFields } from "../types/enums";

class UserRepository extends BaseRepository<User> {
  protected tableName = "users";

  #patchUpdates(data: patchUserParams, values: Array<string | number>): string {
    const updates = [];

    for (const key in data) {
      if (key == UserFields.NICKNAME) {
        updates.push(`${UserFields.NICKNAME} = ?`);
        values.push(data[key] as string);
      }
      if (key == UserFields.CITY) {
        updates.push(`${UserFields.CITY} = ?`);
        values.push(data[key] as string);
      }
      if (key == UserFields.AGE) {
        updates.push(`${UserFields.AGE} = ?`);
        values.push(data[key] as number);
      }
    }

    return updates.join(" AND ");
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
    const values: string[] = [];
    const updates: string = this.#patchUpdates(data, values);

    const sql = `UPDATE users SET ${updates} WHERE id = ?`;
    const [result]: any = await dbPool.execute(sql, [...values, id]);

    return result.affectedRows > 0;
  }
}

export const userRepository = new UserRepository();
