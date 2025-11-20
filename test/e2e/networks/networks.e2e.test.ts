import request from 'supertest';
import { app } from '@app';
import { generateToken } from '@services/authService';
import { beforeAllE2e, afterAllE2e, TEST_USERS } from '@test/e2e/lifecycle';

describe("networks test (e2)", () => {
    let tokenAdmin: string;
    let tokenViewer: string;

    beforeAll(async () => {
        await beforeAllE2e();
        tokenAdmin  = generateToken(TEST_USERS.admin);
        tokenViewer = generateToken(TEST_USERS.viewer);
    });

    afterAll(async () => {
        await afterAllE2e();
    });

    describe("NE2e01 GET /networks (e2e)", () => {
        it("NE2e01_1 get all networks", async () => {
            const res = await request(app)
                .get("/api/v1/networks")
                .set("Authorization", `Bearer ${tokenAdmin}`);

            expect(res.status).toBe(200);

            const relevantNetworks = res.body.filter((network: any) =>
                ["network-01", "network-02", "network-03"].includes(network.code)
            );

            expect(relevantNetworks).toHaveLength(3);

            const networkNames = relevantNetworks
                .map((network: any) => network.name)
                .sort();
            expect(networkNames).toEqual([
                "Network 1",
                "Network 2",
                "Network 3",
            ]);
        });

        it("NE2e01_2 get all networks: 401 UnhautorizedError", async () => {
            const res = await request(app)
                .get("/api/v1/networks")
                .set("Authorization", `Bearer invalid_token`);

            expect(res.status).toBe(401);
            expect(res.body.message).toMatch(/Unauthorized/);
        });
    });

    describe("NE2e02 GET /networks/{networkCode} (e2e)", () => {
        it("NE2e02_1 get a specific network", async () => {
            const res = await request(app)
                .get("/api/v1/networks/network-01")
                .set("Authorization", `Bearer ${tokenAdmin}`);

            expect(res.status).toBe(200);
            expect(res.body.code).toBe("network-01");
            expect(res.body.name).toBe("Network 1");
            expect(res.body.description).toBe("Test Network 1");
        });

        it("NE2e02_2 get a specific network: 401 UnauthorizedError", async () => {
            const res = await request(app)
                .get("/api/v1/networks/network-01")
                .set("Authorization", `Bearer invalid_token`);

            expect(res.status).toBe(401);
            expect(res.body.message).toMatch(/Unauthorized/);
        });

        it("NE2e02_3 get a specific network: 404 NotFoundError", async () => {
            const res = await request(app)
                .get("/api/v1/networks/nonexistent")
                .set("Authorization", `Bearer ${tokenAdmin}`);

            expect(res.status).toBe(404);
            expect(res.body.message).toMatch(
                /Network with networkCode 'nonexistent' not found/
            );
        });
    });

    describe("NE2e03 POST /networks (e2e)", () => {
        it("NE2e03_1 create a new network", async () => {
            const newNetwork = {
                code: "network-04",
                name: "Network 4",
                description: "Test Network 4",
            };

            const res = await request(app)
                .post("/api/v1/networks")
                .set("Authorization", `Bearer ${tokenAdmin}`)
                .send(newNetwork);

            expect(res.status).toBe(201);

            const getRes = await request(app)
                .get("/api/v1/networks/network-04")
                .set("Authorization", `Bearer ${tokenAdmin}`);

            expect(getRes.status).toBe(200);
            expect(getRes.body.code).toBe("network-04");
        });

        it("NE2e03_2 create a new network: 401 UnauthorizedError", async () => {
            const newNetwork = {
                code: "network-05",
                name: "Network 5",
                description: "Test Network 5",
            };
            const res = await request(app)
                .post("/api/v1/networks")
                .set("Authorization", `Bearer invalid_token`)
                .send(newNetwork);

            expect(res.status).toBe(401);
            expect(res.body.message).toMatch(/Unauthorized/);
        });

        it("NE2e03_3 create a new network: 403 InsufficientRightsError", async () => {
            const newNetwork = {
                code: "network-06",
                name: "Network 6",
                description: "Test Network 6",
            };
            const res = await request(app)
                .post("/api/v1/networks")
                .set("Authorization", `Bearer ${tokenViewer}`)
                .send(newNetwork);

            expect(res.status).toBe(403);
            expect(res.body.message).toMatch(/Forbidden/);
        });

        it("NE2e03_4 create a new network: 409 ConflictError", async () => {
            const existingNetwork = {
                code: "network-01",
                name: "Network 1",
                description: "Test Network 1",
            };

            const res = await request(app)
                .post("/api/v1/networks")
                .set("Authorization", `Bearer ${tokenAdmin}`)
                .send(existingNetwork);

            expect(res.status).toBe(409);
            expect(res.body.message).toMatch(/already exists/);
        });
    });

    describe("NE2e04 PATCH /networks/{networkCode} (e2e)", () => {
        it("NE2e04_1 update an existing network", async () => {
            const updatedNetwork = {
                code: "network-new",
                name: "Updated Network 3",
                description: "Updated Test Network 3",
            };

            const res = await request(app)
                .patch("/api/v1/networks/network-03")
                .set("Authorization", `Bearer ${tokenAdmin}`)
                .send(updatedNetwork);

            expect(res.status).toBe(204);

            const getRes = await request(app)
                .get("/api/v1/networks/network-new")
                .set("Authorization", `Bearer ${tokenAdmin}`);

            expect(getRes.status).toBe(200);
            expect(getRes.body.name).toBe("Updated Network 3");
        });

        it("NE2e04_2 update an existing network: 401 UnauthorizedError", async () => {
            const updatedNetwork = {
                code: "network-01",
                name: "Updated Network 1",
                description: "Updated Test Network 1",
            };
            const res = await request(app)
                .patch("/api/v1/networks/network-01")
                .set("Authorization", `Bearer invalid_token`)
                .send(updatedNetwork);

            expect(res.status).toBe(401);
            expect(res.body.message).toMatch(/Unauthorized/);
        });

        it("NE2e04_3 update an existing network: 403 InsufficientRightsError", async () => {
            const updatedNetwork = {
                code: "network-01",
                name: "Updated Network 1",
                description: "Updated Test Network 1",
            };
            const res = await request(app)
                .patch("/api/v1/networks/network-01")
                .set("Authorization", `Bearer ${tokenViewer}`)
                .send(updatedNetwork);

            expect(res.status).toBe(403);
            expect(res.body.message).toMatch(/Forbidden/);
        });

        it("NE2e04_4 update a (non) existing network: 404 NotFoundError", async () => {
            const updatedNetwork = {
                code: "nonexistent",
                name: "Updated Network",
                description: "Updated Test Network",
            };
            const res = await request(app)
                .patch("/api/v1/networks/nonexistent")
                .set("Authorization", `Bearer ${tokenAdmin}`)
                .send(updatedNetwork);

            expect(res.status).toBe(404);
            expect(res.body.message).toMatch(
                /Network with networkCode 'nonexistent' not found/
            );
        });

        it("NE2e04_5 update an existing network with already existing network code: 409 ConflictError", async () => {
            const updatedNetwork = {
                code: "network-02",
                name: "Updated Network 1",
                description: "Updated Test Network 1",
            };
            const res = await request(app)
                .patch("/api/v1/networks/network-01")
                .set("Authorization", `Bearer ${tokenAdmin}`)
                .send(updatedNetwork);

            expect(res.status).toBe(409);
            expect(res.body.message).toMatch(/already exists/);
        });
    });

    describe("NE2e05 DELETE /networks/{networkCode} (e2e)", () => {
        it("NE2e05_1 delete an existing network", async () => {
            const res = await request(app)
                .delete("/api/v1/networks/network-02")
                .set("Authorization", `Bearer ${tokenAdmin}`);

            expect(res.status).toBe(204);

            const getRes = await request(app)
                .get("/api/v1/networks/network-02")
                .set("Authorization", `Bearer ${tokenAdmin}`);

            expect(getRes.status).toBe(404);
        });

        it("NE2e05_2 delete an existing network: 401 UnauthorizedError", async () => {
            const res = await request(app)
                .delete("/api/v1/networks/network-01")
                .set("Authorization", `Bearer invalid_token`);

            expect(res.status).toBe(401);
            expect(res.body.message).toMatch(/Unauthorized/);
        });

        it("NE2e05_3 delete an existing network: 403 InsufficientRightsError", async () => {
            const res = await request(app)
                .delete("/api/v1/networks/network-01")
                .set("Authorization", `Bearer ${tokenViewer}`);

            expect(res.status).toBe(403);
            expect(res.body.message).toMatch(/Forbidden/);
        });

        it("NE2e05_4 delete a (non) existing network 404 NotFoundError", async () => {
            const res = await request(app)
                .delete("/api/v1/networks/nonexistent")
                .set("Authorization", `Bearer ${tokenAdmin}`);

            expect(res.status).toBe(404);
            expect(res.body.message).toMatch(
                /Network with networkCode 'nonexistent' not found/
            );
        });
    });
});