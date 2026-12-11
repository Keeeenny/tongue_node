import dbPool from "../database/connection";
import { BaseRepository } from "./baseRepository";
import { Post, Id } from "../utils/types";

class PostRepository extends BaseRepository<Post> {
  protected tableName = "posts";

  async getStats(): Promise<void> {
    console.log("repository")
    return 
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
