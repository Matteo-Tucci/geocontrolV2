import { createAppError } from "@services/errorService";
import { AppError } from "@errors/AppError";
import { logError } from "@services/loggingService";
import { createErrorDTO } from "@services/mapperService";
import { ErrorDTO } from "@dto/ErrorDTO";

describe("Missing ErrorService.ts missing lines", () => {
    it("flow without entering if ", () => {
        const result = createAppError(101);
        expect(result).toEqual(createErrorDTO(500, "Internal Server Error", "InternalServerError"));
    });
});