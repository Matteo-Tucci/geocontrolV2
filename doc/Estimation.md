# Project Estimation

Date: 18/04/2025

Version: 1.0

# Estimation approach

Consider the GeoControl project as described in the swagger, assume that you are going to develop the project INDEPENDENT of the deadlines of the course, and from scratch

# Estimate by size

###

|                                                                                                         | Estimate |
| ------------------------------------------------------------------------------------------------------- | -------- |
| NC = Estimated number of classes to be developed                                                        |   8       |
| A = Estimated average size per class, in LOC                                                            |    400      |
| S = Estimated size of project, in LOC (= NC \* A)                                                       |      3200    |
| E = Estimated effort, in person hours (here use productivity 10 LOC per person hour)                    |    320 ph     |
| C = Estimated cost, in euro (here use 1 person hour cost = 30 euro)                                     |         9600€ |
| Estimated calendar time, in calendar weeks (Assume team of 4 people, 8 hours per day, 5 days per week ) |     2 weeks     |

# Estimate by product decomposition

###

| component name       | Estimated effort (person hours) |
| -------------------- | ------------------------------- |
| requirement document |       40 ph                     |
| design document      |       5 ph                      |
| code                 |       320 ph                    |
| unit tests           |       16 ph                     |
| api tests            |       16 ph                     |
| management documents |       8 ph                      |

# Estimate by activity decomposition

###

| Activity name | Estimated effort (person hours) |
| ------------- | ------------------------------- |
|**Planning**|   |
|gather requirements and produce docs|40 ph|
|schedule and allocate resources|4 ph|
|**Designing**||
|system design|4 ph|
|DB design|4 ph|
|**Developement**||
|frontend dev|160 ph|
|backend dev|160 ph|
|**Testing**||
|performance|4 ph|
|security|4 ph|
|acceptance|8 ph|
|API|4 ph|

###

![Gantt chart](./doc/img/gantt.PNG)

# Summary

Report here the results of the three estimation approaches. The estimates may differ. Discuss here the possible reasons for the difference

|                                    | Estimated effort | Estimated duration |
| ---------------------------------- | ---------------- | ------------------ |
| estimate by size|320 ph| 2 weeks|
| estimate by product decomposition|385 ph| 2.5 weeks|
| estimate by activity decomposition |372 ph|2.5 weeks

### Motivations
Le stime per decomposizione di prodotto e attività differiscono in maniera marginale, la più grande differenza la troviamo con la stima per scala del progetto, questo perchè la stima non tiene conto delle "attività di contorno"(todo aveva un nome in information system, mettilo) e restituisce una stima del solo effort di produzione.
