import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, Check, type Relation } from "typeorm";
import { Bezoek } from "./Bezoek";

@Entity("ratings")
@Check(`"score" BETWEEN 1 AND 5`)
export class Rating {
  @PrimaryGeneratedColumn()
  rating_id!: number;

  @Column()
  bezoek_id!: number;

  @OneToOne(() => Bezoek, (b) => b.rating, { nullable: false, onDelete: "CASCADE" })
  @JoinColumn({ name: "bezoek_id" })
  bezoek!: Relation<Bezoek>;

  @Column({ type: "integer" })
  score!: number;

  @Column({ type: "varchar", length: 120, nullable: true })
  titel!: string | null;

  @Column({ type: "text", nullable: true })
  beschrijving!: string | null;

  @CreateDateColumn()
  aangemaakt_op!: Date;

  @UpdateDateColumn()
  bijgewerkt_op!: Date;
}