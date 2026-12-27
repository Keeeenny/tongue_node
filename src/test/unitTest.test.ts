import { assert, expect } from "chai";
import sinon from "sinon";
import app from "../appTest";
import request from "supertest";

import dbPool from "../database/connection";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import fs from "node:fs";
import path from "node:path";

// Obbiettivi
// Visualizzazione di post con aggregati delle interazioni SELECT posts.*, COUNT(interactions)
// Filtrare i post per Data WHERE
// Filtrare le interazioni aggregate per città e data interazione

type SqlParam = string | number | boolean | Date | Buffer | null;

const subClauses: string[] = [];
const subParams: SqlParam[] = [];

const outerClauses: string[] = [];
const outerParams: SqlParam[] = [];

// Simulated flags/values before wiring real request inputs
const hasInteractionDate = true;
const hasInteractionCity = true;
const hasPostDate = true;

//when interaction
if (hasInteractionDate) {
  subClauses.push("i.created_at > ?");
  subParams.push("2026-01-22");
}
//where
if (hasInteractionCity) {
  subClauses.push("u.city LIKE ?");
  subParams.push("Thal");
}
//when post
if (hasPostDate) {
  outerClauses.push("p.created_at >= ?");
  outerParams.push("2022-02-28");
}

const subWhere = subClauses.length ? `WHERE ${subClauses.join(" AND ")}` : "";
const outerWhere = outerClauses.length
  ? `WHERE ${outerClauses.join(" AND ")}`
  : "";
const params = [...subParams, ...outerParams];

const fullSql = `
SELECT p.*, i.city, i.type, SUM(i.istances) AS interactions
FROM posts p
LEFT JOIN (
  SELECT i.post_id, u.city, i.type, COUNT(*) AS istances
  FROM interactions i
  JOIN users u ON i.user_id = u.id
  ${subWhere}
  GROUP BY i.post_id, u.city, i.type
) AS i ON p.id = i.post_id
${outerWhere}
GROUP BY p.id, p.title, i.city, i.type
`;


describe.only("Query Lab", () => {
  // Completed query

  it("Should try the post getStats", async () => {
    const response = await request(app).get(
      `/posts/stats?postDate=2022-02-28&postDateFilter=after&intDate=2026-01-22&intDateFilter=after&intCity=Thal`,
    );
    
    console.table(response.body.data);

    expect(response.statusCode).to.be.equal(200);
  });


  after(async () => {
    await dbPool.end();
  });
});

