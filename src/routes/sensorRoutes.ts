import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import {
  getSensorsByGatewayMac, createSensorForGatewayMac,
  updateSensor, deleteSensor,
  getSensorBySensorMac
} from "@controllers/sensorController"
import { SensorFromJSON, SensorToJSON } from "@models/dto/Sensor";

const router = Router({ mergeParams: true });

// Get all sensors (Any authenticated user)
router.get("", authenticateUser([]), async (req, res, next) => {
  try {
    res.status(200).json((await getSensorsByGatewayMac(req.params.networkCode, req.params.gatewayMac)).map(SensorToJSON));
  } catch (error) {
    next(error);
  }
});

// Create a new sensor (Admin & Operator)
router.post("", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    await createSensorForGatewayMac(SensorFromJSON(req.body), req.params.gatewayMac, req.params.networkCode);
    res.status(201).send();
  } catch (error) {
    next(error);
  }
});

// Get a specific sensor (Any authenticated user)
router.get("/:sensorMac", authenticateUser([]), async (req, res, next) => {
  try {
    res.status(200).json(SensorToJSON(await getSensorBySensorMac(req.params.sensorMac, req.params.gatewayMac, req.params.networkCode)));
  } catch (error) {
    next(error);
  }
});

// Update a sensor (Admin & Operator)
router.patch("/:sensorMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    await updateSensor(SensorFromJSON(req.body), req.params.networkCode, req.params.gatewayMac, req.params.sensorMac);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

// Delete a sensor (Admin & Operator)
router.delete("/:sensorMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    await deleteSensor(req.params.networkCode, req.params.gatewayMac, req.params.sensorMac);
    res.status(204).json();
  } catch (error) {
    next(error);
  }
});

export default router;
