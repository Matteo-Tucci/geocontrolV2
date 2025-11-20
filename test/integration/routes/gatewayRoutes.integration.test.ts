import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as gatewayController from "@controllers/gatewayController";
import { UserType } from "@models/UserType";
import { Gateway as GatewayDTO } from "@dto/Gateway";
import { Network as NetworkDTO } from "@dto/Network";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";

jest.mock("@services/authService");
jest.mock("@controllers/userController");
jest.mock("@controllers/gatewayController");
jest.mock("@controllers/networkController");

describe("Gateway Routes (integration)", () => {
  const token = "Bearer faketoken";

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("GRoute01: get all gateways", () => {
    it("GRoute01_1: success", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      const mockGateways: GatewayDTO[] = [
        { macAddress: "mac-01", name: "Gateway 1", description: "Description 1" },
        { macAddress: "mac-02", name: "Gateway 2", description: "Description 2" },
      ];
  
      const mockNetwork: NetworkDTO = {
        code: "network-01",
        name: "Network 1",
        description: "Description 1",
        gateways: mockGateways,
      };
  
      (gatewayController.getGatewaysByNetworkCode as jest.Mock).mockResolvedValue(
        mockNetwork.gateways
      );
  
      const response = await request(app)
        .get("/api/v1/networks/network-01/gateways")
        .set("Authorization", token);
  
      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockNetwork.gateways);
      expect(gatewayController.getGatewaysByNetworkCode).toHaveBeenCalledWith(
        "network-01"
      );
    });
    
    it("GRoute01_2: 401 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });
  
      const response = await request(app)
        .get("/api/v1/networks/network-01/gateways")
        .set("Authorization", "Bearer invalid");
  
      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });

    it("GRoute01_3: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (gatewayController.getGatewaysByNetworkCode as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Not Found");
      });

      const response = await request(app)
        .get("/api/v1/networks/network-01/gateways")
        .set("Authorization", token);
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Not Found/);
      expect(gatewayController.getGatewaysByNetworkCode).toHaveBeenCalledWith(
        "network-01"
      );
    });

    it("GRoute01_4: 500 InternalServerError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (gatewayController.getGatewaysByNetworkCode as jest.Mock).mockImplementation(() => {
        throw new Error("Internal Server Error");
      });

      const response = await request(app)
        .get("/api/v1/networks/network-01/gateways")
        .set("Authorization", token);
      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Internal Server Error/);
    });
  });

  describe("GRoute02: get a specific gateway", () => {
    it("GRoute02_1: success", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
  
      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };
      const mockNetwork: NetworkDTO = {
        code: "network-01",
        name: "Network 1",
        description: "Description 1",
        gateways: [mockGateway],
      };
      (gatewayController.getGatewayByGatewayMac as jest.Mock).mockResolvedValue(
        mockNetwork.gateways[0]
      );
      const response = await request(app)
        .get("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", token);
      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockGateway);
      expect(gatewayController.getGatewayByGatewayMac).toHaveBeenCalledWith(
        "network-01",
        "mac-01"
      );
    });

    it("GRoute02_2: 401 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });
  
      const response = await request(app)
        .get("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", "Bearer invalid");
  
      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });
  
    it("GRoute02_3: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (gatewayController.getGatewayByGatewayMac as jest.Mock).mockImplementation(
        () => {
          throw new NotFoundError("Not Found");
        }
      );
      const response = await request(app)
        .get("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", token);
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Not Found/);
    });

    it("GRoute02_4: 500 InternalServerError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (gatewayController.getGatewayByGatewayMac as jest.Mock).mockImplementation(() => {
        throw new Error("Internal Server Error");
      });

      const response = await request(app)
        .get("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", token);
      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Internal Server Error/);
    });
  });

  describe("GRoute03: create gateway", () => {
    it("GRoute03_1: success", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });
      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };
      (
        gatewayController.createGatewayForNetworkCode as jest.Mock
      ).mockResolvedValue(mockGateway);
      const response = await request(app)
        .post("/api/v1/networks/network-01/gateways")
        .set("Authorization", token)
        .send(mockGateway);
      expect(response.status).toBe(201);
      expect(gatewayController.createGatewayForNetworkCode).toHaveBeenCalledWith(
        mockGateway,
        "network-01"
      );
    });
  
    it("GRoute03_2: 401 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });
  
      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };
  
      const response = await request(app)
        .post("/api/v1/networks/network-01/gateways")
        .set("Authorization", "Bearer invalid")
        .send(mockGateway);
      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });
  
    it("GRoute03_3: 403 InsufficientRightsError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });
  
      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };
  
      const response = await request(app)
        .post("/api/v1/networks/network-01/gateways")
        .set("Authorization", token)
        .send(mockGateway);
  
      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });
  
    it("GRoute03_4: 409 ConflictError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };

      (gatewayController.createGatewayForNetworkCode as jest.Mock).mockImplementation(() => {
        throw new ConflictError("Conflict: Gateway already exists");
      });

      const response = await request(app)
        .post("/api/v1/networks/network-01/gateways")
        .set("Authorization", token)
        .send(mockGateway);
      expect(response.status).toBe(409);
      expect(response.body.message).toMatch(/Conflict: Gateway already exists/);
      expect(gatewayController.createGatewayForNetworkCode).toHaveBeenCalledWith(
        mockGateway,
        "network-01"
      );
    });

    it("GRoute03_5: 500 InternalServerError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };

      (gatewayController.createGatewayForNetworkCode as jest.Mock).mockImplementation(() => {
        throw new Error("Internal Server Error");
      });

      const response = await request(app)
        .post("/api/v1/networks/network-01/gateways")
        .set("Authorization", token)
        .send(mockGateway);
      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Internal Server Error/);
    });
  });

  describe("GRoute04: update gateway", () => {
    it("GRoute04_1: success", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });
      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };
      (gatewayController.updateGateway as jest.Mock).mockResolvedValue(
        mockGateway
      );
      const response = await request(app)
        .patch("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", token)
        .send(mockGateway);
      expect(response.status).toBe(204);
      expect(gatewayController.updateGateway).toHaveBeenCalledWith(
        mockGateway,
        "network-01",
        "mac-01"
      );
    });
  
    it("GRoute04_2: 401 Unhautorized Error", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });
  
      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };
  
      const response = await request(app)
        .patch("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", "Bearer invalid")
        .send(mockGateway);
  
      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });
  
    it("GRoute04_3: 403 InsufficientRightsError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });
  
      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };
  
      const response = await request(app)
        .patch("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", token)
        .send(mockGateway);
  
      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });
  
    it("GRoute04_4: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });
      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };
      (gatewayController.updateGateway as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Not Found");
      });
      const response = await request(app)
        .patch("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", token)
        .send(mockGateway);
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Not Found/);
    });

    it("GRoute04_5: 500 InternalServerError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };

      (gatewayController.updateGateway as jest.Mock).mockImplementation(() => {
        throw new Error("Internal Server Error");
      });

      const response = await request(app)
        .patch("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", token)
        .send(mockGateway);
      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Internal Server Error/);
    });
  })

  describe("GRoute05: delete gateway", () => {
    it("GRoute05_1: success", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };

      (gatewayController.deleteGateway as jest.Mock).mockResolvedValue(
        mockGateway
      );

      const response = await request(app)
        .delete("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", token)
        .send(mockGateway);
      expect(response.status).toBe(204);
      expect(gatewayController.deleteGateway).toHaveBeenCalledWith(
        "network-01",
        "mac-01"
      );
    });
  
    it("GRoute05_2: 401 UnauthorizedError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });
  
      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };
  
      const response = await request(app)
        .delete("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", "Bearer invalid")
        .send(mockGateway);
  
      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });
  
    it("GRoute05_3: 403 InsufficientRightsError", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });
  
      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };
  
      const response = await request(app)
        .delete("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", token)
        .send(mockGateway);
  
      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });
  
    it("GRoute05_4: 404 NotFoundError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });

      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };

      (gatewayController.deleteGateway as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Not Found");
      });

      const response = await request(app)
        .delete("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", token)
        .send(mockGateway);
      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/Not Found/);
    });
    
    it("GRoute05_5: 500 InternalServerError", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue({
        username: "admin",
        type: UserType.Admin,
      });
      const mockGateway: GatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Description 1",
      };
      (gatewayController.deleteGateway as jest.Mock).mockImplementation(() => {
        throw new Error("Internal Server Error");
      });
      const response = await request(app)
        .delete("/api/v1/networks/network-01/gateways/mac-01")
        .set("Authorization", token)
        .send(mockGateway);
      expect(response.status).toBe(500);
      expect(response.body.message).toMatch(/Internal Server Error/);
    });
  });
});
