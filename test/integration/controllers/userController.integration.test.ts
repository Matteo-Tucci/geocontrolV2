import * as userController from "@controllers/userController";
import { UserDAO } from "@dao/UserDAO";
import { UserType } from "@models/UserType";
import { UserRepository } from "@repositories/UserRepository";

jest.mock("@repositories/UserRepository");

describe("UserController integration", () => {
  describe("UCont01: get User", () => {
    it("UCont01_1: success", async () => {
      const fakeUserDAO: UserDAO = {
        username: "testuser",
        password: "secret",
        type: UserType.Operator,
      };

      const expectedDTO = {
        username: fakeUserDAO.username,
        type: fakeUserDAO.type,
      };

      (UserRepository as jest.Mock).mockImplementation(() => ({
        getUserByUsername: jest.fn().mockResolvedValue(fakeUserDAO),
      }));

      const result = await userController.getUser("testuser");

      expect(result).toEqual({
        username: expectedDTO.username,
        type: expectedDTO.type,
      });
      expect(result).not.toHaveProperty("password");
    });
  });

  describe("UCont02: get all users", () => {
    it("UCont02_1: success", async () => {
      const mockUsers: UserDAO[] = [
        { username: "admin", password: "secret", type: UserType.Admin },
        { username: "viewer", password: "secret", type: UserType.Viewer },
      ];

      const expectedUsersDTO = mockUsers.map((user) => ({
        username: user.username,
        type: user.type,
      }));

      (UserRepository as jest.Mock).mockImplementation(() => ({
        getAllUsers: jest.fn().mockResolvedValue(mockUsers),
      }));

      const result = await userController.getAllUsers();

      expect(result).toHaveLength(2);
      expect(result).toEqual(expectedUsersDTO);
    });
  });

  describe("UCont03: create user", () => {

    it("UCont03_1: success", async () => {
      const newUser: UserDAO = {
        username: "newuser",
        password: "newpassword",
        type: UserType.Operator,
      };

      const mockCreate = jest.fn().mockResolvedValue(newUser);
      (UserRepository as jest.Mock).mockImplementation(() => ({
        createUser: mockCreate,
      }));

      await userController.createUser(newUser);

      expect(mockCreate).toHaveBeenCalledWith(
        newUser.username,
        newUser.password,
        newUser.type
      );
    });
  });

  describe("UCont04: delete user", () => {
    it("UCont04_1: success", async () => {
      const username = "testuser";

      const mockDelete = jest.fn().mockResolvedValue(undefined);
      (UserRepository as jest.Mock).mockImplementation(() => ({
        deleteUser: mockDelete,
      }));

      await userController.deleteUser(username);

      expect(mockDelete).toHaveBeenCalledWith(username);
    });
  });
});
