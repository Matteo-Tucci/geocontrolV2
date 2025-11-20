import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

describe("sensors test (e2e)", () => {
  let token: string;

  beforeAll(async () => {
    await beforeAllE2e();
    token = generateToken(TEST_USERS.admin);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  describe("SE2e01 GET /networks/{networkCode}/gateways/{gatewayMac}/sensors (e2e)", () => {
    it("SE2e01_1 get all sensors of a gateway", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/gateways/mac-01/sensors")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);

      const sensorNames = res.body.map((s: any) => s.macAddress).sort();
      expect(sensorNames).toEqual(["sensor-01", "sensor-02"]);
    });

    it("SE2e01_2 get all sensors of a gateway: 401 UnauthorizedError", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/gateways/mac-01/sensors")
        .set("Authorization", "Bearer invalid");

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Unauthorized/);
    });

    it("SE2e01_3 get all sensors of a gateway: 404 NotFoundError (network)", async () => {
      const res = await request(app)
        .get("/api/v1/networks/non-existing-network/gateways/mac-01/sensors")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Network with networkCode 'non-existing-network' not found/
      );
    });
    
    it("SE2e01_4 get all sensors of a gateway: 404 NotFoundError (gateway)", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/gateways/non-existing-gateway/sensors")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Gateway with Mac Address 'non-existing-gateway' not found in network 'network-01'/
      );
    });
  });

  describe("SE2e02 POST /networks/{networkCode}/gateways/{gatewayMac}/sensors (e2e)", () => {
    it("SE2e02_1 create a new sensor for a gateway", async () => {
      const newSensor = {
        macAddress: "new-mac",
        name: "New Sensor",
        description: "A new sensor for testing",
        variable: "var test",
        unit: "unit test"
      };
      const res = await request(app)
        .post("/api/v1/networks/network-01/gateways/mac-01/sensors")
        .set("Authorization", `Bearer ${token}`)
        .send(newSensor);
      expect(res.status).toBe(201);

      const getRes = await request(app)
        .get("/api/v1/networks/network-01/gateways/mac-01/sensors/new-mac")
        .set("Authorization", `Bearer ${token}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.macAddress).toBe("new-mac");
    });

    it("SE2e02_2 create a new sensor for a gateway: 400 InvalidInputData", async () => {
      const badSensor = {
        erroneousMacAddress: "new-mac",
        name: "New Sensor",
        description: "A new sensor for testing",
        variable: "var test",
        unit: "unit test"
      };
      const res = await request(app)
        .post("/api/v1/networks/network-01/gateways/mac-01/sensors")
        .set("Authorization", `Bearer ${token}`)
        .send(badSensor);
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(
        /request\/body must have required property 'macAddress'/
      );
    });

    it("SE2e02_3 create a new sensor for a gateway: 401 UnauthorizedError", async () => {
      const newSensor = {
        macAddress: "new-mac",
        name: "New Sensor",
        description: "A new sensor for testing",
        variable: "var test",
        unit: "unit test"
      };
      const res = await request(app)
        .post("/api/v1/networks/network-01/gateways/mac-01/sensors")
        .set("Authorization", "Bearer invalid")
        .send(newSensor);
      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Unauthorized/);
    });

    it("SE2e02_4 create a new sensor for a gateway: 403 InsufficientRightsError", async () => {
      const newSensor = {
        macAddress: "new-mac",
        name: "New Sensor",
        description: "A new sensor for testing",
        variable: "var test",
        unit: "unit test"
      };
      const res = await request(app)
        .post("/api/v1/networks/network-01/gateways/mac-01/sensors")
        .set("Authorization", `Bearer ${generateToken(TEST_USERS.viewer)}`)
        .send(newSensor);
      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Forbidden/);
    });

    it("SE2e02_5 create a new sensor for a gateway in a non existing network: 404 NotFoundError", async () => {
      const newSensor = {
        macAddress: "new-mac",
        name: "New Sensor",
        description: "A new sensor for testing",
        variable: "var test",
        unit: "unit test"
      };
      const res = await request(app)
        .post("/api/v1/networks/non-existing-network/gateways/mac-01/sensors")
        .set("Authorization", `Bearer ${token}`)
        .send(newSensor);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Network with networkCode 'non-existing-network' not found/
      );
    });

    it("SE2e02_6 create a new sensor for a non existing gateway: 404 NotFoundError", async () => {
      const newSensor = {
        macAddress: "new-mac",
        name: "New Sensor",
        description: "A new sensor for testing",
        variable: "var test",
        unit: "unit test"
      };
      const res = await request(app)
        .post("/api/v1/networks/network-01/gateways/non-existing-gateway/sensors")
        .set("Authorization", `Bearer ${token}`)
        .send(newSensor);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Gateway with Mac Address 'non-existing-gateway' not found in network 'network-01'/
      );
    });

    it("SE2e02_7 create a new sensor for a gateway: 409 ConflictError", async () => {
      const newSensor = {
        macAddress: "sensor-01",
        name: "Duplicate Sensor",
        description: "Trying to create a sensor with an existing MAC address",
        variable: "var test",
        unit: "unit test"
      };
      const res = await request(app)
        .post("/api/v1/networks/network-01/gateways/mac-01/sensors")
        .set("Authorization", `Bearer ${token}`)
        .send(newSensor);
      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(
        /Sensor with mac address 'sensor-01' already exists/
      );
    });
  });

  describe("SE2e03 GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac} (e2e)", () => {
    it("get a specific sensor of a gateway", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.macAddress).toBe("sensor-01");
      expect(res.body.name).toBe("Sensor 1");
      expect(res.body.description).toBe("Test Sensor 1");
      expect(res.body.variable).toBe("var1");
      expect(res.body.unit).toBe("unit1");
    });

    it("SE2e03_1 get a specific sensor of a gateway: 401 UnauthorizedError", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01")
        .set("Authorization", "Bearer invalid");
      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Unauthorized/);
    });

    it("SE2e03_2 get a specific sensor of a gateway in a non existing network: 404 NotFoundError", async () => {
      const res = await request(app)
        .get("/api/v1/networks/non-existing-network/gateways/mac-01/sensors/sensor-01")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Network with networkCode 'non-existing-network' not found/
      );
    });

    it("SE2e03_3 get a specific sensor of a non existing gateway: 404 NotFoundError", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/gateways/non-existing-gateway/sensors/sensor-01")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Gateway with Mac Address 'non-existing-gateway' not found in network 'network-01'/
      );
    });

    it("SE2e03_4 get a non existing specific sensor of a gateway: 404 NotFoundError", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/gateways/mac-01/sensors/non-existing-sensor")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Sensor with mac address 'non-existing-sensor' not found/
      );
    });
  });

  describe("SE2e04 PATCH /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac} (e2e)", () => {
    it("SE2e04_1 update an existing sensor", async () => {
      const updatedSensor = {
        macAddress: "sensor-01-updated",
        name: "Sensor 1 Updated",
        description: "Updated description for Sensor 1",
        variable: "var updated",
        unit: "unit updated"
      };
      const res = await request(app)
        .patch("/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01")
        .set("Authorization", `Bearer ${token}`)
        .send(updatedSensor);
      expect(res.status).toBe(204);

      const getRes = await request(app)
        .get("/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01-updated")
        .set("Authorization", `Bearer ${token}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.macAddress).toBe("sensor-01-updated");
    });

    it("SE2e04_2 update an existing sensor: 400 Invalid input data", async () => {
      const badSensor = {
        macAddress: "",
        name: "Sensor 1 Updated",
        description: "Updated description for Sensor 1",
        variable: "var updated",
        unit: "unit updated"
      };
      const res = await request(app)
        .patch("/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01")
        .set("Authorization", `Bearer ${token}`)
        .send(badSensor);
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(
        /request\/body\/macAddress must NOT have fewer than 1 characters/
      );
    });

    it("SE2e04_3 update an existing sensor: 401 UnauthorizedError", async () => {
      const updatedSensor = {
        macAddress: "sensor-01-updated",
        name: "Sensor 1 Updated",
        description: "Updated description for Sensor 1",
        variable: "var updated",
        unit: "unit updated"
      };
      const res = await request(app)
        .patch("/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01")
        .set("Authorization", "Bearer invalid")
        .send(updatedSensor);
      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Unauthorized/);
    });

    it("SE2e04_4 update an existing sensor: 403 InsufficientRightsError", async () => {
      const updatedSensor = {
        macAddress: "sensor-01-updated",
        name: "Sensor 1 Updated",
        description: "Updated description for Sensor 1",
        variable: "var updated",
        unit: "unit updated"
      };
      const res = await request(app)
        .patch("/api/v1/networks/network-01/gateways/mac-01/sensors/sensor-01")
        .set("Authorization", `Bearer ${generateToken(TEST_USERS.viewer)}`)
        .send(updatedSensor);
      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Forbidden/);
    });

    it("SE2e04_5 update an existing sensor in a non-existing network: 404 NotFoundError", async () => {
      const updatedSensor = {
        macAddress: "sensor-01-updated",
        name: "Sensor 1 Updated",
        description: "Updated description for Sensor 1",
        variable: "var updated",
        unit: "unit updated"
      };
      const res = await request(app)
        .patch("/api/v1/networks/non-existing-network/gateways/mac-01/sensors/sensor-01")
        .set("Authorization", `Bearer ${token}`)
        .send(updatedSensor);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Network with networkCode 'non-existing-network' not found/
      );
    });

    it("SE2e04_6 update an existing sensor in a non-existing gateway: 404 NotFoundError", async () => {
      const updatedSensor = {
        macAddress: "sensor-01-updated",
        name: "Sensor 1 Updated",
        description: "Updated description for Sensor 1",
        variable: "var updated",
        unit: "unit updated"
      };
      const res = await request(app)
        .patch("/api/v1/networks/network-01/gateways/non-existing-gateway/sensors/sensor-01")
        .set("Authorization", `Bearer ${token}`)
        .send(updatedSensor);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Gateway with Mac Address 'non-existing-gateway' not found in network 'network-01'/
      );
    });

    it("SE2e04_7 update an existing sensor using an already used mac address: 409 ConflictError", async () => {
        const updatedSensor = {
            macAddress: "sensor-02",
            name: "Sensor 1 Updated",
            description: "Updated description for Sensor 1",
            variable: "var updated",
            unit: "unit updated"
        };
        const res = await request(app)
            .patch("/api/v1/networks/network-02/gateways/mac-03/sensors/sensor-05")
            .set("Authorization", `Bearer ${token}`)
            .send(updatedSensor);
        expect(res.status).toBe(409);
        expect(res.body.message).toMatch(
            /Sensor with mac address 'sensor-02' already exists/
        );
    })
  });

  describe("SE2e05 DELETE /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac} (e2e)", () => {
    it("SE2e05_1 delete an existing sensor", async () => {
      const res = await request(app)
        .delete("/api/v1/networks/network-02/gateways/mac-03/sensors/sensor-05")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(204);

      const getRes = await request(app)
        .get("/api/v1/networks/network-02/gateways/mac-03/sensors/sensor-05")
        .set("Authorization", `Bearer ${token}`);
      expect(getRes.status).toBe(404);
      expect(getRes.body.message).toMatch(
        /Sensor with mac address 'sensor-05' not found/
      );
    });

    it("SE2e05_2 delete an existing sensor: 401 UnauthorizedError", async () => {
      const res = await request(app)
        .delete("/api/v1/networks/network-02/gateways/mac-03/sensors/sensor-05")
        .set("Authorization", "Bearer invalid");
      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Unauthorized/);
    });

    it("SE2e05_3 delete an existing sensor: 403 InsufficientRightsError", async () => {
      const res = await request(app)
        .delete("/api/v1/networks/network-02/gateways/mac-03/sensors/sensor-05")
        .set("Authorization", `Bearer ${generateToken(TEST_USERS.viewer)}`);
      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Forbidden/);
    });

    it("SE2e05_4 delete a (non-existing) sensor: 404 NotFoundError", async () => {
      const res = await request(app)
        .delete("/api/v1/networks/network-02/gateways/mac-03/sensors/sensor-05")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Sensor with mac address 'sensor-05' not found/
      );
    });

    it("SE2e05_5 delete a sensor in a non-existing gateway: 404 NotFoundError", async () => {
      const res = await request(app)
        .delete("/api/v1/networks/network-01/gateways/non-existing-gateway/sensors/sensor-01")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Gateway with Mac Address 'non-existing-gateway' not found in network 'network-01'/
      );
    });

    it("SE2e05_6 delete a sensor in a non-existing network: 404 NotFoundError", async () => {
      const res = await request(app)
        .delete("/api/v1/networks/non-existing-network/gateways/mac-01/sensors/sensor-01")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Network with networkCode 'non-existing-network' not found/
      );
    });
  });
});