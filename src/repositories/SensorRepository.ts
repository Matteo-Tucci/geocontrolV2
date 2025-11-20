import { AppDataSource } from "@database";
import { In, Repository } from "typeorm";
import { SensorDAO } from "@dao/SensorDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { ConflictError } from "@models/errors/ConflictError";

export class SensorRepository {
    private repo: Repository<SensorDAO>;

    constructor() {
        this.repo = AppDataSource.getRepository(SensorDAO);
    }

    async getAllSensors(): Promise<SensorDAO[]> {
        return this.repo.find();
    }

    async getSensorsByGatewayMac(networkCode: string, gatewayMacAddress: string): Promise<SensorDAO[]> {
        const networkRepo = new NetworkRepository();
        try {
            await networkRepo.getNetworkByNetworkCode(networkCode);  
        } catch (error) {
            throw error;
        } 
        const gatewayRepo = new GatewayRepository();
        return (await gatewayRepo.getGatewayByGatewayMac(networkCode, gatewayMacAddress)).sensors;
    }

    async getSensorBySensorMac(macAddress: string, gatewayMac: string, networkCode: string): Promise<SensorDAO> {
        const gatewayRepo = new GatewayRepository();
        await gatewayRepo.getGatewayByGatewayMac(networkCode, gatewayMac);

        return findOrThrowNotFound(
            await this.repo.find({ where: { macAddress: macAddress, gatewayMacAddress: In[(gatewayMac)] } }),
            () => true,
            `Sensor with mac address '${macAddress}' not found`
        );
    }

    async checkSensorBySensorMacOnly(macAddress: string): Promise<boolean> {
        return this.repo.exists({ where: { macAddress: macAddress } })
    }

    async createSensorForGatewayMac(
        newMacAddress: string,
        name: string,
        description: string,
        variable: string,
        unit: string,
        macGateway: string,
        networkCode: string
    ): Promise<SensorDAO> {
        const gatewayRepo = new GatewayRepository();
        const networkRepo = new NetworkRepository();
        await networkRepo.getNetworkByNetworkCode(networkCode);
        await gatewayRepo.getGatewayByGatewayMac(networkCode, macGateway);

        let gateways = (await gatewayRepo.getAllGateways()).map(gateway => gateway.macAddress);
        if (gateways.includes(newMacAddress)){
            throw new ConflictError(`Gateway with mac address '${newMacAddress}' already exists`);
        }            

        throwConflictIfFound(
            await this.repo.find({ where: { macAddress: newMacAddress } }),
            () => true,
            `Sensor with mac address '${newMacAddress}' already exists`
        );

        return this.repo.save({
            macAddress: newMacAddress,
            name: name,
            description: description,
            variable: variable,
            unit: unit,
            gatewayMacAddress: macGateway
        });
    }

    async updateSensor(networkCode: string, gatewayMacAddress: string, macAddress: string, newMacAddress: string, name: string, description: string): Promise<void> {
        const gatewayRepo = new GatewayRepository();
        await gatewayRepo.getGatewayByGatewayMac(networkCode, gatewayMacAddress);

        const sensorToUpdate = findOrThrowNotFound(await this.repo.find({ where: { macAddress: macAddress } }),
            () => true,
            `Sensor with mac address '${macAddress}' doesn't exists, therefore it can't be updated`);

        if (newMacAddress && newMacAddress !== macAddress) {
            let gateways = (await gatewayRepo.getAllGateways()).map(gateway => gateway.macAddress);
            if (gateways.includes(newMacAddress))
                throw new ConflictError(`Gateway with mac address '${newMacAddress}' already exists`);
            throwConflictIfFound(
                await this.repo.find({ where: { macAddress: newMacAddress } }),
                () => true,
                `Sensor with mac address '${newMacAddress}' already exists, therefore it can't be assigned to another sensor`);
            sensorToUpdate.macAddress = newMacAddress;
        }
        if (name) {
            sensorToUpdate.name = name;
        }
        if (description) {
            sensorToUpdate.description = description;
        }

        await this.repo.save(sensorToUpdate);
    }

    async deleteSensor(networkCode: string, gatewayMacAddress: string, macAddress: string): Promise<void> {        
        await this.repo.remove(await this.getSensorBySensorMac(macAddress, gatewayMacAddress, networkCode));
    }
}