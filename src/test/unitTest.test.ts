import { assert, expect } from "chai";
import sinon from "sinon";
import app from "../appTest";
import request from "supertest";

import { userRepository } from "../repositories/userRepository";
import { postRepository } from "../repositories/postRepository";
import { exec } from "node:child_process";

describe.only("Various Test", () => {
  const createPayload = {
    user_id: 144,
    title: "My First Post",
  };

  let createPostStub: sinon.SinonStub;
  let deletePostStub: sinon.SinonStub;
  let patchPostStub: sinon.SinonStub;

  beforeEach(() => {

    patchPostStub = sinon.stub(postRepository, "patch").resolves();
  });

  afterEach(() => {
 
    patchPostStub.restore();
  });

    const updateNicknamePayload = {
    nickname: "Arnold",
  };


  it("Should create a new post", async () => {
    const response = await request(app).post("/posts").send(createPayload);


    expect(response.statusCode).to.be.equal(201);
  });

    // expect(patchPostStub.calledOnce).
});
