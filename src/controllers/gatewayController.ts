import { Gateway as GatewayDTO } from "@dto/Gateway";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { createAppError } from "@services/errorService";
import { createErrorDTO, mapGatewayDAOToDTO } from "@services/mapperService";
import { BadRequest } from "express-openapi-validator/dist/openapi.validator";

export async function getGatewaysByNetworkCode(networkCode: string): Promise<GatewayDTO[]> {
    const gatewayRepo = new GatewayRepository();
    return (await gatewayRepo.getGatewaysByNetworkCode(networkCode)).map(mapGatewayDAOToDTO);
}

export async function getGatewayByGatewayMac(networkCode: string, macAddress: string): Promise<GatewayDTO> {
    const gatewayRepo = new GatewayRepository();
    return mapGatewayDAOToDTO(await gatewayRepo.getGatewayByGatewayMac(networkCode, macAddress));
}

export async function createGatewayForNetworkCode(gatewayDTO: GatewayDTO, networkCode: string): Promise<void> {
    const gatewayRepo = new GatewayRepository();
    await gatewayRepo.createGatewayForNetworkCode(gatewayDTO.macAddress, gatewayDTO.name, gatewayDTO.description, networkCode);
}

export async function updateGateway(gatewayDTO: GatewayDTO, networkCode: string, macAddress: string): Promise<void> {
    const gatewayRepo = new GatewayRepository();
    await gatewayRepo.updateGateway(networkCode, macAddress, gatewayDTO.macAddress, gatewayDTO.name, gatewayDTO.description);
}

export async function deleteGateway(networkCode: string, macAddress: string): Promise<void> {
    const gatewayRepo = new GatewayRepository();
    await gatewayRepo.deleteGateway(networkCode, macAddress);
}

