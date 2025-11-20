import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import {
  getGatewaysByNetworkCode, 
  createGatewayForNetworkCode,
  updateGateway, deleteGateway,
  getGatewayByGatewayMac
} from "@controllers/gatewayController"
import { GatewayFromJSON, GatewayToJSON } from "@models/dto/Gateway";
import { createErrorDTO } from "@services/mapperService";
import { createAppError } from "@services/errorService";

const router = Router({ mergeParams: true });

// Get all gateways (Any authenticated user)
router.get("", authenticateUser([]), async (req, res, next) => {
  try {
    res.status(200).json((await getGatewaysByNetworkCode(req.params.networkCode)).map(GatewayToJSON));
  } catch (error) {
    next(error);
  }
});

//create a new gateway (Admin and Operator)
router.post("", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    await createGatewayForNetworkCode(GatewayFromJSON(req.body), req.params.networkCode);
    res.status(201).send();
  } catch (error) {
    next(error);
  }
});

// Get a specific gateway (Any authenticated user)
router.get("/:gatewayMac", authenticateUser([]), async (req, res, next) => {
  try {
    res.status(200).json(GatewayToJSON(await getGatewayByGatewayMac(req.params.networkCode, req.params.gatewayMac)));
  } catch (error) {
    next(error);
  }
});

// Update a gateway (Admin & Operator)
router.patch("/:gatewayMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    await updateGateway(GatewayFromJSON(req.body), req.params.networkCode, req.params.gatewayMac);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

// Delete a gateway (Admin & Operator)
router.delete("/:gatewayMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req, res, next) => {
  try {
    await deleteGateway(req.params.networkCode, req.params.gatewayMac);
    res.status(204).json();
  } catch (error) {
    next(error);
  }
});

export default router;
