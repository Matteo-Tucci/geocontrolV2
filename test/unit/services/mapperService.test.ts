import { createTokenDTO, createSensorDTO, createUserDTO } from "@services/mapperService";

describe("MapperService missing tests", () => {
    it("createTokenDTO ", () => {
        const param = "testToken";
        const result = createTokenDTO(param);
        expect(result).toEqual({ token: param });
    });
});