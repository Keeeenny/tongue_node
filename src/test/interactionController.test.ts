import { assert, expect } from "chai";
import sinon from "sinon";
import app from "../appTest";
import request from "supertest";
import { Id } from "../utils/types";

describe.only("interactionController", () => {
  let commentId: Id;
  let likeId: Id;

  const createCommentPayload = {
    user_id: 22,
    post_id: 9,
    type: "comment",
    content: "I forgor",
  };

  const createLikePayload = {
    user_id: 22,
    post_id: 9,
    type: "like",
    content: "",
  };

  const updateCommentPayload = {
    content: "I remember",
  };

  before(async () => {
    const res = await request(app).get("/interactions");
  });

  afterEach(async () => {
    const response = await request(app).get("/interactions");
    console.log("\n--- Actual DB state ---");
    console.table(response.body.data);
  });

  //Create a comment
  it("Should write a new comment", async () => {
    const response = await request(app)
      .post("/interactions")
      .send(createCommentPayload);

    commentId = response.body.data.id;

    console.log("Test begun with comment Id:", commentId);
    expect(response.statusCode).to.be.equal(201);
  });

  //Create a like
  it("Should create a new like", async () => {
    const response = await request(app)
      .post(`/interactions`)
      .send(createLikePayload);

    likeId = response.body.data.id;

    console.log("Test begun with like Id:", likeId);
    expect(response.statusCode).to.be.equal(201);
  });

  //Updates
  it("Should update the content", async () => {
    const response = await request(app)
      .patch(`/interactions/${commentId}`)
      .send(updateCommentPayload);

    expect(response.statusCode).to.be.equal(200);
  });

  // Delete a comment and a like
  it("Should delete a comment", async () => {
    const response = await request(app).delete(`/interactions/${commentId}`);

    expect(response.statusCode).to.be.equal(200);
  });

  it("Should delete a like", async () => {
    const response = await request(app).delete(`/interactions/${likeId}`);

    expect(response.statusCode).to.be.equal(200);
  });
});
