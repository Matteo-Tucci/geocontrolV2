import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import {
  beforeAllE2e,
  afterAllE2e,
  TEST_USERS,
  TEST_MEASUREMENTS,
} from "@test/e2e/lifecycle";

describe("measurements test (e2e)", () => {
  let tokenAdmin: string;
  let tokenViewer: string;

  beforeAll(async () => {
    await beforeAllE2e();
    tokenAdmin = generateToken(TEST_USERS.admin);
    tokenViewer = generateToken(TEST_USERS.viewer);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  describe("ME2e01 GET /networks/{networkCode}/measurements (e2e)", () => {
    it("ME2e01_1 get measuremets by network", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/measurements")
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });
      expect(res.status).toBe(200);
      expect(res.body).toEqual([
        {
          sensorMacAddress: "sensor-01",
          measurements: [
            {
              createdAt: "2023-10-01T10:00:00.000Z",
              value: 25,
              isOutlier: false,
            },
            {
              createdAt: "2023-10-01T10:05:00.000Z",
              value: 30,
              isOutlier: false,
            },
          ],
          stats: {
            mean: 27.5,
            variance: 6.25,
            lowerThreshold: 22.5,
            upperThreshold: 32.5,
            startDate: "2023-10-01T00:00:00.000Z",
            endDate: "2023-10-01T23:59:59.000Z",
          },
        },
        {
          sensorMacAddress: "sensor-02",
          measurements: [
            {
              createdAt: "2023-10-01T10:10:00.000Z",
              value: 22,
              isOutlier: false,
            },
            {
              createdAt: "2023-10-01T10:15:00.000Z",
              value: 18,
              isOutlier: false,
            },
          ],
          stats: {
            mean: 20,
            variance: 4,
            lowerThreshold: 16,
            upperThreshold: 24,
            startDate: "2023-10-01T00:00:00.000Z",
            endDate: "2023-10-01T23:59:59.000Z",
          },
        },
        {
          sensorMacAddress: "sensor-03",
          stats: {
            mean: 0,
            variance: 0,
            lowerThreshold: 0,
            upperThreshold: 0,
            startDate: "2023-10-01T00:00:00.000Z",
            endDate: "2023-10-01T23:59:59.000Z",
          },
        },
        {
          sensorMacAddress: "sensor-04",
          stats: {
            mean: 0,
            variance: 0,
            lowerThreshold: 0,
            upperThreshold: 0,
            startDate: "2023-10-01T00:00:00.000Z",
            endDate: "2023-10-01T23:59:59.000Z",
          },
        },
      ]);
    });

    it("ME2e01_2 get measuremets by network: 400 Invalid input data", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/measurements")
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({ startDate: "2023/10/01", endDate: "2023-10-01T23:59:59Z" });
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(
        'request/query/startDate must match format "date-time"'
      );
    });

    it("ME2e01_3 get measuremets by network: 401 Unauthorized", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/measurements")
        .set("Authorization", `Bearer invalidtoken`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });
      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        code: 401,
        message: "Unauthorized: jwt malformed",
        name: "UnauthorizedError",
      });
    });

    it("ME2e01_4 get measuremets by network: 404 Network not found", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-404/measurements")
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });
      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        code: 404,
        message: "Network with networkCode 'network-404' not found",
        name: "NotFoundError",
      });
    });
  });

  describe("ME2e02 GET /networks/{networkCode}/stats (e2e)", () => {
    it("ME2e02_1 get stats by network", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/stats")
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });
      expect(res.status).toBe(200);
      expect(res.body).toEqual([
        {
          sensorMacAddress: "sensor-01",
          stats: {
            mean: 27.5,
            variance: 6.25,
            lowerThreshold: 22.5,
            upperThreshold: 32.5,
            startDate: "2023-10-01T00:00:00.000Z",
            endDate: "2023-10-01T23:59:59.000Z",
          },
        },
        {
          sensorMacAddress: "sensor-02",
          stats: {
            mean: 20,
            variance: 4,
            lowerThreshold: 16,
            upperThreshold: 24,
            startDate: "2023-10-01T00:00:00.000Z",
            endDate: "2023-10-01T23:59:59.000Z",
          },
        },
        {
          sensorMacAddress: "sensor-03",
          stats: {
            mean: 0,
            variance: 0,
            lowerThreshold: 0,
            upperThreshold: 0,
            startDate: "2023-10-01T00:00:00.000Z",
            endDate: "2023-10-01T23:59:59.000Z",
          },
        },
        {
          sensorMacAddress: "sensor-04",
          stats: {
            mean: 0,
            variance: 0,
            lowerThreshold: 0,
            upperThreshold: 0,
            startDate: "2023-10-01T00:00:00.000Z",
            endDate: "2023-10-01T23:59:59.000Z",
          },
        },
      ]);
    });

    it("ME2e02_2 get stats by network: 400 Invalid input data", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/stats")
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({ startDate: "2023/10/01", endDate: "2023-10-01T23:59:59Z" });
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(
        'request/query/startDate must match format "date-time"'
      );
    });

    it("ME2e02_3 get stats by network: 401 Unauthorized", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/stats")
        .set("Authorization", `Bearer invalidtoken`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });
      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        code: 401,
        message: "Unauthorized: jwt malformed",
        name: "UnauthorizedError",
      });
    });

    it("ME2e02_4 get stats by network: 404 Network not found", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-404/stats")
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });
      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        code: 404,
        message: "Network with networkCode 'network-404' not found",
        name: "NotFoundError",
      });
    });
  });

  describe("ME2e03 GET /networks/{networkCode}/outliers (e2e)", () => {
    it("ME2e03_1 get outliers by network", async () => {
    const res = await request(app)
      .get("/api/v1/networks/network-01/outliers")
      .set("Authorization", `Bearer ${tokenViewer}`)
      .query({
        startDate: "2023-10-01T00:00:00Z",
        endDate: "2023-10-01T23:59:59Z",
      });

    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      {
        sensorMacAddress: "sensor-01",
        stats: {
          mean: 27.5,
          variance: 6.25,
          lowerThreshold: 22.5,
          upperThreshold: 32.5,
          startDate: "2023-10-01T00:00:00.000Z",
          endDate: "2023-10-01T23:59:59.000Z",
        },
      },
      {
        sensorMacAddress: "sensor-02",
        stats: {
          mean: 20,
          variance: 4,
          lowerThreshold: 16,
          upperThreshold: 24,
          startDate: "2023-10-01T00:00:00.000Z",
          endDate: "2023-10-01T23:59:59.000Z",
        },
      },
      {
        sensorMacAddress: "sensor-03",
        stats: {
          mean: 0,
          variance: 0,
          lowerThreshold: 0,
          upperThreshold: 0,
          startDate: "2023-10-01T00:00:00.000Z",
          endDate: "2023-10-01T23:59:59.000Z",
        },
      },
      {
        sensorMacAddress: "sensor-04",
        stats: {
          mean: 0,
          variance: 0,
          lowerThreshold: 0,
          upperThreshold: 0,
          startDate: "2023-10-01T00:00:00.000Z",
          endDate: "2023-10-01T23:59:59.000Z",
        },
      },
    ]);
  });

  it("ME2e03_2 get outliers by network: 400 Invalid input data", async () => {
    const res = await request(app)
      .get("/api/v1/networks/network-01/stats")
      .set("Authorization", `Bearer ${tokenViewer}`)
      .query({ startDate: "2023/10/01", endDate: "2023-10-01T23:59:59Z" });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(
      'request/query/startDate must match format "date-time"'
    );
  });

  it("ME2e03_3 get outliers by network: 401 Unauthorized", async () => {
    const res = await request(app)
      .get("/api/v1/networks/network-01/outliers")
      .set("Authorization", `Bearer invalidtoken`)
      .query({
        startDate: "2023-10-01T00:00:00Z",
        endDate: "2023-10-01T23:59:59Z",
      });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({
      code: 401,
      message: "Unauthorized: jwt malformed",
      name: "UnauthorizedError",
    });
  });

  it("ME2e03_4 get outliers by network: 404 Network not found", async () => {
    const res = await request(app)
      .get("/api/v1/networks/network-404/outliers")
      .set("Authorization", `Bearer ${tokenViewer}`)
      .query({
        startDate: "2023-10-01T00:00:00Z",
        endDate: "2023-10-01T23:59:59Z",
      });
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      code: 404,
      message: "Network with networkCode 'network-404' not found",
      name: "NotFoundError",
    });
  });
  });

  describe("ME2e04 POST /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/measurements (e2e)", () => {
    it("ME2e04_1 create measurements for a sensor", async () => {
      const newMeasurements = [
        {
          sensorMacAddress: "sensor-01",
          value: 99,
          createdAt: "2023-10-02T10:00:00.000Z",
        },
        {
          sensorMacAddress: "sensor-01",
          value: 100,
          createdAt: "2023-10-02T10:05:00.000Z",
        },
      ];

      const res = await request(app)
        .post(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01/measurements"
        )
        .set("Authorization", `Bearer ${tokenAdmin}`)
        .send(newMeasurements);

      expect(res.status).toBe(201);
      expect(res.body).toEqual({});
    });

    it("ME2e04_2 create measurements for a sensor: 400 Inalid input data", async () => {
      const newMeasurements = [
        {
          sensorMacAddress: "sensor-01",
          value: 99,
          createdAt: "2023/10/02",
        },
        {
          sensorMacAddress: "sensor-01",
          value: 100,
          createdAt: "2023-10-02T10:05:00.000Z",
        },
      ];

      const res = await request(app)
        .post(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01/measurements"
        )
        .set("Authorization", `Bearer ${tokenAdmin}`)
        .send(newMeasurements);

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(
        'request/body/0/createdAt must match format "date-time"'
      );
    });

    it("ME2e04_3 create measurements for a sensor: 401 Unauthorized", async () => {
      const newMeasurements = [
        {
          sensorMacAddress: "sensor-01",
          value: 99,
          createdAt: "2023-10-02T10:00:00.000Z",
        },
      ];

      const res = await request(app)
        .post(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01/measurements"
        )
        .set("Authorization", `Bearer invalidtoken`)
        .send(newMeasurements);

      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        code: 401,
        message: "Unauthorized: jwt malformed",
        name: "UnauthorizedError",
      });
    });

    it("ME2e04_4 create measurements for a sensor: 403 Insufficient rights", async () => {
      const newMeasurements = [
        {
          sensorMacAddress: "sensor-404",
          value: 99,
          createdAt: "2023-10-02T10:00:00.000Z",
        },
      ];
      const res = await request(app)
        .post(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-404/measurements"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .send(newMeasurements);
      expect(res.status).toBe(403);
      expect(res.body).toEqual({
        code: 403,
        message: "Forbidden: Insufficient rights",
        name: "InsufficientRightsError",
      });
    });

    it("ME2e04_5 create measurements for a sensor: 404 Sensor not found", async () => {
      const newMeasurements = [
        {
          sensorMacAddress: "sensor-404",
          value: 99,
          createdAt: "2023-10-02T10:00:00.000Z",
        },
      ];

      const res = await request(app)
        .post(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-404/measurements"
        )
        .set("Authorization", `Bearer ${tokenAdmin}`)
        .send(newMeasurements);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        code: 404,
        message: "Sensor with mac address 'sensor-404' not found",
        name: "NotFoundError",
      });
    });

    it("ME2e04_6 create measurements for a sensor: 404 Gateway not found", async () => {
      const newMeasurements = [
        {
          sensorMacAddress: "sensor-01",
          value: 99,
          createdAt: "2023-10-02T10:00:00.000Z",
        },
      ];

      const res = await request(app)
        .post(
          "/api/v1/networks/network-01/gateways/mac-404/sensors/sensor-01/measurements"
        )
        .set("Authorization", `Bearer ${tokenAdmin}`)
        .send(newMeasurements);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        code: 404,
        message:
          "Gateway with Mac Address 'mac-404' not found in network 'network-01'",
        name: "NotFoundError",
      });
    });

    it("ME2e04_7 create measurements for a sensor: 404 Network not found", async () => {
      const newMeasurements = [
        {
          sensorMacAddress: "sensor-01",
          value: 99,
          createdAt: "2023-10-02T10:00:00.000Z",
        },
      ];

      const res = await request(app)
        .post(
          "/api/v1/networks/network-404/gateways/mac-01/sensors/sensor-01/measurements"
        )
        .set("Authorization", `Bearer ${tokenAdmin}`)
        .send(newMeasurements);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        code: 404,
        message: "Network with networkCode 'network-404' not found",
        name: "NotFoundError",
      });
    });
  });

  describe("ME2e05 GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/measurements (e2e)", () => {
    it("ME2e05_1 get all measurements by sensor", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01/measurements"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        sensorMacAddress: "sensor-01",
        measurements: [
          {
            createdAt: "2023-10-01T10:00:00.000Z",
            value: 25,
            isOutlier: false,
          },
          {
            createdAt: "2023-10-01T10:05:00.000Z",
            value: 30,
            isOutlier: false,
          },
        ],
        stats: {
          mean: 27.5,
          variance: 6.25,
          lowerThreshold: 22.5,
          upperThreshold: 32.5,
          startDate: "2023-10-01T00:00:00.000Z",
          endDate: "2023-10-01T23:59:59.000Z",
        },
      });
    });

    it("ME2e05_2 get all measurements by sensor: 400 Invalid input data", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01/measurements"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({ startDate: "2023/10/01", endDate: "2023-10-01T23:59:59Z" });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(
        'request/query/startDate must match format "date-time"'
      );
    });

    it("ME2e05_3 get all measurements by sensor: 401 Unauthorized", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01/measurements"
        )
        .set("Authorization", `Bearer invalidtoken`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });

      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        code: 401,
        message: "Unauthorized: jwt malformed",
        name: "UnauthorizedError",
      });
    });

    it("ME2e05_4 get all measurements by sensor: 404 Sensor not found", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-404/measurements"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });
      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        code: 404,
        message: "Sensor with mac address 'sensor-404' not found",
        name: "NotFoundError",
      });
    });

    it("ME2e05_5 get all measurements by sensor: 404 Gateway not found", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-404/sensors/sensor-01/measurements"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });
      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        code: 404,
        message:
          "Gateway with Mac Address 'mac-404' not found in network 'network-01'",
        name: "NotFoundError",
      });
    });

    it("ME2e05_6 get all measurements by sensor: 404 Network not found", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-404/gateways/mac-01/sensors/sensor-01/measurements"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });
      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        code: 404,
        message: "Network with networkCode 'network-404' not found",
        name: "NotFoundError",
      });
    });
  });

  describe("ME2e06 GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/stats (e2e)", () => {
    it("ME2e06_1 get all stats by sensor", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01/stats"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        mean: 27.5,
        variance: 6.25,
        lowerThreshold: 22.5,
        upperThreshold: 32.5,
        startDate: "2023-10-01T00:00:00.000Z",
        endDate: "2023-10-01T23:59:59.000Z",
      });
    });

    it("ME2e06_2 get all stats by sensor: 400 Invalid input data", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01/stats"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({ startDate: "2023/10/01", endDate: "2023-10-01T23:59:59Z" });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(
        'request/query/startDate must match format "date-time"'
      );
    });

    it("ME2e06_3 get all stats by sensor: 401 Unauthorized", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01/stats"
        )
        .set("Authorization", `Bearer invalidtoken`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });
      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        code: 401,
        message: "Unauthorized: jwt malformed",
        name: "UnauthorizedError",
      });
    });

    it("ME2e06_4 get all stats by sensor: 404 Sensor not found", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-404/stats"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        code: 404,
        message: "Sensor with mac address 'sensor-404' not found",
        name: "NotFoundError",
      });
    });

    it("ME2e06_5 get all stats by sensor: 404 Gateway not found", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-404/sensors/sensor-01/stats"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });
      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        code: 404,
        message:
          "Gateway with Mac Address 'mac-404' not found in network 'network-01'",
        name: "NotFoundError",
      });
    });

    it("ME2e06_6 get all stats by sensor: 404 Network not found", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-404/gateways/mac-01/sensors/sensor-01/stats"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        code: 404,
        message: "Network with networkCode 'network-404' not found",
        name: "NotFoundError",
      });
    });
  });

  describe("ME2e07 GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/outliers (e2e)", () => {
    it("ME2e07_1 get all outliers by sensor", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01/outliers"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        measurements: [],
        sensorMacAddress: "sensor-01",
        stats: {
          mean: 27.5,
          variance: 6.25,
          lowerThreshold: 22.5,
          upperThreshold: 32.5,
          startDate: "2023-10-01T00:00:00.000Z",
          endDate: "2023-10-01T23:59:59.000Z",
        },
      });
    });

    it("ME2e07_2 get all outliers by sensor: 400 Invalid input data", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01/outliers"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({ startDate: "2023/10/01", endDate: "2023-10-01T23:59:59Z" });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(
        'request/query/startDate must match format "date-time"'
      );
    });

    it("ME2e07_3 get all outliers by sensor: 401 Unauthorized", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01/outliers"
        )
        .set("Authorization", `Bearer invalidtoken`) 
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });

      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        code: 401,
        message: "Unauthorized: jwt malformed",
        name: "UnauthorizedError",
      });
    });

    it("ME2e07_4 get all outliers by sensor: 404 Sensor not found", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-404/outliers"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        code: 404,
        message: "Sensor with mac address 'sensor-404' not found",
        name: "NotFoundError",
      });
    });

    it("ME2e07_5 get all outliers by sensor: 404 Gateway not found", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-01/gateways/mac-404/sensors/sensor-01/outliers"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        code: 404,
        message:
          "Gateway with Mac Address 'mac-404' not found in network 'network-01'",
        name: "NotFoundError",
      });
    });

    it("ME2e07_6 get all outliers by sensor: 404 Network not found", async () => {
      const res = await request(app)
        .get(
          "/api/v1/networks/network-404/gateways/mac-01/sensors/sensor-01/outliers"
        )
        .set("Authorization", `Bearer ${tokenViewer}`)
        .query({
          startDate: "2023-10-01T00:00:00Z",
          endDate: "2023-10-01T23:59:59Z",
        });

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        code: 404,
        message: "Network with networkCode 'network-404' not found",
        name: "NotFoundError",
      });
    });
  });

  
});
