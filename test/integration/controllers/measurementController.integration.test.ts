import * as measurementController from "@controllers/measurementController";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { Measurement as MeasurementDTO } from "@models/dto/Measurement";
import { Stats as StatsDTO } from "@models/dto/Stats";
import { NotFoundError } from "@models/errors/NotFoundError";

jest.mock("@repositories/MeasurementRepository");
jest.mock("@repositories/SensorRepository");
jest.mock("@repositories/GatewayRepository");
jest.mock("@repositories/NetworkRepository");

const networkCode = "NET01";
const gatewayMac = "94:3F:BE:4C:4A:79";
const sensorMac = "71:B1:CE:01:C6:A9";
const createdAt = new Date("2025-02-18T16:00:00Z");
const value = 21.8567;

describe("MeasurementController integration", () => {
    beforeAll(() => {
        jest.spyOn(console, 'log').mockImplementation(() => { });
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe("MCont01: create measurement", () => {
        it("MCont01_1: success", async () => {
            const createMesurementForSensorMock = jest.fn().mockResolvedValue(undefined);
            (MeasurementRepository as jest.Mock).mockImplementation(() => ({
                createMesurementForSensor: createMesurementForSensorMock
            }));

            const measurementDTO: MeasurementDTO = {
                createdAt: createdAt,
                value: value,
                isOutlier: false
            };

            await measurementController.createMeasurement(networkCode, gatewayMac, sensorMac, measurementDTO);

            expect(createMesurementForSensorMock).toHaveBeenCalledWith(
                networkCode,
                gatewayMac,
                sensorMac,
                createdAt,
                value,
                false
            );
        });

        it("MCont01_2: 404 NotFoundError", async () => {
            (MeasurementRepository as jest.Mock).mockImplementation(() => ({
                createMesurementForSensor: jest.fn().mockRejectedValue(new NotFoundError("not found"))
            }));

            const measurementDTO: MeasurementDTO = {
                createdAt: createdAt,
                value: value,
                isOutlier: false
            };

            await expect(
                measurementController.createMeasurement(networkCode, gatewayMac, sensorMac, measurementDTO)
            ).rejects.toBeInstanceOf(NotFoundError);
        });
    });

    const validDate = new Date("2025-02-18T14:30:00Z");
    const networkCode = "NET01";
    const gatewayMac = "94:3F:BE:4C:4A:79";
    const sensorMac = "71:B1:CE:01:C6:A9";

    const measurements = [
        {
            date: validDate,
            value: 20,
            isOutlier: false,
            sensorMacAddress: sensorMac,
            idMesure: 1
        },
        {
            date: validDate,
            value: 22,
            isOutlier: false,
            sensorMacAddress: sensorMac,
            idMesure: 2
        }
    ];

    const expectedStats = {
        mean: 21,
        variance: 2,
        upperThreshold: 25,
        lowerThreshold: 17
    };

    beforeEach(() => {
        jest.clearAllMocks();

        jest.spyOn(require("@services/statsService"), "computeStats")
            .mockReturnValue(expectedStats);

        (MeasurementRepository as jest.Mock).mockImplementation(() => ({
            getMesurementsForSensor: jest.fn().mockResolvedValue(measurements)
        }));
    });

    describe("MCont02: get measurements for a sensor", () => {
        it("MCont02_1: success", async () => {
            const result = await measurementController.getMeasurementsBySensor(
                networkCode,
                gatewayMac,
                sensorMac,
                validDate,
                validDate
            );

            expect(result).toBeDefined();
            expect(result.sensorMacAddress).toBe(sensorMac);
            expect(result.stats).toEqual(expectedStats);
            expect(result.measurements).toBeDefined();
            expect(result.measurements.length).toBe(2);

            result.measurements.forEach((measurement, index) => {
                expect(measurement.createdAt).toEqual(measurements[index].date);
                expect(measurement.value).toBe(measurements[index].value);
                expect(measurement.isOutlier).toBeDefined();
            });
        });

        it("MCont02_2: 404 NotFoundError (sensor not found)", async () => {
            (MeasurementRepository as jest.Mock).mockImplementation(() => ({
                getMesurementsForSensor: jest.fn().mockRejectedValue(
                    new NotFoundError("Sensor not found")
                )
            }));

            await expect(
                measurementController.getMeasurementsBySensor(
                    networkCode,
                    gatewayMac,
                    "invalid-mac",
                    validDate,
                    validDate
                )
            ).rejects.toThrow(NotFoundError);
        });
    });

    const fakeStats: StatsDTO = {
        mean: 10,
        variance: 2,
        upperThreshold: 14,
        lowerThreshold: 6
    };

    describe("MCont03: get stats for a sensor", () => {
        it("MCont03_1: success", async () => {
            (MeasurementRepository as jest.Mock).mockImplementation(() => ({
                getMesurementsForSensor: jest.fn().mockResolvedValue([{
                    date: createdAt,
                    value: value,
                    isOutlier: false,
                    sensorMacAddress: sensorMac
                }])
            }));

            const result = await measurementController.getStatsBySensor(networkCode, gatewayMac, sensorMac, createdAt, createdAt);
            expect(result).toBeDefined();
            expect(result.mean).toEqual(expect.any(Number));
            expect(result.variance).toEqual(expect.any(Number));
        });

        it("MCont03_2: 404 NotFoundError (sensor)", async () => {
            (MeasurementRepository as jest.Mock).mockImplementation(() => ({
                getMesurementsForSensor: jest.fn().mockRejectedValue(new NotFoundError("not found"))
            }));

            await expect(
                measurementController.getStatsBySensor(networkCode, gatewayMac, sensorMac, createdAt, createdAt)
            ).rejects.toBeInstanceOf(NotFoundError);
        });
    });

    describe("MCont04: get outliers for a sensor", () => {
        const validDate = new Date("2025-02-18T14:30:00Z");
        const networkCode = "NET01";
        const gatewayMac = "94:3F:BE:4C:4A:79";
        const sensorMac = "71:B1:CE:01:C6:A9";

        const measurements = [
            {
                date: validDate,
                value: 20,
                isOutlier: false,
                sensorMacAddress: sensorMac,
                idMesure: 1
            },
            {
                date: validDate,
                value: 100,
                isOutlier: true,
                sensorMacAddress: sensorMac,
                idMesure: 2
            },
            {
                date: validDate,
                value: 22,
                isOutlier: false,
                sensorMacAddress: sensorMac,
                idMesure: 3
            }
        ];

        const expectedStats = {
            mean: 47.33,
            variance: 1500,
            upperThreshold: 30,
            lowerThreshold: 15
        };

        beforeEach(() => {
            jest.clearAllMocks();

            jest.spyOn(require("@services/statsService"), "computeStats")
                .mockReturnValue(expectedStats);

            (MeasurementRepository as jest.Mock).mockImplementation(() => ({
                getMesurementsForSensor: jest.fn().mockResolvedValue(measurements)
            }));
        });

        it("MCont04_1: success", async () => {
            const result = await measurementController.getOutliersBySensor(
                networkCode,
                gatewayMac,
                sensorMac,
                validDate,
                validDate
            );

            expect(result).toBeDefined();
            expect(result.sensorMacAddress).toBe(sensorMac);
            expect(result.stats).toEqual(expectedStats);
            expect(result.measurements).toBeDefined();

            expect(result.measurements.length).toBe(1);
            expect(result.measurements[0].value).toBe(100);
            expect(result.measurements[0].isOutlier).toBe(true);
            expect(result.measurements.every(m => m.isOutlier)).toBe(true);
        });


        it("MCont04_2: success (void array case)", async () => {
            const normalMeasurements = measurements.filter(m => !m.isOutlier);
            (MeasurementRepository as jest.Mock).mockImplementation(() => ({
                getMesurementsForSensor: jest.fn().mockResolvedValue(normalMeasurements)
            }));

            const result = await measurementController.getOutliersBySensor(
                networkCode,
                gatewayMac,
                sensorMac,
                validDate,
                validDate
            );

            expect(result.measurements).toEqual([]);
            expect(result.stats).toBeDefined();
        });

        it("MCont04_3: 404 NotFoundError (sensor not found)", async () => {
            (MeasurementRepository as jest.Mock).mockImplementation(() => ({
                getMesurementsForSensor: jest.fn().mockRejectedValue(
                    new NotFoundError("Sensor not found")
                )
            }));

            await expect(
                measurementController.getOutliersBySensor(
                    networkCode,
                    gatewayMac,
                    "invalid-mac",
                    validDate,
                    validDate
                )
            ).rejects.toThrow(NotFoundError);
        });
    });

    describe("MCont05: get measurements for a network", () => {
        const validDate = new Date("2025-02-18T14:30:00Z");
        const networkCode = "NET01";
        const sensorMac = "71:B1:CE:01:C6:A9";

        const measurements = [
            {
                date: validDate,
                value: 20,
                isOutlier: false,
                sensorMacAddress: sensorMac,
                idMesure: 1
            },
            {
                date: validDate,
                value: 22,
                isOutlier: false,
                sensorMacAddress: sensorMac,
                idMesure: 2
            }
        ];

        const expectedStats = {
            mean: 21,
            variance: 2,
            upperThreshold: 25,
            lowerThreshold: 17
        };

        beforeEach(() => {
            jest.clearAllMocks();

            jest.spyOn(require("@services/statsService"), "computeStats")
                .mockReturnValue(expectedStats);

            (GatewayRepository as jest.Mock).mockImplementation(() => ({
                getGatewaysByNetworkCode: jest.fn().mockResolvedValue([{
                    sensors: [{ macAddress: sensorMac }]
                }])
            }));

            (NetworkRepository as jest.Mock).mockImplementation(() => ({
                getNetworkByNetworkCode: jest.fn().mockResolvedValue({
                    code: networkCode
                })
            }));

            (SensorRepository as jest.Mock).mockImplementation(() => ({
                checkSensorBySensorMacOnly: jest.fn().mockResolvedValue(true)
            }));

            (MeasurementRepository as jest.Mock).mockImplementation(() => ({
                getMesurementsForSensorBySensorMac: jest.fn().mockResolvedValue(measurements)
            }));
        });

        it("MCont05_1: success", async () => {
            const result = await measurementController.getMeasurementsByNetwork(
                networkCode,
                [sensorMac],
                validDate,
                validDate
            );

            expect(result).toBeDefined();
            expect(Array.isArray(result)).toBe(true);
            expect(result.length).toBe(1);

            const measurementsDTO = result[0];
            expect(measurementsDTO.sensorMacAddress).toBe(sensorMac);
            expect(measurementsDTO.stats).toEqual(expectedStats);
            expect(measurementsDTO.measurements).toBeDefined();
            expect(measurementsDTO.measurements.length).toBe(2);

            measurementsDTO.measurements.forEach((measurement, index) => {
                expect(measurement.createdAt).toEqual(measurements[index].date);
                expect(measurement.value).toBe(measurements[index].value);
                expect(measurement.isOutlier).toBeDefined();
            });
        });

        it("MCont05_2: success (empty sensorMacs array case)", async () => {
            const result = await measurementController.getMeasurementsByNetwork(
                networkCode,
                [],
                validDate,
                validDate
            );

            expect(result).toBeDefined();
            expect(result.length).toBe(1);
            expect(result[0].measurements.length).toBe(2);
            expect(result[0].sensorMacAddress).toBe(sensorMac);
        });

        it("MCont05_3: 404 NotFoundError (network not found)", async () => {
            (NetworkRepository as jest.Mock).mockImplementation(() => ({
                getNetworkByNetworkCode: jest.fn().mockRejectedValue(
                    new NotFoundError("Network not found")
                )
            }));

            await expect(
                measurementController.getMeasurementsByNetwork(
                    "INVALID",
                    [sensorMac],
                    validDate,
                    validDate
                )
            ).rejects.toThrow(NotFoundError);
        });
    });

    describe("MCont06: get stats for a network", () => {
        const validDate = new Date("2025-02-18T14:30:00Z");
        const networkCode = "NET01";
        const sensorMac = "71:B1:CE:01:C6:A9";

        const measurements = [
            {
                date: validDate,
                value: 20,
                isOutlier: false,
                sensorMacAddress: sensorMac,
                idMesure: 1
            },
            {
                date: validDate,
                value: 22,
                isOutlier: false,
                sensorMacAddress: sensorMac,
                idMesure: 2
            },
            {
                date: validDate,
                value: 24,
                isOutlier: false,
                sensorMacAddress: sensorMac,
                idMesure: 3
            }
        ];

        const expectedStats = {
            mean: 22,
            variance: 4,
            upperThreshold: 26,
            lowerThreshold: 18
        };

        beforeEach(() => {
            jest.clearAllMocks();

            jest.spyOn(require("@services/statsService"), "computeStats")
                .mockReturnValue(expectedStats);

            (GatewayRepository as jest.Mock).mockImplementation(() => ({
                getGatewaysByNetworkCode: jest.fn().mockResolvedValue([{
                    sensors: [{ macAddress: sensorMac }]
                }])
            }));

            (NetworkRepository as jest.Mock).mockImplementation(() => ({
                getNetworkByNetworkCode: jest.fn().mockResolvedValue({
                    code: networkCode
                })
            }));

            (SensorRepository as jest.Mock).mockImplementation(() => ({
                checkSensorBySensorMacOnly: jest.fn().mockResolvedValue(true)
            }));

            (MeasurementRepository as jest.Mock).mockImplementation(() => ({
                getMesurementsForSensorBySensorMac: jest.fn().mockResolvedValue(measurements)
            }));
        });

        it("MCont06_1: success", async () => {
            const result = await measurementController.getStatsByNetwork(
                networkCode,
                [sensorMac],
                validDate,
                validDate
            );

            expect(result).toBeDefined();
            expect(Array.isArray(result)).toBe(true);
            expect(result.length).toBe(1);

            const measurementsDTO = result[0];
            expect(measurementsDTO.sensorMacAddress).toBe(sensorMac);
            expect(measurementsDTO.stats).toEqual(expectedStats);
            expect(measurementsDTO.measurements).toBeUndefined();
        });

        it("MCont06_2: success (empty sensorMac array case)", async () => {
            const result = await measurementController.getStatsByNetwork(
                networkCode,
                [],
                validDate,
                validDate
            );

            expect(result).toBeDefined();
            expect(result.length).toBe(1);
            expect(result[0].sensorMacAddress).toBe(sensorMac);
            expect(result[0].stats).toEqual(expectedStats);
        });

        it("MCont06_3: 404 NotFoundError (network not found)", async () => {
            (NetworkRepository as jest.Mock).mockImplementation(() => ({
                getNetworkByNetworkCode: jest.fn().mockRejectedValue(
                    new NotFoundError("Network not found")
                )
            }));

            await expect(
                measurementController.getStatsByNetwork(
                    "INVALID",
                    [sensorMac],
                    validDate,
                    validDate
                )
            ).rejects.toThrow(NotFoundError);
        });
    });

    describe("MCont07: get outliers for a network", () => {

        const validDate = new Date("2025-02-18T14:30:00Z");
        const networkCode = "NET01";
        const sensorMac = "71:B1:CE:01:C6:A9";

        const measurements = [
            {
                date: validDate,
                value: 20,
                isOutlier: false,
                sensorMacAddress: sensorMac,
                idMesure: 1
            },
            {
                date: validDate,
                value: 22,
                isOutlier: false,
                sensorMacAddress: sensorMac,
                idMesure: 2
            },
            {
                date: validDate,
                value: 100,
                isOutlier: false,
                sensorMacAddress: sensorMac,
                idMesure: 3
            }
        ];

        beforeEach(() => {
            jest.clearAllMocks();

            jest.spyOn(require("@services/statsService"), "computeStats")
                .mockReturnValue({
                    mean: 47.33,
                    variance: 1500,
                    lowerThreshold: 15,
                    upperThreshold: 30
                });

            (GatewayRepository as jest.Mock).mockImplementation(() => ({
                getGatewaysByNetworkCode: jest.fn().mockResolvedValue([{
                    sensors: [{ macAddress: sensorMac }]
                }])
            }));

            (NetworkRepository as jest.Mock).mockImplementation(() => ({
                getNetworkByNetworkCode: jest.fn().mockResolvedValue({
                    code: networkCode
                })
            }));

            (SensorRepository as jest.Mock).mockImplementation(() => ({
                checkSensorBySensorMacOnly: jest.fn().mockResolvedValue(true)
            }));

            (MeasurementRepository as jest.Mock).mockImplementation(() => ({
                getMesurementsForSensorBySensorMac: jest.fn().mockResolvedValue(measurements)
            }));
        });

        it("MCont07_1:success", async () => {
            const result = await measurementController.getOutliersByNetwork(
                networkCode,
                [sensorMac],
                validDate,
                validDate
            );

            expect(result).toBeDefined();
            expect(Array.isArray(result)).toBe(true);
            expect(result.length).toBe(1);

            const sensorResult = result[0];
            expect(sensorResult.sensorMacAddress).toBe(sensorMac);
            expect(sensorResult.stats).toBeDefined();
            expect(sensorResult.measurements).toBeDefined();

            expect(sensorResult.measurements.length).toBe(1);
            expect(sensorResult.measurements[0].value).toBe(100);
            expect(sensorResult.measurements[0].isOutlier).toBe(true);

            expect(sensorResult.measurements.every(m => m.isOutlier)).toBe(true);
            expect(sensorResult.measurements.every(m =>
                m.value < sensorResult.stats.lowerThreshold ||
                m.value > sensorResult.stats.upperThreshold
            )).toBe(true);
        });

        it("MCont07_2: success (empty sensorMac array case)", async () => {
            const result = await measurementController.getOutliersByNetwork(
                networkCode,
                [],
                validDate,
                validDate
            );

            expect(result).toBeDefined();
            expect(result.length).toBe(1);
            expect(result[0].measurements.length).toBe(1);
        });


        it("MCont07_3: 404 NotFoundError (network not found)", async () => {
            (NetworkRepository as jest.Mock).mockImplementation(() => ({
                getNetworkByNetworkCode: jest.fn().mockRejectedValue(new NotFoundError("Network not found"))
            }));

            await expect(
                measurementController.getOutliersByNetwork(networkCode, [sensorMac], createdAt, createdAt)
            ).rejects.toBeInstanceOf(NotFoundError);
        });
    });
});