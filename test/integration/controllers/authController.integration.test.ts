import * as authController from '@controllers/authController';
import { UserDAO } from '@dao/UserDAO';
import { UserType } from '@models/UserType';
import { UnauthorizedError } from '@models/errors/UnauthorizedError';
import { Token } from '@models/dto/Token';
import { UserRepository } from '@repositories/UserRepository';
import * as authService from '@services/authService';
import { createTokenDTO, createUserDTO } from '@services/mapperService';

jest.mock('@repositories/UserRepository');

describe('AuthController integration', () => {
  describe('ACont01: get token for user', () => {
    it('ACont01_1: success', async () => {
      const mockUser: UserDAO = {
        username: 'testuser',
        type: UserType.Admin,
        password: 'password',
      };

      const expectedToken: Token = {
        token: 'mocked.jwt.token',
      };

      (UserRepository as jest.Mock).mockImplementation(() => ({
        getUserByUsername: jest.fn().mockResolvedValue(mockUser),
      }));

      jest.spyOn(authService, 'generateToken').mockReturnValue('mocked.jwt.token');

      const result = await authController.getToken(
        createUserDTO(mockUser.username, mockUser.type, mockUser.password)
      );

      expect(result).toEqual(createTokenDTO('mocked.jwt.token'));
    });

    it('ACont01_2: UnauthorizedError if password is incorrect', async () => {
      const mockUser: UserDAO = {
        username: 'testuser',
        type: UserType.Admin,
        password: 'password',
      };

      (UserRepository as jest.Mock).mockImplementation(() => ({
        getUserByUsername: jest.fn().mockResolvedValue(mockUser),
      }));

      await expect(
        authController.getToken(createUserDTO(mockUser.username, mockUser.type, 'wrongpassword'))
      ).rejects.toThrow(UnauthorizedError);
    });
  });
});