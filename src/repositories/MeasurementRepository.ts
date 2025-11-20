import { AppDataSource } from "@database";
import { Between, Repository, In } from "typeorm";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { findArrayOrThrowNotFound } from "@utils";
import { SensorRepository } from "./SensorRepository";

export class MeasurementRepository {
    private repo: Repository<MeasurementDAO>;

    constructor() {
        this.repo = AppDataSource.getRepository(MeasurementDAO);
    }

    // Store a measurement for a sensor (Admin & Operator)
    async createMesurementForSensor(
        networkCode: string,
        macGateway: string,
        macSensor: string,
        date: Date,
        value: number,
        isOutlier: boolean
    ): Promise<MeasurementDAO> {
        const sensorRepo = new SensorRepository();
        await sensorRepo.getSensorBySensorMac(macSensor, macGateway, networkCode);

        return this.repo.save({
            date: date,
            value: value,
            isOutlier: isOutlier,
            sensorMacAddress: macSensor
        });
    }

    // Retrieve measurements for a specific sensor
    async getMesurementsForSensor(
        networkCode: string, 
        gatewayMac: string, 
        sensorMac: string, 
        startDate: Date | undefined, 
        endDate: Date | undefined
    ): Promise<MeasurementDAO[]> {
        const sensorRepo = new SensorRepository();
        await sensorRepo.getSensorBySensorMac(sensorMac, gatewayMac, networkCode);

        let startDateFilter = startDate ? startDate : new Date('0000-01-01T16:00:00+01:00');
        let endDateFilter = endDate ? endDate : new Date('3000-12-31T16:00:00+01:00');
        if (startDateFilter > endDateFilter) {
            return [];
        }
        let measurementArray = findArrayOrThrowNotFound(
            await this.repo.find({
                where: {
                    sensorMacAddress: In([sensorMac]),
                    date: Between(startDateFilter, endDateFilter)
                }
            }),
            () => true,
            'Measurements not found'
        );
        
        return measurementArray;
    }

    // Retrieve measurements for a specific sensor
    async getMesurementsForSensorBySensorMac(
        sensorMac: string, 
        startDate: Date | undefined, 
        endDate: Date | undefined
    ): Promise<MeasurementDAO[]> {
        let startDateFilter = startDate ? startDate : new Date('0000-01-01T16:00:00+01:00');
        let endDateFilter = endDate ? endDate : new Date('3000-12-31T16:00:00+01:00');
        if (startDateFilter > endDateFilter) {
            return [];
        }
        let measurementArray = findArrayOrThrowNotFound(   
            await this.repo.find({
                where: {
                    sensorMacAddress: In([sensorMac]),
                    date: Between(startDateFilter, endDateFilter)
                }
            }), 
            () => true,
            'Measurements not found'
        );
        
        return measurementArray;
    }
}