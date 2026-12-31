import dbPool from "../database/connection";
import { BaseRepository } from "./baseRepository";
import { Id, intCreateParams } from "../types/types";
import { Interaction } from "../types/interfaces";
import { InteractionFields } from "../types/enums";

class InteractionRepository extends BaseRepository<Interaction> {
  protected tableName = "interactions";

  #createFields(
    data: intCreateParams,
    values: Array<string | number | null>,
    placeholders: string[],
  ): string {
    const fields = [];

    const CREATE_FIELDS = [
      InteractionFields.USER_ID,
      InteractionFields.POST_ID,
      InteractionFields.TYPE,
      InteractionFields.CONTENT,
    ];

    for (const field of CREATE_FIELDS) {
      if (data[field] !== undefined) {
        fields.push(`${field}`);
        values.push(data[field] as string | number | null);
        placeholders.push("?")
      }
    }

    return fields.join(", ");
  }

  async create(data: intCreateParams): Promise<number> {
    const values: Array<string | number | null> = [];
    const placeholders: string[] = [];
    const fields: string = this.#createFields(data, values, placeholders);

    const sql = `INSERT INTO ${this.tableName} (${fields}) VALUES (${placeholders.join(", ")})`;
    const [result]: any = await dbPool.execute(sql, values);

    return result.insertId;
  }

  async patch(id: Id, content: string): Promise<boolean> {
    const sql = `UPDATE ${this.tableName} SET content = ? WHERE id = ? AND type = 'comment'`;
    const [result]: any = await dbPool.execute(sql, [content, id]);

    return result.affectedRows > 0;
  }
}

export const interactionRepository = new InteractionRepository();
