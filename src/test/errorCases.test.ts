import { expect } from "chai";
import sinon from "sinon";
import request from "supertest";
import app from "../appTest";
import { postRepository } from "../repositories/postRepository";
import { userRepository } from "../repositories/userRepository";

// Fake MySQL Error
const dbError = (code: string) =>
  Object.assign(new Error(`mysql: ${code}`), { code });

describe.only("Error cases", () => {
  let postCreate: sinon.SinonStub;
  let postPatch: sinon.SinonStub;
  let postDelete: sinon.SinonStub;
  let userCreate: sinon.SinonStub;
  let userPatch: sinon.SinonStub;
  let userDelete: sinon.SinonStub;

  beforeEach(() => {

    postCreate = sinon.stub(postRepository, "create").resolves(1);
    postPatch = sinon.stub(postRepository, "patch").resolves(true);
    postDelete = sinon.stub(postRepository, "delete").resolves(true);
    userCreate = sinon.stub(userRepository, "create").resolves(1);
    userPatch = sinon.stub(userRepository, "patch").resolves(true);
    userDelete = sinon.stub(userRepository, "delete").resolves(true);
  });

  afterEach(() => {
    sinon.restore();
  });

  // ---------------------------------------------------------------
  // 400
  // ---------------------------------------------------------------
  describe("invalid POST /posts -> 400", () => {
    const cases: [string, unknown][] = [
      ["no body", undefined],
      ["missing title", { user_id: 1 }],
      ["missing user_id", { title: "Hello" }],
      ["non-numeric user_id", { user_id: "abc", title: "Hello" }],
      ["disallowed field (id)", { user_id: 1, title: "Hello", id: 99 }],
    ];

    cases.forEach(([name, body]) => {
      it(name, async () => {
        const res = await request(app).post("/posts").send(body as object);
        expect(res.statusCode).to.equal(400);
        expect(postCreate.called).to.equal(false);
      });
    });
  });

  describe("invalid PATCH /posts/:id -> 400", () => {
    const cases: [string, string, unknown][] = [
      ["non-numeric id", "/posts/abc", { title: "x" }],
      ["negative id", "/posts/-1", { title: "x" }],
      ["empty body", "/posts/1", {}],
      ["disallowed field (user_id)", "/posts/1", { user_id: 3 }],
      ["title is not a string", "/posts/1", { title: 123 }],
    ];

    cases.forEach(([name, url, body]) => {
      it(name, async () => {
        const res = await request(app).patch(url).send(body as object);
        expect(res.statusCode).to.equal(400);
        expect(postPatch.called).to.equal(false);
      });
    });
  });

  describe("invalid DELETE /posts/:id -> 400", () => {
    ["abc", "-1", "0"].forEach((id) => {
      it(`id = ${id}`, async () => {
        const res = await request(app).delete(`/posts/${id}`);
        expect(res.statusCode).to.equal(400);
        expect(postDelete.called).to.equal(false);
      });
    });
  });

  describe("invalid POST /users -> 400", () => {
    const ok = { nickname: "Ken", age: 30, city: "Milan" };
    const cases: [string, unknown][] = [
      ["no body", undefined],
      ["missing nickname", { age: 30, city: "Milan" }],
      ["missing city", { nickname: "Ken", age: 30 }],
      ["age below minimum (15)", { ...ok, age: 15 }],
      ["age above maximum (121)", { ...ok, age: 121 }],
      ["non-numeric age", { ...ok, age: "abc" }],
      ["empty city", { ...ok, city: "" }],
      ["disallowed field (id)", { ...ok, id: 5 }],
    ];

    cases.forEach(([name, body]) => {
      it(name, async () => {
        const res = await request(app).post("/users").send(body as object);
        expect(res.statusCode).to.equal(400);
        expect(userCreate.called).to.equal(false);
      });
    });
  });

  describe("invalid PATCH /users/:id -> 400", () => {
    const cases: [string, string, unknown][] = [
      ["non-numeric id", "/users/abc", { city: "Rome" }],
      ["empty body", "/users/1", {}],
      ["age below minimum", "/users/1", { age: 15 }],
      ["disallowed field (id)", "/users/1", { id: 5 }],
    ];

    cases.forEach(([name, url, body]) => {
      it(name, async () => {
        const res = await request(app).patch(url).send(body as object);
        expect(res.statusCode).to.equal(400);
        expect(userPatch.called).to.equal(false);
      });
    });
  });

  describe("invalid DELETE /users/:id -> 400", () => {
    it("non-numeric id", async () => {
      const res = await request(app).delete("/users/abc");
      expect(res.statusCode).to.equal(400);
      expect(userDelete.called).to.equal(false);
    });
  });

  it("malformed JSON -> 400", async () => {
    const res = await request(app)
      .post("/users")
      .set("Content-Type", "application/json")
      .send("{ this is not json");
    expect(res.statusCode).to.equal(400);
  });

  // ---------------------------------------------------------------
  // 404
  // ---------------------------------------------------------------
  describe("non-existent resource -> 404", () => {
    it("PATCH /posts/9999", async () => {
      postPatch.resolves(false);
      const res = await request(app).patch("/posts/9999").send({ title: "x" });
      expect(res.statusCode).to.equal(404);
    });

    it("DELETE /posts/9999", async () => {
      postDelete.resolves(false);
      const res = await request(app).delete("/posts/9999");
      expect(res.statusCode).to.equal(404);
    });

    it("PATCH /users/9999", async () => {
      userPatch.resolves(false);
      const res = await request(app).patch("/users/9999").send({ city: "Rome" });
      expect(res.statusCode).to.equal(404);
    });

    it("DELETE /users/9999", async () => {
      userDelete.resolves(false);
      const res = await request(app).delete("/users/9999");
      expect(res.statusCode).to.equal(404);
    });
  });

  // ---------------------------------------------------------------
  // 409 / 422
  // ---------------------------------------------------------------
  describe("database errors", () => {
    it("POST /users with an existing nickname -> 409", async () => {
      userCreate.rejects(dbError("ER_DUP_ENTRY"));
      const res = await request(app)
        .post("/users")
        .send({ nickname: "Ken", age: 30, city: "Milan" });
      expect(res.statusCode).to.equal(409);
    });

    it("PATCH /users/:id with an existing nickname -> 409", async () => {
      userPatch.rejects(dbError("ER_DUP_ENTRY"));
      const res = await request(app).patch("/users/1").send({ nickname: "Ken" });
      expect(res.statusCode).to.equal(409);
    });

    it("POST /posts with a non-existent user_id -> 422", async () => {
      postCreate.rejects(dbError("ER_NO_REFERENCED_ROW_2"));
      const res = await request(app)
        .post("/posts")
        .send({ user_id: 9999, title: "Hello" });
      expect(res.statusCode).to.equal(422);
    });
  });

  // ---------------------------------------------------------------
  // 500
  // ---------------------------------------------------------------
  it("unexpected error -> 500 without exposing details", async () => {
    sinon.stub(console, "error"); // avoid noise in the terminal
    sinon.stub(console, "log");
    postCreate.rejects(new Error("password=secret host=internal.db"));

    const res = await request(app)
      .post("/posts")
      .send({ user_id: 1, title: "Hello" });

    expect(res.statusCode).to.equal(500);
    expect(res.body.message.toLowerCase()).to.equal("internal server error");
    expect(JSON.stringify(res.body)).to.not.include("secret");
  });
});