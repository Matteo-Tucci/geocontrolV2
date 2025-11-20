import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { GatewayDAO } from "@models/dao/GatewayDAO";

@Entity("networks")
export class NetworkDAO {
    @PrimaryGeneratedColumn()
    idNetwork: number;

    @Column({ nullable: false, unique: true })
    code: string

    @Column({ nullable: true })
    name: string

    @Column({ nullable: true })
    description: string

    @OneToMany(() => GatewayDAO, (gateway) => gateway.code)
    gateways: GatewayDAO[]
}