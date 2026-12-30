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
  COMMENT = "comment",
}

export enum StatsFields {
  POST_DATE = "postDate",
  POST_DATE_TO = "postDateTo",
  POST_DATE_FILTER = "postDateFilter",
  INTERACTION_DATE = "intDate",
  INTERACTION_DATE_TO = "intDateTo",
  INTERACTION_DATE_FILTER = "intDateFilter",
  INTERACTION_CITY = "intCity",
}

export enum DateFilters {
  BEFORE = "before",
  AFTER = "after",
  ON = "on",
  BETWEEN = "between",
}
