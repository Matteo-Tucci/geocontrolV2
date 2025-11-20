import * as gatewayController from "@controllers/gatewayController";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { Gateway } from "@models/dto/Gateway";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { GatewayRepository } from "@repositories/GatewayRepository";

jest.mock("@repositories/GatewayRepository");

describe("GatewayController integration", () => {
  describe("GCont01: get all gateways of a network", () => {
    it("GCont01_1: success", async () => {
      const mockGateways: GatewayDAO[] = [
        {
          idGateway: 1,
          macAddress: "mac-01",
          name: "Gateway 1",
          description: "Test Gateway 1",
          code: "network1",
          sensors: [],
        },
        {
          idGateway: 2,
          macAddress: "mac-02",
          name: "Gateway 2",
          description: "Test Gateway 2",
          code: "network1",
          sensors: [],
        },
      ];

      const mockNetwork: NetworkDAO = {
        idNetwork: 1,
        code: "network1",
        name: "Network 1",
        description: "Test Network 1",
        gateways: mockGateways,
      };

      const expectedGatewaysDTO = [
        {
          macAddress: "mac-01",
          name: "Gateway 1",
          description: "Test Gateway 1",
        },
        {
          macAddress: "mac-02",
          name: "Gateway 2",
          description: "Test Gateway 2",
        },
      ];
      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewaysByNetworkCode: jest
          .fn()
          .mockResolvedValue(mockNetwork.gateways),
      }));

      const result = await gatewayController.getGatewaysByNetworkCode("network1");

      expect(result).toHaveLength(2);
      expect(result).toEqual([
        {
          macAddress: "mac-01",
          name: "Gateway 1",
          description: "Test Gateway 1",
        },
        {
          macAddress: "mac-02",
          name: "Gateway 2",
          description: "Test Gateway 2",
        },
      ]);
    });

    it("GCont01_2: lista vuota se nessun gateway nella network", async () => {
      const mockNetwork: NetworkDAO = {
        idNetwork: 1,
        code: "network1",
        name: "Network 1",
        description: "Test Network 1",
        gateways: [],
      };

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewaysByNetworkCode: jest
          .fn()
          .mockResolvedValue(mockNetwork.gateways),
      }));

      const result = await gatewayController.getGatewaysByNetworkCode("network1");

      expect(result).toHaveLength(0);
    });

    it("GCont01_3: NotFoundError", async () => {
      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewaysByNetworkCode: jest
          .fn()
          .mockRejectedValue(new NotFoundError("Network not found")),
      }));
      await expect(
        gatewayController.getGatewaysByNetworkCode("non-existent-net")
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("GCont02: get gateway by mac address", () => {
    it("GCont02_1: success", async () => {
      const mockGateway: GatewayDAO = {
        idGateway: 1,
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Test Gateway 1",
        code: "network1",
        sensors: [],
      };

      const expectedGatewayDTO = {
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Test Gateway 1",
      };

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByGatewayMac: jest.fn().mockResolvedValue(mockGateway),
      }));

      const result = await gatewayController.getGatewayByGatewayMac(
        "network1",
        "mac-01"
      );

      expect(result).toEqual(expectedGatewayDTO);
    });

    it("GCont02_2: NotFoundError", async () => {
      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByGatewayMac: jest
          .fn()
          .mockRejectedValue(new NotFoundError("Gateway not found")),
      }));
      await expect(
        gatewayController.getGatewayByGatewayMac("network1", "bad-mac")
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("GCont03: create gateway for network code", () => {
    it("GCont03_1: success", async () => {
      const mockGateway: GatewayDAO = {
        idGateway: 1,
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Test Gateway 1",
        code: "network1",
        sensors: [],
      };

      const createGatewayMock = jest.fn().mockResolvedValue(mockGateway);

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        createGatewayForNetworkCode: createGatewayMock,
      }));

      await gatewayController.createGatewayForNetworkCode(
        {
          macAddress: "mac-01",
          name: "Gateway 1",
          description: "Test Gateway 1",
        },
        "network1"
      );

      expect(createGatewayMock).toHaveBeenCalledWith(
        "mac-01",
        "Gateway 1",
        "Test Gateway 1",
        "network1"
      );
    });

    it("GCont03_2: ConflictError ", async () => {
      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        createGatewayForNetworkCode: jest
          .fn()
          .mockRejectedValue(new ConflictError("Already exists")),
      }));
      await expect(
        gatewayController.createGatewayForNetworkCode(
          { macAddress: "mac-01", name: "n", description: "d" },
          "network1"
        )
      ).rejects.toThrow(ConflictError);
    });
  });

  describe("GCont04: update a specific gateway", () => {
    it("GCont04_1: success", async () => {
      const mockGateway: GatewayDAO = {
        idGateway: 1,
        macAddress: "mac-01",
        name: "Gateway 1",
        description: "Test Gateway 1",
        code: "network1",
        sensors: [],
      };

      const updateGatewayMock = jest.fn().mockResolvedValue(mockGateway);

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        updateGateway: updateGatewayMock,
      }));

      await gatewayController.updateGateway(
        {
          macAddress: "mac-01",
          name: "Updated Gateway",
          description: "Updated Description",
        },
        "network1",
        "mac-01"
      );

      expect(updateGatewayMock).toHaveBeenCalledWith(
        "network1",
        "mac-01",
        "mac-01",
        "Updated Gateway",
        "Updated Description"
      );
    });

    it("GCont04_2: NotFoundError", async () => {
      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        updateGateway: jest
          .fn()
          .mockRejectedValue(new NotFoundError("Gateway not found")),
      }));
      await expect(
        gatewayController.updateGateway(
          { macAddress: "mac-02", name: "n2", description: "d2" },
          "network1",
          "mac-02"
        )
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("GCont05: delete a specific gateway", () => {
    it("GCont05_1: success", async () => {
      const deleteGatewayMock = jest.fn();

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        deleteGateway: deleteGatewayMock,
      }));

      await gatewayController.deleteGateway("network1", "mac-01");

      expect(deleteGatewayMock).toHaveBeenCalledWith("network1", "mac-01");
    });

    it("GCont05_2: NotFoundError", async () => {
      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        deleteGateway: jest
          .fn()
          .mockRejectedValue(new NotFoundError("Gateway not found")),
      }));
      await expect(
        gatewayController.deleteGateway("network1", "mac-99")
      ).rejects.toThrow(NotFoundError);
    });
  });
});
