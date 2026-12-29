import dbPool from "../database/connection";
import { BaseRepository } from "./baseRepository";
import { Post } from "../types/interfaces";
import { Id } from "../types/types";
import { verifiedParams } from "../types/types";
import { StatsFields, DATE_FILTERS } from "../types/enums";

class PostRepository extends BaseRepository<Post> {
  protected tableName = "posts";

  #elabAggrsConditions(data: verifiedParams, values: Array<string>) {
    if (!data.intDateFilter && !data.intDate && !data.intCity) {
      return false;
    }

    const conditions: string[] = [];

    if (data.intCity) {
      conditions.push("u.city LIKE ?");
      values.push(data.intCity);
    }

    switch (data.intDateFilter) {
      case DATE_FILTERS.BETWEEN:
        conditions.push("i.created_at >= ? AND i.created_at < DATE_ADD(?, INTERVAL 1 DAY)");
        values.push(data.intDate as string, data.intDateTo as string);
        break;
      case DATE_FILTERS.BEFORE:
        conditions.push("i.created_at < ?");
        values.push(data.intDate as string);
        break;
      case DATE_FILTERS.AFTER:
        conditions.push("i.created_at > ?");
        values.push(data.intDate as string);
        break;
      default:
        break;
    }

    if (Object.hasOwn(data, StatsFields.INTERACTION_DATE) && (!data.intDateFilter || data.intDateFilter === DATE_FILTERS.ON)) {
      conditions.push("i.created_at >= ? AND i.created_at < DATE_ADD(?, INTERVAL 1 DAY)"); 
      values.push(data.intDate as string, data.intDate as string);
    }

    return conditions.length > 0
      ? "WHERE " + conditions.join(" AND ")
      : undefined;
  }

  #elabPostConditions(data: verifiedParams, values: Array<string>) {
    let query;

    if (!data.postDateFilter && !data.postDate) {
      return;
    }

    switch (data.postDateFilter) {
      case DATE_FILTERS.BETWEEN:
        query = `WHERE p.created_at >= ? AND p.created_at < DATE_ADD(?, INTERVAL 1 DAY)`;
        values.push(data.postDate as string, data.postDateTo as string);
        break;
      case DATE_FILTERS.BEFORE:
        query = `WHERE p.created_at < ?`;
        values.push(data.postDate as string);
        break;
      case DATE_FILTERS.AFTER:
        query = `WHERE p.created_at > ?`;
        values.push(data.postDate as string);
        break;
      default:
        query = `WHERE p.created_at = ?`;
    }

    return query;
  }

  async getStats(data: verifiedParams): Promise<string> {
    console.log("repository");
    const aggsValues: Array<string> = [];
    const postValues: Array<string> = [];

    const aggrsConditions = this.#elabAggrsConditions(data, aggsValues);
    const postConditions = this.#elabPostConditions(data, postValues);

    const subConditions = aggsValues.length > 0 ? aggrsConditions : "";
    const conditions = postValues.length > 0 ? postConditions : "";

    const values = aggsValues.concat(postValues);

    const sql = `
  SELECT p.*, i.city, i.type, SUM(i.istances) AS interactions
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
