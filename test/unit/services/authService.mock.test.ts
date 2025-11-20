import * as authService from '@services/authService';
import { UserDAO } from '@models/dao/UserDAO';
import { UserType } from '@models/UserType';
import { UnauthorizedError } from '@models/errors/UnauthorizedError';
import { InsufficientRightsError } from '@models/errors/InsufficientRightsError';


jest.mock('jsonwebtoken', () => ({
    sign: jest.fn(),
    verify: jest.fn(),
}));

jest.mock('@repositories/UserRepository', () => ({
    UserRepository: jest.fn()
}));


describe('AuthService', () => {
    beforeEach(() => {
            jest.clearAllMocks();
        });
    describe('generateToken', () => {
        

        it('should generate token', () => {
            const jwt = require('jsonwebtoken');
            jwt.sign.mockReturnValue('mocked.jwt.token');
            const user: UserDAO = { username: 'testuser', type: UserType.Admin, password: 'password' };
            const token = authService.generateToken(user);
            expect(jwt.sign).toHaveBeenCalledWith(user, expect.anything(), { expiresIn: expect.anything() });
            expect(token).toBe('mocked.jwt.token');
        });
    });

    describe('processToken', () => {
        beforeEach(() => {
            jest.clearAllMocks();
        });

        it('should verify token and call repository without errors', async () => {
            const jwt = require('jsonwebtoken');
            jwt.verify.mockReturnValue({ username: 'testuser', type: UserType.Admin });
            const mockUserRepo = {
                getUserByUsername: jest.fn().mockResolvedValue({ username: 'testuser', type: UserType.Admin })
            };
           
            const { UserRepository } = require('@repositories/UserRepository');
            UserRepository.mockImplementation(() => mockUserRepo);

            await expect(authService.processToken('Bearer validtoken', [UserType.Admin || UserType.Viewer || UserType.Operator])).resolves.toBeUndefined(); 
        });

        it('should verify token and call repository without errors, without passing an array of UserType', () => {
            expect(authService.processToken('Bearer validtoken')).resolves.toBeUndefined();
        });

        it('should throw UnauthorizedError if token is not present', async () => {
            await expect(authService.processToken(undefined, [UserType.Admin])).rejects.toThrow(UnauthorizedError);
        });

        it('should throw UnauthorizedError if token format is invalid', async () => {
            await expect(authService.processToken('InvalidToken', [UserType.Admin])).rejects.toThrow(UnauthorizedError);
        });

        it('should throw UnauthorizedError if jwt.verify throws an error', async () => {
            const jwt = require('jsonwebtoken');
            jwt.verify.mockImplementation(() => { throw new Error('jwt error'); });
            await expect(authService.processToken('Bearer invalid', [UserType.Admin])).rejects.toThrow(UnauthorizedError);
        });

        it('should throw UnauthorizedError if user does not exist', async () => {
            const jwt = require('jsonwebtoken');
            jwt.verify.mockReturnValue({ username: 'testuser', type: UserType.Admin });
            const { UserRepository } = require('@repositories/UserRepository');
            UserRepository.mockImplementation(() => ({
                getUserByUsername: jest.fn().mockRejectedValue(new Error('User not found'))
            }));

            await expect(authService.processToken('Bearer validtoken', [UserType.Admin])).rejects.toThrow(UnauthorizedError);
        });

        it('should throw InsufficientRightsError if user role is insufficient', async () => {
            const jwt = require('jsonwebtoken');
            jwt.verify.mockReturnValue({ username: 'testuser', type: UserType.Viewer });
            const { UserRepository } = require('@repositories/UserRepository');
            UserRepository.mockImplementation(() => ({
                getUserByUsername: jest.fn().mockResolvedValue({ username: 'testuser', type: UserType.Viewer })
            }));

            await expect(authService.processToken('Bearer validtoken', [UserType.Admin])).rejects.toThrow(InsufficientRightsError);
        });
    });

});