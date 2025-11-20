import { CONFIG } from "@config";
import { authenticateUser } from "@middlewares/authMiddleware";
import { Router } from "express";
import {
  createMeasurement,
  getMeasurementsBySensor,
  getStatsBySensor,
  getOutliersBySensor,
  getMeasurementsByNetwork,
  getStatsByNetwork,
  getOutliersByNetwork,
} from "@controllers/measurementController";
import { UserType } from "@models/UserType";
import { parseISODateParamToUTC, parseStringArrayParam } from "@utils";
import { MeasurementFromJSON } from "@models/dto/Measurement";
import { MeasurementsToJSON } from "@models/dto/Measurements";
import { StatsToJSON } from "@models/dto/Stats";

const router = Router();

// Store a measurement for a sensor (Admin & Operator)
router.post(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      const { sensorMac, networkCode, gatewayMac } = req.params;

      const measurements = req.body;
      for (const measure of measurements) {
        await createMeasurement(networkCode, gatewayMac, sensorMac, MeasurementFromJSON(measure));
      }

      res.status(201).send();
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve measurements for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac, sensorMac } = req.params;
      const { startDate, endDate } = req.query;
      
      const start = parseISODateParamToUTC(startDate); 
      const end = parseISODateParamToUTC(endDate); 
      
      res.status(200).json(MeasurementsToJSON(await getMeasurementsBySensor(networkCode, gatewayMac, sensorMac, start, end)));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve statistics for a specific sensor
router.get(CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/stats",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac, sensorMac } = req.params;
      const { startDate, endDate } = req.query;
      
      const start = parseISODateParamToUTC(startDate); 
      const end = parseISODateParamToUTC(endDate);

      res.status(200).json(StatsToJSON(await getStatsBySensor(networkCode, gatewayMac, sensorMac, start, end)));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve only outliers for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/outliers",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const { sensorMac, gatewayMac, networkCode } = req.params;
      const { startDate, endDate } = req.query;
    
      const start = parseISODateParamToUTC(startDate); 
      const end = parseISODateParamToUTC(endDate); 
        
      res.status(200).json(MeasurementsToJSON(await getOutliersBySensor(networkCode, gatewayMac, sensorMac, start, end)));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve measurements for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/measurements",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const {
        sensorMacs, 
        startDate,
        endDate
      } = req.query;
      
      const start = parseISODateParamToUTC(startDate); 
      const end = parseISODateParamToUTC(endDate); 
      const sensors = parseStringArrayParam(sensorMacs);

      res.status(200).json((await getMeasurementsByNetwork(networkCode, sensors, start, end)).map(MeasurementsToJSON));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve statistics for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/stats",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const {
        sensorMacs, 
        startDate,
        endDate
      } = req.query;
      
      const start = parseISODateParamToUTC(startDate); 
      const end = parseISODateParamToUTC(endDate); 
      const sensors = parseStringArrayParam(sensorMacs);

      res.status(200).json((await getStatsByNetwork(networkCode, sensors, start, end)).map(MeasurementsToJSON));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve only outliers for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/outliers",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const {networkCode} = req.params;
      const {
        sensorMacs, 
        startDate,
        endDate
      } = req.query;
      
      const start = parseISODateParamToUTC(startDate); 
      const end = parseISODateParamToUTC(endDate); 
      const sensors = parseStringArrayParam(sensorMacs);

      res.status(200).json((await getOutliersByNetwork(networkCode, sensors, start, end)).map(MeasurementsToJSON));
    } catch (error) {
      next(error);
    }
  }
);

export default router;