import { assert, expect } from "chai";
import app from "../appTest";
import request from "supertest";

describe("postController", () => {
  let postId: number;

  const createPayload = {
    user_id: 4,
    title: "Title",
  };

  const updateTitlePayload = {
    title: "A better title",
  };

  before(async () => {
    const res = await request(app).get("/posts");
    for (const post of res.body.data) {
      if (post.title === createPayload.title) {
        await request(app).delete(`/posts/${post.id}`);
      }
    }
  });

  afterEach(async () => {
    const response = await request(app).get("/posts");
    console.log("\n--- Actual DB state ---");
    console.table(response.body.data);
  });

  //Create
  it("Should create a new post", async () => {
    const response = await request(app).post("/posts").send(createPayload);

    postId = response.body.data.id;

    console.log("Test begun with post Id:", postId);
    expect(response.statusCode).to.be.equal(201);
  });

  //Updates
  it("Should update the title", async () => {
    const response = await request(app)
      .patch(`/posts/${postId}`)
      .send(updateTitlePayload);

    expect(response.statusCode).to.be.equal(200);
  });

  //Delete
  it("Should delete a post", async () => {
    const response = await request(app).delete(`/posts/${postId}`);

    expect(response.statusCode).to.be.equal(200);
  });
});
