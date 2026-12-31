import dbPool from "../database/connection";
import { BaseRepository } from "./baseRepository";
import { Post } from "../types/interfaces";
import { Id } from "../types/types";
import { verifiedParams } from "../types/types";
import { DateFilters } from "../types/enums";

class PostRepository extends BaseRepository<Post> {
  protected tableName = "posts";

  #elabDatesQuery(
    values: string[],
    conditions: string[],
    field: string,
    filter?: string,
    date?: string,
    toDate?: string,
  ): void {
    if (!date) return;

    switch (filter ?? DateFilters.ON) {
      case DateFilters.BETWEEN:
        conditions.push(
          `${field} >= ? AND ${field} < DATE_ADD(?, INTERVAL 1 DAY)`,
        );
        values.push(date as string, toDate as string);
        break;
      case DateFilters.BEFORE:
        conditions.push(`${field} < ?`);
        values.push(date as string);
        break;
      case DateFilters.AFTER:
        conditions.push(`${field} >= DATE_ADD(?, INTERVAL 1 DAY)`);
        values.push(date as string);
        break;
      case DateFilters.ON:
        conditions.push(
          `${field} >= ? AND ${field} < DATE_ADD(?, INTERVAL 1 DAY)`,
        );
        values.push(date, date);
        break;
    }
  }

  #cityCondition(conditions: string[], values: string[], city?: string): void {
    if (!city) return;
    conditions.push("u.city = ?");
    values.push(city);
    return;
  }

  #join(conditions: string[]): string | undefined {
    return conditions.length > 0
      ? "WHERE " + conditions.join(" AND ")
      : undefined;
  }

  #elabAggrsConditions(
    data: verifiedParams,
    values: Array<string>,
  ): string | undefined {
    const conditions: string[] = [];

    this.#cityCondition(conditions, values, data.intCity);

    this.#elabDatesQuery(
      values,
      conditions,
      "i.created_at",
      data.intDateFilter,
      data.intDate,
      data.intDateTo,
    );

    return this.#join(conditions);
  }

  #elabPostConditions(
    data: verifiedParams,
    values: Array<string>,
  ): string | undefined {
    const conditions: string[] = [];

    this.#elabDatesQuery(
      values,
      conditions,
      "p.created_at",
      data.postDateFilter,
      data.postDate,
      data.postDateTo,
    );

    return this.#join(conditions);
  }

  async getStats(data: verifiedParams): Promise<string> {
    const aggsValues: Array<string> = [];
    const postValues: Array<string> = [];

    const aggrsConditions = this.#elabAggrsConditions(data, aggsValues);
    const postConditions = this.#elabPostConditions(data, postValues);

    const subConditions = aggsValues.length > 0 ? aggrsConditions : "";
    const conditions = postValues.length > 0 ? postConditions : "";

    const values = aggsValues.concat(postValues);

    const sql = `
      SELECT p.*, i.city, i.type, CAST(COALESCE(SUM(i.istances), 0) AS UNSIGNED) AS interactions
      FROM ${this.tableName} p
      LEFT JOIN (
        SELECT i.post_id, u.city, i.type, COUNT(*) AS istances
        FROM interactions i
        JOIN users u ON i.user_id = u.id
        ${subConditions}
        GROUP BY i.post_id, u.city, i.type
      ) AS i ON p.id = i.post_id
      ${conditions}
      GROUP BY p.id, p.title, i.city, i.type
    `;

    const [rows]: any = await dbPool.execute(sql, values);
    return rows;
  }

  async create(user_id: Id, title: string): Promise<number> {
    const sql = `INSERT INTO ${this.tableName} (user_id, title) VALUES (?, ?)`;
    const [result]: any = await dbPool.execute(sql, [user_id, title]);

    return result.insertId;
  }

  async patch(id: Id, title: string): Promise<boolean> {
    const sql = `UPDATE ${this.tableName} SET title = ? WHERE id = ?`;
    const [result]: any = await dbPool.execute(sql, [title, id]);

    return result.affectedRows > 0;
  }
}

export const postRepository = new PostRepository();

