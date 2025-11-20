import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

describe("user tests (e2e)", () => {
  let token: string;

  beforeAll(async () => {
    await beforeAllE2e();
    token = generateToken(TEST_USERS.admin);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  describe("UE2e01 GET /users (e2e)", () => {
    it("UE2e01_1 get all users", async () => {
      const res = await request(app)
        .get("/api/v1/users")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(3);

      const usernames = res.body.map((u: any) => u.username).sort();
      const types     = res.body.map((u: any) => u.type).sort();

      expect(usernames).toEqual(["admin", "operator", "viewer"]);
      expect(types).toEqual(["admin", "operator", "viewer"]);
    });

    it("UE2e01_2 get all users: 401 UnauthorizedError", async () => {
      const res = await request(app)
        .get("/api/v1/users")
        .set("Authorization", "Bearer invalid");
      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Unauthorized/);
    });

    it("UE2e01_3 get all users: 403 InsufficientRightsError", async () => {
      const res = await request(app)
        .get("/api/v1/users")
        .set("Authorization", `Bearer ${generateToken(TEST_USERS.viewer)}`);
      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Forbidden/);
    });
  });

  describe("UE2e02 GET /users/{username} (e2e)", () => {
    it("UE2e02_1 get user", async () => {
      const res = await request(app)
        .get("/api/v1/users/admin")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.username).toBe("admin");
      expect(res.body.type).toBe("admin");
    });

    it("UE2e02_2 get user: 401 UnauthorizedError", async () => {
      const res = await request(app)
        .get("/api/v1/users/admin")
        .set("Authorization", "Bearer invalid");

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Unauthorized/);
    });

    it("UE2e02_3 get user: 403 InsufficientRightsError", async () => {
      const res = await request(app)
        .get("/api/v1/users/admin")
        .set("Authorization", `Bearer ${generateToken(TEST_USERS.viewer)}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Forbidden/);
    });

    it("UE2e02_4 get user: 404 NotFoundError", async () => {
      const res = await request(app)
        .get("/api/v1/users/invaliduser")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /User with username 'invaliduser' not found/
      );
    });
  });

  describe("UE2e03 POST /users (e2e)", () => {
    it("UE2e03_1 create user", async () => {
      const newUser = {
        username: "newuser",
        password: "newpassword",
        type: "operator",
      };

      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${token}`)
        .send(newUser);

      expect(res.status).toBe(201);
    });

    it("UE2e03_2 create user: 400 Invalid Input Data", async () => {
      const newUser = {
        wrongNameUsername: "newuser",
        password: "newpassword",
        type: "invalidtype",
      };
      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${token}`)
        .send(newUser);
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(
        /request\/body must have required property 'username'/
      );
    });

    it("UE2e03_3 create user: 401 UnauthorizedError", async () => {
      const newUser = {
        username: "newuser",
        password: "newpassword",
        type: "operator",
      };

      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", "Bearer invalid")
        .send(newUser);

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Unauthorized/);
    });

    it("UE2e03_4 create user: 403 InsufficientRightsError", async () => {
      const newUser = {
        username: "newuser",
        password: "newpassword",
        type: "operator",
      };

      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${generateToken(TEST_USERS.viewer)}`)
        .send(newUser);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Forbidden/);
    });

    it("UE2e03_5 create user: 409 ConflictError", async () => {
      const newUser = {
        username: "admin",
        password: "newpassword",
        type: "operator",
      };

      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${token}`)
        .send(newUser);

      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(
        /User with username 'admin' already exists/
      );
    });
  });

  describe("UE2e04 DELETE /users/{username} (e2e)", () => {
    it("UE2e04_1 delete user", async () => {
      const res = await request(app)
        .delete("/api/v1/users/newuser")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(204);
    });

    it("UE2e04_2 delete user: 401 UnauthorizedError", async () => {
      const res = await request(app)
        .delete("/api/v1/users/newuser")
        .set("Authorization", "Bearer invalid");
      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Unauthorized/);
    });

    it("UE2e04_3 delete user: 403 InsufficientRightsError", async () => {
      const res = await request(app)
        .delete("/api/v1/users/newuser")
        .set("Authorization", `Bearer ${generateToken(TEST_USERS.viewer)}`);
      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Forbidden/);
    });

    it("UE2e04_4 delete user: 404 NotFoundError", async () => {
      const res = await request(app)
        .delete("/api/v1/users/invaliduser")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /User with username 'invaliduser' not found/
      );
    });
  });
});
