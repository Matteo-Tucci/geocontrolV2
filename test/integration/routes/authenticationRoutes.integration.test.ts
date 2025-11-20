import request from "supertest";
import { app } from "@app";
import * as authController from "@controllers/authController";
import { UserFromJSON } from "@dto/User";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";

jest.mock("@controllers/authController");

describe("Authentication Routes (integration)", () => {
  const url = "/api/v1/auth";

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("ARoute01: POST /auth", () => {
    it("ARoute01_1: success", async () => {
      const fakeToken = { token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWV9.dyt0CoTl4WoVjAHI9Q_CwSKhl6d_9rhM3NrXuJttkao" };
      (authController.getToken as jest.Mock).mockResolvedValue(fakeToken);

      const credentials = { username: "user1", password: "pass1" };
      const res = await request(app)
        .post(url)
        .send(credentials);

      expect(res.status).toBe(200);
      expect(res.body).toEqual(fakeToken);
      expect(authController.getToken).toHaveBeenCalledTimes(1);
      expect(authController.getToken)
        .toHaveBeenCalledWith(UserFromJSON(credentials));
    });

    it("ARoute01_2: 401 UnauthorizedError", async () => {
      (authController.getToken as jest.Mock).mockRejectedValue(
        new UnauthorizedError("Invalid credentials")
      );
      const credentials = { username: "user1", password: "wrong" };

      const res = await request(app)
        .post(url)
        .send(credentials);

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Invalid credentials/);
    });

    it("ARoute01_3: 500 InternalServerError", async () => {
      (authController.getToken as jest.Mock).mockImplementation(() => {
        throw new Error("Unexpected error");
      });

      const credentials = { username: "user1", password: "pass1" };
      const res = await request(app)
        .post(url)
        .send(credentials);

      expect(res.status).toBe(500);
      expect(res.body.message).toMatch(/Unexpected error/);
    });
  });
});