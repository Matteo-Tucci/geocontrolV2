import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import { UserType } from "@models/UserType";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { BadRequest } from "express-openapi-validator/dist/openapi.validator";
import { NotFoundError } from "@models/errors/NotFoundError";
import {
  Measurement as MeasurementDTO,
  MeasurementToJSON,
} from "@dto/Measurement";
import * as measurementController from "@controllers/measurementController";
import { Stats, StatsToJSON } from "@dto/Stats";
import { MeasurementsToJSON } from "@models/dto/Measurements";

jest.mock("@services/authService");
jest.mock("@controllers/userController");
jest.mock("@controllers/gatewayController");
jest.mock("@controllers/networkController");
jest.mock("@controllers/sensorController");
jest.mock("@controllers/measurementController");

describe("Measurement Routes (integration)", () => {
  const token = "Bearer test-token";

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("MRoute01: store measurement", () => {
    it("MRoute01_1: success", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      const measures: MeasurementDTO[] = [
        {
          createdAt: new Date(),
          value: 25.5,
        },
        {
          createdAt: new Date(),
          value: 30.0,
        },
      ];

      (measurementController.createMeasurement as jest.Mock).mockResolvedValue(
        {}
      );

      const response = await request(app)
        .post(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .send(measures);
      expect(response.status).toBe(201);
      expect(response.body).toEqual({});

      expect(measurementController.createMeasurement).toHaveBeenCalledTimes(2);
      expect(measurementController.createMeasurement).toHaveBeenNthCalledWith(
        1,
        "test-network",
        "ff:01",
        "ff:02",
        expect.objectContaining({
          createdAt: expect.any(Date),
          value: 25.5,
        })
      );
      expect(measurementController.createMeasurement).toHaveBeenNthCalledWith(
        2,
        "test-network",
        "ff:01",
        "ff:02",
        expect.objectContaining({
          createdAt: expect.any(Date),
          value: 30.0,
        })
      );
    });

    it("MRoute01_2: 400 InvalidInputDataError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      const measures: MeasurementDTO[] = [
        {
          createdAt: new Date(),
          value: 25.5,
        },
        {
          createdAt: new Date(),
          value: 30.0,
        },
      ];

      (measurementController.createMeasurement as jest.Mock).mockRejectedValue(
        new BadRequest({
          path: "/measurements",
          message: "Bad Request",
        })
      );

      const response = await request(app)
        .post(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .send(measures);
      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(/Bad Request/);
    });

    it("MRoute01_3: 401 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "viewer",
        type: UserType.Viewer,
      });
      const measures: MeasurementDTO[] = [
        {
          createdAt: new Date(),
          value: 25.5,
        },
        {
          createdAt: new Date(),
          value: 30.0,
        },
      ];

      (measurementController.createMeasurement as jest.Mock).mockRejectedValue(
        new UnauthorizedError("Unauthorized")
      );

      const response = await request(app)
        .post(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .send(measures);
      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });

    it("MRoute01_4: 403 InsufficientRightsError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const measures: MeasurementDTO[] = [
        {
          createdAt: new Date(),
          value: 25.5,
        },
        {
          createdAt: new Date(),
          value: 30.0,
        },
      ];

      const response = await request(app)
        .post(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .send(measures);
      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("MRoute01_5: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      const measures: MeasurementDTO[] = [
        {
          createdAt: new Date(),
          value: 25.5,
        },
        {
          createdAt: new Date(),
          value: 30.0,
        },
      ];

      (measurementController.createMeasurement as jest.Mock).mockImplementation(
        () => {
          throw new NotFoundError("Network with code 'test-network' not found");
        }
      );

      const response = await request(app)
        .post(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .send(measures);
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Network.*not found/);
    });

    it("MRoute01_6: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      const measures: MeasurementDTO[] = [
        {
          createdAt: new Date(),
          value: 25.5,
        },
        {
          createdAt: new Date(),
          value: 30.0,
        },
      ];

      (measurementController.createMeasurement as jest.Mock).mockImplementation(
        () => {
          throw new NotFoundError(
            "Gateway with Mac Address 'ff:01' not found in network 'test-network'"
          );
        }
      );

      const response = await request(app)
        .post(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .send(measures);
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Gateway.*not found/);
    });

    it("MRoute01_7: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      const measures: MeasurementDTO[] = [
        {
          createdAt: new Date(),
          value: 25.5,
        },
        {
          createdAt: new Date(),
          value: 30.0,
        },
      ];

      (measurementController.createMeasurement as jest.Mock).mockImplementation(
        () => {
          throw new NotFoundError(
            "Sensor with Mac Address 'ff:02' not found in gateway 'ff:01' of network 'test-network'"
          );
        }
      );

      const response = await request(app)
        .post(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .send(measures);

      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Sensor.*not found/);
    });

    it("MRoute01_8: 500 InternalServerError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      const measures: MeasurementDTO[] = [
        {
          createdAt: new Date(),
          value: 25.5,
        },
        {
          createdAt: new Date(),
          value: 30.0,
        },
      ];

      (measurementController.createMeasurement as jest.Mock).mockImplementation(
        () => {
          throw new Error("Internal Server Error");
        }
      );

      const response = await request(app)
        .post(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .send(measures);
      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Internal Server Error/);
    });
  });

  describe("MRoute02: get measurements for specific sensor", () => {
    it("MRoute02_1: success", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      const measures = {
        sensorMacAddress: "ff:02",
        stats: {
          startDate: new Date("2023-01-01T00:00:00Z"),
          endDate: new Date("2026-01-02T00:00:00Z"),
          mean: 27.75,
          variance: 4.25,
          upperThreshold: 30.0,
          lowerThreshold: 25.5,
        },
        measurements: [
          {
            createdAt: new Date("2024-01-01T00:00:00Z"),
            value: 25.5,
            isOutlier: false,
          },
          {
            createdAt: new Date("2024-01-02T00:00:00Z"),
            value: 30.0,
            isOutlier: false,
          },
        ],
      };

      (
        measurementController.getMeasurementsBySensor as jest.Mock
      ).mockResolvedValue(measures);

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });

      const Jmeasure = MeasurementsToJSON(measures);
      expect(response.status).toBe(200);
      expect(response.body).toStrictEqual(Jmeasure);
      expect(
        measurementController.getMeasurementsBySensor
      ).toHaveBeenCalledWith(
        "test-network",
        "ff:01",
        "ff:02",
        new Date("2023-01-01T00:00:00Z"),
        new Date("2026-01-02T00:00:00Z")
      );
    });

    it("MRoute02_2: 400 InvalidInputDataError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });
      (
        measurementController.getMeasurementsBySensor as jest.Mock
      ).mockRejectedValue(
        new BadRequest({
          path: "/measurements",
          message: "Bad Request",
        })
      );

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(
        'request/query/startDate must match format "date-time"'
      );
    });

    it("MRoute02_3: 400 InvalidInputDataError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });
      (
        measurementController.getMeasurementsBySensor as jest.Mock
      ).mockRejectedValue(
        new BadRequest({
          path: "/measurements",
          message: "Bad Request",
        })
      );

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(
        'request/query/startDate must match format "date-time"'
      );
    });

    it("MRoute02_4: 401 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "viewer",
        type: UserType.Viewer,
      });
      (
        measurementController.getMeasurementsBySensor as jest.Mock
      ).mockRejectedValue(new UnauthorizedError("Unauthorized"));

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });

    it("MRoute02_5: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getMeasurementsBySensor as jest.Mock
      ).mockImplementation(() => {
        throw new NotFoundError("Network with code 'test-network' not found");
      });

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Network.*not found/);
    });

    it("MRoute02_6: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getMeasurementsBySensor as jest.Mock
      ).mockImplementation(() => {
        throw new NotFoundError(
          "Gateway with Mac Address 'ff:01' not found in network 'test-network'"
        );
      });

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Gateway.*not found/);
    });

    it("MRoute02_7: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getMeasurementsBySensor as jest.Mock
      ).mockImplementation(() => {
        throw new NotFoundError(
          "Sensor with Mac Address 'ff:02' not found in gateway 'ff:01' of network 'test-network'"
        );
      });

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Sensor.*not found/);
    });

    it("MRoute02_8: 500 InternalServerError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getMeasurementsBySensor as jest.Mock
      ).mockImplementation(() => {
        throw new Error("Internal Server Error");
      });

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/measurements"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Internal Server Error/);
    });
  });

  describe("MRoute03: get stats for specific sensor", () => {
    it("MRoute03_1: success", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      const stats: Stats = {
        startDate: new Date("2023-01-01T00:00:00Z"),
        endDate: new Date("2026-01-02T00:00:00Z"),
        mean: 27.75,
        variance: 4.25,
        upperThreshold: 30.0,
        lowerThreshold: 25.5,
      };

      (measurementController.getStatsBySensor as jest.Mock).mockResolvedValue(
        stats
      );

      const response = await request(app)
        .get("/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/stats")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });

      const Jstats = StatsToJSON(stats);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(Jstats);
      expect(measurementController.getStatsBySensor).toHaveBeenCalledWith(
        "test-network",
        "ff:01",
        "ff:02",
        new Date("2023-01-01T00:00:00Z"),
        new Date("2026-01-02T00:00:00Z")
      );
    });

    it("MRoute03_2: 400 InvalidInputDataError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (measurementController.getStatsBySensor as jest.Mock).mockImplementation(
        () => {
          throw new BadRequest({
            path: "/measurements",
            message: "Bad Request",
          });
        }
      );

      const response = await request(app)
        .get("/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/stats")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(
        'request/query/startDate must match format "date-time"'
      );
    });

    it("MRoute02_3: 401 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized");
      });

      const response = await request(app)
        .get("/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/stats")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });

    it("MRoute02_4: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (measurementController.getStatsBySensor as jest.Mock).mockImplementation(
        () => {
          throw new NotFoundError("Network with code 'test-network' not found");
        }
      );

      const response = await request(app)
        .get("/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/stats")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Network.*not found/);
    });

    it("MRoute02_5: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (measurementController.getStatsBySensor as jest.Mock).mockImplementation(
        () => {
          throw new NotFoundError(
            "Gateway with Mac Address 'ff:01' not found in network 'test-network'"
          );
        }
      );

      const response = await request(app)
        .get("/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/stats")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Gateway.*not found/);
    });

    it("MRoute02_6: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (measurementController.getStatsBySensor as jest.Mock).mockImplementation(
        () => {
          throw new NotFoundError(
            "Sensor with Mac Address 'ff:02' not found in gateway 'ff:01' of network 'test-network'"
          );
        }
      );

      const response = await request(app)
        .get("/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/stats")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Sensor.*not found/);
    });

    it("MRoute02_7: 500 InternalServerError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (measurementController.getStatsBySensor as jest.Mock).mockImplementation(
        () => {
          throw new Error("Internal Server Error");
        }
      );

      const response = await request(app)
        .get("/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/stats")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Internal Server Error/);
    });
  });

  describe("MRoute04: get outliers for specific sensor", () => {
    it("MRoute04_1: success", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      const outliers = {
        sensorMacAddress: "ff:02",
        stats: {
          startDate: new Date("2023-01-01T00:00:00Z"),
          endDate: new Date("2026-01-02T00:00:00Z"),
          mean: 27.75,
          variance: 4.25,
          upperThreshold: 30.0,
          lowerThreshold: 25.5,
        },
        measurements: [
          {
            createdAt: new Date(),
            value: 35.0,
            isOutlier: true,
          },
          {
            createdAt: new Date(),
            value: 40.0,
            isOutlier: true,
          },
        ],
      };

      (
        measurementController.getOutliersBySensor as jest.Mock
      ).mockResolvedValue(outliers);

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/outliers"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });

      const Joutliers = MeasurementsToJSON(outliers);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(Joutliers);
      expect(measurementController.getOutliersBySensor).toHaveBeenCalledWith(
        "test-network",
        "ff:01",
        "ff:02",
        new Date("2023-01-01T00:00:00Z"),
        new Date("2026-01-02T00:00:00Z")
      );
    });

    it("MRoute04_2: 400 InvalidInputDataError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getOutliersBySensor as jest.Mock
      ).mockImplementation(() => {
        throw new BadRequest({
          path: "/measurements",
          message: "Bad Request",
        });
      });

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/outliers"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(
        'request/query/startDate must match format "date-time"'
      );
    });

    it("MRoute04_3: 401 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized");
      });

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/outliers"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });

    it("MRoute04_4: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getOutliersBySensor as jest.Mock
      ).mockImplementation(() => {
        throw new NotFoundError("Network with code 'test-network' not found");
      });

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/outliers"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Network.*not found/);
    });

    it("MRoute04_5: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getOutliersBySensor as jest.Mock
      ).mockImplementation(() => {
        throw new NotFoundError(
          "Gateway with Mac Address 'ff:01' not found in network 'test-network'"
        );
      });

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/outliers"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Gateway.*not found/);
    });

    it("MRoute04_6: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getOutliersBySensor as jest.Mock
      ).mockImplementation(() => {
        throw new NotFoundError(
          "Sensor with Mac Address 'ff:02' not found in gateway 'ff:01' of network 'test-network'"
        );
      });

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/outliers"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Sensor.*not found/);
    });

    it("MRoute04_7: 500 InternalServerError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getOutliersBySensor as jest.Mock
      ).mockImplementation(() => {
        throw new Error("Internal Server Error");
      });

      const response = await request(app)
        .get(
          "/api/v1/networks/test-network/gateways/ff:01/sensors/ff:02/outliers"
        )
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Internal Server Error/);
    });
  });

  describe("MRoute05: get measurements for specific network", () => {
    it("MRoute05_1: success", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });
      const measures = [
        {
          sensorMacAddress: "ff:02",
          stats: {
            startDate: new Date("2025-02-18T15:00:00Z"),
            endDate: new Date("2025-02-18T17:00:00Z"),
            mean: 23.45,
            variance: 7.56,
            upperThreshold: 28.95,
            lowerThreshold: 17.95,
          },
          measurements: [
            {
              createdAt: new Date("2025-02-18T16:00:00Z"),
              value: 21.8567,
              isOutlier: false,
            },
          ],
        },
        {
          sensorMacAddress: "ff:03",
          stats: {
            startDate: new Date("2025-02-18T15:00:00Z"),
            endDate: new Date("2025-02-18T17:00:00Z"),
            mean: 25.67,
            variance: 5.34,
            upperThreshold: 30.01,
            lowerThreshold: 21.33,
          },
          measurements: [
            {
              createdAt: new Date("2025-02-18T16:00:00Z"),
              value: 24.1234,
              isOutlier: false,
            },
          ],
        },
      ];

      (
        measurementController.getMeasurementsByNetwork as jest.Mock
      ).mockResolvedValue(measures);

      const response = await request(app)
        .get("/api/v1/networks/test-network/measurements")
        .set("Authorization", token)
        .query({
          sensorMacs: ["ff:02", "ff:03"],
          startDate: "2025-02-18T15:00:00Z",
          endDate: "2025-02-18T17:00:00Z",
        });

      const Jmeasures = measures.map(MeasurementsToJSON);
      expect(response.status).toBe(200);
      expect(response.body).toEqual(Jmeasures);
      expect(
        measurementController.getMeasurementsByNetwork
      ).toHaveBeenCalledWith(
        "test-network",
        ["ff:02", "ff:03"],
        new Date("2025-02-18T15:00:00Z"),
        new Date("2025-02-18T17:00:00Z")
      );
    });

    it("MRoute05_2: 400 InvalidInputDataError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getMeasurementsByNetwork as jest.Mock
      ).mockImplementation(() => {
        throw new BadRequest({
          path: "/measurements",
          message: "Bad Request",
        });
      });

      const response = await request(app)
        .get("/api/v1/networks/test-network/measurements")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(
        'request/query/startDate must match format "date-time"'
      );
    });

    it("MRoute05_3: 401 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized");
      });

      const response = await request(app)
        .get("/api/v1/networks/test-network/measurements")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });

    it("MRoute05_4: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getMeasurementsByNetwork as jest.Mock
      ).mockImplementation(() => {
        throw new NotFoundError("Network with code 'test-network' not found");
      });

      const response = await request(app)
        .get("/api/v1/networks/test-network/measurements")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Network.*not found/);
    });

    it("MRoute05_5: 500 InternalServerError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getMeasurementsByNetwork as jest.Mock
      ).mockImplementation(() => {
        throw new Error("Internal Server Error");
      });

      const response = await request(app)
        .get("/api/v1/networks/test-network/measurements")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Internal Server Error/);
    });
  });

  describe("MRoute06: get stats for specific network", () => {
    it("MRoute06_1: success", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });
      const stats = [
        {
          sensorMacAddress: "ff:02",
          stats: {
            startDate: new Date("2025-02-18T15:00:00Z"),
            endDate: new Date("2025-02-18T17:00:00Z"),
            mean: 23.45,
            variance: 7.56,
            upperThreshold: 28.95,
            lowerThreshold: 17.95,
          },
        },
        {
          sensorMacAddress: "ff:03",
          stats: {
            startDate: new Date("2025-02-18T15:00:00Z"),
            endDate: new Date("2025-02-18T17:00:00Z"),
            mean: 25.67,
            variance: 5.34,
            upperThreshold: 30.01,
            lowerThreshold: 21.33,
          },
        },
      ];

      (measurementController.getStatsByNetwork as jest.Mock).mockResolvedValue(
        stats
      );

      const response = await request(app)
        .get("/api/v1/networks/test-network/stats")
        .set("Authorization", token)
        .query({
          sensorMacs: ["ff:02", "ff:03"],
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });

      const Jstats = stats.map((m) => MeasurementsToJSON(m));
      expect(response.status).toBe(200);
      expect(response.body).toEqual(Jstats);
      expect(measurementController.getStatsByNetwork).toHaveBeenCalledWith(
        "test-network",
        ["ff:02", "ff:03"],
        new Date("2023-01-01T00:00:00Z"),
        new Date("2026-01-02T00:00:00Z")
      );
    });

    it("MRoute06_2: 400 InvalidInputDataError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (measurementController.getStatsByNetwork as jest.Mock).mockImplementation(
        () => {
          throw new BadRequest({
            path: "/measurements",
            message: "Bad Request",
          });
        }
      );

      const response = await request(app)
        .get("/api/v1/networks/test-network/stats")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(
        'request/query/startDate must match format "date-time"'
      );
    });

    it("MRoute06_3: 401 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized");
      });

      const response = await request(app)
        .get("/api/v1/networks/test-network/stats")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });

    it("MRoute06_4: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (measurementController.getStatsByNetwork as jest.Mock).mockImplementation(
        () => {
          throw new NotFoundError("Network with code 'test-network' not found");
        }
      );

      const response = await request(app)
        .get("/api/v1/networks/test-network/stats")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Network.*not found/);
    });

    it("MRoute06_5: 500 InternalServerError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (measurementController.getStatsByNetwork as jest.Mock).mockImplementation(
        () => {
          throw new Error("Internal Server Error");
        }
      );

      const response = await request(app)
        .get("/api/v1/networks/test-network/stats")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00:00Z",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Internal Server Error/);
    });
  });

  describe("MRoute07: get outliers for specific network", () => {
    it("MRoute07_1: success", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });
      const outliers = [
        {
          sensorMacAddress: "ff:02",
          stats: {
            startDate: new Date("2025-02-18T15:00:00Z"),
            endDate: new Date("2025-02-18T17:00:00Z"),
            mean: 23.45,
            variance: 7.56,
            upperThreshold: 28.95,
            lowerThreshold: 17.95,
          },
          measurements: [
            {
              createdAt: new Date("2025-02-18T15:30:00Z"),
              value: 30.86,
              isOutlier: true,
            },
            {
              createdAt: new Date("2025-02-18T16:00:00Z"),
              value: 12.34,
              isOutlier: true,
            },
          ],
        },
        {
          sensorMacAddress: "ff:03",
          stats: {
            startDate: new Date("2025-02-18T15:00:00Z"),
            endDate: new Date("2025-02-18T17:00:00Z"),
            mean: 25.67,
            variance: 5.34,
            upperThreshold: 30.01,
            lowerThreshold: 21.33,
          },
          measurements: [
            {
              createdAt: new Date("2025-02-18T15:45:00Z"),
              value: 32.12,
              isOutlier: true,
            },
          ],
        },
      ];

      (
        measurementController.getOutliersByNetwork as jest.Mock
      ).mockResolvedValue(outliers);

      const response = await request(app)
        .get("/api/v1/networks/test-network/outliers")
        .set("Authorization", token)
        .query({
          sensorMacs: ["ff:02", "ff:03"],
          startDate: "2025-01-18T13:15:00+01:00",
          endDate: "2025-01-18T13:15:00+01:00",
        });

      const Joutliers = outliers.map(MeasurementsToJSON);
      expect(response.status).toBe(200);
      expect(response.body).toEqual(Joutliers);
      expect(measurementController.getOutliersByNetwork).toHaveBeenCalledWith(
        "test-network",
        ["ff:02", "ff:03"],
        new Date("2025-01-18T13:15:00+01:00"),
        new Date("2025-01-18T13:15:00+01:00")
      );
    });

    it("MRoute07_2: 400 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getOutliersByNetwork as jest.Mock
      ).mockImplementation(() => {
        throw new BadRequest({
          path: "/measurements",
          message: "Bad Request",
        });
      });

      const response = await request(app)
        .get("/api/v1/networks/test-network/outliers")
        .set("Authorization", token)
        .query({
          startDate: "2023-01-01T00:00",
          endDate: "2026-01-02T00:00:00Z",
        });
      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(
        'request/query/startDate must match format "date-time"'
      );
    });

    it("MRoute07_3: 401 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized");
      });

      const response = await request(app)
        .get("/api/v1/networks/test-network/outliers")
        .set("Authorization", token)
        .query({
          startDate: "2025-01-18T13:15:00+01:00",
          endDate: "2026-01-18T13:15:00+01:00",
        });
      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });

    it("MRoute07_4: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getOutliersByNetwork as jest.Mock
      ).mockImplementation(() => {
        throw new NotFoundError("Network with code 'test-network' not found");
      });

      const response = await request(app)
        .get("/api/v1/networks/test-network/outliers")
        .set("Authorization", token)
        .query({
          startDate: "2025-01-18T13:15:00+01:00",
          endDate: "2026-01-18T13:15:00+01:00",
        });
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Network.*not found/);
    });

    it("MRoute07_5: 500 InternalServerError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      (
        measurementController.getOutliersByNetwork as jest.Mock
      ).mockImplementation(() => {
        throw new Error("Internal Server Error");
      });

      const response = await request(app)
        .get("/api/v1/networks/test-network/outliers")
        .set("Authorization", token)
        .query({
          startDate: "2025-01-18T13:15:00+01:00",
          endDate: "2025-01-18T13:15:00+01:00",
        });
      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Internal Server Error/);
    });
  });
});
