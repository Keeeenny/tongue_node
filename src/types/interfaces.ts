import { RowDataPacket } from "mysql2";

export interface User extends RowDataPacket {
  id: number;
  nickname: string;
  age: number;
  city: string;
}

export interface Post extends RowDataPacket {
  id: number;
  user_id: number;
  title: string;
  created_at: Date;
}

export interface Interaction extends RowDataPacket {
  id: number;
  user_id: number;
  post_id: number;
  type: "like" | "comment";
  content?: null | string;
  created_at: Date;
}
