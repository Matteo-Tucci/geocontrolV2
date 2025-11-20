import { Network as NetworkDTO } from "@dto/Network";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { mapNetworkDAOToDTO } from "@services/mapperService";

export async function getAllNetworks(): Promise<NetworkDTO[]> {
    const networkRepo = new NetworkRepository();
    return (await networkRepo.getAllNetworks()).map(mapNetworkDAOToDTO);
}

export async function getNetwork(networkCode: string): Promise<NetworkDTO> {
    const networkRepo = new NetworkRepository();
    return mapNetworkDAOToDTO(await networkRepo.getNetworkByNetworkCode(networkCode));
}

export async function createNetwork(networkDTO: NetworkDTO): Promise<void> {
    const networkRepo = new NetworkRepository();
    await networkRepo.createNetwork(networkDTO.code, networkDTO.name, networkDTO.description);
}

export async function updateNetwork(networkCode: string, networkDTO: NetworkDTO): Promise<void> {
    const networkRepo = new NetworkRepository();
    await networkRepo.updateNetwork(networkCode, networkDTO.code, networkDTO.name, networkDTO.description);
}

export async function deleteNetwork(networkCode: string): Promise<void> {
    const networkRepo = new NetworkRepository();
    await networkRepo.deleteNetwork(networkCode);
}