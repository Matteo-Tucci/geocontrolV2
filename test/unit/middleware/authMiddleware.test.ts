import { authenticateUser, AuthenticatedRequest } from "@middlewares/authMiddleware";
import * as authService from "@services/authService";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { UserType } from "@models/UserType";

jest.mock("@services/authService");
const mockedProcessToken = authService.processToken as jest.MockedFunction<
  typeof authService.processToken
>;

describe("authenticateUser middleware", () => {
  let req: Partial<AuthenticatedRequest>;
  let res: Partial<unknown>;
  let next: jest.Mock;

  beforeEach(() => {
    req = { headers: { authorization: "Bearer valid.token.valid" } } as any;
    res = {} as any;
    next = jest.fn();
    mockedProcessToken.mockClear();
  });

  it("calls processToken in the right way ", async () => {
    mockedProcessToken.mockResolvedValue(undefined);

    const middleware = authenticateUser([UserType.Admin]);
    await middleware(req as AuthenticatedRequest, res as any, next);

    expect(mockedProcessToken).toHaveBeenCalledWith(
      "Bearer valid.token.valid",
      [UserType.Admin]
    );
    expect(next).toHaveBeenCalledWith();
  });
    it("calls next() with an UnauthorizedError thrown by processToken ", async () => {
        mockedProcessToken.mockRejectedValue(new UnauthorizedError("Unauthorized"));
    
        const middleware = authenticateUser();
        await middleware(req as AuthenticatedRequest, res as any, next);
    
        expect(mockedProcessToken).toHaveBeenCalledWith(
        "Bearer valid.token.valid",
        []
        );
        expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
    });

  
});