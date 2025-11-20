import {Sensor as SensorDTO} from '@dto/Sensor';
import { SensorRepository } from '@repositories/SensorRepository';
import { mapSensorDAOToDTO } from '@services/mapperService';

export async function getSensorsByGatewayMac(networkCode: string, gatewayMacAddress: string): Promise<SensorDTO[]> {
  const sensorRepo = new SensorRepository();
  return (await sensorRepo.getSensorsByGatewayMac(networkCode, gatewayMacAddress)).map(mapSensorDAOToDTO);
}

export async function getSensorBySensorMac(macAddress: string, gatewayMacAddress: string, networkCode: string): Promise<SensorDTO> {
  const sensorRepo = new SensorRepository();
  return mapSensorDAOToDTO(await sensorRepo.getSensorBySensorMac(macAddress, gatewayMacAddress, networkCode));
}

export async function createSensorForGatewayMac(sensorDTO: SensorDTO, macGateway: string, networkCode: string): Promise<void> {
  const sensorRepo = new SensorRepository();
  await sensorRepo.createSensorForGatewayMac(sensorDTO.macAddress, sensorDTO.name, 
    sensorDTO.description, sensorDTO.variable, sensorDTO.unit, macGateway, networkCode);
}

export async function updateSensor(sensorDTO: SensorDTO, networkCode: string, gatewayMacAddress: string, macAddress: string): Promise<void> {
    const sensorRepo = new SensorRepository();
    await sensorRepo.updateSensor(networkCode, gatewayMacAddress, macAddress, sensorDTO.macAddress, sensorDTO.name, sensorDTO.description);
}

export async function deleteSensor(networkCode: string, gatewayMacAddress: string, macAddress: string): Promise<void> {
  const sensorRepo = new SensorRepository();
  await sensorRepo.deleteSensor(networkCode, gatewayMacAddress, macAddress);
}
