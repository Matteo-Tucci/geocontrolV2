import { getGatewaysByNetworkCode } from "@controllers/gatewayController";
import * as networkController from "@controllers/networkController";
import { NetworkDAO } from "@dao/NetworkDAO";
import { NetworkRepository } from "@repositories/NetworkRepository";

jest.mock("@repositories/NetworkRepository");

describe("NetworkController integration", () => {
    describe("NCont01: get all networks", () => {
        it("NCont01_1: success", async () => {
            const mockNetworks: NetworkDAO[] = [
                {
                    idNetwork: 1,
                    code: "network1",
                    name: "Network 1",
                    description: "Test Network 1",
                    gateways: [],
                },
                {
                    idNetwork: 2,
                    code: "network2",
                    name: "Network 2",
                    description: "Test Network 2",
                    gateways: [],
                },
            ];

            (NetworkRepository as jest.Mock).mockImplementation(() => ({
                getAllNetworks: jest
                    .fn()
                    .mockResolvedValue(mockNetworks),
            }));

            const result = await networkController.getAllNetworks();

            expect(result).toHaveLength(2);
            expect(result).toEqual([
                {
                    code: "network1",
                    name: "Network 1",
                    description: "Test Network 1",
                },
                {
                    code: "network2",
                    name: "Network 2",
                    description: "Test Network 2",
                },
            ]);
        });
    });

    describe("NCont02: get network by code", () => {
        it("NCont02_1: success", async () => {
            const mockNetwork: NetworkDAO = {
                idNetwork: 1,
                code: "network1",
                name: "Network 1",
                description: "Test Network 1",
                gateways: [],
            };

            const expectedNetworkDTO = {
                code: "network1",
                name: "Network 1",
                description: "Test Network 1",

            };

            (NetworkRepository as jest.Mock).mockImplementation(() => ({
                getNetworkByNetworkCode: jest
                    .fn()
                    .mockResolvedValue(mockNetwork),
            }));

            const result = await networkController.getNetwork("network1");

            expect(result).toEqual(
                expectedNetworkDTO
            );
        });
    });

    describe("NCont03: create network", () => {
        it("NCont03_1: success", async () => {
            const mockNetwork: NetworkDAO = {
                idNetwork: 1,
                code: "network1",
                name: "Network 1",
                description: "Test Network 1",
                gateways: [],
            };

            const createNetworkMock = jest
                .fn()
                .mockResolvedValue(mockNetwork);


            (NetworkRepository as jest.Mock).mockImplementation(() => ({
                createNetwork: createNetworkMock,
            }));

            await networkController.createNetwork({
                code: "network1",
                name: "Network 1",
                description: "Test Network 1",
            });

            expect(createNetworkMock).toHaveBeenCalledWith(
                "network1",
                "Network 1",
                "Test Network 1"
            );
        });
    });

    describe("NCont04: update network", () => {

        it("NCont04_1: success", async () => {
            const mockNetwork: NetworkDAO = {
                idNetwork: 1,
                code: "network1",
                name: "Network 1",
                description: "Test Network 1",
                gateways: [],
            };

            const updateNetworkMock = jest
                .fn()
                .mockResolvedValue(mockNetwork);

            (NetworkRepository as jest.Mock).mockImplementation(() => ({
                updateNetwork: updateNetworkMock,
            }));

            await networkController.updateNetwork("network1", {
                code: "network1",
                name: "Updated Network 1",
                description: "Updated Test Network 1",
            });

            expect(updateNetworkMock).toHaveBeenCalledWith(
                "network1",
                "network1",
                "Updated Network 1",
                "Updated Test Network 1"
            );
        });
    });

    describe("NCont05: delete network", () => {

        it("NCont05_1: success", async () => {
            const mockNetwork: NetworkDAO = {
                idNetwork: 1,
                code: "network1",
                name: "Network 1",
                description: "Test Network 1",
                gateways: [],
            };

            const deleteNetworkMock = jest
                .fn()
                .mockResolvedValue(mockNetwork);

            (NetworkRepository as jest.Mock).mockImplementation(() => ({
                deleteNetwork: deleteNetworkMock,
            }));

            await networkController.deleteNetwork("network1");

            expect(deleteNetworkMock).toHaveBeenCalledWith("network1");
        });
    });
});