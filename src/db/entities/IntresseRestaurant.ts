import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, Unique, type Relation } from "typeorm";
import { Gebruiker } from "./Gebruiker";
import { Restaurant } from "./Restaurant";

export type IntresseStatus = "wil_nog_heen" | "geweest";

@Entity("intresserestaurant")
@Unique(["gebruiker_id", "restaurant_id"])
export class IntresseRestaurant {
  @PrimaryGeneratedColumn()
  intresserestaurant_id!: number;

  @Column()
  gebruiker_id!: number;

  @ManyToOne(() => Gebruiker, (g) => g.intresses, { nullable: false, onDelete: "CASCADE" })
  @JoinColumn({ name: "gebruiker_id" })
  gebruiker!: Relation<Gebruiker>;

  @Column()
  restaurant_id!: number;

  @ManyToOne(() => Restaurant, (r) => r.intresses, { nullable: false, onDelete: "CASCADE" })
  @JoinColumn({ name: "restaurant_id" })
  restaurant!: Relation<Restaurant>;

  @Column({ type: "simple-enum", enum: ["wil_nog_heen", "geweest"] })
  status!: IntresseStatus;

  @Column({ type: "text", nullable: true })
  persoonlijke_notitie!: string | null;

  @CreateDateColumn()
  aangemaakt_op!: Date;

  @UpdateDateColumn()
  bijgewerkt_op!: Date;
}