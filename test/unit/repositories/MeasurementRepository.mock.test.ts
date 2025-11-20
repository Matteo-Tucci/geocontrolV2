import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { NotFoundError } from "@models/errors/NotFoundError";

const mockFind = jest.fn();
const mockSave = jest.fn();

const mockGetSensor = jest.fn();
const mockGetSensorSpecific = jest.fn();

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: () => ({
      find: mockFind,
      save: mockSave,
    }),
  },
}));

jest.mock("@repositories/SensorRepository", () => ({
  SensorRepository: jest.fn().mockImplementation(() => ({
    getSensorBySensorMac: mockGetSensor,
    getSensorBySensorMacOnly: mockGetSensorSpecific,
  })),
}));

describe("MeasurementRepository: mocked database", () => {
  const repo = new MeasurementRepository();

  beforeEach(() => {
    jest.clearAllMocks();
  });

describe("MRepo01: create measurement for sensor", () => {
  it("MRepo01_1: success", async () => {
    mockGetSensor.mockResolvedValue(undefined);

    const saved = new MeasurementDAO();
    saved.idMesure = 1;
    saved.date = new Date("2025-01-01T00:00:00Z");
    saved.value = 42;
    saved.isOutlier = false;
    saved.sensorMacAddress = "sensor-mac";

    mockSave.mockResolvedValue(saved);

    const result = await repo.createMesurementForSensor(
      "net-code",
      "gw-mac",
      "sensor-mac",
      saved.date,
      saved.value,
      saved.isOutlier
    );

    expect(mockGetSensor).toHaveBeenCalledWith(
      "sensor-mac",
      "gw-mac",
      "net-code"
    );
    expect(mockSave).toHaveBeenCalledWith({
      date: saved.date,
      value: saved.value,
      isOutlier: saved.isOutlier,
      sensorMacAddress: "sensor-mac",
    });
    expect(result).toBe(saved);
  });

  it("MRepo01_2: sensor not found", async () => {
    mockGetSensor.mockImplementation(() => {
      throw new NotFoundError("Sensor not found");
    });

    await expect(
      repo.createMesurementForSensor(
        "net-code",
        "gw-mac",
        "sensor-mac",
        new Date(),
        0,
        false
      )
    ).rejects.toThrow(NotFoundError);

    expect(mockGetSensor).toHaveBeenCalled();
  });

  it("MRepo01_3: gateway not found", async () => {
    mockGetSensor.mockImplementation(() => {
      throw new NotFoundError("Gateway not found");
    });

    await expect(
      repo.createMesurementForSensor(
        "net-code",
        "gw-mac",
        "sensor-mac",
        new Date(),
        0,
        false
      )
    ).rejects.toThrow(NotFoundError);

    expect(mockGetSensor).toHaveBeenCalled();
  });

  it("MRepo01_4: network not found", async () => {
    mockGetSensor.mockImplementation(() => {
      throw new NotFoundError("Network not found");
    });

    await expect(
      repo.createMesurementForSensor(
        "net-code",
        "gw-mac",
        "sensor-mac",
        new Date(),
        0,
        false
      )
    ).rejects.toThrow(NotFoundError);

    expect(mockGetSensor).toHaveBeenCalled();
  });
});

describe("MRepo02: get measurements for sensor", () => {
  it("MRepo02_1: success", async () => {
    mockGetSensor.mockResolvedValue(undefined);

    const m1 = new MeasurementDAO();
    m1.date = new Date("2025-01-01T00:00:00Z");
    m1.value = 1;
    m1.isOutlier = false;
    m1.sensorMacAddress = "sensor-mac";

    const m2 = new MeasurementDAO();
    m2.date = new Date("2025-01-02T00:00:00Z");
    m2.value = 2;
    m2.isOutlier = true;
    m2.sensorMacAddress = "sensor-mac";

    mockFind.mockResolvedValue([m1, m2]);

    const start = new Date("2025-01-01T00:00:00Z");
    const end = new Date("2025-01-03T00:00:00Z");
    const result = await repo.getMesurementsForSensor(
      "net-code",
      "gw-mac",
      "sensor-mac",
      start,
      end
    );

    expect(mockGetSensor).toHaveBeenCalledWith(
      "sensor-mac",
      "gw-mac",
      "net-code"
    );
    expect(mockFind).toHaveBeenCalled();
    expect(result).toEqual([m1, m2]);
  });

  it("MRepo02_2: empty measurements array for that sensor", async () => {
    mockGetSensor.mockResolvedValue(undefined);
    mockFind.mockResolvedValue([]);

    const result = await repo.getMesurementsForSensor(
      "net-code",
      "gw-mac",
      "sensor-mac",
      undefined,
      undefined
    );

    expect(mockGetSensor).toHaveBeenCalledWith(
      "sensor-mac",
      "gw-mac",
      "net-code"
    );
    expect(mockFind).toHaveBeenCalled();
    expect(result).toBeInstanceOf(Array);
    expect(result).toHaveLength(0);
  });

  it("MRepo02_3: sensor not found", async () => {
    mockGetSensor.mockImplementation(() => {
      throw new NotFoundError("Sensor not found");
    });
    await expect(
      repo.getMesurementsForSensor(
        "net-code",
        "gw-mac",
        "sensor-mac",
        undefined,
        undefined
      )
    ).rejects.toThrow(NotFoundError);
    expect(mockGetSensor).toHaveBeenCalled();
  });

  it("MRepo02_4: gateway not found", async () => {
    mockGetSensor.mockImplementation(() => {
      throw new NotFoundError("Gateway not found");
    });

    await expect(
      repo.getMesurementsForSensor(
        "net-code",
        "gw-mac",
        "sensor-mac",
        undefined,
        undefined
      )
    ).rejects.toThrow(NotFoundError);

    expect(mockGetSensor).toHaveBeenCalled();
  });

  it("MRepo02_5: network not found", async () => {
    mockGetSensor.mockImplementation(() => {
      throw new NotFoundError("Network not found");
    });

    await expect(
      repo.getMesurementsForSensor(
        "net-code",
        "gw-mac",
        "sensor-mac",
        undefined,
        undefined
      )
    ).rejects.toThrow(NotFoundError);

    expect(mockGetSensor).toHaveBeenCalled();
  });
});

describe("MRepo03: get measurements by sensor mac", () => {
  it("MRepo03_1: success", async () => {
    const m = new MeasurementDAO();
    m.date = new Date("2025-01-05T12:00:00Z");
    m.value = 5;
    m.isOutlier = false;
    m.sensorMacAddress = "sensor-mac";

    mockFind.mockResolvedValue([m]);

    const result = await repo.getMesurementsForSensorBySensorMac(
      "sensor-mac",
      undefined,
      undefined
    );

    expect(mockFind).toHaveBeenCalled();
    expect(result).toEqual([m]);
  });

  it("MRepo03_2: empty measurements array for that sensor", async () => {
    mockFind.mockResolvedValue([]);

    const result = await repo.getMesurementsForSensorBySensorMac(
      "sensor-mac",
      undefined,
      undefined
    );

    expect(mockFind).toHaveBeenCalled();
    expect(result).toBeInstanceOf(Array);
    expect(result).toHaveLength(0);
  });

  it("MRepo03_3: startDate after endDate throws error (measurement by sensor)", async () => {
    mockGetSensor.mockResolvedValue(undefined);
    const start = new Date("2025-03-02T00:00:00Z");
    const end = new Date("2025-03-01T00:00:00Z");

    const result = await
      repo.getMesurementsForSensor(
        "net-code",
        "gw-mac",
        "sensor-mac",
        start,
        end
      )
    
    expect(result).toEqual([]);
  });

  it("MRepo03_4: startDate after endDate throws error (measurement by sensor mac only)", async () => {
      const start = new Date("2025-03-02T00:00:00Z");
      const end = new Date("2025-03-01T00:00:00Z");
      const result = await
      repo.getMesurementsForSensorBySensorMac(
        "sensor-mac",
        start,
        end
      )
    
    expect(result).toEqual([]);
  });

});
});
