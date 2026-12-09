import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn , OneToMany, type Relation} from "typeorm";
import { Bezoek } from "./Bezoek";
import { IntresseRestaurant } from "./IntresseRestaurant";

@Entity("gebruikers")
export class Gebruiker {
    @PrimaryGeneratedColumn()
    gebruiker_id!: number;

    @Column({ type: "varchar", length: 100})
    naam!: string;

    @CreateDateColumn()
    aangemaakt_op!: Date;

    @UpdateDateColumn()
    bijgewerkt_op!: Date;

    @OneToMany(() => Bezoek, (b) => b.gebruiker)
    bezoeken!: Relation<Bezoek[]>;

    @OneToMany(() => IntresseRestaurant, (i) => i.gebruiker)
    intresses!: Relation<IntresseRestaurant[]>;

}