import {
  findArrayOrThrowNotFound,
  parseISODateParamToUTC,
  parseStringArrayParam,
} from "@utils";
import { NotFoundError } from "@models/errors/NotFoundError";

describe("Suite to cover missing lines in utils.ts", () => {
  it("findArrayOrThrowNotFound when Not Found", () => {
    const array = undefined;
    const errorMessage = "Item not found";

    expect(() =>
      findArrayOrThrowNotFound(array, () => null, errorMessage)
    ).toThrow(NotFoundError);
  });

  it("passing a string to parseStringArrayParam", () => {
    const param = "a, b, c";
    const result = parseStringArrayParam(param);
    expect(result).toEqual(["a", "b", "c"]);
  });

  it("passing a non-string array to parseStringArrayParam", () => {
    const param = [5, 6, 7];
    const result = parseStringArrayParam(param);
    expect(result).toEqual([]);
  });

  it("passing a string array to parseStringArrayParam", () => {
    const param: Array<string> = ["a b", "b c", "c d"];
    const result = parseStringArrayParam(param);
    expect(result).toEqual(["a b", "b c", "c d"]);
  });

  it("passing NOT a string to parseISODateParamToUTC", () => {
    expect(parseISODateParamToUTC(404)).toBeUndefined();
  });

  it("parseISO(...) is correctly called", () => {
    const param = "2023-10-01T12:00:00Z";
    const result = parseISODateParamToUTC(param);
    expect(result).toEqual(new Date("2023-10-01T12:00:00Z"));
  });
  it("parseISO(...) is correctly called with invalid date", () => {
    const param = "invalid-date";
    const result = parseISODateParamToUTC(param);
    expect(result).toBeUndefined();
  });
});
