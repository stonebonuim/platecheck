import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

@Entity("gebruikers")
export class Gebruikers {
    @PrimaryGeneratedColumn()
    gebruiker_id!: number;

    @Column({ type: "varchar", length: 100})
    naam!: string;

    @CreateDateColumn()
    aangemaakt_op!: Date;

    @UpdateDateColumn()
    bijgewerkt_op!: Date;

}