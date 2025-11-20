import * as sensorController from "@controllers/sensorController";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { Sensor } from "@models/dto/Sensor";
import { SensorRepository } from "@repositories/SensorRepository";

jest.mock("@repositories/SensorRepository");

describe("SensorController integration", () => {
    describe("SCont01: get all sensors for the gateway", () => {
        it("SCont01_1: success", async () => {
            const mockSensors: SensorDAO[] = [
                {
                    idSensor: 1,
                    macAddress: "sensor-01",
                    name: "Sensor 1",
                    description: "Test Sensor 1",
                    variable: "temperature",
                    unit: "Celsius",
                    gatewayMacAddress: "mac-01",
                    measurements: [],
                },
                {
                    idSensor: 2,
                    macAddress: "sensor-02",
                    name: "Sensor 2",
                    description: "Test Sensor 2",
                    variable: "humidity",
                    unit: "%",
                    gatewayMacAddress: "mac-01",
                    measurements: [],
                },
            ];

            const mockGateway: GatewayDAO = {
                idGateway: 1,
                macAddress: "mac-01",
                name: "Gateway 1",
                description: "Test Gateway 1",
                code: "network1",
                sensors: mockSensors,
            };

            const mockNetwork: NetworkDAO = {
                idNetwork: 1,
                code: "network1",
                name: "Network 1",
                description: "Test Network 1",
                gateways: [mockGateway],
            };

            const expectedSensorsDTO = [
                {
                    macAddress: "sensor-01",
                    name: "Sensor 1",
                    description: "Test Sensor 1",
                    variable: "temperature",
                    unit: "Celsius",
                },
                {
                    macAddress: "sensor-02",
                    name: "Sensor 2",
                    description: "Test Sensor 2",
                    variable: "humidity",
                    unit: "%",
                },
            ];

            (SensorRepository as jest.Mock).mockImplementation(() => ({
                getSensorsByGatewayMac: jest
                    .fn()
                    .mockResolvedValue(mockNetwork.gateways[0].sensors),
            }));

            const result = await sensorController.getSensorsByGatewayMac(
                mockNetwork.code,
                mockGateway.macAddress
            );

            expect(result).toHaveLength(2);
            expect(result).toEqual(expectedSensorsDTO);
        });
    });

    describe("SCont02: get sensor by mac address", () => {
        it("SCont02_1: success", async () => {
            const mockSensor: SensorDAO = {
                idSensor: 1,
                macAddress: "sensor-01",
                name: "Sensor 1",
                description: "Test Sensor 1",
                variable: "temperature",
                unit: "Celsius",
                gatewayMacAddress: "mac-01",
                measurements: [],
            };

            const expectedSensorDTO = {
                macAddress: "sensor-01",
                name: "Sensor 1",
                description: "Test Sensor 1",
                variable: "temperature",
                unit: "Celsius",
            };

            (SensorRepository as jest.Mock).mockImplementation(() => ({
                getSensorBySensorMac: jest
                    .fn()
                    .mockResolvedValue(mockSensor),
            }));

            const result = await sensorController.getSensorBySensorMac(
                mockSensor.macAddress,
                mockSensor.gatewayMacAddress,
                mockSensor.gatewayMacAddress
            );

            expect(result).toEqual(expectedSensorDTO);
        });
    });

    describe("SCont03: create sensor for gateway", () => {

        it("SCont03_1: success", async () => {
            const mockSensorDTO: Sensor = {
                macAddress: "sensor-01",
                name: "Sensor 1",
                description: "Test Sensor 1",
                variable: "temperature",
                unit: "Celsius",
            };

            const mockGatewayMac = "mac-01";
            const mockNetworkCode = "network1";

            const createSensorMock = jest.fn().mockResolvedValue(undefined);

            (SensorRepository as jest.Mock).mockImplementation(() => ({
                createSensorForGatewayMac: createSensorMock,
            }));

            await sensorController.createSensorForGatewayMac(
                mockSensorDTO,
                mockGatewayMac,
                mockNetworkCode
            );

            expect(createSensorMock).toHaveBeenCalledWith(
                mockSensorDTO.macAddress,
                mockSensorDTO.name,
                mockSensorDTO.description,
                mockSensorDTO.variable,
                mockSensorDTO.unit,
                mockGatewayMac,
                mockNetworkCode
            );
        });
    });

    describe("SCont04: update sensor", () => {
        it("SCont04_1: success", async () => {
            const mockSensorDTO: Sensor = {
                macAddress: "sensor-01",
                name: "Sensor 1",
                description: "Test Sensor 1",
                variable: "temperature",
                unit: "Celsius",
            };

            const mockGatewayMac = "mac-01";
            const mockNetworkCode = "network1";

            const updateSensorMock = jest.fn().mockResolvedValue(undefined);

            (SensorRepository as jest.Mock).mockImplementation(() => ({
                updateSensor: updateSensorMock,
            }));

            await sensorController.updateSensor(
                mockSensorDTO,
                mockNetworkCode,
                mockGatewayMac,
                mockSensorDTO.macAddress
            );

            expect(updateSensorMock).toHaveBeenCalledWith(
                mockNetworkCode,
                mockGatewayMac,
                mockSensorDTO.macAddress,
                mockSensorDTO.macAddress,
                mockSensorDTO.name,
                mockSensorDTO.description
            );
        });
    });

    describe("SCont05: delete sensor", () => {

        it("SCont05_1: success", async () => {
            const mockGatewayMac = "mac-01";
            const mockNetworkCode = "network1";
            const mockSensorMac = "sensor-01";

            const deleteSensorMock = jest.fn().mockResolvedValue(undefined);

            (SensorRepository as jest.Mock).mockImplementation(() => ({
                deleteSensor: deleteSensorMock,
            }));

            await sensorController.deleteSensor(
                mockNetworkCode,
                mockGatewayMac,
                mockSensorMac
            );

            expect(deleteSensorMock).toHaveBeenCalledWith(
                mockNetworkCode,
                mockGatewayMac,
                mockSensorMac
            );
        });
    });
});

