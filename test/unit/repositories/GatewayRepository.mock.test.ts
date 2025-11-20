import { GatewayDAO } from "@models/dao/GatewayDAO";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { mock } from "node:test";

const mockFind = jest.fn();
const mockSave = jest.fn();
const mockRemove = jest.fn();
const mockFindNetwork = jest.fn();
const mockCheckSensor = jest.fn();

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: () => ({
      find: mockFind,
      save: mockSave,
      remove: mockRemove,
    }),
  },
}));

jest.mock("@repositories/NetworkRepository", () => ({
  NetworkRepository: jest.fn().mockImplementation(() => ({
    getNetworkByNetworkCode: mockFindNetwork
  }))
}));

jest.mock("@repositories/SensorRepository", () => ({
  SensorRepository: jest.fn().mockImplementation(() => ({
    getAllSensors: mockCheckSensor
  }))
}));

describe("GatewayRepository: mocked database", () => {
  const repo = new GatewayRepository();

  beforeEach(() => {
    jest.clearAllMocks();
  });

describe("GRepo01: get all gateways", () => {
  it("GRepo01_1: success", async () => {
    const gateway1 = new GatewayDAO();
    gateway1.macAddress = "mac1";
    gateway1.name = "Gateway 1";
    gateway1.description = "Description 1";
    gateway1.code = "code1";     

    const gateway2 = new GatewayDAO();
    gateway2.macAddress = "mac2";
    gateway2.name = "Gateway 2";
    gateway2.description = "Description 2";
    gateway2.code = "code2";

    mockFind.mockResolvedValue([gateway1, gateway2]);

    const result = await repo.getAllGateways();
    expect(result).toBeInstanceOf(Array);
    expect(result).toHaveLength(2);
    expect(result[0]).toBe(gateway1);
    expect(result[1]).toBe(gateway2);
  });
});

describe("GRepo02: create gateways", () => {
  it("GRepo02_1: success", async () => {
    mockFindNetwork.mockResolvedValue({
      code: "test-code",
      name: "test-name",
      description: "test-description",
    });
    mockFind.mockResolvedValue([]);
    mockCheckSensor.mockResolvedValue([]);
    const savedGateway = new GatewayDAO();
    savedGateway.macAddress = "test-macAddress";
    savedGateway.name = "test-gateway";
    savedGateway.description = "test-description";
    savedGateway.code = "test-code";
    mockSave.mockResolvedValue(savedGateway);
    const result = await repo.createGatewayForNetworkCode(
      "test-macAddress",
      "test-gateway",
      "test-description",
      "test-code"
    );
    expect(result).toBeInstanceOf(GatewayDAO);
    expect(result.macAddress).toBe("test-macAddress");
    expect(result.name).toBe("test-gateway");
    expect(result.description).toBe("test-description");
    expect(result.code).toBe("test-code");
    expect(mockSave).toHaveBeenCalledWith({
      macAddress: "test-macAddress",
      name: "test-gateway",
      description: "test-description",
      code: "test-code",
    });
  });

  it("GRepo02_2: conflict (Repeated GWMac)", async () => {
    const existingGateway = new GatewayDAO();
    existingGateway.macAddress = "test-macAddress";
    existingGateway.name = "test-gateway";
    existingGateway.description = "test-description";
    existingGateway.code = "test-code";

    mockCheckSensor.mockResolvedValue([]);
    mockFind.mockResolvedValue([existingGateway]);

    await expect(
      repo.createGatewayForNetworkCode(
        "test-macAddress",
        "another-gateway",
        "test-description",
        "test-code"
      )
    ).rejects.toThrow(ConflictError);
  });

  it("GRepo02_3: conflict (Repeated SensorMac)", async () => {
    const existingGateway = new GatewayDAO();
    existingGateway.macAddress = "test-macAddress";
    existingGateway.name = "test-gateway";
    existingGateway.description = "test-description";
    existingGateway.code = "test-code";

    mockCheckSensor.mockResolvedValue([]);
    mockFind.mockResolvedValue([existingGateway]);
    mockCheckSensor.mockResolvedValue([{
      macAddress: "test-macAddress"
    }]);

    await expect(
      repo.createGatewayForNetworkCode(
        "test-macAddress",
        "another-gateway",
        "test-description",
        "test-code"
      )
    ).rejects.toThrow(ConflictError);
  });

  it("GRepo02_4: network not found", async () => {
    mockFindNetwork.mockImplementationOnce(() => {
      throw new NotFoundError("Network with 'network-code' not found");
    });
    await expect(
      repo.createGatewayForNetworkCode(
        "test-macAddress",
        "test-gateway",
        "test-description",
        "network-code"
      )
    ).rejects.toThrow(NotFoundError);

    expect(mockFindNetwork).toHaveBeenCalledWith("network-code");
  });
});

describe("GRepo03: get gateway by mac address", () => {
  it("GRepo03_1: success", async () => {
    const foundGateway = new GatewayDAO();
    foundGateway.macAddress = "test-macAddress";
    foundGateway.name = "test-gateway";
    foundGateway.description = "test-description";
    foundGateway.code = "test-code";

    mockFind.mockResolvedValue([foundGateway]);

    const result = await repo.getGatewayByGatewayMac(
      "test-code",
      "test-macAddress"
    );
    expect(result).toBe(foundGateway);
  });

  it("GRepo03_2: gateway not found", async () => {
    mockFind.mockResolvedValue([]);

    await expect(
      repo.getGatewayByGatewayMac("test-code", "ghost-macAddress")
    ).rejects.toThrow(NotFoundError);
  });

  it("GRepo03_3: network not found", async () => {
    mockFindNetwork.mockImplementationOnce(() => {
      throw new NotFoundError("Network with 'network-code' not found");
    });
    await expect(
      repo.getGatewayByGatewayMac("network-code", "test-macAddress")
    ).rejects.toThrow(NotFoundError);

    expect(mockFindNetwork).toHaveBeenCalledWith("network-code");
  });

});

describe  ("GRepo04: get gateways by network code", () => {
  it("GRepo04_1: success", async () => {
    const foundGateway1 = new GatewayDAO();
    foundGateway1.macAddress = "test-macAddress1";
    foundGateway1.name = "test-gateway1";
    foundGateway1.description = "test-description1";
    foundGateway1.code = "test-code";

    const foundGateway2 = new GatewayDAO();
    foundGateway2.macAddress = "test-macAddress2";
    foundGateway2.name = "test-gateway2";
    foundGateway2.description = "test-description2";
    foundGateway2.code = "test-code";

    mockFindNetwork.mockResolvedValue({
      code: "test-code",
      name: "test-name",
      description: "test-description",
      gateways: [foundGateway1, foundGateway2],
    });

    mockFind.mockResolvedValue([foundGateway1, foundGateway2]);

    const result = await repo.getGatewaysByNetworkCode("test-code");
    expect(result).toBeInstanceOf(Array);
    expect(result).toHaveLength(2);
    expect(result[0]).toBe(foundGateway1);
    expect(result[0].macAddress).toBe("test-macAddress1");
    expect(result[0].name).toBe("test-gateway1");
    expect(result[0].description).toBe("test-description1");
    expect(result[1]).toBe(foundGateway2);
    expect(result[1].macAddress).toBe("test-macAddress2");
    expect(result[1].name).toBe("test-gateway2");
    expect(result[1].description).toBe("test-description2");
  });

  it("GRepo04_2: network not found", async () => {
    mockFindNetwork.mockImplementationOnce(() => {
      throw new NotFoundError("Network with 'network-code' not found");
    });
    await expect(repo.getGatewaysByNetworkCode("network-code")).rejects.toThrow(
      NotFoundError
    );

    expect(mockFindNetwork).toHaveBeenCalledWith("network-code");
  });

  it("GRepo04_3: no gateways associated to that network", async () => {
    mockFindNetwork.mockResolvedValue({
      code: "test-code-x",
      name: "test-name-x",
      description: "test-description-x",
      gateways: [],
    });
    mockFind.mockResolvedValue([]);
    

    const result = await repo.getGatewaysByNetworkCode("test-code-x");
    expect(result).toBeInstanceOf(Array);
    expect(result).toHaveLength(0);
  });
});

describe("GRepo05: update gateway", () => {
  it("GRepo05_1: success", async () => {
    const existingGateway = new GatewayDAO();
    existingGateway.macAddress = "test-macAddress";
    existingGateway.name = "test-gateway";
    existingGateway.description = "test-description";
    existingGateway.code = "test-code";

  
    mockFind.mockResolvedValueOnce([existingGateway]);
    mockFind.mockResolvedValueOnce([]);

    mockFindNetwork.mockResolvedValue({
      code: "test-code",
      name: "test-name",
      description: "test-description",
    });

    await expect(
      repo.updateGateway(
        "test-code",
        "test-macAddress",
        "new-macAddress",
        "new-gateway",
        "new-description"
      )
    ).resolves.toBeUndefined();

    expect(mockSave).toHaveBeenCalledWith({
      ...existingGateway,
      macAddress: "new-macAddress",
      name: "new-gateway",
      description: "new-description",
    });
  });

  it("GRepo05_2: new GWMacAddress already exists", async () => {
    const existingGateway = new GatewayDAO();
    existingGateway.macAddress = "test-macAddress";
    existingGateway.name = "test-gateway";
    existingGateway.description = "test-description";
    existingGateway.code = "test-code";

    const existingGateway2 = new GatewayDAO();
    existingGateway2.macAddress = "new-macAddress";
    existingGateway2.name = "existing-gateway";
    existingGateway2.description = "existing-description";
    existingGateway2.code = "test-code";

    mockFind.mockResolvedValueOnce([existingGateway]);
    mockFind.mockResolvedValueOnce([existingGateway2]);

    mockFindNetwork.mockResolvedValue({
      code: "test-code",
      name: "test-name",
      description: "test-description",
    });

    await expect(
      repo.updateGateway(
        "test-code",
        "test-macAddress",
        "new-macAddress",
        "new-gateway",
        "new-description"
      )
    ).rejects.toThrow(ConflictError);
  });

  it("GRepo05_3: new SensorMacAddress already exists", async () => {
    const existingGateway = new GatewayDAO();
    existingGateway.macAddress = "test-macAddress";
    existingGateway.name = "test-gateway";
    existingGateway.description = "test-description";
    existingGateway.code = "test-code";

    mockFind.mockResolvedValueOnce([existingGateway]);
    mockFindNetwork.mockResolvedValue({
      code: "test-code",
      name: "test-name",
      description: "test-description",
    });

    mockCheckSensor.mockResolvedValueOnce([{
      macAddress: "new-macAddress"
    }]);

    await expect(
      repo.updateGateway(
        "test-code",
        "test-macAddress",
        "new-macAddress",
        "new-gateway",
        "new-description"
      )
    ).rejects.toThrow(ConflictError);
  });
});

describe("GRepo06: delete gateway", () => {
  it("GRepo06_1: success", async () => {
    const existingGateway = new GatewayDAO();
    existingGateway.macAddress = "test-macAddress";
    existingGateway.name = "test-gateway";
    existingGateway.description = "test-description";
    existingGateway.code = "test-code";

    mockFind.mockResolvedValue([existingGateway]);

    await expect(
      repo.deleteGateway("test-code", "test-macAddress")
    ).resolves.toBeUndefined();

    expect(mockRemove).toHaveBeenCalledWith(existingGateway);
  });
});
});
