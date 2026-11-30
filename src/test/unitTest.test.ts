import { assert, expect } from "chai";
import sinon from "sinon";
import app from "../appTest";
import request from "supertest";

import { userRepository } from "../repositories/userRepository";
import { postRepository } from "../repositories/postRepository";
import { exec } from "node:child_process";

describe("Various Test", () => {
  it("Should test something", async () => {
    const response = await request(app).get("/posts");
    console.log("\n--- Actual DB state ---");
    console.table(response.body.data);
  });
});
