import request from "supertest";
import { app } from "@app";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { Sensor as SensorDTO } from "@dto/Sensor";
import * as sensorController from "@controllers/sensorController";

jest.mock("@services/authService");
jest.mock("@controllers/userController");
jest.mock("@controllers/gatewayController");
jest.mock("@controllers/networkController");
jest.mock("@controllers/sensorController");

describe("Sensor Routes (integration)", () => {
    const token = "Bearer test-token";

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe("SRoute01: get all sensors", () => {
        it("SRoute01_1: success", async () => {
            const sensors: SensorDTO[] = [
                {
                    macAddress: "sensor1",
                    name: "Sensor 1",
                    description: "Test Sensor 1",
                    variable: "temperature",
                    unit: "C",
                },
                {
                    macAddress: "sensor2",
                    name: "Sensor 2",
                    description: "Test Sensor 2",
                }];
    
            (sensorController.getSensorsByGatewayMac as jest.Mock).mockResolvedValue(sensors);
    
            const response = await request(app)
                .get("/api/v1/networks/test-network/gateways/ff:01/sensors")
                .set("Authorization", token);
    
            expect(response.status).toBe(200);
            expect(response.body).toEqual(sensors);
        });
    
        it("SRoute01_2: 401 UnauthorizedError", async () => {
            (sensorController.getSensorsByGatewayMac as jest.Mock).mockRejectedValue(
                new UnauthorizedError("Invalid token format")
            );
    
            const response = await request(app)
                .get("/api/v1/networks/test-network/gateways/ff:01/sensors")
                .set("Authorization", token);
            expect(response.status).toBe(401);
            expect(response.body.message).toMatch(/Invalid token format/);
        });
    
        it("SRoute01_3: 404 NotFoundError", async () => {
            (sensorController.getSensorsByGatewayMac as jest.Mock).mockRejectedValue(new NotFoundError("Network or Gateway not found"));
            
            const response = await request(app).get ("/api/v1/networks/test-network/gateways/ff:01/sensors")
                .set("Authorization", token);
            expect(response.status).toBe(404);
        });
    
        it("SRoute01_4: 500 InternalServerError", async () => {
            (sensorController.getSensorsByGatewayMac as jest.Mock).mockRejectedValue(new Error("Internal Server Error"));
    
            const response = await request(app)
            .get("/api/v1/networks/test-network/gateways/ff:01/sensors")
            .set("Authorization", token);
            expect(response.status).toBe(500);
        });
    });
    
    describe("SRoute02: get a specific sensor", () => {
        it("SRoute02_1: success", async () => {
            const sensor: SensorDTO = {
                macAddress: "sensor1",
                name: "Sensor 1",
                description: "Test Sensor 1",
                variable: "temperature",
                unit: "C",
            };
    
            (sensorController.getSensorBySensorMac as jest.Mock).mockResolvedValue(sensor);
    
            const response = await request(app)
                .get("/api/v1/networks/test-network/gateways/ff:01/sensors/aa:01")
                .set("Authorization", token);
            expect(response.status).toBe(200);
            expect(response.body).toEqual(sensor);
        });

        it("SRoute02_2: 401 UnauthorizedError", async () => {
            (sensorController.getSensorBySensorMac as jest.Mock).mockRejectedValue(
                new UnauthorizedError("Invalid Token format")
            );
    
            const response = await request(app)
                .get("/api/v1/networks/test-network/gateways/ff:01/sensors/aa:01")
                .set("Authorization", token);
            expect(response.status).toBe(401);
            expect(response.body.message).toMatch(/Invalid Token format/);
        });

        it("SRoute02_3: 404 NotFoundError", async () => {
            (sensorController.getSensorBySensorMac as jest.Mock).mockRejectedValue(
                new NotFoundError("Sensor not found")
            );
    
            const response = await request(app)
                .get("/api/v1/networks/test-network/gateways/ff:01/sensors/aa:01")
                .set("Authorization", token);
            expect(response.status).toBe(404);
            expect(response.body.message).toMatch(/Sensor not found/);
        });

        it("SRoute02_4: 500 InternalServerError", async () => {
            (sensorController.getSensorBySensorMac as jest.Mock).mockRejectedValue(
                new Error("Internal Server Error")
            );
    
            const response = await request(app)
                .get("/api/v1/networks/test-network/gateways/ff:01/sensors/aa:01")
                .set("Authorization", token);
            expect(response.status).toBe(500);
            expect(response.body.message).toMatch(/Internal Server Error/);
        });
    });

    describe("SRoute03: create sensor", () => {
        it("SRoute03_1: success", async () => {
            const newSensor: SensorDTO = {
                macAddress: "sensor3",
                name: "Sensor 3",
                description: "Test Sensor 3",
                variable: "humidity",
                unit: "%",
            };
    
            (sensorController.createSensorForGatewayMac as jest.Mock).mockResolvedValue({});
    
            const response = await request(app)
                .post("/api/v1/networks/test-network/gateways/ff:01/sensors")
                .set("Authorization", token)
                .send(newSensor);
            expect(response.status).toBe(201);
            expect(sensorController.createSensorForGatewayMac).toHaveBeenCalledWith(newSensor, "ff:01", "test-network");
            expect(response.body).toEqual({});
        });

        it("SRoute03_2: 401 UnauthorizedError", async () => {
            (sensorController.createSensorForGatewayMac as jest.Mock).mockRejectedValue(
                new UnauthorizedError("Invalid token format")
            );
    
            const fakeSensor = {
                macAddress: "aa:01",
                name: "Sensor 1",
                description: "Test Sensor 1",
                variable: "temperature",
                unit: "C"
            };
    
            const response = await request(app)
                .post("/api/v1/networks/test-network/gateways/ff:01/sensors")
                .set("Authorization", token)
                .send(fakeSensor);
            expect(response.status).toBe(401);
            expect(response.body.message).toMatch(/Invalid token format/);
        });
    
        it("SRoute03_3: 403 InsufficientRightsError", async () => {
            (sensorController.createSensorForGatewayMac as jest.Mock).mockRejectedValue(
                new InsufficientRightsError("Insufficient rights to create sensor")
            );
    
            const fakeSensor = {
                macAddress: "aa:01",
                name: "Sensor 1",
                description: "Test Sensor 1",
                variable: "temperature",
                unit: "C"
            };
    
            const response = await request(app)
                .post("/api/v1/networks/test-network/gateways/ff:01/sensors")
                .set("Authorization", token)
                .send(fakeSensor);
            expect(response.status).toBe(403);
            expect(response.body.message).toMatch(/Insufficient rights to create sensor/);
        });
    
        it("SRoute03_4: 404 NotFoundError", async () => {
            (sensorController.createSensorForGatewayMac as jest.Mock).mockRejectedValue(
                new NotFoundError("Network or Gateway not found")
            );
    
            const fakeSensor = {
                macAddress: "aa:01",
                name: "Sensor 1",
                description: "Test Sensor 1",
                variable: "temperature",
                unit: "C"
            };
    
            const response = await request(app)
                .post("/api/v1/networks/test-network/gateways/ff:01/sensors")
                .set("Authorization", token)
                .send(fakeSensor);
            expect(response.status).toBe(404);
            expect(response.body.message).toMatch(/Network or Gateway not found/);
        });
    
        it("SRoute03_5: 409 BadRequest", async () => {
            (sensorController.createSensorForGatewayMac as jest.Mock).mockRejectedValue(
                new ConflictError("Sensor already exists")
            );
    
            const fakeSensor = {
                macAddress: "aa:01",
                name: "Sensor 1",
                description: "Test Sensor 1",
                variable: "temperature",
                unit: "C"
            };
    
            const response = await request(app)
                .post("/api/v1/networks/test-network/gateways/ff:01/sensors")
                .set("Authorization", token)
                .send(fakeSensor);
            expect(response.status).toBe(409);
            expect(response.body.message).toMatch(/Sensor already exists/);
        });
    
        it("SRoute03_6: 500 InternalServerError", async () => {
            (sensorController.createSensorForGatewayMac as jest.Mock).mockRejectedValue(
                new Error("Internal Server Error")
            );    
    
            const fakeSensor = {
                macAddress: "aa:01",
                name: "Sensor 1",
                description: "Test Sensor 1",
                variable: "temperature",
                unit: "C"
            };
    
            const response = await request(app)
                .post("/api/v1/networks/test-network/gateways/ff:01/sensors")
                .set("Authorization", token)
                .send(fakeSensor);
            expect(response.status).toBe(500);
            expect(response.body.message).toMatch(/Internal Server Error/);
        });
    });

    describe("SRoute04: update sensor", () => {
        it("SRoute04_1: success", async () => {
            const updatedSensor: SensorDTO = {
                macAddress: "aa:01",
                name: "Updated Sensor 1",
                description: "Updated Test Sensor 1",
                variable: "humidity",
                unit: "H",
            };
    
            (sensorController.updateSensor as jest.Mock).mockResolvedValue({});
    
            const response = await request(app)
                .patch("/api/v1/networks/test-network/gateways/ff:01/sensors/aa:01")
                .set("Authorization", token)
                .send(updatedSensor);   
            expect(response.status).toBe(204);
            expect(sensorController.updateSensor).toHaveBeenCalledWith(updatedSensor, "test-network", "ff:01", "aa:01");
            expect(response.body).toEqual({});
        });

        it("SRoute04_2: 401 UnauthorizedError", async () => {
            (sensorController.updateSensor as jest.Mock).mockRejectedValue(
                new UnauthorizedError("Invalid Token format")
            );
    
            const updatedSensor = {
                macAddress: "aa:01",
                name: "Updated Sensor 1",
                description: "Updated Test Sensor 1",
                variable: "humidity",
                unit: "H",
            };
    
            const response = await request(app)
                .patch("/api/v1/networks/test-network/gateways/ff:01/sensors/aa:01")
                .set("Authorization", token)
                .send(updatedSensor);
            expect(response.status).toBe(401);
            expect(response.body.message).toMatch(/Invalid Token format/);
        });
    
        it("SRoute04_3: 403 InsufficientRightsError", async () => {
            (sensorController.updateSensor as jest.Mock).mockRejectedValue(
                new InsufficientRightsError("Insufficient rights to update sensor")
            );
    
            const updatedSensor = {
                macAddress: "aa:01",
                name: "Updated Sensor 1",
                description: "Updated Test Sensor 1",
                variable: "humidity",
                unit: "H",
            };
            
            const response = await request(app)
                .patch("/api/v1/networks/test-network/gateways/ff:01/sensors/aa:01")
                .set("Authorization", token)
                .send(updatedSensor);
            expect(response.status).toBe(403);
            expect(response.body.message).toMatch(/Insufficient rights to update sensor/);
        });
    
        it("SRoute04_4: 404 NotFoundError", async () => {
            (sensorController.updateSensor as jest.Mock).mockRejectedValue(
                new NotFoundError("Sensor not found")
            );
    
            const updatedSensor = {
                macAddress: "aa:01",
                name: "Updated Sensor 1",
                description: "Updated Test Sensor 1",
                variable: "humidity",
                unit: "H",
            };
    
            const response = await request(app)
                .patch("/api/v1/networks/test-network/gateways/ff:01/sensors/ab:01")
                .set("Authorization", token)
                .send(updatedSensor);
            expect(response.status).toBe(404);
            expect(response.body.message).toMatch(/Sensor not found/);

        });
    
        it("SRoute04_5: 500 InternalServerError", async () => {
            (sensorController.updateSensor as jest.Mock).mockRejectedValue(
                new Error("Internal Server Error")
            );
    
            const updatedSensor = {
                macAddress: "aa:01",
                name: "Updated Sensor 1",
                description: "Updated Test Sensor 1",
                variable: "humidity",
                unit: "H",
            };
    
            const response = await request(app)
                .patch("/api/v1/networks/test-network/gateways/ff:01/sensors/aa:01")
                .set("Authorization", token)
                .send(updatedSensor);
            expect(response.status).toBe(500);
            expect(response.body.message).toMatch(/Internal Server Error/);
        });
    });

    describe("SRoute05: delete sensor", () => {
        it("SRoute05_1: success", async () => {
            (sensorController.deleteSensor as jest.Mock).mockResolvedValue({});
    
            const response = await request(app)
                .delete("/api/v1/networks/test-network/gateways/ff:01/sensors/aa:01")
                .set("Authorization", token);
            expect(response.status).toBe(204);
            expect(sensorController.deleteSensor).toHaveBeenCalledWith("test-network", "ff:01", "aa:01");
            expect(response.body).toEqual({});
        });
    
        it("SRoute05_2: 401 UnauthorizedError", async () => {
            (sensorController.deleteSensor as jest.Mock).mockRejectedValue(
                new UnauthorizedError("Invalid Token format")
            );
    
            const response = await request(app)
                .delete("/api/v1/networks/test-network/gateways/ff:01/sensors/aa:01")
                .set("Authorization", token);
            expect(response.status).toBe(401);
            expect(response.body.message).toMatch(/Invalid Token format/);
        });
    
        it("SRoute05_3: 403 InsufficientRightsError", async () => {
            (sensorController.deleteSensor as jest.Mock).mockRejectedValue(
                new InsufficientRightsError("Insufficient rights to delete sensor")
            );
    
            const response = await request(app)
                .delete("/api/v1/networks/test-network/gateways/ff:01/sensors/aa:01")
                .set("Authorization", token);
            expect(response.status).toBe(403);
            expect(response.body.message).toMatch(/Insufficient rights to delete sensor/);
        });
    
        it("SRoute05_4: 404 NotFoundError", async () => {
            (sensorController.deleteSensor as jest.Mock).mockRejectedValue(
                new NotFoundError("Sensor not found")
            );
    
            const response = await request(app)
                .delete("/api/v1/networks/test-network/gateways/ff:01/sensors/ab:01")
                .set("Authorization", token);
            expect(response.status).toBe(404);
            expect(response.body.message).toMatch(/Sensor not found/);
        });
    
        it("SRoute05_5: 500 InternalServerError", async () => {
            (sensorController.deleteSensor as jest.Mock).mockRejectedValue(
                new Error("Internal Server Error")
            );
    
            const response = await request(app)
                .delete("/api/v1/networks/test-network/gateways/ff:01/sensors/aa:01")
                .set("Authorization", token);
            expect(response.status).toBe(500);
            expect(response.body.message).toMatch(/Internal Server Error/);
        });
    });
});