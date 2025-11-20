import { Entity, Column, OneToMany, ManyToOne, PrimaryGeneratedColumn, JoinColumn } from "typeorm";
import { GatewayDAO } from "./GatewayDAO";
import { MeasurementDAO } from "./MeasurementDAO";

@Entity("sensors")  // nome della tabella
export class SensorDAO {
  @PrimaryGeneratedColumn()
  idSensor: number;
  
  @Column({ nullable: false, unique: true})
  macAddress: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  variable: string;

  @Column({ nullable: true })
  unit: string;

  @ManyToOne(() => GatewayDAO, (gateway) => gateway.sensors, {onDelete: "CASCADE", onUpdate: "CASCADE", cascade: true})
  @JoinColumn({ name: "gatewayMacAddress", referencedColumnName: "macAddress" })
  gatewayMacAddress: string;

  @OneToMany(() => MeasurementDAO, (measurement) => measurement.sensorMacAddress)
  measurements: MeasurementDAO[];
}
