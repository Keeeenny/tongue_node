import dbPool from "../database/connection";
import { BaseRepository } from "./baseRepository";
import {
  Id,
  InteractionParam,
} from "../types/types";
import {
  Interaction
} from "../types/interfaces";
import {
  InteractionType,
} from "../types/enums";

class InteractionRepository extends BaseRepository<Interaction> {
  protected tableName = "interactions";

  async create(
    columns: Array<string>,
    values: Array<InteractionParam>,
  ): Promise<number> {
    const placeholders = columns.map(() => "?").join(", ");

    const sql = `INSERT INTO ${this.tableName} (${columns.join(", ")}) VALUES (${placeholders})`;
    const [result]: any = await dbPool.execute(sql, values);

    return result.insertId;
  }

  async patch(id: Id, content: string): Promise<boolean> {
    const sql = `UPDATE ${this.tableName} SET content = ? WHERE id = ?`;
    const [result]: any = await dbPool.execute(sql, [content, id]);

    return result.affectedRows > 0;
  }
}

export const interactionRepository = new InteractionRepository();
