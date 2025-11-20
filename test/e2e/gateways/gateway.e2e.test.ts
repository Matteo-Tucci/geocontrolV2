import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

describe("gateways test (e2e)", () => {
  let token: string;

  beforeAll(async () => {
    await beforeAllE2e();
    token = generateToken(TEST_USERS.admin);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  describe("GE2e01 GET /networks/{networkCode}/gateways (e2e)", () => {
    it("GE2e01_1 get all gateways of a network", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/gateways")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);

      const gatewayNames = res.body.map((g: any) => g.name).sort();
      expect(gatewayNames).toEqual(["Gateway 1", "Gateway 2"]);

      const relatedSensors = res.body.map((g: any) => g.sensors).flat();
      expect(relatedSensors).toHaveLength(4);
      expect(relatedSensors[0].macAddress).toBe("sensor-01");
      expect(relatedSensors[1].macAddress).toBe("sensor-02");
      expect(relatedSensors[2].macAddress).toBe("sensor-03");
      expect(relatedSensors[3].macAddress).toBe("sensor-04");
    });

    it("GE2e01_2 get all gateways of a network: 401 UnauthorizedError", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/gateways")
        .set("Authorization", "Bearer invalid");

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Unauthorized/);
    });

    it("GE2e01_3 get all gateways of a non-existing network: 404 NotFoundError", async () => {
      const res = await request(app)
        .get("/api/v1/networks/non-existing-network/gateways")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Network with networkCode 'non-existing-network' not found/
      );
    });
  });

  describe("GE2e02 POST /networks/{networkCode}/gateways (e2e)", () => {
    it("GE2e02_1 create a new gateway for a network", async () => {
      const newGateway = {
        macAddress: "new-mac",
        name: "New Gateway",
        description: "A new gateway for testing",
      };
      const res = await request(app)
        .post("/api/v1/networks/network-01/gateways")
        .set("Authorization", `Bearer ${token}`)
        .send(newGateway);
      expect(res.status).toBe(201);

      const getRes = await request(app)
        .get("/api/v1/networks/network-01/gateways/new-mac")
        .set("Authorization", `Bearer ${token}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.macAddress).toBe("new-mac");
    });

    it("GE2e02_2 create a new gateway for a network: 400 InvalidInputData", async () => {
      const newGateway = {
        erroneousMacAddress: "new-mac",
        erroneousName: "New Gateway",
        erroneousDescription: "A new gateway for testing",
      };
      const res = await request(app)
        .post("/api/v1/networks/network-01/gateways")
        .set("Authorization", `Bearer ${token}`)
        .send(newGateway);
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(
        /request\/body must have required property 'macAddress'/
      );
    });

    it("GE2e02_3 create a new gateway for a network: 401 UnauthorizedError", async () => {
      const newGateway = {
        macAddress: "new-mac",
        name: "New Gateway",
        description: "A new gateway for testing",
      };
      const res = await request(app)
        .post("/api/v1/networks/network-01/gateways")
        .set("Authorization", "Bearer invalid")
        .send(newGateway);
      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Unauthorized/);
    });

    it("GE2e02_4 create a new gateway for a network: 403 InsufficientRightsError", async () => {
      const newGateway = {
        macAddress: "new-mac",
        name: "New Gateway",
        description: "A new gateway for testing",
      };
      const res = await request(app)
        .post("/api/v1/networks/network-01/gateways")
        .set("Authorization", `Bearer ${generateToken(TEST_USERS.viewer)}`)
        .send(newGateway);
      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Forbidden/);
    });

    it("GE2e02_5 create a new gateway for a non-existing network: 404 NotFoundError", async () => {
      const newGateway = {
        macAddress: "new-mac",
        name: "New Gateway",
        description: "A new gateway for testing",
      };
      const res = await request(app)
        .post("/api/v1/networks/non-existing-network/gateways")
        .set("Authorization", `Bearer ${token}`)
        .send(newGateway);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Network with networkCode 'non-existing-network' not found/
      );
    });

    it("GE2e02_6 create a new gateway with existing mac address: 409 ConflictError", async () => {
      const newGateway = {
        macAddress: "mac-01",
        name: "Duplicate Gateway",
        description: "Trying to create a gateway with an existing MAC address",
      };
      const res = await request(app)
        .post("/api/v1/networks/network-01/gateways")
        .set("Authorization", `Bearer ${token}`)
        .send(newGateway);
      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(
        /Gateway with Mac Address 'mac-01' already exists/
      );
    });
  });

  describe("GE2e03 GET /networks/{networkCode}/gateways/{gatewayMac} (e2e)", () => {
    it("GE2e03_1 get a specific gateway of a network", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.macAddress).toBe("mac-01");
      expect(res.body.name).toBe("Gateway 1");
      expect(res.body.sensors[0].macAddress).toBe("sensor-01");
      expect(res.body.sensors[1].macAddress).toBe("sensor-02");
    });

    it("GE2e03_2 get a specific gateway of a network: 401 UnauthorizedError", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", "Bearer invalid");
      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Unauthorized/);
    });

    it("GE2e03_3 get a specific gateway of a non-existing network: 404 NotFoundError", async () => {
      const res = await request(app)
        .get("/api/v1/networks/non-existing-network/gateways/mac-01")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Network with networkCode 'non-existing-network' not found/
      );
    });

    it("GE2e03_4 get a specific (non-existing) gateway of a network: 404 NotFoundError", async () => {
      const res = await request(app)
        .get("/api/v1/networks/network-01/gateways/non-existing-mac")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Gateway with Mac Address 'non-existing-mac' not found in network 'network-01'/
      );
    });
  });

  describe("GE2e04 PATCH /networks/{networkCode}/gateways/{gatewayMac} (e2e)", () => {
    it("GE2e04_1 update an existing gateway", async () => {
      const updatedGateway = {
        macAddress: "mac-01-updated",
        name: "Gateway 1 Updated",
        description: "Updated description for Gateway 1",
      };
      const res = await request(app)
        .patch("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", `Bearer ${token}`)
        .send(updatedGateway);
      expect(res.status).toBe(204);

      const getRes = await request(app)
        .get("/api/v1/networks/network-01/gateways/mac-01-updated")
        .set("Authorization", `Bearer ${token}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.macAddress).toBe("mac-01-updated");
    });

    it("GE2e04_2 update an existing gateway: 400 Invalid input data", async () => {
      const updatedGateway = { macAddress: "" };
      const res = await request(app)
        .patch("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", `Bearer ${token}`)
        .send(updatedGateway);
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(
        /request\/body\/macAddress must NOT have fewer than 1 characters/
      );
    });

    it("GE2e04_3 update an existing gateway: 401 UnauthorizedError", async () => {
      const updatedGateway = {
        macAddress: "mac-01-updated",
        name: "Gateway 1 Updated",
        description: "Updated description for Gateway 1",
      };
      const res = await request(app)
        .patch("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", "Bearer invalid")
        .send(updatedGateway);
      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Unauthorized/);
    });

    it("GE2e04_4 update an existing gateway: 403 InsufficientRightsError", async () => {
      const updatedGateway = {
        macAddress: "mac-01-updated",
        name: "Gateway 1 Updated",
        description: "Updated description for Gateway 1",
      };
      const res = await request(app)
        .patch("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", `Bearer ${generateToken(TEST_USERS.viewer)}`)
        .send(updatedGateway);
      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Forbidden/);
    });

    it("GE2e04_5 update a non-existing gateway: 404 NotFoundError", async () => {
      const updatedGateway = {
        macAddress: "non-existing-mac",
        name: "Non-existing Gateway",
        description: "Trying to update a non-existing gateway",
      };
      const res = await request(app)
        .patch("/api/v1/networks/network-01/gateways/non-existing-mac")
        .set("Authorization", `Bearer ${token}`)
        .send(updatedGateway);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Gateway with Mac Address 'non-existing-mac' not found in network 'network-01'/
      );
    });

    it("GE2e04_6 update a gateway in a non-existing network: 404 NotFoundError", async () => {
      const updatedGateway = {
        macAddress: "mac-01-updated",
        name: "Gateway 1 Updated",
        description: "Trying to update Gateway 1 in a non-existing network",
      };
      const res = await request(app)
        .patch("/api/v1/networks/non-existing-network/gateways/mac-01")
        .set("Authorization", `Bearer ${token}`)
        .send(updatedGateway);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Network with networkCode 'non-existing-network' not found/
      );
    });

    it("GE2e04_7 update an existing gateway with already existing mac address: 409 ConflictError", async () => {
      const updatedGateway = {
        macAddress: "mac-02",
        name: "Gateway 1 Updated",
        description: "Trying to update Gateway 1 with an existing MAC address",
      };
      const res = await request(app)
        .patch("/api/v1/networks/network-02/gateways/mac-03")
        .set("Authorization", `Bearer ${token}`)
        .send(updatedGateway);
      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(
        /Gateway with Mac Address 'mac-02' already exists/
      );
    });
  });

  describe("GE2e05 DELETE /networks/{networkCode}/gateways/{gatewayMac} (e2e)", () => {
    it("GE2e05_1 delete an existing gateway", async () => {
      const res = await request(app)
        .delete("/api/v1/networks/network-02/gateways/mac-03")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(204);

      const getRes = await request(app)
        .get("/api/v1/networks/network-02/gateways/mac-03")
        .set("Authorization", `Bearer ${token}`);
      expect(getRes.status).toBe(404);
      expect(getRes.body.message).toMatch(
        /Gateway with Mac Address 'mac-03' not found in network 'network-02'/
      );
    });

    it("GE2e05_2 delete an existing gateway: 401 UnauthorizedError", async () => {
      const res = await request(app)
        .delete("/api/v1/networks/network-02/gateways/mac-03")
        .set("Authorization", "Bearer invalid");
      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Unauthorized/);
    });

    it("GE2e05_3 delete an existing gateway: 403 InsufficientRightsError", async () => {
      const res = await request(app)
        .delete("/api/v1/networks/network-02/gateways/mac-03")
        .set("Authorization", `Bearer ${generateToken(TEST_USERS.viewer)}`);
      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Forbidden/);
    });

    it("GE2e05_4 delete a non-existing gateway in an existing network: 404 NotFoundError", async () => {
      const res = await request(app)
        .delete("/api/v1/networks/network-01/gateways/non-existing-mac")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Gateway with Mac Address 'non-existing-mac' not found in network 'network-01'/
      );
    });

    it("GE2e05_5 delete a gateway from a non-existing network: 404 NotFoundError", async () => {
      const res = await request(app)
        .delete("/api/v1/networks/non-existing-network/gateways/mac-01")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(404);
      expect(res.body.message).toMatch(
        /Network with networkCode 'non-existing-network' not found/
      );
    });
  });
});
