import { Token as TokenDTO } from "@dto/Token";
import { User as UserDTO } from "@dto/User";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { SensorDAO } from "@models/dao/SensorDAO";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { UserDAO } from "@models/dao/UserDAO";
import { ErrorDTO } from "@models/dto/ErrorDTO";
import { Network as NetworkDTO } from "@models/dto/Network";
import { Gateway as GatewayDTO } from "@models/dto/Gateway";
import { Sensor as SensorDTO } from "@models/dto/Sensor";
import { Measurement as MeasurementDTO } from "@models/dto/Measurement";
import { Measurements as MeasurementsDTO } from "@models/dto/Measurements";
import { UserType } from "@models/UserType";
import { Stats } from "@models/dto/Stats";

export function createErrorDTO(
  code: number,
  message?: string,
  name?: string
): ErrorDTO {
  return removeNullAttributes({
    code,
    name,
    message
  }) as ErrorDTO;
}

export function createTokenDTO(token: string): TokenDTO {
  return removeNullAttributes({
    token: token
  }) as TokenDTO;
}

export function createUserDTO(
  username: string,
  type: UserType,
  password?: string
): UserDTO {
  return removeNullAttributes({
    username,
    type,
    password
  }) as UserDTO;
}

export function createNetworkDTO(
  code: string,
  name: string,
  description: string,
  gateways: Array<GatewayDAO>
): NetworkDTO {
  let gatewaysDTO = gateways.map(gateway => mapGatewayDAOToDTO(gateway));
  
  return removeNullAttributes({
    code,
    name,
    description,
    gateways: gatewaysDTO
  }) as NetworkDTO;
}

export function createGatewayDTO(
  macAddress: string,
  name: string,
  description: string,
  sensors: Array<SensorDAO>
): GatewayDTO {
  let sensorsDTO = sensors.map(sensor => mapSensorDAOToDTO(sensor));

  return removeNullAttributes({
    macAddress,
    name,
    description,
    sensors: sensorsDTO
  }) as GatewayDTO;
}

export function createSensorDTO(
  macAddress: string,
  name: string,
  description: string,
  variable: string,
  unit: string
): SensorDTO {
  return removeNullAttributes({
    macAddress,
    name,
    description,
    variable,
    unit
  }) as SensorDTO;
}

export function createMeasurementDTO(
  createdAt: Date,
  value: number,
  isOutlier: boolean
): MeasurementDTO {
  return removeNullAttributes({
    createdAt,
    value,
    isOutlier
  }) as MeasurementDTO;
}

export function createMeasurementsDTO(
  sensorMacAddress: string,
  stats: Stats,
  measurements?: Array<MeasurementDTO>
): MeasurementsDTO {
  return removeNullAttributes({
    sensorMacAddress,
    stats,
    measurements
  }) as MeasurementsDTO;
}

export function mapUserDAOToDTO(userDAO: UserDAO): UserDTO {
  return createUserDTO(userDAO.username, userDAO.type);
}

export function mapNetworkDAOToDTO(networkDAO: NetworkDAO): NetworkDTO {
  return createNetworkDTO(networkDAO.code, networkDAO.name, networkDAO.description, networkDAO.gateways);
}

export function mapGatewayDAOToDTO(gatewayDAO: GatewayDAO): GatewayDTO {
  return createGatewayDTO(gatewayDAO.macAddress, gatewayDAO.name, gatewayDAO.description, gatewayDAO.sensors);
}

export function mapSensorDAOToDTO(sensorDAO: SensorDAO): SensorDTO {
  return createSensorDTO(sensorDAO.macAddress, sensorDAO.name,
    sensorDAO.description, sensorDAO.variable, sensorDAO.unit);
}

export function mapMeasurementDAOToDTO(measurementDAO: MeasurementDAO): MeasurementDTO {
  return createMeasurementDTO(measurementDAO.date, measurementDAO.value, measurementDAO.isOutlier);
}

function removeNullAttributes<T>(dto: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(dto).filter(
      ([_, value]) =>
        value !== null &&
        value !== undefined &&
        (!Array.isArray(value) || value.length > 0)
    )
  ) as Partial<T>;
}
