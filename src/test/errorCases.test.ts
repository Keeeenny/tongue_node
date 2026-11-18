import { expect } from "chai";
import sinon from "sinon";
import request from "supertest";
import app from "../appTest";
import { postRepository } from "../repositories/postRepository";
import { userRepository } from "../repositories/userRepository";

// Errore finto che si comporta come quello di MySQL: ha una proprietà `code`
const dbError = (code: string) =>
  Object.assign(new Error(`mysql: ${code}`), { code });

describe("Casi di errore", () => {
  let postCreate: sinon.SinonStub;
  let postPatch: sinon.SinonStub;
  let postDelete: sinon.SinonStub;
  let userCreate: sinon.SinonStub;
  let userPatch: sinon.SinonStub;
  let userDelete: sinon.SinonStub;

  beforeEach(() => {
    // Nessun test tocca il DB vero: i repository sono finti e di base rispondono "tutto ok".
    // Nei singoli test cambio la risposta per simulare l'errore che voglio provare.
    postCreate = sinon.stub(postRepository, "create").resolves(1);
    postPatch = sinon.stub(postRepository, "patch").resolves(true);
    postDelete = sinon.stub(postRepository, "delete").resolves(true);
    userCreate = sinon.stub(userRepository, "create").resolves(1);
    userPatch = sinon.stub(userRepository, "patch").resolves(true);
    userDelete = sinon.stub(userRepository, "delete").resolves(true);
  });

  afterEach(() => {
    sinon.restore(); // rimette a posto tutti gli stub
  });

  // ---------------------------------------------------------------
  // 400 - richieste non valide (il repository non deve nemmeno essere chiamato)
  // ---------------------------------------------------------------
  describe("POST /posts non valida -> 400", () => {
    const cases: [string, unknown][] = [
      ["senza body", undefined],
      ["senza title", { user_id: 1 }],
      ["senza user_id", { title: "Ciao" }],
      ["user_id non numerico", { user_id: "abc", title: "Ciao" }],
      ["campo non ammesso (id)", { user_id: 1, title: "Ciao", id: 99 }],
    ];

    cases.forEach(([name, body]) => {
      it(name, async () => {
        const res = await request(app).post("/posts").send(body as object);
        expect(res.statusCode).to.equal(400);
        expect(postCreate.called).to.equal(false);
      });
    });
  });

  describe("PATCH /posts/:id non valida -> 400", () => {
    const cases: [string, string, unknown][] = [
      ["id non numerico", "/posts/abc", { title: "x" }],
      ["id negativo", "/posts/-1", { title: "x" }],
      ["body vuoto", "/posts/1", {}],
      ["campo non ammesso (user_id)", "/posts/1", { user_id: 3 }],
      ["title non stringa", "/posts/1", { title: 123 }],
    ];

    cases.forEach(([name, url, body]) => {
      it(name, async () => {
        const res = await request(app).patch(url).send(body as object);
        expect(res.statusCode).to.equal(400);
        expect(postPatch.called).to.equal(false);
      });
    });
  });

  describe("DELETE /posts/:id non valida -> 400", () => {
    ["abc", "-1", "0"].forEach((id) => {
      it(`id = ${id}`, async () => {
        const res = await request(app).delete(`/posts/${id}`);
        expect(res.statusCode).to.equal(400);
        expect(postDelete.called).to.equal(false);
      });
    });
  });

  describe("POST /users non valida -> 400", () => {
    const ok = { nickname: "Ken", age: 30, city: "Milano" };
    const cases: [string, unknown][] = [
      ["senza body", undefined],
      ["senza nickname", { age: 30, city: "Milano" }],
      ["senza city", { nickname: "Ken", age: 30 }],
      ["età sotto il minimo (15)", { ...ok, age: 15 }],
      ["età sopra il massimo (121)", { ...ok, age: 121 }],
      ["età non numerica", { ...ok, age: "abc" }],
      ["city vuota", { ...ok, city: "" }],
      ["campo non ammesso (id)", { ...ok, id: 5 }],
    ];

    cases.forEach(([name, body]) => {
      it(name, async () => {
        const res = await request(app).post("/users").send(body as object);
        expect(res.statusCode).to.equal(400);
        expect(userCreate.called).to.equal(false);
      });
    });
  });

  describe("PATCH /users/:id non valida -> 400", () => {
    const cases: [string, string, unknown][] = [
      ["id non numerico", "/users/abc", { city: "Roma" }],
      ["body vuoto", "/users/1", {}],
      ["età sotto il minimo", "/users/1", { age: 15 }],
      ["campo non ammesso (id)", "/users/1", { id: 5 }],
    ];

    cases.forEach(([name, url, body]) => {
      it(name, async () => {
        const res = await request(app).patch(url).send(body as object);
        expect(res.statusCode).to.equal(400);
        expect(userPatch.called).to.equal(false);
      });
    });
  });

  describe("DELETE /users/:id non valida -> 400", () => {
    it("id non numerico", async () => {
      const res = await request(app).delete("/users/abc");
      expect(res.statusCode).to.equal(400);
      expect(userDelete.called).to.equal(false);
    });
  });

  it("JSON malformato -> 400", async () => {
    const res = await request(app)
      .post("/users")
      .set("Content-Type", "application/json")
      .send("{ questo non è json");
    expect(res.statusCode).to.equal(400);
  });

  // ---------------------------------------------------------------
  // 404 - risorsa inesistente (il repository risponde "nessuna riga toccata")
  // ---------------------------------------------------------------
  describe("risorsa inesistente -> 404", () => {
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
      const res = await request(app).patch("/users/9999").send({ city: "Roma" });
      expect(res.statusCode).to.equal(404);
    });

    it("DELETE /users/9999", async () => {
      userDelete.resolves(false);
      const res = await request(app).delete("/users/9999");
      expect(res.statusCode).to.equal(404);
    });
  });

  // ---------------------------------------------------------------
  // 409 / 422 - errori che arrivano dal database
  // ---------------------------------------------------------------
  describe("errori del database", () => {
    it("POST /users con nickname già esistente -> 409", async () => {
      userCreate.rejects(dbError("ER_DUP_ENTRY"));
      const res = await request(app)
        .post("/users")
        .send({ nickname: "Ken", age: 30, city: "Milano" });
      expect(res.statusCode).to.equal(409);
    });

    it("PATCH /users/:id con nickname già esistente -> 409", async () => {
      userPatch.rejects(dbError("ER_DUP_ENTRY"));
      const res = await request(app).patch("/users/1").send({ nickname: "Ken" });
      expect(res.statusCode).to.equal(409);
    });

    it("POST /posts con user_id inesistente -> 422", async () => {
      postCreate.rejects(dbError("ER_NO_REFERENCED_ROW_2"));
      const res = await request(app)
        .post("/posts")
        .send({ user_id: 9999, title: "Ciao" });
      expect(res.statusCode).to.equal(422);
    });
  });

  // ---------------------------------------------------------------
  // 500 - errore inatteso: al client solo un messaggio generico
  // ---------------------------------------------------------------
  it("errore inatteso -> 500 senza esporre i dettagli", async () => {
    sinon.stub(console, "error"); // evito il rumore nel terminale
    sinon.stub(console, "log");
    postCreate.rejects(new Error("password=segreto host=db.interno"));

    const res = await request(app)
      .post("/posts")
      .send({ user_id: 1, title: "Ciao" });

    expect(res.statusCode).to.equal(500);
    expect(res.body.message.toLowerCase()).to.equal("internal server error");
    expect(JSON.stringify(res.body)).to.not.include("segreto");
  });
});
