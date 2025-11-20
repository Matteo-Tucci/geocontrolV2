import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { Stats as StatsDTO } from "@dto/Stats";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { createMeasurementsDTO, mapMeasurementDAOToDTO } from "@services/mapperService";
import { computeStats } from "@services/statsService";

export async function createMeasurement(networkCode: string, gatewayMac: string, sensorMac: string, measurement: MeasurementDTO): Promise<void> {
  const measurementRepo = new MeasurementRepository();
  await measurementRepo.createMesurementForSensor(networkCode, gatewayMac, sensorMac, measurement.createdAt, measurement.value, measurement.isOutlier);
}

export async function getMeasurementsBySensor(networkCode: string, gatewayMac: string, sensorMac: string, startDate: Date, endDate: Date): Promise<MeasurementsDTO> {
  const measurementRepo = new MeasurementRepository();

  let measurements = await measurementRepo.getMesurementsForSensor(networkCode, gatewayMac, sensorMac, startDate, endDate);
  let stats = computeStats(measurements, startDate, endDate);
  let measurementsDTO = measurements.map(m => mapMeasurementDAOToDTO({...m, isOutlier: m.value < stats.lowerThreshold || m.value > stats.upperThreshold}));
  return createMeasurementsDTO(sensorMac, stats, measurementsDTO);
}

export async function getStatsBySensor(networkCode: string, gatewayMac: string, sensorMac: string, startDate: Date, endDate: Date): Promise<StatsDTO> {
  const measurementRepo = new MeasurementRepository();

  let measurements = await measurementRepo.getMesurementsForSensor(networkCode, gatewayMac, sensorMac, startDate, endDate);
  return computeStats(measurements, startDate, endDate);
}

export async function getOutliersBySensor(networkCode: string, gatewayMac: string, sensorMac: string,  startDate: Date, endDate: Date): Promise<MeasurementsDTO> {
  let measurementsDTO = await getMeasurementsBySensor(networkCode, gatewayMac, sensorMac, startDate, endDate);
  measurementsDTO.measurements = measurementsDTO.measurements?.filter(m => m.isOutlier) ?? undefined;
  return measurementsDTO;
}

export async function getMeasurementsByNetwork(networkCode: string, sensorMacs: string[], startDate: Date, endDate: Date): Promise<MeasurementsDTO[]> {
  const networkRepo = new NetworkRepository();
  const gatewayRepo = new GatewayRepository();
  const sensorRepo = new SensorRepository();
  const measurementRepo = new MeasurementRepository();

  if (sensorMacs === undefined || sensorMacs.length === 0) {
      sensorMacs = (await gatewayRepo.getGatewaysByNetworkCode(networkCode)).flatMap(gateway => gateway.sensors).map(sensor => sensor.macAddress);
  } else {
      await networkRepo.getNetworkByNetworkCode(networkCode);
  }

  let res: MeasurementsDTO[] = [];
  let sensorNet = (await gatewayRepo.getGatewaysByNetworkCode(networkCode)).flatMap(gateway => gateway.sensors).map(sensor => sensor.macAddress)
  for (let mac of sensorMacs) {
    const sensorExist = await sensorRepo.checkSensorBySensorMacOnly(mac);
    if (sensorExist && sensorNet.includes(mac)) {
      let measurements = await measurementRepo.getMesurementsForSensorBySensorMac(mac, startDate, endDate);
      let stats = computeStats(measurements, startDate, endDate);
      let measurementsDTO = measurements.map(m => mapMeasurementDAOToDTO({...m, isOutlier: m.value < stats.lowerThreshold || m.value > stats.upperThreshold}));
      
      res.push(createMeasurementsDTO(mac, stats, measurementsDTO));
    }
  }

  return res;
}

export async function getStatsByNetwork(networkCode: string, sensorMacs: string[], startDate: Date, endDate: Date): Promise<MeasurementsDTO[]> {
  const networkRepo = new NetworkRepository();
  const gatewayRepo = new GatewayRepository();
  const sensorRepo = new SensorRepository();
  const measurementRepo = new MeasurementRepository();

  if (sensorMacs === undefined || sensorMacs.length === 0) {
      sensorMacs = (await gatewayRepo.getGatewaysByNetworkCode(networkCode)).flatMap(gateway => gateway.sensors).map(sensor => sensor.macAddress);
  } else {
      await networkRepo.getNetworkByNetworkCode(networkCode);
  }

  let res: MeasurementsDTO[] = [];

  for (let mac of sensorMacs) {
    const sensorExist = await sensorRepo.checkSensorBySensorMacOnly(mac);
    if (sensorExist) {
      let measurements = await measurementRepo.getMesurementsForSensorBySensorMac(mac, startDate, endDate);
      let stats = computeStats(measurements, startDate, endDate);
      
      res.push(createMeasurementsDTO(mac, stats));
    }
  }

  return res;
}

export async function getOutliersByNetwork(networkCode: string, sensorMacs: string[], startDate: Date, endDate: Date): Promise<MeasurementsDTO[]> {
  const networkRepo = new NetworkRepository();
  const gatewayRepo = new GatewayRepository();
  const sensorRepo = new SensorRepository();
  const measurementRepo = new MeasurementRepository();

  if (sensorMacs === undefined || sensorMacs.length === 0) {
      sensorMacs = (await gatewayRepo.getGatewaysByNetworkCode(networkCode)).flatMap(gateway => gateway.sensors).map(sensor => sensor.macAddress);
  } else {
      await networkRepo.getNetworkByNetworkCode(networkCode);
  }

  let res: MeasurementsDTO[] = [];

  for (let mac of sensorMacs) {
    const sensorExist = await sensorRepo.checkSensorBySensorMacOnly(mac);
    if (sensorExist) {
      let measurements = await measurementRepo.getMesurementsForSensorBySensorMac(mac, startDate, endDate);
      let stats = computeStats(measurements, startDate, endDate);
      let measurementsDTO = measurements.map(m => mapMeasurementDAOToDTO({...m, isOutlier: m.value < stats.lowerThreshold || m.value > stats.upperThreshold})).filter(m => m.isOutlier);
      
      res.push(createMeasurementsDTO(mac, stats, measurementsDTO));
    }
  }

  return res;
}