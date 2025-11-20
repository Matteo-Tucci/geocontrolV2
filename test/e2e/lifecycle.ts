import {
  initializeTestDataSource,
  closeTestDataSource
} from "@test/setup/test-datasource";
import { UserRepository } from "@repositories/UserRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { UserType } from "@models/UserType";
import { SensorRepository } from "@repositories/SensorRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { MeasurementRepository } from "@repositories/MeasurementRepository";

export const TEST_USERS = {
  admin: { username: "admin", password: "adminpass", type: UserType.Admin },
  operator: { username: "operator", password: "operatorpass", type: UserType.Operator },
  viewer: { username: "viewer", password: "viewerpass", type: UserType.Viewer }
};

export const TEST_NETWORKS = {
  network_1: { code: "network-01", name: "Network 1", description: "Test Network 1" },
  network_2: { code: "network-02", name: "Network 2", description: "Test Network 2" },
  network_3: { code: "network-03", name: "Network 3", description: "Test Network 3" }
}

export const TEST_GATEWAYS = {
  gateway_1: {macAddress: "mac-01", name: "Gateway 1", description: "Test Gateway 1", code: "network-01"},
  gateway_2: {macAddress: "mac-02", name: "Gateway 2", description: "Test Gateway 2", code: "network-01"},
  gateway_3: {macAddress: "mac-03", name: "Gateway 3", description: "Test Gateway 3", code: "network-02"},
  gateway_4: {macAddress: "mac-04", name: "Gateway 4", description: "Test Gateway 4", code: "network-02"},
  gateway_5: {macAddress: "mac-05", name: "Gateway 5", description: "Test Gateway 5", code: "network-03"},
  gateway_6: {macAddress: "mac-06", name: "Gateway 6", description: "Test Gateway 6", code: "network-03"}
}

export const TEST_SENSORS = {
  sensor_1: { macAddress: "sensor-01", name: "Sensor 1", description: "Test Sensor 1", variable: "var1", unit: "unit1", gatewayMacAddress: "mac-01", code: "network-01" },
  sensor_2: { macAddress: "sensor-02", name: "Sensor 2", description: "Test Sensor 2", variable: "var2", unit: "unit2", gatewayMacAddress: "mac-01", code: "network-01" },
  sensor_3: { macAddress: "sensor-03", name: "Sensor 3", description: "Test Sensor 3", variable: "var3", unit: "unit3", gatewayMacAddress: "mac-02", code: "network-01" },
  sensor_4: { macAddress: "sensor-04", name: "Sensor 4", description: "Test Sensor 4", variable: "var4", unit: "unit4", gatewayMacAddress: "mac-02", code: "network-01" },
  sensor_5: { macAddress: "sensor-05", name: "Sensor 5", description: "Test Sensor 5", variable: "var5", unit: "unit5", gatewayMacAddress: "mac-03", code: "network-02" },
  sensor_6: { macAddress: "sensor-06", name: "Sensor 6", description: "Test Sensor 6", variable: "var6", unit: "unit6", gatewayMacAddress: "mac-03", code: "network-02" },
  sensor_7: { macAddress: "sensor-07", name: "Sensor 7", description: "Test Sensor 7", variable: "var7", unit: "unit7", gatewayMacAddress: "mac-04", code: "network-02" },
  sensor_8: { macAddress: "sensor-08", name: "Sensor 8", description: "Test Sensor 8", variable: "var8", unit: "unit8", gatewayMacAddress: "mac-04", code: "network-02" },
  sensor_9: { macAddress: "sensor-09", name: "Sensor 9", description: "Test Sensor 9", variable: "var9", unit: "unit9", gatewayMacAddress: "mac-05", code: "network-03" },
  sensor_10: { macAddress: "sensor-10", name: "Sensor 10", description: "Test Sensor 10", variable: "var10", unit: "unit10", gatewayMacAddress: "mac-05", code: "network-03" },
  sensor_11: { macAddress: "sensor-11", name: "Sensor 11", description: "Test Sensor 11", variable: "var11", unit: "unit11", gatewayMacAddress: "mac-06", code: "network-03" },
  sensor_12: { macAddress: "sensor-12", name: "Sensor 12", description: "Test Sensor 12", variable: "var12", unit: "unit12", gatewayMacAddress: "mac-06", code: "network-03" }  
}

export const TEST_MEASUREMENTS = {
  measurement_1: { sensorMacAddress: "sensor-01", value: 25, timestamp: new Date("2023-10-01T10:00:00Z") },
  measurement_2: { sensorMacAddress: "sensor-01", value: 30, timestamp: new Date("2023-10-01T10:05:00Z") },
  measurement_3: { sensorMacAddress: "sensor-02", value: 22, timestamp: new Date("2023-10-01T10:10:00Z") },
  measurement_4: { sensorMacAddress: "sensor-02", value: 18, timestamp: new Date("2023-10-01T10:15:00Z") },
}

export async function beforeAllE2e() {
  await initializeTestDataSource();
  const repo = new UserRepository();
  const networkRepo = new NetworkRepository();
  const gatewayRepo = new GatewayRepository();
  const sensorRepo = new SensorRepository();
  const measurementRepo = new MeasurementRepository();

  await repo.createUser(
    TEST_USERS.admin.username,
    TEST_USERS.admin.password,
    TEST_USERS.admin.type
  );
  await repo.createUser(
    TEST_USERS.operator.username,
    TEST_USERS.operator.password,
    TEST_USERS.operator.type
  );
  await repo.createUser(
    TEST_USERS.viewer.username,
    TEST_USERS.viewer.password,
    TEST_USERS.viewer.type
  );

  await networkRepo.createNetwork(
    TEST_NETWORKS.network_1.code,
    TEST_NETWORKS.network_1.name,
    TEST_NETWORKS.network_1.description
  );
  await networkRepo.createNetwork(
    TEST_NETWORKS.network_2.code,
    TEST_NETWORKS.network_2.name,
    TEST_NETWORKS.network_2.description
  );
  await networkRepo.createNetwork(
    TEST_NETWORKS.network_3.code,
    TEST_NETWORKS.network_3.name,
    TEST_NETWORKS.network_3.description
  );

  await gatewayRepo.createGatewayForNetworkCode(
    TEST_GATEWAYS.gateway_1.macAddress,
    TEST_GATEWAYS.gateway_1.name,
    TEST_GATEWAYS.gateway_1.description,
    TEST_GATEWAYS.gateway_1.code
  );
  await gatewayRepo.createGatewayForNetworkCode(
    TEST_GATEWAYS.gateway_2.macAddress,
    TEST_GATEWAYS.gateway_2.name,
    TEST_GATEWAYS.gateway_2.description,
    TEST_GATEWAYS.gateway_2.code
  );
  await gatewayRepo.createGatewayForNetworkCode(
    TEST_GATEWAYS.gateway_3.macAddress,
    TEST_GATEWAYS.gateway_3.name,
    TEST_GATEWAYS.gateway_3.description,
    TEST_GATEWAYS.gateway_3.code
  );
  await gatewayRepo.createGatewayForNetworkCode(
    TEST_GATEWAYS.gateway_4.macAddress,
    TEST_GATEWAYS.gateway_4.name,
    TEST_GATEWAYS.gateway_4.description,
    TEST_GATEWAYS.gateway_4.code
  );
  await gatewayRepo.createGatewayForNetworkCode(
    TEST_GATEWAYS.gateway_5.macAddress,
    TEST_GATEWAYS.gateway_5.name,
    TEST_GATEWAYS.gateway_5.description,
    TEST_GATEWAYS.gateway_5.code
  );
  await gatewayRepo.createGatewayForNetworkCode(
    TEST_GATEWAYS.gateway_6.macAddress,
    TEST_GATEWAYS.gateway_6.name,
    TEST_GATEWAYS.gateway_6.description,
    TEST_GATEWAYS.gateway_6.code
  );

  await sensorRepo.createSensorForGatewayMac(
    TEST_SENSORS.sensor_1.macAddress,
    TEST_SENSORS.sensor_1.name,
    TEST_SENSORS.sensor_1.description,
    TEST_SENSORS.sensor_1.variable,
    TEST_SENSORS.sensor_1.unit,
    TEST_SENSORS.sensor_1.gatewayMacAddress, 
    TEST_SENSORS.sensor_1.code
  );
  await sensorRepo.createSensorForGatewayMac(
    TEST_SENSORS.sensor_2.macAddress,
    TEST_SENSORS.sensor_2.name,
    TEST_SENSORS.sensor_2.description,
    TEST_SENSORS.sensor_2.variable,
    TEST_SENSORS.sensor_2.unit,
    TEST_SENSORS.sensor_2.gatewayMacAddress, 
    TEST_SENSORS.sensor_2.code
  );
  await sensorRepo.createSensorForGatewayMac(
    TEST_SENSORS.sensor_3.macAddress,
    TEST_SENSORS.sensor_3.name,
    TEST_SENSORS.sensor_3.description,
    TEST_SENSORS.sensor_3.variable,
    TEST_SENSORS.sensor_3.unit,
    TEST_SENSORS.sensor_3.gatewayMacAddress, 
    TEST_SENSORS.sensor_3.code
  );
  await sensorRepo.createSensorForGatewayMac(
    TEST_SENSORS.sensor_4.macAddress,
    TEST_SENSORS.sensor_4.name,
    TEST_SENSORS.sensor_4.description,
    TEST_SENSORS.sensor_4.variable,
    TEST_SENSORS.sensor_4.unit,
    TEST_SENSORS.sensor_4.gatewayMacAddress, 
    TEST_SENSORS.sensor_4.code
  );
  await sensorRepo.createSensorForGatewayMac(
    TEST_SENSORS.sensor_5.macAddress,
    TEST_SENSORS.sensor_5.name,
    TEST_SENSORS.sensor_5.description,
    TEST_SENSORS.sensor_5.variable,
    TEST_SENSORS.sensor_5.unit,
    TEST_SENSORS.sensor_5.gatewayMacAddress, 
    TEST_SENSORS.sensor_5.code
  );
  await sensorRepo.createSensorForGatewayMac(
    TEST_SENSORS.sensor_6.macAddress,
    TEST_SENSORS.sensor_6.name,
    TEST_SENSORS.sensor_6.description,
    TEST_SENSORS.sensor_6.variable,
    TEST_SENSORS.sensor_6.unit,
    TEST_SENSORS.sensor_6.gatewayMacAddress, 
    TEST_SENSORS.sensor_6.code
  );
  await sensorRepo.createSensorForGatewayMac(
    TEST_SENSORS.sensor_7.macAddress,
    TEST_SENSORS.sensor_7.name,
    TEST_SENSORS.sensor_7.description,
    TEST_SENSORS.sensor_7.variable,
    TEST_SENSORS.sensor_7.unit,
    TEST_SENSORS.sensor_7.gatewayMacAddress, 
    TEST_SENSORS.sensor_7.code
  );
  await sensorRepo.createSensorForGatewayMac(
    TEST_SENSORS.sensor_8.macAddress,
    TEST_SENSORS.sensor_8.name,
    TEST_SENSORS.sensor_8.description,
    TEST_SENSORS.sensor_8.variable,
    TEST_SENSORS.sensor_8.unit,
    TEST_SENSORS.sensor_8.gatewayMacAddress, 
    TEST_SENSORS.sensor_8.code
  );
  await sensorRepo.createSensorForGatewayMac(
    TEST_SENSORS.sensor_9.macAddress,
    TEST_SENSORS.sensor_9.name,
    TEST_SENSORS.sensor_9.description,
    TEST_SENSORS.sensor_9.variable,
    TEST_SENSORS.sensor_9.unit,
    TEST_SENSORS.sensor_9.gatewayMacAddress, 
    TEST_SENSORS.sensor_9.code
  );
  await sensorRepo.createSensorForGatewayMac(
    TEST_SENSORS.sensor_10.macAddress,
    TEST_SENSORS.sensor_10.name,
    TEST_SENSORS.sensor_10.description,
    TEST_SENSORS.sensor_10.variable,
    TEST_SENSORS.sensor_10.unit,
    TEST_SENSORS.sensor_10.gatewayMacAddress, 
    TEST_SENSORS.sensor_10.code
  );
  await sensorRepo.createSensorForGatewayMac(
    TEST_SENSORS.sensor_11.macAddress,
    TEST_SENSORS.sensor_11.name,
    TEST_SENSORS.sensor_11.description,
    TEST_SENSORS.sensor_11.variable,
    TEST_SENSORS.sensor_11.unit,
    TEST_SENSORS.sensor_11.gatewayMacAddress, 
    TEST_SENSORS.sensor_11.code
  );
  await sensorRepo.createSensorForGatewayMac(
    TEST_SENSORS.sensor_12.macAddress,
    TEST_SENSORS.sensor_12.name,
    TEST_SENSORS.sensor_12.description,
    TEST_SENSORS.sensor_12.variable,
    TEST_SENSORS.sensor_12.unit,
    TEST_SENSORS.sensor_12.gatewayMacAddress, 
    TEST_SENSORS.sensor_12.code
  );
    await measurementRepo.createMesurementForSensor(
    TEST_SENSORS.sensor_1.code, 
    TEST_SENSORS.sensor_1.gatewayMacAddress, 
    TEST_MEASUREMENTS.measurement_1.sensorMacAddress, 
    TEST_MEASUREMENTS.measurement_1.timestamp, 
    TEST_MEASUREMENTS.measurement_1.value, 
    false 
  );
  await measurementRepo.createMesurementForSensor(
    TEST_SENSORS.sensor_1.code, 
    TEST_SENSORS.sensor_1.gatewayMacAddress, 
    TEST_MEASUREMENTS.measurement_2.sensorMacAddress, 
    TEST_MEASUREMENTS.measurement_2.timestamp, 
    TEST_MEASUREMENTS.measurement_2.value, 
    false 
  );
  await measurementRepo.createMesurementForSensor(
    TEST_SENSORS.sensor_2.code, 
    TEST_SENSORS.sensor_2.gatewayMacAddress, 
    TEST_MEASUREMENTS.measurement_3.sensorMacAddress, 
    TEST_MEASUREMENTS.measurement_3.timestamp, 
    TEST_MEASUREMENTS.measurement_3.value, 
    false 
  );
  await measurementRepo.createMesurementForSensor(
    TEST_SENSORS.sensor_2.code, 
    TEST_SENSORS.sensor_2.gatewayMacAddress, 
    TEST_MEASUREMENTS.measurement_4.sensorMacAddress, 
    TEST_MEASUREMENTS.measurement_4.timestamp, 
    TEST_MEASUREMENTS.measurement_4.value, 
    false 
  );

}

export async function afterAllE2e() {
  await closeTestDataSource();
}