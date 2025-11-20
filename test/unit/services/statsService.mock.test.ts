import { computeStats } from "@services/statsService";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";

describe("StatsService", () => {
    const validDate = new Date("2025-02-18T14:30:00Z");
    
    describe("computeStats", () => {
        it("should compute correct statistics for normal measurements", () => {
            const measurements: MeasurementDAO[] = [
                { idMesure: 1, date: validDate, value: 10, isOutlier: false, sensorMacAddress: "sensor1" },
                { idMesure: 2, date: validDate, value: 20, isOutlier: false, sensorMacAddress: "sensor1" },
                { idMesure: 3, date: validDate, value: 15, isOutlier: false, sensorMacAddress: "sensor1" }
            ];

            const result = computeStats(measurements, validDate, validDate);
            expect(result.mean).toBe(15);
            expect(result.variance).toBe(16.666666666666668);
            expect(result.lowerThreshold).toBe(6.835034190722739);
            expect(result.upperThreshold).toBe(23.1649658092772635);
        });

        it("should handle empty measurement array", () => {
            const result = computeStats([], validDate, validDate);
            expect(result.mean).toBe(0);
            expect(result.variance).toBe(0);
            expect(result.lowerThreshold).toBe(0);
            expect(result.upperThreshold).toBe(0);
        });
    });
});