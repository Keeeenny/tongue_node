import { expect } from "chai";
import app from "../appTest";
import request from "supertest";

import dbPool from "../database/connection";

describe.only("Query Lab", () => {
  const cases: [string, string][] = [
    ["no filters", ""], //
    ["post before", "postDate=2026-02-28&postDateFilter=before"], //
    ["post after", "postDate=2026-02-28&postDateFilter=after"], //
    ["post on", "postDate=2026-02-28&postDateFilter=on"], //
    [
      "post between",
      "postDate=2026-02-14&postDateTo=2026-03-05&postDateFilter=between", //
    ],
    ["interaction city", "intCity=Madrid"], //
    ["interaction before", "intDate=2026-03-01&intDateFilter=before"], //
    ["interaction after", "intDate=2026-03-01&intDateFilter=after"], //
    ["interaction on", "intDate=2026-01-26&intDateFilter=on"], //
    ["interaction on", "intDate=2026-01-26"], //
    [
      "interaction between",
      "intDate=2026-01-26&intDateTo=2026-03-01&intDateFilter=between",
    ],
    [
      "all filters",
      "postDate=2026-01-01&postDateFilter=after&intDate=2026-01-22&intDateFilter=after&intCity=Thal",
    ],
  ];

  // cases.forEach(([name, query]) => {
  //   it(`Should get stats: ${name}`, async () => {
  //     const response = await request(app).get(`/posts/stats?${query}`);

  //     console.table(response.body.data);

  //     expect(response.statusCode).to.be.equal(200);
  //   });
  // });

  it(`Should get stats`, async () => {
    const response = await request(app).get(`/posts/stats?postDate=2026-01-01&postDateFilter=after&intDate=2026-01-22&intDateFilter=after&intCity=Thal`);

    console.table(response.body.data);

    expect(response.statusCode).to.be.equal(200);
  });

  after(async () => {
    await dbPool.end();
  });
});
