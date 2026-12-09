import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, type Relation } from "typeorm";
import { Gebruiker } from "./Gebruiker";
import { Restaurant } from "./Restaurant";
import { Rating } from "./Rating";

@Entity("bezoeken")
export class Bezoek {
      
  @PrimaryGeneratedColumn()
  bezoek_id!: number;

  @Column()
  gebruiker_id!: number;

  @ManyToOne(() => Gebruiker, (g) => g.bezoeken, { nullable: false, onDelete: "CASCADE" })
  @JoinColumn({ name: "gebruiker_id" })
  gebruiker!: Relation<Gebruiker>;

  @Column()
  restaurant_id!: number;

  @ManyToOne(() => Restaurant, (r) => r.bezoeken, { nullable: false, onDelete: "CASCADE" })
  @JoinColumn({ name: "restaurant_id" })
  restaurant!: Relation<Restaurant>;

  @Column({ type: "date" })
  datum!: string;

  @Column({ type: "text", nullable: true })
  notitie!: string | null;

  @CreateDateColumn()
  aangemaakt_op!: Date;

  @UpdateDateColumn()
  bijgewerkt_op!: Date;

  @OneToOne(() => Rating, (r) => r.bezoek)
  rating!: Relation<Rating> | null;
}
