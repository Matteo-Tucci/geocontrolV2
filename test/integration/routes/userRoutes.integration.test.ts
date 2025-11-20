import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as userController from "@controllers/userController";
import { UserType } from "@models/UserType";
import { User as UserDTO } from "@dto/User";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";

jest.mock("@services/authService");
jest.mock("@controllers/userController");

describe("User Routes (integration)", () => {
  const token = "Bearer faketoken";

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("URoute01: get all users", () => {
    it("URoute01_1: success", async () => {
      const mockUsers: UserDTO[] = [
        { username: "admin", type: UserType.Admin },
        { username: "viewer", type: UserType.Viewer },
      ];

      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.getAllUsers as jest.Mock).mockResolvedValue(mockUsers);

      const response = await request(app)
        .get("/api/v1/users")
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockUsers);
      expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
      ]);
      expect(userController.getAllUsers).toHaveBeenCalled();
    });

    it("URoute01_2: 401 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });

      const response = await request(app)
        .get("/api/v1/users")
        .set("Authorization", "Bearer invalid");

      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });

    it("URoute01_3: 403 InsufficientRightsError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .get("/api/v1/users")
        .set("Authorization", token);

      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("URoute01_4: 500 Error thrown because of createUser", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.getAllUsers as jest.Mock).mockImplementation(() => {
        throw new Error("Error");
      });

      const res = await request(app)
        .get("/api/v1/users")
        .set("Authorization", token);
      expect(res.status).toBe(500);
      expect(res.body.message).toMatch(/Error/);
    });
  });

  describe("URoute02: get user by username", () => {
    it("URoute02_1: success", async () => {
      const mockUser: UserDTO = { username: "admin", type: UserType.Admin };

      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.getUser as jest.Mock).mockResolvedValue(mockUser);

      const response = await request(app)
        .get("/api/v1/users/admin")
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockUser);
      expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
      ]);
      expect(userController.getUser).toHaveBeenCalledWith("admin");
    });

    it("URoute02_2: 401 UnhautorizedError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });

      const response = await request(app)
        .get("/api/v1/users/admin")
        .set("Authorization", "Bearer invalid");

      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });

    it("URoute02_3: 403 InsufficientRightsError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .get("/api/v1/users/admin")
        .set("Authorization", token);

      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("URoute02_4: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.getUser as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("User not found");
      });

      const response = await request(app)
        .get("/api/v1/users/nonexistent")
        .set("Authorization", token);

      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/User not found/);
    });
  });

  describe("URoute03: create user", () => {
    it("URoute03_1: success", async () => {
      const newUser: UserDTO = {
        username: "newuser",
        password: "password123",
        type: UserType.Operator,
      };

      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.createUser as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .post("/api/v1/users")
        .set("Authorization", token)
        .send(newUser);

      expect(response.status).toBe(201);
      expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
      ]);
      expect(userController.createUser).toHaveBeenCalledWith(newUser);
    });

    it("URoute03_2: 401 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });

      const response = await request(app)
        .post("/api/v1/users")
        .set("Authorization", "Bearer invalid")
        .send({
          username: "newuser",
          password: "password123",
          type: UserType.Operator,
        });

      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });

    it("URoute03_3: 403 InsufficientRightsError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .post("/api/v1/users")
        .set("Authorization", token)
        .send({
          username: "newuser",
          password: "password123",
          type: UserType.Operator,
        });

      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("URoute03_4: 409 ConflictError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.createUser as jest.Mock).mockImplementation(() => {
        throw new ConflictError("User already exists");
      });
      const response = await request(app)
        .post("/api/v1/users")
        .set("Authorization", token)
        .send({
          username: "existinguser",
          password: "password123",
          type: UserType.Operator,
        });
      expect(response.status).toBe(409);
      expect(response.body.message).toMatch(/User already exists/);
    });
  });

  describe("URoute04: delete user", () => {
    it("URoute04_1: success", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.deleteUser as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .delete("/api/v1/users/newuser")
        .set("Authorization", token);

      expect(response.status).toBe(204);
      expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
      ]);
      expect(userController.deleteUser).toHaveBeenCalledWith("newuser");
    });

    it("URoute04_2: 401 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });

      const response = await request(app)
        .delete("/api/v1/users/newuser")
        .set("Authorization", "Bearer invalid");

      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });

    it("URoute04_3: 403 InsufficientRightsError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .delete("/api/v1/users/newuser")
        .set("Authorization", token);

      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("URoute04_4: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (userController.deleteUser as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("User not found");
      });

      const response = await request(app)
        .delete("/api/v1/users/nonexistent")
        .set("Authorization", token);

      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/User not found/);
    });
  });
});
