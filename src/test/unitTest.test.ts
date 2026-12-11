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

const subClauses: string[] = [];
const subParams: unknown[] = [];

const outerClauses: string[] = [];
const outerParams: unknown[] = [];

// Simulated flags/values before wiring real request inputs
const hasInteractionDate = true;
const hasInteractionCity = true;
const hasPostDate = true;

//when interacxtion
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
  outerClauses.push("DATE_FORMAT(p.created_at, '%Y-%m-%d') >= ?");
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
  // it("Should run query from queryLab.sql and print rows", async () => {
  //   const [rows] = await dbPool.execute<RowDataPacket[]>(fullSql, []);

  //   console.log("\n--- Query lab result ---");
  //   console.table(rows);

  //   expect(Array.isArray(rows)).to.be.true;
  // });

  const filters = {
    a: "ciao"
  }

  it("Should try the post getStats", async () => {
    const response = await request(app).get(`/posts/stats`).send(filters);


    expect(response.statusCode).to.be.equal(200);
  });


  after(async () => {
    // Close pool if Mocha hangs after the test finishes
    await dbPool.end();
  });
});

// function loadSqlFile(relativePathFromSrcTest: string): string {
//   const fullPath = path.join(__dirname, relativePathFromSrcTest);
//   return fs.readFileSync(fullPath, "utf8").trim();
// }

// class QueryLabRepository {
//   async runSqlFile(
//     sqlFileName: string,
//     params: any[] = [],
//   ): Promise<RowDataPacket[]> {
//     const sql = loadSqlFile(sqlFileName);
//     const [rows] = await dbPool.execute<RowDataPacket[]>(sql, params);
//     return rows;
//   }
// }
// describe.only("Query Lab", () => {
//   const repo = new QueryLabRepository();

//   it("Should run query from queryLab.sql and print rows", async () => {
//     const rows = await repo.runSqlFile("./prova.sql");

//     console.log("\n--- Query lab result ---");
//     console.table(rows);
//   });
// });
