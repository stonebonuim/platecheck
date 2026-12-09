import {Entity, PrimaryGeneratedColumn, ManyToOne} from "typeorm";
import {Gebruikers} from "./Gebruikers";

@Entity("bezoeken")
export class Bezoeken {
    @PrimaryGeneratedColumn()
    bezoek_id!: number;

    @ManyToOne(() => Gebruikers, gebruiker => gebruiker.gebruiker_id)
    gebruiker_id!: Gebruikers;

    
}