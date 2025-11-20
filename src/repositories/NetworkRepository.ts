import { AppDataSource } from "@database";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { findArrayOrThrowNotFound, findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { Repository } from "typeorm";

export class NetworkRepository {
    private repo: Repository<NetworkDAO>;

    constructor() {
        this.repo = AppDataSource.getRepository(NetworkDAO);
    }

    async getAllNetworks(): Promise<NetworkDAO[]> {
        return findArrayOrThrowNotFound(
            await this.repo.find({ relations: ["gateways", "gateways.sensors"] }),
            () => true,
            `Networks not found`
        );
    }

    async getNetworkByNetworkCode(code: string): Promise<NetworkDAO> {
        return findOrThrowNotFound(
            await this.repo.find({ where: { code }, relations: ["gateways", "gateways.sensors"] }),
            () => true,
            `Network with networkCode '${code}' not found`
        );
    }

    async createNetwork(
        code: string,
        name: string,
        description: string,
    ): Promise<NetworkDAO> {
        throwConflictIfFound(
            await this.repo.find({ where: { code } }),
            () => true,
            `Network with networkCode '${code}' already exists`
        );

        return this.repo.save({
            code: code,
            name: name,
            description: description
        });
    }

    async updateNetwork(
        oldCode: string,
        newCode: string,
        name: string,
        description: string
    ): Promise<NetworkDAO> {
        let networkToUpdate = await this.getNetworkByNetworkCode(oldCode);
        
        if (newCode && oldCode !== newCode) {
            throwConflictIfFound(
                await this.repo.find({ where: { code: newCode } }),
                () => true,
                `Network with networkCode '${newCode}' already exists`
            );

            networkToUpdate.code = newCode;
        }

        if (name) {
            networkToUpdate.name = name;
        }
        if (description) {
            networkToUpdate.description = description;
        }

        return await this.repo.save(networkToUpdate);
    }

    async deleteNetwork(code: string): Promise<void> {
        await this.repo.remove(await this.getNetworkByNetworkCode(code));
    }
}