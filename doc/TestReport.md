# Test Report

# Contents

- [Test Report](#test-report)
- [Contents](#contents)
- [Dependency graph](#dependency-graph)
- [Integration approach](#integration-approach)
- [Tests](#tests)
- [Coverage](#coverage)
  - [Coverage of FR](#coverage-of-fr)
  - [Coverage white box](#coverage-white-box)

# Dependency graph
Non sono state inserite le dipendenze con i models all'interno del dependency-graph per una maggiore chiarezza

![Dependency graph](./img/dependency-graph.svg)

# Integration approach

Noi abbiamo usato un approccio **bottom-up**:

**Step1: Unit testing**
Unit test su UserRepository con test mockati
Unit test su NetworkRepository con test mockati
Unit test su GatewayRepository con test mockati
Unit test su SensorRepository con test mockati
Unit test su MeasurementRepository con test mockati
Unit test su StatsService con test mockati

**Step2: Integration testing su Controller**
Integration test su UserController con test mockati
Integration test su NetworkController con test mockati
Integration test su GatewayController con test mockati
Integration test su SensorController con test mockati
Integration test su MeasurementController con test mockati

**Step3: Integration testing su Route**
Integration test su UserRoutes con test mockati
Integration test su NetworkRoutes con test mockati
Integration test su GatewayRoutes con test mockati
Integration test su SensorRoutes con test mockati
Integration test su MeasurementRoutes con test mockati

**Step4: API testing**
API test end-to-end con database reale

**Step5: Test aggiuntivi**
(Abbiamo aggiunto alcuni test per coprire casi specifici, come errori di autenticazione e gestione degli errori, e raggiundere una coverage del 100%)
Unit test su authService con test mockati
Unit test su authMiddleware con test mockati
Unit test su errorService con test mockati
Unit test su mapperService con test mockati
Unit test su utils con test mockati
Integration test su authController con test mockati
Integration test su authRoutes con test mockati

# Tests

| Test case name                                                                                   | Object(s) tested       | Test level  | Technique used              |
| :----------------------------------------------------------------------------------------------- | :--------------------- | :---------- | :-------------------------- |
| users test (e2e)                                                                                 |                        |             | BB Equivalence Partitioning |
| UE2e01 GET /users (e2e)                                                                          | System                 | API level   |                             |
| UE2e02 GET /users/{username} (e2e)                                                               | System                 | API level   |                             |
| UE2e03 POST /users (e2e)                                                                         | System                 | API level   |                             |
| UE2e04 DELETE /users/{username} (e2e)                                                            | System                 | API level   |                             |
| networks test (e2e)                                                                              |                        |             | BB Equivalence Partitioning |
| NE2e01 GET /networks (e2e)                                                                       | System                 | API level   |                             |
| NE2e02 GET /networks/{networkCode} (e2e)                                                         | System                 | API level   |                             |
| NE2e03 POST /networks (e2e)                                                                      | System                 | API level   |                             |
| NE2e04 PATCH /networks/{networkCode} (e2e)                                                       | System                 | API level   |                             |
| NE2e05 DELETE /networks/{networkCode} (e2e)                                                      | System                 | API level   |                             |
| gateways test (e2e)                                                                              |                        |             | BB Equivalence Partioning   |
| GE2e01 GET /networks/{networkCode}/gateways (e2e)                                                | System                 | API level   |                             |
| GE2e02 POST /networks/{networkCode}/gateways (e2e)                                               | System                 | API level   |                             |
| GE2e03 GET /networks/{networkCode}/gateways/{gatewayMac} (e2e)                                   | System                 | API level   |                             |
| GE2e04 PATCH /networks/{networkCode}/gateways/{gatewayMac} (e2e)                                 | System                 | API level   |                             |
| GE2e05 DELETE /networks/{networkCode}/gateways/{gatewayMac} (e2e)                                | System                 | API level   |                             |
| sensors test (e2e)                                                                               |                        |             | BB Equivalence Partitioning |
| SE2e01 GET /networks/{networkCode}/gateways/{gatewayMac}/sensors (e2e)                           | System                 | API level   |                             |
| SE2e02 POST /networks/{networkCode}/gateways/{gatewayMac}/sensors (e2e)                          | System                 | API level   |                             |
| SE2e03 GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac} (e2e)               | System                 | API level   |                             |
| SE2e04 PATCH /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac} (e2e)             | System                 | API level   |                             |
| SE2e05 DELETE /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac} (e2e)            | System                 | API level   |                             |
| measurements test (e2e)                                                                          |                        |             | BB Equivalence Partitioning |
| ME2e01 GET /networks/{networkCode}/measurements (e2e)                                            | System                 | API level   |                             |
| ME2e02 GET /networks/{networkCode}/stats (e2e)                                                   | System                 | API level   |                             |
| ME2e03 GET /networks/{networkCode}/outliers (e2e)                                                | System                 | API level   |                             |
| ME2e04 POST /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/measurements (e2e) | System                 | API level   |                             |
| ME2e05 GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/measurements (e2e)  | System                 | API level   |                             |
| ME2e06 GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/stats (e2e)         | System                 | API level   |                             |
| ME2e07 GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/outliers (e2e)      | System                 | API level   |                             |
|                                                                                                  |                        |             |                             |
| URoute01: get all users                                                                          | User Routes            | Integration | WB, Statement coverage       |
| URoute02: get user by username                                                                   | User Routes            | Integration | WB, Statement coverage       |
| URoute03: create user                                                                            | User Routes            | Integration | WB, Statement coverage       |
| URoute04: delete user                                                                            | User Routes            | Integration | WB, Statement coverage       |
| NRoute01: get all networks                                                                       | Network Routes         | Integration | WB, Statement coverage       |
| NRoute02: get a specific network                                                                 | Network Routes         | Integration | WB, Statement coverage       |
| NRoute03: create network                                                                         | Network Routes         | Integration | WB, Statement coverage       |
| NRoute04: update network                                                                         | Network Routes         | Integration | WB, Statement coverage       |
| NRoute05: delete network                                                                         | Network Routes         | Integration | WB, Statement coverage       |
| GRoute01: get all gateways                                                                       | Gateway Routes         | Integration | WB, Statement coverage       |
| GRoute02: get a specific gateway                                                                 | Gateway Routes         | Integration | WB, Statement coverage       |
| GRoute03: create gateway                                                                         | Gateway Routes         | Integration | WB, Statement coverage       |
| GRoute04: update gateway                                                                         | Gateway Routes         | Integration | WB, Statement coverage       |
| GRoute05: delete gateway                                                                         | Gateway Routes         | Integration | WB, Statement coverage       |
| SRoute01: get all sensors                                                                        | Sensor Routes          | Integration | WB, Statement coverage       |
| SRoute02: get a specific sensor                                                                  | Sensor Routes          | Integration | WB, Statement coverage       |
| SRoute03: create sensor                                                                          | Sensor Routes          | Integration | WB, Statement coverage       |
| SRoute04: update sensor                                                                          | Sensor Routes          | Integration | WB, Statement coverage       |
| SRoute05: delete sensor                                                                          | Sensor Routes          | Integration | WB, Statement coverage       |
| MRoute01: store measurement                                                                      | Measurement Routes     | Integration | WB, Statement coverage       |
| MRoute02: get measurements for specific sensor                                                   | Measurement Routes     | Integration | WB, Statement coverage       |
| MRoute03: get stats for specific sensor                                                          | Measurement Routes     | Integration | WB, Statement coverage       |
| MRoute04: get outliers for specific sensor                                                       | Measurement Routes     | Integration | WB, Statement coverage       |
| MRoute05: get measurements for specific network                                                  | Measurement Routes     | Integration | WB, Statement coverage       |
| MRoute06: get stats for specific network                                                         | Measurement Routes     | Integration | WB, Statement coverage       |
| MRoute07: get outliers for specific network                                                      | Measurement Routes     | Integration | WB, Statement coverage       |
|                                                                                                  |                        |             |                             |
| UCont01: get user                                                                                | User Controller        | Integration | WB, Statement coverage      |
| Ucont02: get all users                                                                           | User Controller        | Integration | WB, Statement coverage      |
| UCont03: create user                                                                             | User Controller        | Integration | WB, Statement coverage      |
| UCont04: delete user                                                                             | User Controller        | Integration | WB, Statement coverage      |
| NCont01: get all networks                                                                        | Network Controller     | Integration | WB, Statement Coverage      |
| NCont02: get network by code                                                                     | Network Controller     | Integration | WB, Statement Coverage      |
| NCont03: create network                                                                          | Network Controller     | Integration | WB, Statement Coverage      |
| NCont04: update network                                                                          | Network Controller     | Integration | WB, Statement Coverage      |
| NCont05: delete network                                                                          | Network Controller     | Integration | WB, Statement Coverage      |
| GCont01: get all gateways of a network                                                           | Gateway Controller     | Integration | WB, Statement Coverage      |
| GCont02: get gateway by mac address                                                              | Gateway Controller     | Integration | WB, Statement Coverage      |
| GCont03: create gateway for network code                                                         | Gateway Controller     | Integration | WB, Statement Coverage      |
| GCont04: update a specific gateway                                                               | Gateway Controller     | Integration | WB, Statement Coverage      |
| GCont05: delete a specific gateway                                                               | Gateway Controller     | Integration | WB, Statement Coverage      |
| SCont01: et all sensors for the gateway                                                          | Sensor Controller      | Integration | WB, Statement Coverage      |
| Scont02: get sensor by mac address                                                               | Sensor Controller      | Integration | WB, Statement Coverage      |
| SCont03: create sensor for gateway                                                               | Sensor Controller      | Integration | WB, Statement Coverage      |
| SCont04: update sensor                                                                           | Sensor Controller      | Integration | WB, Statement Coverage      |
| SCont05: delete sensor                                                                           | Sensor Controller      | Integration | WB, Statement Coverage      |
| MCont01: create measurement                                                                      | Measurement Controller | Integration | WB, Statement Coverage      |
| MCont02: get measurements for a sensor                                                           | Measurement Controller | Integration | WB, Statement Coverage      |
| MCont03: get stats for a sensor                                                                  | Measurement Controller | Integration | WB, Statement Coverage      |
| MCont04: get outliers for a sensor                                                               | Measurement Controller | Integration | WB, Statement Coverage      |
| MCont05: get measurements for a network                                                          | Measurement Controller | Integration | WB, Statement Coverage      |
| MCont06: get stats for a network                                                                 | Measurement Controller | Integration | WB, Statement Coverage      |
| MCont07: get outliers for a network                                                              | Measurement Controller | Integration | WB, Statement Coverage      |
|                                                                                                  |                        |             |                             |
| NRepo01: create network                                                                          | Network Repository     | Unit        | WB, Statement Coverage      |
| NRepo02: find all networks                                                                       | Network Repository     | Unit        | WB, Statement Coverage      |
| NRepo03: find network by code                                                                    | Network Repository     | Unit        | WB, Statement Coverage      |
| NRepo04: find network by code with gateways                                                      | Network Repository     | Unit        | WB, Statement Coverage      |
| NRepo05: find network by code with gateways and sensors                                          | Network Repository     | Unit        | WB, Statement Coverage      |
| NRepo06: find network by code with gateways and sensors                                          | Network Repository     | Unit        | WB, Statement Coverage      |
| NRepo07: delete network                                                                          | Network Repository     | Unit        | WB, Statement Coverage      |
| GRepo01: get all gateways                                                                        | Gateway Repository     | Unit        | WB, Statement coverage      |
| GRepo02: create gateway                                                                          | Gateway Repository     | Unit        | WB, Statement Coverage      |
| GRepo03: get gateway by mac address                                                              | Gateway Repository     | Unit        | WB, Statement Coverage      |
| GRepo04: get gateway by network code                                                             | Gateway Repository     | Unit        | WB, Statement Coverage      |
| GRepo05: update gateway                                                                          | Gateway Repository     | Unit        | WB, Statement Coverage      |
| GRepo06: delete gateway                                                                          | Gateway Repository     | Unit        | WB, Statement Coverage      |
| SRepo01: create sensor                                                                           | Sensor Repository      | Unit        | WB, Statement Coverage      |
| SRepo02: check sensor by mac address                                                             | Sensor Repository      | Unit        | WB, Statement Coverage      |
| SRepo03: find all sensors                                                                        | Sensor Repository      | Unit        | WB, Statement Coverage      |
| SRepo04: get sensor by mac address                                                               | Sensor Repository      | Unit        | WB, Statement Coverage      |
| SRepo05: find sensor by Gateway mac address                                                      | Sensor Repository      | Unit        | WB, Statement Coverage      |
| SRepo06: update sensor                                                                           | Sensor Repository      | Unit        | WB, Statement Coverage      |
| SRepo07: delete sensor                                                                           | Sensor Repository      | Unit        | WB, Statement Coverage      |
| MRepo01: create measurement for a sensor                                                         | Measurement Repository | Unit        | WB, Statement Coverage      |
| MRepo02: get measurement for a sensor                                                            | Measurement Repository | Unit        | WB, Statement Coverage      |
| MRepo03: get measurement by sensor mac                                                           | Measurement Repository | Unit        | WB, Statement Coverage      |
| URepo01: get all users                                                                           | User Repository        | Unit        | WB, Statement Coverage      |
| URepo02: create user                                                                             | User Repository        | Unit        | WB, Statement Coverage      |
| URepo03: get user by username                                                                    | User Repository        | Unit        | WB, Statement Coverage      |
| URepo04: delete user                                                                             | User Repository        | Unit        | WB, Statement Coverage      |
|                                                                                                  |                        |             |                             |
| ComputeStats                                                                                     | Stats Service          | Unit        | WB, Statement Coverage      |
|                                                                                                  |                        |             |                             |
| AuthService                                                                                      | Auth Service           | Unit        | WB, Statement Coverage      |
| AuthMiddleware                                                                                   | Auth Middleware        | Unit        | WB, Statement Coverage      |
| ErrorService                                                                                     | Error Service          | Unit        | WB, Statement Coverage      |
| MapperService                                                                                    | Mapper Service         | Unit        | WB, Statement Coverage      |
| Utils                                                                                            | Utils                  | Unit        | WB, Statement Coverage      |
| ACont01: get token for user                                                                      | Auth Controller        | Integration | WB, Statement coverage      |
| ARoute01: POST /auth                                                                             | Authentication Routes  | Integration | WB, Statement coverage      |

# Coverage

## Coverage of FR

| Functional Requirement or scenario                                   | Test(s) |
| :------------------------------------------------------------------- | :------ |
| **FR1 Autenticazione**                                               | **15**  |
| 1.1 Authenticate user                                                | 15      |
| **FR2 Gestione Utenti**                                              | **43**  |
| 2.1 Retrieve all users                                               | 8       |
| 2.2 Create a new user                                                | 12      |
| 2.3 Retrieve a specific user                                         | 13      |
| 2.4 Delete a specific user                                           | 10      |
| **FR3 Gestione Reti**                                                | **62**  |
| 3.1 Retrieve all networks                                            | 7       |
| 3.2 Create a new network                                             | 13      |
| 3.3 Retrieve a specific network                                      | 11      |
| 3.4 Update a network                                                 | 15      |
| 3.5 Delete a specific network                                        | 12      |
| **FR4 Gestione Gateway**                                             | **74**  |
| 4.1 Retrieve all gateways of a network                               | 14      |
| 4.2 Create a new gateway for a network                               | 17      |
| 4.3 Retrieve a specific gateway                                      | 13      |
| 4.4 Update a gateway                                                 | 17      |
| 4.5 Delete a specific gateway                                        | 13      |
| **FR5 Gestione Sensori**                                             | **83**  |
| 5.1 Retrieve all sensors of a gateway                                | 14      |
| 5.2 Create a new sensor for a gateway                                | 20      |
| 5.3 Retrieve a specific sensor                                       | 14      |
| 5.4 Update a sensor                                                  | 19      |
| 5.5 Delete a specific sensor                                         | 16      |
| **FR6 Gestione Misure**                                              | **118** |
| 6.1 Retrieve measurements for a set of sensors of a specific network | 12      |
| 6.2 Retrieve statistics for a set of sensors of a specific network   | 12      |
| 6.3 Retrieve outliers for a set of sensors of a specific network     | 12      |
| 6.4 Store measurements for a specific sensor                         | 25      |
| 6.5 Retrieve measurements for a specific sensor                      | 24      |
| 6.6 Retrieve statistics for a specific sensor                        | 17      |
| 6.7 Retrieve outliers for a specific sensor                          | 16      |

## Coverage white box

![Coverage table](./img/coverage.png)
