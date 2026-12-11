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

export enum UserFields {
  ID = "id",
  NICKNAME = "nickname",
  CITY = "city",
  AGE = "age",
}

export enum PostFields {
  ID = "id",
  USER_ID = "user_id",
  TITLE = "title",
  CREATED_AT = "created_at",
}

export enum InteractionFields {
  ID = "id",
  USER_ID = "user_id",
  POST_ID = "post_id",
  TYPE = "type", 
  CONTENT = "content",
  CREATED_AT = "created_at",
}

export enum InteractionType {
  LIKE = "like",
  COMMENT = "comment"
}

export type InteractionParam = Id | string | InteractionType | null;
// export type Id = typeof NaN | number;
export type Id = number;
