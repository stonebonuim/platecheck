import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, type Relation } from "typeorm";
import { Bezoek } from "./Bezoek";
import { IntresseRestaurant } from "./IntresseRestaurant";

@Entity("restaurants")
export class Restaurant {
    @PrimaryGeneratedColumn()
    restaurant_id!: number;

    @Column("varchar")
    naam!: string;

    @Column({ type: "text", nullable: true })
    notitie!: string | null;

    @Column({ type: "varchar", length: 100, nullable: true })
    stad!: string | null;

    @Column({ type: "varchar", length: 200, nullable: true })
    adres!: string | null;

    @CreateDateColumn()
    aangemaakt_op!: Date;

    @UpdateDateColumn()
    bijgewerkt_op!: Date;

    @OneToMany(() => Bezoek, (b) => b.restaurant)
    bezoeken!: Relation<Bezoek[]>;

    @OneToMany(() => IntresseRestaurant, (i) => i.restaurant)
    intresses!: Relation<IntresseRestaurant[]>;
    
}