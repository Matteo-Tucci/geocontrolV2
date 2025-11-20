# Requirements Document - GeoControl

Date: 18/04/2025

Version: V1 - Descrizione di Geocontrol come descritto nello swagger

| Version number | Change |
| :------------: | :----: |
|       1.0      |        |

# Contents

- [Requirements Document - GeoControl](#requirements-document---geocontrol)
- [Contents](#contents)
- [Informal description](#informal-description)
- [Business model](#business-model)
- [Stakeholders](#stakeholders)
- [Context Diagram and interfaces](#context-diagram-and-interfaces)
  - [Context Diagram](#context-diagram)
  - [Interfaces](#interfaces)
- [Stories and personas](#stories-and-personas)
- [Functional and non functional requirements](#functional-and-non-functional-requirements)
  - [Functional Requirements](#functional-requirements)
  - [Non Functional Requirements](#non-functional-requirements)
- [Use case diagram and use cases](#use-case-diagram-and-use-cases)
  - [Use case diagram](#use-case-diagram)
  - [Use cases](#use-cases)
- [Glossary](#glossary)
- [System Design](#system-design)
- [Deployment Diagram](#deployment-diagram)

# Informal description

GeoControl è un sistema software progettato per monitorare variabili fisiche e ambientali in diversi contesti: dalle analisi idrogeologiche di aree montane alla sorveglianza di edifici storici, fino al controllo di parametri interni (come temperatura o illuminazione) in ambienti residenziali o lavorativi.

# Business Model

L’UNCEM, che ha commissionato e pagato per il progetto, ha il diritto di usare GeoControl illimitatamente e copre i costi di produzione iniziali. Sebbene il sistema sia stato commissionato dall’UNCEM non è stato richiesto l’uso esclusivo del software, consentendo la possibilità di poterlo vendere anche a enti pubblici e privati. Il servizio è disponibile tramite abbonamento annuale: il primo pagamento avviene a monte di un contratto, mentre i successivi rinnovi sono possibili in app. 

# Stakeholders

| Stakeholder name | Description |
| :--------------: | :---------: |
| Admin | Accesso a tutte le risorse, inclusa la gestione del network e degli utenti | 
| Operator | Gestione reti, sensori, gateway. Inserimento misure. Non ha accesso alla gestione utente |
| Viewer | Accesso dati in sola lettura (informazioni su network, gateway, sensori e misure) |
| Committente | Copre il costo dello sviluppo |
| Abbonato | Usufruisce del servizio a fronte di un abbonamento annuale |
| Competitor | Altre aziende che offrono soluzioni simili o alternative |
| Developer | Si occupa dello sviluppo del software |

# Context Diagram and interfaces

## Context Diagram

```plantuml
left to right direction

actor Admin
actor Operator
actor Viewer

rectangle "System" {
    usecase "GeoControl" as UC
}

Admin -- UC
Operator -- UC
Viewer -- UC

rectangle "Gateway" as Gt
rectangle "Sistema di pagamento" as Sp

UC -- Gt 
UC -- Sp
```

## Interfaces

|   Actor   | Logical Interface | Physical Interface |
| :-------: | :---------------: | :----------------: |
| Admin | GUI | PC |
| Operator | GUI | PC |
| Viewer | GUI | PC/Smartphone |
| Gateway | API | API Internet |
| Sistema di pagamento | API metodi di pagamento | Internet |

# Stories and personas

| Persona  | Description | 
| ----------------- |:-----------:|
| Persona 1 | uomo/donna, adulto, parte di un nucleo familiare, no figli, salario medio/alto |  
| Persona 2 | uomo/donna, giovane, single, no figli, stipendio nullo/basso |  
| Persona 3 | uomo/donna, adulto, single, con figli, stipendio alto e molte spese |
| Persona 4 | uomo/donna, adulto, parte di un nucleo familiare, con figli, stipendio medio   

## Stories

| Persona  | Description | Stories | 
| -----------------:|------ |:-----------:|
| Persona1 | Donna, 29, ingegnere civile, vive con il marito |  <ul><li>deve scrivere documentazione tecnica sullo stato degli edifici</li><li>deve filtrare e aggregare dati eterogeneie voluminosi</li><li>usa il nostro applicativo per avere una gestione automatica di dati e statistiche</li></ul>  |
| Persona2 | Uomo, 20, stagista, non ha spese |  <ul><li>deve visionare dati ed eseguire degli studi statistici sugli stessi</li><li>i suoi superiori vogliono tenere sotto controllo la sua attività e limitarne gli accessi</li><li>in quanto Viewer ha accesso a tutti i dati e strumenti statistici senza poter modificare il DB durante la formazione</li></ul> 
| Persona3 | Uomo, 51, manager, vive da solo con figli a carico | <ul><li>deve gestire gli utenti del suo dipartimento</li><li>tramite il ruolo di Admin può gestire utenti e rete del suo dipartimento</li></ul> 
| Persona4 | Uomo, 45, sistemista, vive con la sua famiglia |  <ul><li>deve gestire i dispositivi e la rete della sua azienda</li><li>tramite il ruolo di Operator può gestire il layout della rete e l'insieme di dispositivi da cui raccogliere dati</li></ul> 

# Functional and non functional requirements

## Functional Requirements

|  ID   | Description |
| :---: | :---------: |
|  **FR1**  | **Autenticazione**            |
|  1.1  | Log in            |
| 1.1.1 | Generazione Login Token  |
|1.2|Recupero password|
|**FR2**|**Gestione Utenti**|
|2.1|Creazione User (solo Admin)|
|2.2|Cancellazione User (solo Admin)|
|2.3|Modifica User (solo Admin)|
|2.4|Modifica ruolo di uno User (solo Admin)|
|2.5|Visualizzazione di tutti gli Users|
|2.6|Visualizzazione di uno User specifico|
|**FR3**|**Gestione della topologia**|
|3.1|Gestione della Network|
|3.1.1|Creazione di una nuova Network con NetworkCode univoco (solo Admin, Operator)|
|3.1.2|Aggiornamento una Network tramite NetworkCode (solo Admin, Operator)|
|3.1.3|Cancellazione di una Network tramite NetworkCode (solo Admin, Operator)|
|3.1.4|Visualizzazione di tutte le Network|
|3.1.5|Visualizzazione di una specifica Network via NetworkCode|
|3.2|Gestione Gateway|
|3.2.1|Creazione di un nuovo Gateway per una Network con un GatewayMAC univoco (solo Admin, Operator)|
|3.2.2|Cancellazione di un Gateway tramite GatewayMAC (solo Admin, Operator)|
|3.2.3|Aggiornamento di un Gateway tramite GatewayMAC (solo Admin, Operator)|
|3.2.4|Visualizzazione di tutti i Gateway di una Network tramite NetworkCode|
|3.2.5|Visualizzazione di un singolo Gateway caratterizzato da NetworkCode e GatewayMAC|
|3.3|Gestione Sensori|
|3.3.1|Creazione di un Sensore con un SensorMAC univoco, per un Gateway tramite un NetworkCode e GatewayMAC (solo Admin, Operator)|
|3.3.2|Aggiornamento di un Sensore tramite un NetworkCode, GatewayMAC e SensorMAC (solo Admin, Operator)|
|3.3.3|Cancellazione di un Sensore tramite un NetworkCode, GatewayMAC e SensorMAC (solo Admin, Operator)|
|3.3.4|Visualizzare uno specifico sensore secondo NetworkCode, GatewayMAC and SensorMAC|
|3.3.5|Visualizzazione di tutti i sensori di un Gateway tramite un NetworkCode e GatewayMAC |
|**FR4**|**Collezione e stoccaggio delle misurazioni**|
|4.1|Stoccaggio delle misurazioni di un sensore caratterizzato da NetworkCode, GatewayMAC, SensorMAC e con il relativo timestamp|
|4.2|Conversione del timestamp delle misurazioni deve attenersi al formato ISO8601 e usare il fuso orario del sensore|
|4.3|Visualizzazione delle misurazioni di un sensore caratterizzato da NetworkCode, GatewayMAC, SensorMAC|
|4.3.1|Timestamp delle misurazioni convertito al fuso orario dell'utente|
|4.4|Visualizzazione delle misurazioni di un sensore specifico caratterizzato da NetworkCode, GatewayMAC, SensorMAC|
|**FR5**|**Aggregazione e Analisi statistiche**|
|5.1|Calcolo di media e varianza su un certo periodo di tempo|
|5.2|Calcolo del limite superiore e inferiore|
|5.3|Calcolo delle statistiche per un certo gruppo di Sensori di una Network specifico secondo il NetworkCode|
|5.4|Calcolo degli outliers per un certo gruppo di Sensori di una Network specifico secondo il NetworkCode|
|5.5|Calcolo delle statistiche per un Sensore specifico, caratterizzato da NetworkCode, GatewayMAC, SensorMAC|
|5.6|Calcolo degli outlier per un Sensore specifico, caratterizzato da NetworkCode, GatewayMAC, SensorMAC|
|**FR6**|**Gestione pagamento**|
|6.1|Richiesta pagamento|
|6.2|Pagamento ricevuto|
|6.3|Gestione dati di pagamento|
|**FR7**|**Gestione errori**|
|7.1|Generazione messaggio e codice di errore|

## Non Functional Requirements

|   ID    | Type (efficiency, reliability, ..) | Description | Refers to |
| :-----: | :--------------------------------: | :---------: | :-------: |
|  NFR1   |       Dominio                        | L'Upper Threshold deve essere calcolato come: μ + 2σ            |        F5   |
|  NFR2   |  Dominio                                  | Il Lower Threshold deve essere calcolato come: μ - 2σ             | F5          |
|  NFR3   |     Usabilità                               |Il sistema deve essere facile da apprendere per i nuovi utenti (massimo 1 giorno per comprendere le funzionalità generali)             | F1-F5          |
|   NFR4  |    Usabilità                                |  L'interfaccia grafica deve essere intuitiva e facile da usare per gli utenti           |     F1-F6      |
| NFR4.1 |    Usabilità                                | I processi per Admin e Operator per la gestione di Network, Gateway e Sensori devono essere chiari, semplici ed efficienti (massimo 5 passaggi)            |  F3         |
| NFR4.2 |  Usabilità                                  |   	I Viewer devono poter cercare e recuperare misurazioni e statistiche in modo semplice ed efficiente (massimo 5 passaggi)          |    F4-F5       |
| NFR5 |      Correttezza                              |  Le entità fisiche devono essere rappresentate con corrispondenza 1:1 nel sistema software           |   F3        |
| NFR6 |   Efficienza                                 | Gli utenti devono poter recuperare misurazioni e statistiche rapidamente (meno di 15 secondi)            |   F4-F5        |
| NFR7 |     Efficienza                               |   Gli algoritmi per il calcolo delle statistiche devono essere efficienti (tempo massimo: 10 secondi per set di dati)          |   F5        |
| NFR8 |        Efficienza                            |  	Il sistema deve garantire la conservazione delle misurazioni dei sensori per un periodo fino a 10 anni           |    F4-F5       |
| NFR9 |     Affidabilità                               |  Le misurazioni fallite devono essere al massimo 6 per sensore all’anno           |   F4        |
| NFR10 |  Affidabilità                                  | Il sistema deve garantire l’integrità dei dati durante tutte le operazioni (cambi di topologia, salvataggio di nuove misurazioni, statistiche, recupero e trasmissione dati). Massimo 6 violazioni di integrità per sensore all’anno            |   F3-F5        |
| NFR11 |  Disponibilità                                  |   	Il tempo di inattività del sistema non deve superare i 10 minuti a settimana          |   F1-F6        |
| NFR12 |     Sicurezza                               |    Gli utenti del sistema devono poter eseguire solo le azioni consentite dal loro ruolo         |  F1-F6         |
| NFR13 |     Privacy                               |  I dati sensibili devono essere protetti in conformità con il GDPR           |   F4        |

# Use case diagram and use cases

## Use case diagram

```plantuml
left to right direction

' === ATTORI ===
actor "User" as user #black
actor "Viewer" as viewer #green
actor "Operator" as operator #blue
actor "Admin" as admin #red
actor "Gateway" as gateway

' === SISTEMA PRINCIPALE ===
rectangle "GeoControl System" {

  ' === Autenticazione ===
  usecase "1. Login" as UC1
  usecase "2. Password Recovery" as UC2

  ' === Gestione Utenti ===
  usecase "3. Recupero della Lista di tutti gli Utenti" as UC3

  ' === Gestione Reti ===
  package "Network Management" {
    usecase "4. Inserimento nuova Network" as UC4
    usecase "5. Aggiornamento Network" as UC5
    usecase "6. Cancellazione Network" as UC6
    usecase "7. Recupero Elenco di Network" as UC7
    usecase "8. Recupero di una specifica Network" as UC8
  }

  ' === Gestione Gateway ===
  package "Gateway Management" {
    usecase "9. Inserimento nuovo Gateway" as UC9
    usecase "10. Aggiornamento Gateway" as UC10
    usecase "11. Cancellazione Gateway" as UC11
    usecase "12. Recupero della lista di Gateways associati a una specifica Network" as UC12
    usecase "13. Recupero di uno specifico Gateway" as UC13
  }

  ' === Gestione Sensori ===
  package "Sensor Management" {
    usecase "14. Inserimento nuovo Sensore" as UC14
    usecase "15. Aggiornamento Sensore" as UC15
    usecase "16. Cancellazione Sensore" as UC16
    usecase "17. Recupero della lista di Sensori associati a uno specifico Gateway" as UC17
    usecase "18. Recupero di uno specifico Sensore" as UC18
  }

  ' === Gestione Misurazioni ===
  package "Measurements" {
    usecase "19. Raccolta e Archiviazione Misurazione" as UC19
    usecase "20. Recupero Misurazioni di un insieme di Sensori di una Network" as UC20
    usecase "21. Recupero Outliers di un insieme di Sensori di una Network" as UC21
    usecase "22. Recupero Statistiche di un insieme di Sensori di una Network" as UC22
  }
}

' === EREDITARIETÀ ATTORI ===
operator --|> user
viewer --|> user
admin --|> user

' === RELAZIONI ===
user -[#black]-> UC1
UC1 ..> UC2 : <<include>>

' === USERS MANAGEMENT ===
admin -[#red]-> UC3

' === NETWORK MANAGEMENT ===
admin -[#red]-> UC4
operator -[#blue]-> UC4
admin -[#red]-> UC5
operator -[#blue]-> UC5
admin -[#red]-> UC6
operator -[#blue]-> UC6
admin -[#red]-> UC7
operator -[#blue]-> UC7
admin -[#red]-> UC8
operator -[#blue]-> UC8

' === GATEWAY MANAGEMENT ===
admin -[#red]-> UC9
operator -[#blue]-> UC9
admin -[#red]-> UC10
operator -[#blue]-> UC10
admin -[#red]-> UC11
operator -[#blue]-> UC11
admin -[#red]-> UC12
operator -[#blue]-> UC12
admin -[#red]-> UC13
operator -[#blue]-> UC13

' === SENSOR MANAGEMENT ===
admin -[#red]-> UC14
operator -[#blue]-> UC14
admin -[#red]-> UC15
operator -[#blue]-> UC15
admin -[#red]-> UC16
operator -[#blue]-> UC16
admin -[#red]-> UC17
operator -[#blue]-> UC17
admin -[#red]-> UC18
operator -[#blue]-> UC18

' === MEASUREMENTS ===
gateway -[#gray]-> UC19
user -[#black]-> UC20
user -[#black]-> UC21
user -[#black]-> UC22

```

## Use cases

### Use case 1: "LOGIN"
| Actors Involved  | User (come Admin, Operator o Viewer) |
| :--------------: | :----------------------------------: |
|   Precondition   | L' User che vuole fare il Log In deve avere un account valido. |
|  Post condition  | L'User riceve l'Authentication Token che gli permetterà di effettuare le operazioni che gli sono permesse. |
| Nominal Scenario | 1. User inserisce le credenziali (username and password) nell'appostia pagina di login. <br> 2. Il sistema controlla la validità delle credenziali. <br> 3. Le credenziali sono valide, viene generato un token (per gestire l'autenticazione). <br> 4. Il token di autenticazione viene mandato all'User e verrà usato nelle prossime richieste. 5. User effettua il login nel sistema con il suo ruolo. |
|     Variants     | NO |
|    Exceptions    | Scenario 1.1, Scenario 1.2 |

|  Scenario 1.1  | Login con password errata |
| :------------: | :-----------------------: |
|  Precondition  | UC1 |
| Post condition | Ritorno di un messaggio di errore. |
|     Step#      | Description |
|       1        | User inserisce le credenziali (username and password) nell'appostia pagina di login. |
|       2        | Il sistema controlla la validità delle credenziali. |
|       3        | Il nome utente esiste, ma la password inserita non corrisponde a quella associata all'username. |
|       4        | Il sistema ritorna un messaggio di errore. |
|       5        | L'errore viene mostrato a schermo e viene chiesto all'User di provare di nuovo. |
|       6        | Se vuole cambiare password può procedere => UC2. |

|  Scenario 1.2  | Tentativo di Login, User non registrato |
| :------------: | :-------------------------------------: |
|  Precondition  | L'User che vuole effettuare il login non ha un account associato. |
| Post condition | Ritorno di un messaggio di errore. |
|     Step#      | Description |
|       1        | User inserisce le credenziali (username and password) nell'appostia pagina di login. |
|       2        | Il sistema controlla la validità delle credenziali. |
|       3        | Il nome utente non esiste nel sistema. |
|       4        | Il sistema ritorna un messaggio di errore. |
|       5        | L'errore viene mostrato a schermo e viene chiesto all'User di provare di nuovo. |


### Use Case 2: "PASSWORD RECOVERY"
| Actors Involved  | User (come Admin, Operator o Viewer) |
| :--------------: | :----------------------------------: |
|   Precondition   | L' User che vuole recuperare la password deve avere un account valido e sapere il proprio username. |
|  Post condition  | L'User imposterà la nuova password. |
| Nominal Scenario | 1. L'User chiede di reimpostare la password. <br> 2. Il sistema redirige l'User in una nuova pagina. <br> 3. L'User inserisce 2 volte la nuova password da associare all'account. <br> 4. Il sistema controlla che la password sia abbastanza solida. <br> 5. Le modifiche vengono salvate nel sistema. |
|     Variants     | NO |
|    Exceptions    | 1. La password può essere poco solida, verrà quindi chiesto all'User di inserirne un'altra (viene chiesto di ripetere lo step 3). |


### Use Case 3: "RECUPERO DELLA LISTA DI TUTTI GLI UTENTI"
| Actors Involved  | Admin |
| :--------------: | :-----------------------------------: |
|   Precondition   | Deve essere recuperata la lista di tutti gli utenti registrati. L'Admin deve essere autenticato. |
|  Post condition  | L'Admin recupera la lista di tutti gli utenti registrati nel sistema. |
| Nominal Scenario | 1. L'Admin va sulla pagina per gestire gli utenti. <br> 2. L'Admin seleziona la voce per recuperare la lista degli utenti registrati. <br> 3. L'Admin invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 4. La lista degli utenti viene inviata dal sistema. <br> 5. L'Admin visualizza la lista di tutti gli utenti registrati. |
|     Variants     | Allo step#2, invece che recuperare la lista, l'Admin può scegliere di effetuare una delle operazioni, tra inserimento di un nuovo utente, cancellazione di uno già esistente oppure modifica di uno già esistente. |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. L'User che effettua la richiesta non ha il permesso per effettuare l'operazione, verrà ritornato un messaggio di errore. |

|  Scenario 3.1  | Recupero di uno specifico Utente |
| :------------: | :-------------------------------------------: |
|  Precondition  | UC3, l'utente scelto deve esistere. |
| Post condition | UC3 |
|     Step#      |                Description               |
|       1        | L'Admin si reca nella pagina per la gestione degli utenti. |
|       2        | L'Admin inserisce l'identificatore dell'utente che vuole recuperare. |
|       3        | L'Admin invia la richiesta, a cui viene automaticamente attaccato il token di autenticazione. |
|       4        | Il sistema ritorna l'utente richiesto. |


### Use Case 4: "INSERIMENTO NUOVA NETWORK"
| Actors Involved  | User (come Admin o Operator) |
| :--------------: | :--------------------------: |
|   Precondition   | Ci sono più gateway da unire logicamente sotto un unico Network, questo deve rispecchiare una necessità reale. |
|  Post condition  | Il Network sarà aggiunto e a lui collegati i relativi Gateways. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User inserisce i dati relativi al nuovo Network da creare. <br> 3. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 4. Il sistema controlla che i dati inseriti siano validi. <br> 5. Le modifiche vengono salvate nel sistema e viene restituito un messaggio con lo status code appropiato. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. I dati inseriti dall'utente non sono validi, verrà ritornato un messaggio di errore. <br> 3. L'User che effettua la richiesta non ha il permesso per effettuare l'operazione, verrà ritornato un messaggio di errore. |


### Use Case 5: "AGGIORNAMENTO NETWORK"
| Actors Involved  | User (come Admin o Operator) |
| :--------------: | :--------------------------: |
|   Precondition   | La controparte reale/fisica di un Network ha subito cambiamenti e ciò deve essere riportato nel sistema. La Network deve esistere. |
|  Post condition  | Il Network ed i suoi dati saranno aggiornati. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User inserisce i dati relativi al Network da modificare (networkCode). <br> 3. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 4. Il sistema controlla che i dati inseriti siano validi. <br> 5. Le modifiche vengono salvate nel sistema e viene restituito un messaggio con lo status code appropiato. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. I dati inseriti dall'utente non sono validi, verrà ritornato un messaggio di errore. <br> 3. Nessuna Network è stata trovata per il networkCode inserito dall'utente, verrà ritornato un messaggio di errore. <br> 4. L'User che effettua la richiesta non ha il permesso per effettuare l'operazione, verrà ritornato un messaggio di errore. |


### Use Case 6: "CANCELLAZIONE NETWORK"
| Actors Involved  | User (come Admin o Operator) |
| :--------------: | :--------------------------: |
|   Precondition   | Un Network deve essere eliminato perché non più utile. Il Network deve esistere. |
|  Post condition  | Il Network ed i suoi dati saranno eliminati. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User seleziona il Network da eliminare (attraverso il networkCode) <br> 3. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 4. Le modifiche vengono salvate nel sistema e viene restituito un messaggio con lo status code appropiato. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. I dati inseriti dall'utente non sono validi, verrà ritornato un messaggio di errore. <br> 3. Nessuna Network è stata trovata per il networkCode inserito dall'utente, verrà ritornato un messaggio di errore. <br> 4. L'User che effettua la richiesta non ha il permesso per effettuare l'operazione, verrà ritornato un messaggio di errore. |


### Use Case 7: "RECUPERO ELENCO DI NETWORK"
| Actors Involved  | User (come Admin, Operator o Viewer) |
| :--------------: | :----------------------------------: |
|   Precondition   | Deve essere recuperata la lista dei Network esistenti. |
|  Post condition  | L'User recupera i dati relativi a tutti Network. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User seleziona la voce per recuperare i dati di tutti i Network <br> 3. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 4. Le informazioni relative ai Newtork vengono inviate dal sistema. <br> 5. L'User visualizza i dati relativi a tutti i Network. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. |


### Use Case 8: "RECUPERO DI UNA SPECIFICA NETWORK"
| Actors Involved  | User (come Admin, Operator o Viewer) |
| :--------------: | :----------------------------------: |
|   Precondition   | Devono essere recuperate le info riguardanti ad un Network, che deve esistere. |
|  Post condition  | L'User recupera i dati relativi al Network specificato. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User seleziona la voce per recuperare i dati di un singolo Network. <br> 3. L'User inserisce l'identificatore del Network da recuperare (networkCode). <br> 4. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 5. Le informazioni relative al Newtork specificato vengono inviate dal sistema. <br> 5. L'User visualizza i dati relativi al Network. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. L'identificatore del Network inserito non esiste, verrà ritornato un messaggio di errore. |


### Use Case 9: "INSERIMENTO NUOVO GATEWAY"
| Actors Involved  | User (come Admin o Operator) |
| :--------------: | :--------------------------: |
|   Precondition   | A livello fisico è stato aggiunto un nuovo Gateway per la ricezione ed invio dei dati, questo cambiamento deve essere riportato sul sistema. La Network in cui verrà inserito deve esistere. |
|  Post condition  | Il Gateway sarà aggiunto e a lui collegati i relativi Sensori. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User inserisce i dati relativi al nuovo Gateway da creare e il networkCode della Network in cui verrà inserito. <br> 3. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 4. Il sistema controlla che i dati inseriti siano validi. <br> 5. Le modifiche vengono salvate nel sistema e viene restituito un messaggio con lo status code appropiato. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. I dati inseriti dall'utente non sono validi, verrà ritornato un messaggio di errore. <br> 3. Nessuna Network è stata trovata per il networkCode inserito dall'utente, verrà ritornato un messaggio di errore. <br> 4. L'User che effettua la richiesta non ha il permesso per effettuare l'operazione, verrà ritornato un messaggio di errore. |


### Use Case 10: "AGGIORNAMENTO GATEWAY"
| Actors Involved  | User (come Admin o Operator) |
| :--------------: | :--------------------------: |
|   Precondition   | La controparte reale/fisica di un Gateway ha subito cambiamenti, per esempio un nuovo sensore è stato aggiunto o un sensore è stato rimosso. Ciò deve essere riportato sul sistema. Il Gateway e la Network a cui appartiene devono esistere. |
|  Post condition  | Il Gateway ed i suoi dati saranno aggiornati. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User modifica i dati relativi al Gateway da modificare e inserice il networkCode della Network a cui appartiene. <br> 3. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 4. Il sistema controlla che i dati inseriti siano validi. <br> 5. Le modifiche vengono salvate nel sistema e viene restituito un messaggio con lo status code appropiato. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. I dati inseriti dall'utente non sono validi, verrà ritornato un messaggio di errore. <br> 3. Nessuna Network è stata trovata per il networkCode inserito dall'utente, verrà ritornato un messaggio di errore. <br> 4. Nessun Gateway è stata trovato per il gatewayCode inserito dall'utente, verrà ritornato un messaggio di errore. <br> 5. L'User che effettua la richiesta non ha il permesso per effettuare l'operazione, verrà ritornato un messaggio di errore. |


### Use Case 11: "CANCELLAZIONE GATEWAY"
| Actors Involved  | User (come Admin o Operator) |
| :--------------: | :--------------------------: |
|   Precondition   | Un gateway fisico è stato rimosso poiché non più utile ai fini della raccolta dati. Il Gateway e la Network a cui appartiene devono esistere. |
|  Post condition  | Il Gateway ed i suoi dati saranno eliminati. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User seleziona il Gateway da eliminare e la Network a cui appartiene. <br> 3. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 5. Le modifiche vengono salvate nel sistema e viene restituito un messaggio con lo status code appropiato. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. I dati inseriti dall'utente non sono validi, verrà ritornato un messaggio di errore. <br> 3. Nessuna Network è stata trovata per il networkCode inserito dall'utente, verrà ritornato un messaggio di errore. <br> 4. Nessun Gateway è stata trovato per il gatewayCode inserito dall'utente, verrà ritornato un messaggio di errore. <br> 5. L'User che effettua la richiesta non ha il permesso per effettuare l'operazione, verrà ritornato un messaggio di errore. |


### Use Case 12: "RECUPERO DELLA LISTA DI GATEWAYS ASSOCIATI A UNA SPECIFICA NETWORK"
| Actors Involved  | User (come Admin, Operator o Viewer ) |
| :--------------: | :-----------------------------------: |
|   Precondition   | Deve essere recuperata la lista dei Gateway relativi ad un Network esistente. |
|  Post condition  | L'User recupera i dati relativi ai Gateway del Network specificato. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User seleziona la voce per recuperare la lista di Gateway relativi ad un Newtork. <br> 3. L'User inserisce il Network di cui vuole recuperare la lista di Gateways. <br> 4. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 5. La lista di Gateway viene inviate dal sistema. <br> 6. L'User visualizza la lista di Gateway. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. L'identificatore del Network non esiste, verrà ritornato un messaggio di errore. |


### Use Case 13: "RECUPERO DI UNO SPECIFICO GATEWAY"
| Actors Involved  | User (come Admin, Operator o Viewer ) |
| :--------------: | :-----------------------------------: |
|   Precondition   | Devono essere recuperate le info riguardanti ad un Gateway, che deve esistere, di una Network che deve esistere. |
|  Post condition  | L'User recupera i dati relativi al Gateway specificato. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User seleziona la voce per recuperare i dati di un singolo Gateway. <br> 3. L'User inserisce l'identificatore del Gateway (gatewayMac) da recuperare e 'identificatore del Network (networkCode) a cui appartiene. <br> 4. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 5. Le informazioni relative al Gateway specificato vengono inviate dal sistema. <br> 5. L'User visualizza i dati relativi al Gateway. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. L'identificatore del Network non esiste, verrà ritornato un messaggio di errore. <br> 3. L'identificatore del Gateway non esiste, verrà ritornato un messaggio di errore. |


### Use Case 14: "INSERIMENTO NUOVO SENSORE"
| Actors Involved  | User (come Admin o Operator) |
| :--------------: | :--------------------------: |
|   Precondition   | A livello fisico è stato aggiunto un nuovo Sensore per la raccolta dei dati, questo cambiamento deve essere riportato sul sistema. Il Gateway e la Network a cui appartiene deve esistere. |
|  Post condition  | Il Sensore sarà aggiunto al sistema, collegato al relativo Gateway. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User inserisce i dati relativi al nuovo Sensore da creare, insieme con l' identificatore del Gateway (gatewayMac) e della Network (networkCode) a cui appartiene. <br> 3. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 4. Il sistema controlla che i dati inseriti siano validi. <br> 5. Le modifiche vengono salvate nel sistema e viene restituito un messaggio con lo status code appropiato. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. L'identificatore del Gateway non esiste, verrà ritornato un messaggio di errore. <br> 3. L'identificatore del Network non esiste, verrà ritornato un messaggio di errore. <br> 4. L'User che effettua la richiesta non ha il permesso per effettuare l'operazione, verrà ritornato un messaggio di errore. |


### Use Case 15: "AGGIORNAMENTO SENSORE"
| Actors Involved  | User (come Admin o Operator) |
| :--------------: | :--------------------------: |
|   Precondition   | La controparte reale/fisica di un Sensor ha subito cambiamenti, per esempio è stato associato ad un nuovo Gateway. Ciò deve essere riportato sulla controparte nel sistema. Il Gateway e la Network a cui appartiene deve esistere. |
|  Post condition  | Il Sensor ed i suoi dati saranno aggiornati. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User seleziona il Sensore da modificare. <br> 3. L'User modifica i dati relativi al sensore da modificare e inserisce l' identificatore del Gateway (gatewayMac) e della Network (networkCode) a cui appartiene. <br> 4. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 5. Il sistema controlla che i dati inseriti siano validi <br> 6. Le modifiche vengono salvate nel sistema e viene restituito un messaggio con lo status code appropiato. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. L'identificatore del Gateway non esiste, verrà ritornato un messaggio di errore. <br> 3. L'identificatore del Network non esiste, verrà ritornato un messaggio di errore. <br> 4. L'User che effettua la richiesta non ha il permesso per effettuare l'operazione, verrà ritornato un messaggio di errore. |


### Use Case 16: "CANCELLAZIONE SENSORE"
| Actors Involved  | User (come Admin o Operator) |
| :--------------: | :--------------------------: |
|   Precondition   | Un Sensor fisico è stato rimosso poiché non più utile ai fini della raccolta dati. Il Sensore deve esistere. Il Network e il Gateway a cui appartiene deve esistere. |
|  Post condition  | Il Sensor ed i suoi dati saranno eliminati. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User inserisce il Sensor da eliminare, il Gateway e la Network a cui appartiene. <br> 3. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 4. Le modifiche vengono salvate nel sistema e viene restituito un messaggio con lo status code appropiato. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. I dati inseriti dall'utente non sono validi, verrà ritornato un messaggio di errore. <br> 3. Nessuna Network è stata trovata per il networkCode inserito dall'utente, verrà ritornato un messaggio di errore. <br> 4. Nessun Gateway è stata trovato per il gatewayCode inserito dall'utente, verrà ritornato un messaggio di errore. <br> 5. Nessun Sensore è stato trovato per il SensorMac inserito da utente, verrà ritornato un messaggio di errore. <br> 6. L'User che effettua la richiesta non ha il permesso per effettuare l'operazione, verrà ritornato un messaggio di errore. |


### Use Case 17: "RECUPERO DELLA LISTA DI SENSORI ASSOCIATI A UNO SPECIFICO GATEWAY"
| Actors Involved  | User (come Admin, Operator o Viewer ) |
| :--------------: | :-----------------------------------: |
|   Precondition   | Deve essere recuperata la lista dei Sensors relativi ad un Gateway esistente. |
|  Post condition  | L'User recupera i dati relativi al Sensore del Gateway specificato. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User seleziona la voce per recuperare la lista di Sensori relativi ad un Gateway. <br> 3. L'User inserisce l'identifcatore del Gateway (gatewayMac), e del Netowrk (networkCode) a cui appartiene, per il quale vuole recuperare la lista di Sensori. <br> 4. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 5. La lista di Sensor viene inviate dal sistema. <br> 6. L'User visualizza la lista di Sensori associati al Gateway. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. L'identificatore del Network non esiste, verrà ritornato un messaggio di errore. <br> 3. L'identificatore del Gateway non esiste, verrà ritornato un messaggio di errore. |


### Use Case 18: "RECUPERO DI UNO SPECIFICO SENSORE"
| Actors Involved  | User (come Admin, Operator o Viewer) |
| :--------------: | :----------------------------------: |
|   Precondition   | Devono essere recuperati i dati relativi ad un Sensore specifico, che appartiene a un Gateway e a una Network, che devono esistere. |
|  Post condition  | L'User recupera i dati relativi al Sensore specificato. |
| Nominal Scenario | 1. L'User va sulla pagina per gestire la topologia. <br> 2. L'User seleziona la voce per recuperare uno specifico Sensore. <br> 3. L'User inserisce l'identificatore del Gateway (gatewayMac), l'identificatore del Netowrk (networkCode), e l'identificatore del Sensore (sensorMac) per cui vuole recuperare le informazioni. <br> 4. L'User invia la richiesta a cui automaticamente viene associato il token di autenticazione. <br> 5. I dati relativi al Sensor vengono inviati dal sistema. <br> 6. L'User visualizza le info relative al Sensor. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete potrebbe far fallire la richiesta, verrà ritornato un messaggio di errore. <br> 2. L'identificatore del Network non esiste, verrà ritornato un messaggio di errore. <br> 3. L'identificatore del Gateway non esiste, verrà ritornato un messaggio di errore. <br> 4. L'identificatore del Sensor non esiste, verrà ritornato un messaggio di errore. |


### Use Case 19: "RACCOLTA E ARCHIVIAZIONE MISURAZIONE"
| Actors Involved  | Gateway, Sensor |
| :--------------: | :-------------: |
|   Precondition   | Il Sensore responsabile della singola misurazione è funzionante ed è correttamente associato ad un Gateway, che deve a sua volta essere funzionante e connesso correttamente alla rete. |
|  Post condition  | La nuova misurazione è correttamente aggiunta nel Database. |
| Nominal Scenario | 1. Il Sensore misura la quantità fisica di cui è responsabile. <br> 2. Il Sensore invia il valore misurato con un timestamp relativo all'esatto momento della misurazione al Gateway a cui è collegato. <br> 3. Il Gateway effettua la conversione digitale della misurazione ed invia i dati al sistema. <br> 4. Il sistema converte il timestamp in UTC e registra la misura, associandola al corretto Sensore ed al corretto Gateway. |
|     Variants     | NO |
|    Exceptions    | 1. Un errore dovuto alla rete può far fallire l'invio del dato dal Gateway al Sistema, verrà ritornato un messaggio di errore. <br> 2. Un errore dovuto al Sensore potrebbe prevenire l'effettuamento della misurazione (e quindi il dato non viene mandato al Gateway, né al Sistema). <br> 3. Un errore dovuto al Gateway potrebbe prevenire l'invio dei dati al sistema. |


### Use Case 20: "RECUPERO MISURAZIONI DI UN INSIEME DI SENSORI DI UNA NETWORK"
| Actors Involved  | User (come Admin, Operator o Viewer) |
| :--------------: | :----------------------------------: |
|   Precondition   | Nel sistema esistono delle misurazioni valide, che l'User vuole recuperare. Lo User deve essere autenticato. La Network scelta deve esistere. |
|  Post condition  | Le misurazioni sono recuperate e mostrate all'User. |
| Nominal Scenario | 1. L'User si reca nella pagina per il recupero delle misurazioni. <br> 2. L'User inserisce l'identificatore del Network (networkCode) per cui recuperare le misure. <br> 3. L'utente invia la richiesta, a cui viene automaticamente attaccato il token di autenticazione. <br> 4. Il sistema ritorna la lista di misurazioni relative alla Network inserita. |
|     Variants     | Scenario 18.1 |
|    Exceptions    | 1. Un errore dovuto alla rete può far fallire il recupero del dato, verrà ritornato un messaggio di errore. <br> 2. L'identificatore del Network non esiste, verrà ritornato un messaggio di errore. |

| Scenario 20.1  | Recupero Misurazioni di uno specifico sensore |
| :------------: | :--------------------------------------: |
|  Precondition  | UC18, il Sensore scelto deve esistere. |
| Post condition | UC18 |
|     Step#      |                Description               |
|       1        | L'User si reca nella pagina per il recupero delle misurazioni. |
|       2        | L'User inserisce l'identificatore del Network, l'identificatore del Gateway e l'identificatore dello spcefico Sensor per cui recuperare le misure. |
|       3        | L'User invia la richiesta, a cui viene automaticamente attaccato il token di autenticazione. |
|       4        | Il sistema ritorna la lista di misurazioni relative allo specifico sensore richiesto. |


### Use Case 21: "RECUPERO OUTLIERS DI UN INSIEME DI SENSORI DI UNA NETWORK"
| Actors Involved  | User (come Admin, Operator o Viewer) |
| :--------------: | :----------------------------------: |
|   Precondition   | Nel sistema esistono degli outliers, che l'User vuole recuperare. Lo User deve essere autenticato. La Network scelta deve esistere. |
|  Post condition  | Gli outliers sono recuperati e mostrati all'User. |
| Nominal Scenario | 1. L'User si reca nella pagina per il recupero degli outliers. <br> 2. L'User inserisce l'identificatore del Network (networkCode) relativo ai sensori per cui vuole recuperare gli outliers. <br> 3. L'utente invia la richiesta, a cui viene automaticamente attaccato il token di autenticazione. <br> 4. Il sistema ritorna tutti gli outliers relativi al Network specificato. |
|     Variants     | Scenario 19.1 |
|    Exceptions    | 1. Un errore dovuto alla rete può far fallire il recupero del dato, verrà ritornato un messaggio di errore. <br> 2. L'identificatore del Network non esiste, verrà ritornato un messaggio di errore. |

|  Scenario 21.1 | Recupero Outliers di uno specifico sensore |
| :------------: | :----------------------------------------: |
|  Precondition  | UC19, il Sensore scelto deve esistere. |
| Post condition | UC19 |
|     Step#      |                Description               |
|       1        | L'User si reca nella pagina per il recupero degli outliers. |
|       2        | L'User inserisce l'identificatore del Network, l'identificatore del Gateway e l'identificatore dello specifico Sensor per cui vuole recuperare gli outliers. |
|       3        | L'User invia la richiesta, a cui viene automaticamente attaccato il token di autenticazione. |
|       4        | Il sistema ritorna l'insieme di outlier relativi al sensore specificato. |


### Use Case 22: "RECUPERO STATISTICHE DI UN INSIEME DI SENSORI DI UNA NETWORK"
| Actors Involved  | User (come Admin, Operator o Viewer) |
| :--------------: | :----------------------------------: |
|   Precondition   | Nel sistema esistono delle statistiche, che l'User vuole recuperare. Lo User deve essere autenticato. La Network scelta deve esistere. |
|  Post condition  | Le statistiche sono recuperate e mostrate all'User. |
| Nominal Scenario | 1. L'User si reca nella pagina per il recupero delle statistiche. <br> 2. L'User inserisce l'identificatore del Network (networkCode) relativo ai sensori per cui vuole recuperare le statistiche. <br> 3. L'utente invia la richiesta, a cui viene automaticamente attaccato il token di autenticazione. <br> 4. Il sistema ritorna tutte le statistiche relative ai sensori del Network specificato. |
|     Variants     | Scenario 22.1 |
|    Exceptions    | 1. Un errore dovuto alla rete può far fallire il recupero del dato, verrà ritornato un messaggio di errore. <br> 2. L'identificatore del Network non esiste, verrà ritornato un messaggio di errore. |

|  Scenario 22.1 | Recupero Statistiche di uno specifico sensore |
| :------------: | :-------------------------------------------: |
|  Precondition  | UC20, il Sensore scelto deve esistere. |
| Post condition | UC20 |
|     Step#      |                Description               |
|       1        | L'User si reca nella pagina per il recupero delle statistiche. |
|       2        | L'User inserisce l'identificatore del Network, l'identificatore del Gateway e l'identificatore dello specifico Sensor per cui vuole recuperare le statistiche. |
|       3        | L'User invia la richiesta, a cui viene automaticamente attaccato il token di autenticazione. |
|       4        | Il sistema ritorna l'insieme delle statistiche relative al sensore specificato. |


# Glossary

- **GeoControl**: sistema software progettato per monitorare le variabili e i cambiamenti fisici e ambientali in diversi contesti, come analisi idrogeologiche in aree montuose, monitoraggio di edifici storici, o anche il controllo di parametri interni come temperatura e luminosità in ambienti residenziali o lavorativi.

- **Network**: gruppo logico che contiene più gateway, identificato da un codice alfanumerico univoco e serve ad organizzare e gestire i dispositivi.

- **NetworkCode**: codice alfanumerico univoco che identifica una network. Utilizzato per distinguere e gestire le varie reti nel sistema GeoControl.

- **Gateway**: dispositivo fisico dotato di interfaccia di rete, identificato in modo univoco dal suo indirizzo MAC. Si connette ad uno o più sensori tramite interfacce seriali, da cui riceve misurazioni e timestamp. Si occupa della conversione digitale dei dati provenienti dai sensori e li trasmette alla network.

- **GatewayMac**: indirizzo MAC univoco del gateway, utilizzato per identificarlo all’interno del sistema.

- **Sensore**: dispositivo fisico che effettua una misurazione di una quantità fisica (temperatura, inclinazione, …) ogni 10 minuti. Non è dotato di una sua interfaccia di rete ma è identificato in maniera univoca dal suo indirizzo MAC, comunicando esclusivamente con il suo gateway di riferimento, a cui invia, tramite connessione seriale, misurazioni e timestamp.

- **SensorMac**: indirizzo MAC univoco del sensore, utilizzato per identificarlo nel sistema.

- **Misurazione**: dato numerico rilevato dal sensore, associato ad un timestamp (data e ora esatta del rilevamento).

- **Timestamp**: rappresentazione della data e dell’ora in formato ISO 8601. I sensori inviano il timestamp nel loro fuso orario locale, che il sistema converte poi in UTC per standardizzare le registrazioni.

- **ISO 8601**: standard internazionale per la rappresentazione di date e orari.

- **UTC (Coordinated Universal Time)**: fuso orario di riferimento.

---

### Autenticazione

- **Autenticazione**: meccanismo di login che prevede uno username ed una password per accedere al sistema e che poi assegna un token per le richieste successive.

- **Token**: stringa univoca e temporanea generata dal sistema dopo l’autenticazione, che consente all’utente di effettuare richieste successive in modo sicuro, senza dover reinserire le credenziali.

---

### Livelli Utente

- **Admin**: utente che ha accesso a tutte le funzionalità, inclusa la gestione utenti e la gestione della rete.

- **Operator**: utente che gestisce network, gateway, sensori e inserisce le misurazioni, ma non ha accesso alle funzionalità legate alla gestione degli utenti.

- **Viewer**: utente che può solo consultare i dati.

---

### Calcoli e Analisi Statistiche

- **Media (μ)**: valore medio delle misurazioni.

- **Varianza (σ²)**: rappresenta la dispersione delle misurazioni rispetto alla media.

- **Outlier**: misurazione che supera la *upper threshold* o si trova sotto la *lower threshold*, e perciò considerata anomala.

- **Upper Threshold**: soglia superiore che non può essere superata dalle misurazioni, calcolata come **μ + 2σ**.

- **Lower Threshold**: soglia inferiore che non può essere superata dalle misurazioni, calcolata come **μ - 2σ**.

```plantuml
skinparam linetype ortho

' ==== CLASSI DISPOSITIVI ====
class Network {
    -code: string
    -name: string
    -description: string
}
note left of Network : Gruppo logico che contiene i gateway

class Gateway {
    -macAddress: string
    -name: string
    -description: string
}
note left of Gateway : Ogni gateway gestisce uno o più sensori tramite interfacce seriali

class Sensore {
    -macAddress: string
    -name: string
    -description: string
    -unit: string
    -variable: string
}

' ==== DATI E ANALISI ====
class Misurazione {
    -value: float
    -createdAt: DateTime
    -isOutlier: boolean
}
note right of Misurazione
Il campo createdAt contiene un timestamp in formato ISO 8601, memorizzato in UTC.
Ricevuto in locale (es. +01:00), convertito in UTC.

Esempio ricevuto: 2025-02-18T17:00:00+01:00  
Memorizzato come: 2025-02-18T16:00:00Z
end note

class Statistica {
    -mean: float
    -variance: float
    -upperThreshold: float
    -lowerThreshold: float
}

' ==== UTENTI ====
class User {
    -username: string
    -password: string
}

class Admin
class Operator
class Viewer


' ==== RELAZIONI ====
Network "1" o-- "1..*" Gateway : contiene
Gateway "1" -- "1..*" Sensore : contiene
Sensore "1" -- "0..*" Misurazione : effettua
Misurazione "1..*" -- "1..*" Statistica : viene calcolata
User "0..*" -- "0..*" Misurazione : visualizza
User "0..*" -- "0..*" Statistica : consulta
Operator "1" -- "1..*" Network : amministra
Admin "1" -- "1..*" Network : amministra

User <|-- Admin
User <|-- Operator
User <|-- Viewer
```

# System Design

```plantuml
class Applicazione {
Login()
--
gestioneUtenti()
--
gestioneNetwork()
--
gestioneEccezioni()
--
computeStats()
--

}

class Database {
storeMesures()
--
postMesures()
}

Applicazione -- Database

```

### Descrizione: 
L'Applicazione corrisponde al software su un webserver e gestisce Login e richieste da parte dell'utente. Il webserver comunica col Database, che si occupa solamente della lettura/scrittura delle misurazioni che arrivano dall'esterno (dai Gateway).

# Deployment Diagram

```plantuml
node GeoControl_server as GS {
database database
}

node Server_Circuito_Pagamento as PC

node Gateway {
component Sensore
}


artifact API

artifact Logica_backend as BL

artifact Applicazione

API ..> PC : <<deploy>>
BL ..> GS : <<deploy>>
GS -- Gateway : internet
GS -- PC : internet
```

### Descrizione:
Il GeoControl server include il DataBase, con il quale l'utente non comunica direttamente; la logica di backend con le funzionalità già descritte nel System Design è distribuita sul webserver a cui fa anche capo il DB. I Gateway si interfacciano con il sistema centrale e il Database per stoccare le proprie misure, già opportunamente convertite nei formati corretti. Il Circuito di Pagamento consente all'utente di rinnovare l'abbonamento al servizio direttamente dall'applicazione tramite le API apposite esposte dal servizio stesso.