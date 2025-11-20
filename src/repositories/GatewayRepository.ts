import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { GatewayDAO } from "@dao/GatewayDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { ConflictError } from "@models/errors/ConflictError";
import { SensorRepository } from "./SensorRepository";

export class GatewayRepository {
    private repo: Repository<GatewayDAO>;

    constructor() {
        this.repo = AppDataSource.getRepository(GatewayDAO);
    }

    async getAllGateways(): Promise<GatewayDAO[]> {
        return this.repo.find();
    }

    async getGatewaysByNetworkCode(networkCode: string): Promise<GatewayDAO[]> {
        const networkRepo = new NetworkRepository();
        try {
            await networkRepo.getNetworkByNetworkCode(networkCode);    
        } catch (error) {
            throw error;
        }
        
        return await this.repo.find({
            where: { code: networkCode },
            relations: ["sensors"]
        });
    }

    async getGatewayByGatewayMac(networkCode: string, macAddress: string): Promise<GatewayDAO> {
        const networkRepo = new NetworkRepository();
        await networkRepo.getNetworkByNetworkCode(networkCode);
        
        return findOrThrowNotFound(
            await this.repo.find({
                where: {
                    macAddress: macAddress,
                    code: networkCode
                }, 
                relations: ["sensors"]
            }),
            () => true,
            `Gateway with Mac Address '${macAddress}' not found in network '${networkCode}'`
        );
    }

    async createGatewayForNetworkCode(
        macAddress: string,
        name: string,
        description: string,
        networkCode: string
    ): Promise<GatewayDAO> {
        const networkRepo = new NetworkRepository();
        const sensorRepo = new SensorRepository();
        await networkRepo.getNetworkByNetworkCode(networkCode);

        let sensors = (await sensorRepo.getAllSensors()).map(sensor => sensor.macAddress);
        if (sensors.includes(macAddress)) {
            throw new ConflictError(`Sensor with mac address '${macAddress}' already exists`);
        } 

        throwConflictIfFound(
            await this.repo.find({ where: { macAddress: macAddress, code: networkCode } }),
            () => true,
            `Gateway with Mac Address '${macAddress}' already exists`
        );

        return this.repo.save({
            macAddress: macAddress,
            name: name,
            description: description,
            code: networkCode
        });

    }

    async updateGateway(
        networkCode: string,
        oldMacAddress: string,
        newMacAddress: string,
        newName: string,
        newDescription: string
    ): Promise<void> {
        const sensorRepo = new SensorRepository();
        const gatewayToUpdate = await this.getGatewayByGatewayMac(networkCode, oldMacAddress);

        if (newMacAddress && newMacAddress !== oldMacAddress) {
            let sensors = (await sensorRepo.getAllSensors()).map(sensor => sensor.macAddress);
            if (sensors.includes(newMacAddress)) {
                throw new ConflictError(`Sensor with mac address '${newMacAddress}' already exists`);
            } 
            throwConflictIfFound(
                await this.repo.find({ where: { macAddress: newMacAddress } }),
                () => true,
                `Gateway with Mac Address '${newMacAddress}' already exists`
            );

            gatewayToUpdate.macAddress = newMacAddress;
        }
        if (newName) {
            gatewayToUpdate.name = newName;
        }
        if (newDescription) {
            gatewayToUpdate.description = newDescription;
        }
        
        await this.repo.save(gatewayToUpdate);
    }

    async deleteGateway(networkCode: string, macAddress: string): Promise<void> {
        const gateway = await this.getGatewayByGatewayMac(networkCode, macAddress);
        await this.repo.remove(gateway);
    }
}