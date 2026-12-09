import { Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("restaurants")
export class Restaurants {
    @PrimaryGeneratedColumn()
    restaurant_id!: number;

    
}