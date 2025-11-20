import { Entity, Column, ManyToOne, JoinColumn, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { SensorDAO } from "@models/dao/SensorDAO";

@Entity("gateways")
export class GatewayDAO {
  @PrimaryGeneratedColumn() 
  idGateway: number;

  @Column({ nullable: false, unique: true}) 
  macAddress: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  description: string;
  
  @ManyToOne(() => NetworkDAO, (network) => network.gateways, {onDelete: "CASCADE", onUpdate: "CASCADE", cascade: true})
  @JoinColumn({ name: "code", referencedColumnName: "code" })
  code: string;

  @OneToMany(() => SensorDAO, (sensor) => sensor.gatewayMacAddress)
  sensors: SensorDAO[];
}