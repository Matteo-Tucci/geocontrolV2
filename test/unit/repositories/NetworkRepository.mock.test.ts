import { NetworkRepository } from "@repositories/NetworkRepository";
import { NetworkDAO } from "@dao/NetworkDAO";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { GatewayDAO } from "@dao/GatewayDAO";
import { SensorDAO } from "@dao/SensorDAO";


const mockFind = jest.fn();
const mockSave = jest.fn();
const mockRemove = jest.fn();

jest.mock("@database", () => ({
    AppDataSource: {
        getRepository: () => ({
            find: mockFind,
            save: mockSave,
            remove: mockRemove
        })
    }
}));

describe("NetworkRepository", () => {
    const repo = new NetworkRepository();

    beforeEach(() => {
        jest.clearAllMocks();
    });
describe("NRepo01: Create Network", () => {
    it("NRepo01_1: success", async () => {
        mockFind.mockResolvedValue([]);

        const savedNetwork = new NetworkDAO();
        savedNetwork.code = "test-code";
        savedNetwork.name = "test-name";
        savedNetwork.description = "test-description";

        mockSave.mockResolvedValue(savedNetwork);

        const result = await repo.createNetwork("test-code", "test-name", "test-description");

        expect(result).toBeInstanceOf(NetworkDAO);
        expect(result.code).toBe("test-code");
        expect(result.name).toBe("test-name");
        expect(result.description).toBe("test-description");
        expect(mockSave).toHaveBeenCalledWith({
            code: "test-code",
            name: "test-name",
            description: "test-description"
        });
    });


    it("NRepo01_2: conflict", async () => {
        const existingNetwork = new NetworkDAO();
        existingNetwork.code = "test-code";
        existingNetwork.name = "test-name";
        existingNetwork.description = "test-description";

        mockFind.mockResolvedValue([existingNetwork]);

        await expect(
            repo.createNetwork("test-code", "another-name", "another-description")
        ).rejects.toThrow(ConflictError);
    });
});

describe("NRepo02: Find all Networks", () => {
    it("NRepo02_1: success", async () => {
        const foundNetwork1 = new NetworkDAO();
        foundNetwork1.code = "test-code1";
        foundNetwork1.name = "test-name1";
        foundNetwork1.description = "test-description1";
        const foundNetwork2 = new NetworkDAO();
        foundNetwork2.code = "test-code2";
        foundNetwork2.name = "test-name2";
        foundNetwork2.description = "test-description2";
        mockFind.mockResolvedValue([foundNetwork1, foundNetwork2]);
        const result = await repo.getAllNetworks();
        expect(result).toHaveLength(2);
        expect(result[0]).toBeInstanceOf(NetworkDAO);
        expect(result[0].code).toBe("test-code1");
        expect(result[0].name).toBe("test-name1");
        expect(result[0].description).toBe("test-description1");
        expect(result[1]).toBeInstanceOf(NetworkDAO);
        expect(result[1].code).toBe("test-code2");
        expect(result[1].name).toBe("test-name2");

        expect(result[1].description).toBe("test-description2");
    });
});

describe("NRepo03: Find Network by Code", () => {
    it("NRepo03_1: success", async () => {
        const foundNetwork = new NetworkDAO();
        foundNetwork.code = "test-code";
        foundNetwork.name = "test-name";
        foundNetwork.description = "test-description";

        mockFind.mockResolvedValue([foundNetwork]);

        const result = await repo.getNetworkByNetworkCode("test-code");

        expect(result).toBeInstanceOf(NetworkDAO);
        expect(result.code).toBe("test-code");
        expect(result.name).toBe("test-name");
        expect(result.description).toBe("test-description");
    });

    it("NRepo03_2: not found", async () => {
        mockFind.mockResolvedValue([]);

        await expect(repo.getNetworkByNetworkCode("ghost")).rejects.toThrow(
            NotFoundError
        );
    });
});
describe("NRepo04: Find Network by Code with Gateways", () => {

    it("NRepo04_1: success", async () => {
        const foundNetwork = new NetworkDAO();
        foundNetwork.code = "test-code";
        foundNetwork.name = "test-name";
        foundNetwork.description = "test-description";

        mockFind.mockResolvedValue([foundNetwork]);

        const result = await repo.getNetworkByNetworkCode("test-code");

        expect(result).toBeInstanceOf(NetworkDAO);
        expect(result.code).toBe("test-code");
        expect(result.name).toBe("test-name");
        expect(result.description).toBe("test-description");
    });

    it("NRepo04_2: not found", async () => {
        mockFind.mockResolvedValue([]);

        await expect(
            repo.getNetworkByNetworkCode("ghost")
        ).rejects.toThrow(NotFoundError);
    });
});

describe("NRepo05: Find Network by Code with Gateways and Sensors", () => {
    
    it("NRepo05_1: success", async () => {
        const sensor = new SensorDAO();
        sensor.macAddress = "sensor-code";
        sensor.name = "sensor-name";
        sensor.description = "sensor-description";
        sensor.variable = "temperature";
        sensor.unit = "°C";

        const gateway = new GatewayDAO();
        gateway.macAddress = "gateway-code";
        gateway.name = "gateway-name";
        gateway.description = "gateway-description";
        gateway.sensors = [sensor];

        const network = new NetworkDAO();
        network.code = "test-code";
        network.name = "test-name";
        network.description = "test-description";
        network.gateways = [gateway];

        mockFind.mockResolvedValue([network]);  
        const result = await repo.getNetworkByNetworkCode("test-code");

        expect(result).toBeInstanceOf(NetworkDAO);
        expect(result.code).toBe("test-code");
        expect(result.gateways[0].sensors[0].macAddress).toBe("sensor-code");
    });

    it("NRepo05_2: not found", async () => {
        mockFind.mockResolvedValue([]);
        await expect(
            repo.getNetworkByNetworkCode("ghost")
        ).rejects.toThrow(NotFoundError);
    });
});

describe("NRepo06: Find Network by Code with Gateways and Sensors", () => {
    it("NRepo06_1: success", async () => {
        const network = new NetworkDAO();
        network.code = "NET01";
        network.name = "Network 1";
        network.description = "Test network";

        mockFind.mockResolvedValueOnce([network]); 
        mockFind.mockResolvedValueOnce([]); 
        mockSave.mockResolvedValue({
            ...network,
            code: "NET02",
            name: "Network 2",
            description: "Updated"
        });

        const result = await repo.updateNetwork("NET01", "NET02", "Network 2", "Updated");

        expect(result.code).toBe("NET02");
        expect(result.name).toBe("Network 2");
        expect(result.description).toBe("Updated");
        expect(mockSave).toHaveBeenCalled();
    });

    it("NRepo06_2: not found", async () => {
        mockFind.mockResolvedValue([]);

        await expect(
            repo.updateNetwork("ghost", "updated2-code", "updated2-name", "updated2-description")
        ).rejects.toThrow(NotFoundError);
    });

    it("NRepo06_3: conflict", async () => {
        const network = new NetworkDAO();
        network.code = "NET01";
        network.name = "Network 1";
        network.description = "Test network";

        const conflictingNetwork = new NetworkDAO();
        conflictingNetwork.code = "NET02";
        conflictingNetwork.name = "Other";
        conflictingNetwork.description = "Other";

        mockFind.mockResolvedValueOnce([network]); 
        mockFind.mockResolvedValueOnce([conflictingNetwork]); 

        await expect(
            repo.updateNetwork("NET01", "NET02", "Network 2", "Updated")
        ).rejects.toThrow(ConflictError);
    });
});

describe("NRepo07: Delete Network", () => {
    it("NRepo07_1: success", async () => {
        const existingNetwork = new NetworkDAO();
        existingNetwork.code = "test-code";
        existingNetwork.name = "test-name";
        existingNetwork.description = "test-description";

        mockFind.mockResolvedValue([existingNetwork]);

        await repo.deleteNetwork("test-code");

        expect(mockRemove).toHaveBeenCalledWith(existingNetwork);
    });

    it("NRepo07_2: not found", async () => {
        mockFind.mockResolvedValue([]);

        await expect(repo.deleteNetwork("ghost")).rejects.toThrow(NotFoundError);
    });

});
});