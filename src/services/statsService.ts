import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { Stats } from "@models/dto/Stats";

export function computeStats(
    measurementArray: MeasurementDAO[], 
    startDate: Date | undefined,
    endDate: Date | undefined
    ): Stats {
    let stats: Stats = {
        mean: 0,
        variance: 0,
        lowerThreshold: 0,
        upperThreshold: 0
    };

    if (startDate) {
        stats.startDate = startDate;
    }
    if (endDate) {
        stats.endDate = endDate;
    }

    const nMeasurements = measurementArray.length;
    if (nMeasurements === 0)
        return stats;

    const valMeasurements = measurementArray.map(d => d.value);
    stats.mean = valMeasurements.reduce((acc, val) => acc + val, 0) / nMeasurements;
    stats.variance = valMeasurements.reduce((acc, val) => acc + Math.pow(val - stats.mean, 2), 0) / nMeasurements;

    const stdDeviation = Math.sqrt(stats.variance);
    stats.lowerThreshold = stats.mean - 2 * stdDeviation;
    stats.upperThreshold = stats.mean + 2 * stdDeviation;

    return stats;
}