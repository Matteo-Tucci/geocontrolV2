import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as networkController from "@controllers/networkController";
import { UserType } from "@models/UserType";
import { Network as NetworkDTO } from "@dto/Network";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";

jest.mock("@services/authService");
jest.mock("@controllers/userController");
jest.mock("@controllers/networkController");

describe("Network Routes (integration)", () => {
    const token = "Bearer test-token";

    afterEach(() => {
        jest.clearAllMocks();
        jest.resetAllMocks();
    });

    describe("NRoute01: get all networks", () => {
        it("NRoute01_1: success", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            const mockNetworks: NetworkDTO[] = [
                { code: "network1", name: "Network 1", description: "Test Network 1" },
                { code: "network2", name: "Network 2", description: "Test Network 2" },
            ];
    
            (networkController.getAllNetworks as jest.Mock).mockResolvedValue(mockNetworks);
    
            const response = await request(app)
                .get("/api/v1/networks")
                .set("Authorization", token);
    
            expect(response.status).toBe(200);
            expect(response.body).toEqual(mockNetworks);
            expect(networkController.getAllNetworks).toHaveBeenCalled();
        });
    
        it("NRoute01_2: 401 UnauthorizedError", async () => {
            (authService.processToken as jest.Mock).mockImplementation(() => {
                throw new UnauthorizedError("Unauthorized: No token provided");
            });
    
            const response = await request(app)
                .get("/api/v1/networks")
                .set("Authorization", "Bearer invalid-token");
    
            expect(response.status).toBe(401);
            expect(response.body.message).toMatch(/Unauthorized/);
        });

        it("NRoute01_3: 500 Internal Server Error", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            (networkController.getAllNetworks as jest.Mock).mockImplementation(() => {
                throw new Error("Internal Server Error");
            });
    
            const response = await request(app)
                .get("/api/v1/networks")
                .set("Authorization", token);
    
            expect(response.status).toBe(500);
            expect(response.body.message).toMatch(/Internal Server Error/);
        });
    });

    describe("NRoute02: get a specific network", () => {
        it("NRoute02_1: success", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            const mockNetwork: NetworkDTO = {
                code: "network1",
                name: "Network 1",
                description: "Test Network 1",
            };
    
            (networkController.getNetwork as jest.Mock).mockResolvedValue(mockNetwork);
    
            const response = await request(app)
                .get("/api/v1/networks/network1")
                .set("Authorization", token);
    
            expect(response.status).toBe(200);
            expect(response.body).toEqual(mockNetwork);
            expect(networkController.getNetwork).toHaveBeenCalledWith("network1");
        });

        it("NRoute02_2: 401 UnauthorizedError", async () => {
            (authService.processToken as jest.Mock).mockImplementation(() => {
                throw new UnauthorizedError("Unauthorized: No token provided");
            });
    
            const response = await request(app)
                .get("/api/v1/networks/network1")
                .set("Authorization", "Bearer invalid-token");
    
            expect(response.status).toBe(401);
            expect(response.body.message).toMatch(/Unauthorized/);
        });

        it("NRoute02_3: 404 NotFoundError", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            (networkController.getNetwork as jest.Mock).mockRejectedValue(
                new NotFoundError("Network not found")
            );
    
            const response = await request(app)
                .get("/api/v1/networks/nonexistent")
                .set("Authorization", token);
    
            expect(response.status).toBe(404);
            expect(response.body.message).toMatch(/Network not found/);
        });
    
        it("NRoute02_4: 500 InternalServerError", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            (networkController.getNetwork as jest.Mock).mockImplementation(() => {
                throw new Error("Internal Server Errorr");
            });
    
            const response = await request(app)
                .get("/api/v1/networks/network1")
                .set("Authorization", token);
    
            expect(response.status).toBe(500);
            expect(response.body.message).toMatch(/Internal Server Error/);
        });
    });

    describe("NRoute03: create network", () => {
        it("NRoute03_1: success", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            (networkController.createNetwork as jest.Mock).mockResolvedValue(undefined);
    
            const newNetwork = {
                code: "network1",
                name: "Network 1",
                description: "Test Network 1",
            };
    
            const response = await request(app)
                .post("/api/v1/networks")
                .set("Authorization", token)
                .send(newNetwork);
    
            expect(response.status).toBe(201);
            expect(networkController.createNetwork).toHaveBeenCalledWith(newNetwork);
        });
    
        it("NRoute03_2: 400 BadRequest", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    
            const invalidNetwork = {
                name: "Network 1", 
                description: "Test Network 1",
            };
    
            const response = await request(app)
                .post("/api/v1/networks")
                .set("Authorization", token)
                .send(invalidNetwork);
    
            expect(response.status).toBe(400);
            expect(response.body.message).toBe("request/body must have required property 'code'");
        });
    
        it("NRoute03_3: 401 UnauthorizedError", async () => {
            (authService.processToken as jest.Mock).mockImplementation(() => {
                throw new UnauthorizedError("Unauthorized: No token provided");
            });
    
            const newNetwork = {
                code: "network1",
                name: "Network 1",
                description: "Test Network 1",
            };
    
            const response = await request(app)
                .post("/api/v1/networks")
                .set("Authorization", "Bearer invalid-token")
                .send(newNetwork);
    
            expect(response.status).toBe(401);
            expect(response.body.message).toMatch(/Unauthorized/);
        });
    
        it("NRoute03_4: 403 InsufficientRightsError", async () => {
            (authService.processToken as jest.Mock).mockImplementation(() => {
                throw new InsufficientRightsError("Forbidden: Insufficient rights");
            });
    
            const newNetwork = {
                code: "network1",
                name: "Network 1",
                description: "Test Network 1",
            };
    
            const response = await request(app)
                .post("/api/v1/networks")
                .set("Authorization", token)
                .send(newNetwork);
    
            expect(response.status).toBe(403);
            expect(response.body.message).toMatch(/Insufficient rights/);
        });
    
        it("NRoute03_5: 409 ConflictError", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            (networkController.createNetwork as jest.Mock).mockRejectedValue(
                new ConflictError("Network already exists")
            );
    
            const newNetwork = {
                code: "network1",
                name: "Network 1",
                description: "Test Network 1",
            };
    
            const response = await request(app)
                .post("/api/v1/networks")
                .set("Authorization", token)
                .send(newNetwork);
    
            expect(response.status).toBe(409);
            expect(response.body.message).toMatch(/Network already exists/);
        });
    
        it("NRoute03_6: 500 InternalServerError", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            (networkController.createNetwork as jest.Mock).mockImplementation(() => {
                throw new Error("Internal Server Error");
            });
    
            const newNetwork = {
                code: "network1",
                name: "Network 1",
                description: "Test Network 1",
            };
    
            const response = await request(app)
                .post("/api/v1/networks")
                .set("Authorization", token)
                .send(newNetwork);
    
            expect(response.status).toBe(500);
            expect(response.body.message).toMatch(/Internal Server Error/);
        });
    });

    describe("NRoute04: update network", () => {
        it("NRoute04_1: success", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            (networkController.updateNetwork as jest.Mock).mockResolvedValue(undefined);
    
            const updatedNetwork = {
                code: "network1",
                name: "Updated Network 1",
                description: "Updated Test Network 1",
            };
    
            const response = await request(app)
                .patch("/api/v1/networks/network1")
                .set("Authorization", token)
                .send(updatedNetwork);
    
            expect(response.status).toBe(204);
            expect(networkController.updateNetwork).toHaveBeenCalledWith("network1", updatedNetwork);
        });
    
        it("NRoute04_2: 401 UnauthorizedError", async () => {
            (authService.processToken as jest.Mock).mockImplementation(() => {
                throw new UnauthorizedError("Unauthorized: No token provided");
            });
    
            const updatedNetwork = {
                code: "network1",
                name: "Updated Network 1",
                description: "Updated Test Network 1",
            };
    
            const response = await request(app)
                .patch("/api/v1/networks/network1")
                .set("Authorization", "Bearer invalid-token")
                .send(updatedNetwork);
    
            expect(response.status).toBe(401);
            expect(response.body.message).toMatch(/Unauthorized/);
        });
    
    
        it("NRoute04_3: 403 InsufficientRightsError", async () => {
            (authService.processToken as jest.Mock).mockImplementation(() => {
                throw new InsufficientRightsError("Forbidden: Insufficient rights");
            });
    
            const updatedNetwork = {
                code: "network1",
                name: "Updated Network 1",
                description: "Updated Test Network 1",
            };
    
            const response = await request(app)
                .patch("/api/v1/networks/network1")
                .set("Authorization", token)
                .send(updatedNetwork);
    
            expect(response.status).toBe(403);
            expect(response.body.message).toMatch(/Insufficient rights/);
        });
    
        it("NRoute04_4: 404 NotFoundError", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            (networkController.updateNetwork as jest.Mock).mockRejectedValue(
                new NotFoundError("Network not found")
            );
    
            const updatedNetwork = {
                code: "network1",
                name: "Updated Network 1",
                description: "Updated Test Network 1",
            };
    
            const response = await request(app)
                .patch("/api/v1/networks/nonexistent")
                .set("Authorization", token)
                .send(updatedNetwork);
    
            expect(response.status).toBe(404);
            expect(response.body.message).toMatch(/Network not found/);
        });
    
        it("NRoute04_5: 409 ConflictError", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            (networkController.updateNetwork as jest.Mock).mockRejectedValue(
                new ConflictError("Network code already exists")
            );
    
            const updatedNetwork = {
                code: "network1",
                name: "Updated Network 1",
                description: "Updated Test Network 1",
            };
    
            const response = await request(app)
                .patch("/api/v1/networks/network1")
                .set("Authorization", token)
                .send(updatedNetwork);
    
            expect(response.status).toBe(409);
            expect(response.body.message).toMatch(/Network code already exists/);
        });
    
        it("NRoute04_6: 500 InternalServerError", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            (networkController.updateNetwork as jest.Mock).mockImplementation(() => {
                throw new Error("Internal Server Error");
            });
    
            const updatedNetwork = {
                code: "network1",
                name: "Updated Network 1",
                description: "Updated Test Network 1",
            };
    
            const response = await request(app)
                .patch("/api/v1/networks/network1")
                .set("Authorization", token)
                .send(updatedNetwork);
    
            expect(response.status).toBe(500);
            expect(response.body.message).toMatch(/Internal Server Error/);
        });
    });

    describe("NRoute05: delete network", () => {
        it("NRoute05_1: success", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            (networkController.deleteNetwork as jest.Mock).mockResolvedValue(undefined);
    
            const response = await request(app)
                .delete("/api/v1/networks/network1")
                .set("Authorization", token);
    
            expect(response.status).toBe(204);
            expect(networkController.deleteNetwork).toHaveBeenCalledWith("network1");
        });
    
        it("NRoute05_2: 401 UnauthorizedError", async () => {
            (authService.processToken as jest.Mock).mockImplementation(() => {
                throw new UnauthorizedError("Unauthorized: No token provided");
            });
    
            const response = await request(app)
                .delete("/api/v1/networks/network1")
                .set("Authorization", "Bearer invalid-token");
    
            expect(response.status).toBe(401);
            expect(response.body.message).toMatch(/Unauthorized/);
        });
    
        it("NRoute05_3: 403 InsufficientRightsError", async () => {
            (authService.processToken as jest.Mock).mockImplementation(() => {
                throw new InsufficientRightsError("Forbidden: Insufficient rights");
            });
    
            const response = await request(app)
                .delete("/api/v1/networks/network1")
                .set("Authorization", token);
    
            expect(response.status).toBe(403);
            expect(response.body.message).toMatch(/Insufficient rights/);
        });
    
        it("NRoute05_4: 404 NotFoundError", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            (networkController.deleteNetwork as jest.Mock).mockRejectedValue(
                new NotFoundError("Network not found")
            );
    
            const response = await request(app)
                .delete("/api/v1/networks/nonexistent")
                .set("Authorization", token);
    
            expect(response.status).toBe(404);
            expect(response.body.message).toMatch(/Network not found/);
        });
    
        it("NRoute05_5: 500 InternalServerError", async () => {
            (authService.processToken as jest.Mock).mockResolvedValue(undefined);
            (networkController.deleteNetwork as jest.Mock).mockImplementation(() => {
                throw new Error("Internal Server Error");
            });
    
            const response = await request(app)
                .delete("/api/v1/networks/network1")
                .set("Authorization", token);
    
            expect(response.status).toBe(500);
            expect(response.body.message).toMatch(/Internal Server Error/);
        });
    });
});