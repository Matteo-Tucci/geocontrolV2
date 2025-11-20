import { Entity, Column, ManyToOne, PrimaryGeneratedColumn, JoinColumn } from "typeorm";
import { SensorDAO } from "./SensorDAO";

@Entity("measurement")
export class MeasurementDAO {
  @PrimaryGeneratedColumn() 
  idMesure: number;

  @Column({ nullable: false })
  date: Date;
  
  @Column({type: 'decimal', nullable: false })
  value: number;

  @Column({ nullable: true })
  isOutlier: boolean;
  
  @ManyToOne(() => SensorDAO, (sensor) => sensor.measurements, {onDelete: "CASCADE", onUpdate: "CASCADE", cascade: true})
  @JoinColumn({ name: "sensorMacAddress", referencedColumnName: "macAddress" })
  sensorMacAddress: string;
}