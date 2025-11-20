import { SensorRepository } from "@repositories/SensorRepository";
import { SensorDAO } from "@dao/SensorDAO";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";

const mockFind = jest.fn();
const mockSave = jest.fn();
const mockRemove = jest.fn();
const mockFindNetwork = jest.fn();
const mockFindGateway = jest.fn();
const mockExists = jest.fn();
const mockCheckGateway = jest.fn();


jest.mock("@database", () => ({
    AppDataSource: {
        getRepository: () => ({
            find: mockFind,
            save: mockSave,
            remove: mockRemove,
            exists: mockExists,
        })
    }
}));

jest.mock("@repositories/NetworkRepository", () => ({
    NetworkRepository: jest.fn().mockImplementation(() => ({
        getNetworkByNetworkCode: mockFindNetwork
    }))
}));

jest.mock("@repositories/GatewayRepository", () => ({
    GatewayRepository: jest.fn().mockImplementation(() => ({
        getGatewayByGatewayMac: mockFindGateway,
        getAllGateways: mockCheckGateway
    }))
}));

describe("SensorRepository", () => {
    const repo = new SensorRepository();

    beforeEach(() => {
        jest.clearAllMocks();
    });

describe("SRepo01: create sensor", () => {
    it("SRepo01_1: success", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });


        mockFindGateway.mockResolvedValue({
            macAddress: "gateway-mac",
            name: "Test Gateway",
            description: "A test gateway"
        });

        mockCheckGateway.mockResolvedValue([]);


        mockFind.mockResolvedValue([]);

        const savedSensor = new SensorDAO();
        savedSensor.macAddress = "test-mac";
        savedSensor.name = "test-name";
        savedSensor.description = "test-description";
        savedSensor.variable = "test-variable";
        savedSensor.unit = "test-unit";
        savedSensor.gatewayMacAddress = "gateway-mac";

        mockSave.mockResolvedValue(savedSensor);

        const result = await repo.createSensorForGatewayMac(
            "test-mac",
            "test-name",
            "test-description",
            "test-variable",
            "test-unit",
            "gateway-mac",
            "network-code"
        );

        expect(result).toBeInstanceOf(SensorDAO);
        expect(result.macAddress).toBe("test-mac");
        expect(result.name).toBe("test-name");
        expect(result.description).toBe("test-description");
        expect(result.variable).toBe("test-variable");
        expect(result.unit).toBe("test-unit");
        expect(result.gatewayMacAddress).toBe("gateway-mac");

        expect(mockSave).toHaveBeenCalledWith({
            macAddress: "test-mac",
            name: "test-name",
            description: "test-description",
            variable: "test-variable",
            unit: "test-unit",
            gatewayMacAddress: "gateway-mac",
        });
    });

    it("SRepo01_2: conflict", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });


        mockFindGateway.mockResolvedValue({
            macAddress: "gateway-mac",
            name: "Test Gateway",
            description: "A test gateway"
        });

        mockCheckGateway.mockResolvedValue([]);


        const existingSensor = new SensorDAO();
        existingSensor.macAddress = "test-mac";
        existingSensor.name = "test-name";
        existingSensor.description = "test-description";
        existingSensor.variable = "test-variable";
        existingSensor.unit = "test-unit";
        existingSensor.gatewayMacAddress = "gateway-mac";

        mockFind.mockResolvedValue([existingSensor]);

        await expect(repo.createSensorForGatewayMac(
            "test-mac",
            "test-name",
            "test-description",
            "test-variable",
            "test-unit",
            "gateway-mac",
            "network-code"
        )).rejects.toThrow(ConflictError);
    });

    it("SRepo01_3: conflict existing mac address", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });


        mockFindGateway.mockResolvedValue({
            macAddress: "gateway-mac",
            name: "Test Gateway",
            description: "A test gateway"
        });

        mockCheckGateway.mockResolvedValue([{
            macAddress: "test-mac"
        }]);

        await expect(repo.createSensorForGatewayMac(
            "test-mac",
            "test-name",
            "test-description",
            "test-variable",
            "test-unit",
            "gateway-mac",
            "network-code"
        )).rejects.toThrow(ConflictError);
    });

    it("SRepo01_4: Network not found", async () => {

        mockFindNetwork.mockImplementation(() => {
            throw new NotFoundError("Network with networkCode 'network-code' not found");
        });
        mockFind.mockResolvedValue([]);

        mockCheckGateway.mockResolvedValue([]);

        await expect(repo.createSensorForGatewayMac(
            "test-mac",
            "test-name",
            "test-description",
            "test-variable",
            "test-unit",
            "gateway-mac",
            "network-code"
        )).rejects.toThrow(NotFoundError);


        expect(mockFindNetwork).toHaveBeenCalledWith("network-code");
    });

    it("SRepo01_5: gateway not found", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });


        mockFindGateway.mockImplementation(() => {
            throw new NotFoundError("Gateway with macAddress 'gateway-mac' not found");
        });

        mockCheckGateway.mockResolvedValue([]);

        await expect(repo.createSensorForGatewayMac(
            "test-mac",
            "test-name",
            "test-description",
            "test-variable",
            "test-unit",
            "gateway-mac",
            "network-code"
        )).rejects.toThrow(NotFoundError);
    });
});

describe("SRepo02: check sensor by mac address", () => {
    it("SRepo02_1: success", async () => {

        mockExists.mockResolvedValue(true);

        const result = await repo.checkSensorBySensorMacOnly("test-mac");


        expect(result).toBe(true);


        expect(mockExists).toHaveBeenCalledWith({ where: { macAddress: "test-mac" } });
    });

    it("SRepo02_2: does not exist", async () => {

        mockExists.mockResolvedValue(false);
        const result = await repo.checkSensorBySensorMacOnly("nonexistent-mac");
        expect(result).toBe(false);
        expect(mockExists).toHaveBeenCalledWith({ where: { macAddress: "nonexistent-mac" } });
    });
});

describe("SRepo03: find all sensors", () => {
    it("SRepo03_1: success", async () => {
        const foundSensor = new SensorDAO();
        foundSensor.macAddress = "test-mac";
        foundSensor.name = "test-name";
        foundSensor.description = "test-description";
        foundSensor.variable = "test-variable";
        foundSensor.unit = "test-unit";
        foundSensor.gatewayMacAddress = "gateway-mac";
        mockFind.mockResolvedValue([foundSensor]);
        const result = await repo.getAllSensors();
        expect(result).toBeInstanceOf(Array);
        expect(result.length).toBe(1);
        expect(result[0]).toBeInstanceOf(SensorDAO);
        expect(result[0].macAddress).toBe("test-mac");
        expect(result[0].name).toBe("test-name");
        expect(result[0].description).toBe("test-description");
        expect(result[0].variable).toBe("test-variable");
        expect(result[0].unit).toBe("test-unit");
        expect(result[0].gatewayMacAddress).toBe("gateway-mac");
    });
});

describe("SRepo04: find sensor by mac address", () => {
    it("SRepo04_1: success", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });


        mockFindGateway.mockResolvedValue({
            macAddress: "gateway-mac",
            name: "Test Gateway",
            description: "A test gateway"
        });

        const foundSensor = new SensorDAO();
        foundSensor.macAddress = "test-mac";
        foundSensor.name = "test-name";
        foundSensor.description = "test-description";
        foundSensor.variable = "test-variable";
        foundSensor.unit = "test-unit";
        foundSensor.gatewayMacAddress = "gateway-mac";

        mockFind.mockResolvedValue([foundSensor]);

        const result = await repo.getSensorBySensorMac("test-mac", "gateway-mac", "network-code");

        expect(result).toBeInstanceOf(SensorDAO);
        expect(result.macAddress).toBe("test-mac");
        expect(result.name).toBe("test-name");
        expect(result.description).toBe("test-description");
        expect(result.variable).toBe("test-variable");
        expect(result.unit).toBe("test-unit");
        expect(result.gatewayMacAddress).toBe("gateway-mac");

    });

    it("SRepo04_2: Sensor not found", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });

        mockFindGateway.mockResolvedValue({
            macAddress: "gateway-mac",
            name: "Test Gateway",
            description: "A test gateway"
        });

        mockFind.mockResolvedValue([]);

        await expect(repo.getSensorBySensorMac("ghost-mac", "gateway-mac", "network-code")).rejects.toThrow(NotFoundError);
    });

    it("SRepo04_3: Network not found", async () => {

        mockFindNetwork.mockImplementation(() => {
            throw new NotFoundError("Network with networkCode 'network-code' not found");
        });

        await expect(repo.getSensorBySensorMac("test-mac", "gateway-mac", "network-code")).rejects.toThrow(NotFoundError);
    });

    it("SRepo04_4: Gateway not found", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });


        mockFindGateway.mockImplementation(() => {
            throw new NotFoundError("Gateway with macAddress 'gateway-mac' not found");
        });

        await expect(repo.getSensorBySensorMac("test-mac", "gateway-mac", "network-code")).rejects.toThrow(NotFoundError);
    });
});

describe("SRepo05: find sensor by Gateway mac address", () => {
    it("SRepo05_1: success", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });

        const foundSensor = new SensorDAO();
        foundSensor.macAddress = "test-mac";
        foundSensor.name = "test-name";
        foundSensor.description = "test-description";
        foundSensor.variable = "test-variable";
        foundSensor.unit = "test-unit";
        foundSensor.gatewayMacAddress = "gateway-mac";

        mockFindGateway.mockResolvedValue({
            macAddress: "gateway-mac",
            name: "Test Gateway",
            description: "A test gateway",
            sensors: [foundSensor]
        });

        const result = await repo.getSensorsByGatewayMac("network-code", "gateway-mac");

        expect(result).toBeInstanceOf(Array);
        expect(result.length).toBe(1);
        expect(result[0]).toBeInstanceOf(SensorDAO);
        expect(result[0].macAddress).toBe("test-mac");
        expect(result[0].name).toBe("test-name");
        expect(result[0].description).toBe("test-description");
        expect(result[0].variable).toBe("test-variable");
        expect(result[0].unit).toBe("test-unit");
        expect(result[0].gatewayMacAddress).toBe("gateway-mac");
    });

    it("SRepo05_2: Sensor not found", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });


        mockFindGateway.mockResolvedValue({
            macAddress: "gateway-mac",
            name: "Test Gateway",
            description: "A test gateway",
            sensors: []
        });

        const result = await repo.getSensorsByGatewayMac("network-code", "gateway-mac");

        expect(result).toBeInstanceOf(Array);
        expect(result.length).toBe(0);
    });

    it("SRepo05_3: Network not found", async () => {

        mockFindNetwork.mockImplementation(() => {
            throw new NotFoundError("Network with networkCode 'network-code' not found");
        });

        await expect(repo.getSensorsByGatewayMac("network-code", "gateway-mac")).rejects.toThrow(NotFoundError);
    });

    it("SRepo05_4: gateway not found", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });

        mockFindGateway.mockImplementation(() => {
            throw new NotFoundError("Gateway with macAddress 'gateway-mac' not found");
        });
        await expect(repo.getSensorsByGatewayMac("network-code", "gateway-mac")).rejects.toThrow(NotFoundError);
    });
});

describe("SRepo06: update sensor", () => {
    it("SRepo06_1: success", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });


        mockFindGateway.mockResolvedValue({
            macAddress: "gateway-mac",
            name: "Test Gateway",
            description: "A test gateway"
        });

        const existingSensor = new SensorDAO();
        existingSensor.macAddress = "test-mac";
        existingSensor.name = "test-name";
        existingSensor.description = "test-description";
        existingSensor.gatewayMacAddress = "gateway-mac";
        existingSensor.variable = "test-variable";
        existingSensor.unit = "test-unit";

        mockFind.mockResolvedValueOnce([existingSensor]);
        mockFind.mockResolvedValueOnce([]);
        mockSave.mockResolvedValue({
            ...existingSensor,
            macAddress: "updated-mac",
            name: "updated-name",
            description: "updated-description",

        });

        const result = await repo.updateSensor(
            "network-code",
            "gateway-mac",
            "test-mac",
            "updated-mac",
            "updated-name",
            "updated-description",
        );

        expect(mockSave).toHaveBeenCalledWith({
            ...existingSensor,
            macAddress: "updated-mac",
            name: "updated-name",
            description: "updated-description",
        });


        expect(mockFind).toHaveBeenCalledTimes(2);
    });

    it("SRepo06_2: Sensor not found", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });

        mockFindGateway.mockResolvedValue({
            macAddress: "gateway-mac",
            name: "Test Gateway",
            description: "A test gateway"
        });

        mockFind.mockResolvedValue([]);
        await expect(repo.updateSensor("network-code", "gateway-mac", "ghost-mac", "update-mac", "updated-name", "updated-description")).rejects.toThrow(NotFoundError);
    });

    it("SRepo06_3: Network not found", async () => {

        mockFindNetwork.mockImplementation(() => {
            throw new NotFoundError("Network with networkCode 'network-code' not found");
        });
        await expect(repo.updateSensor("network-code", "gateway-mac", "test-mac", "update-mac", "updated-name", "updated-description")).rejects.toThrow(NotFoundError);
    });

    it("SRepo06_4: Gateway not found", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });

        mockFindGateway.mockImplementation(() => {
            throw new NotFoundError("Gateway with macAddress 'gateway-mac' not found");
        });
        await expect(repo.updateSensor("network-code", "gateway-mac", "test-mac", "update-mac", "updated-name", "updated-description")).rejects.toThrow(NotFoundError);
    });

    it("SRepo06_5: conflict (SensorMac already exists)", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });

        mockFindGateway.mockResolvedValue({
            macAddress: "gateway-mac",
            name: "Test Gateway",
            description: "A test gateway"
        });

        const existingSensor = new SensorDAO();

        existingSensor.macAddress = "test-mac";
        existingSensor.name = "test-name";
        existingSensor.description = "test-description";
        existingSensor.variable = "test-variable";
        existingSensor.unit = "test-unit";
        existingSensor.gatewayMacAddress = "gateway-mac";

        const conflictingSensor = new SensorDAO();

        conflictingSensor.macAddress = "update-mac";
        conflictingSensor.name = "conflicting-name";
        conflictingSensor.description = "conflicting-description";
        conflictingSensor.variable = "conflicting-variable";
        conflictingSensor.unit = "conflicting-unit";
        conflictingSensor.gatewayMacAddress = "gateway-mac";

        mockFind.mockResolvedValueOnce([existingSensor]);
        mockFind.mockResolvedValueOnce([conflictingSensor]);

        await expect(repo.updateSensor("network-code", "gateway-mac", "test-mac", "update-mac", "updated-name", "updated-description")).rejects.toThrow(ConflictError);
    });

    it("SRepo06_6: conflict (GWMac already exists)", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });

        mockFindGateway.mockResolvedValue({
            macAddress: "gateway-mac",
            name: "Test Gateway",
            description: "A test gateway"
        });
        mockCheckGateway.mockResolvedValue([{
            macAddress: "update-mac"
        }])


        const existingSensor = new SensorDAO();
        existingSensor.macAddress = "test-mac";
        existingSensor.name = "test-name";
        existingSensor.description = "test-description";
        existingSensor.variable = "test-variable";
        existingSensor.unit = "test-unit";
        existingSensor.gatewayMacAddress = "gateway-mac";

        mockFind.mockResolvedValueOnce([existingSensor]);

        await expect(repo.updateSensor("network-code", "gateway-mac", "test-mac", "update-mac", "updated-name", "updated-description"))
            .rejects.toThrow(ConflictError);
    });
});

describe("SRepo07: delete sensor", () => {
    it("SRepo07_1: success", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });


        mockFindGateway.mockResolvedValue({
            macAddress: "gateway-mac",
            name: "Test Gateway",
            description: "A test gateway"
        });

        const foundSensor = new SensorDAO();
        foundSensor.macAddress = "test-mac";
        foundSensor.name = "test-name";
        foundSensor.description = "test-description";
        foundSensor.variable = "test-variable";
        foundSensor.unit = "test-unit";
        foundSensor.gatewayMacAddress = "gateway-mac";

        mockFind.mockResolvedValue([foundSensor]);

        await repo.deleteSensor("test-mac", "gateway-mac", "network-code");

        expect(mockRemove).toHaveBeenCalledWith(foundSensor);
    });

    it("SRepo07_2: Sensor not found", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });


        mockFindGateway.mockResolvedValue({
            macAddress: "gateway-mac",
            name: "Test Gateway",
            description: "A test gateway"
        });

        mockFind.mockResolvedValue([]);

        await expect(repo.deleteSensor("ghost-mac", "gateway-mac", "network-code")).rejects.toThrow(NotFoundError);
    });

    it("SRepo07_3: Network not found", async () => {

        mockFindNetwork.mockImplementation(() => {
            throw new NotFoundError("Network with networkCode 'network-code' not found");
        });

        await expect(repo.deleteSensor("test-mac", "gateway-mac", "network-code")).rejects.toThrow(NotFoundError);
    });

    it("SRepo07_4: gateway not found", async () => {

        mockFindNetwork.mockResolvedValue({
            code: "network-code",
            name: "Test Network",
            description: "A test network"
        });


        mockFindGateway.mockImplementation(() => {
            throw new NotFoundError("Gateway with macAddress 'gateway-mac' not found");
        });

        await expect(repo.deleteSensor("test-mac", "gateway-mac", "network-code")).rejects.toThrow(NotFoundError);
    });
});

});