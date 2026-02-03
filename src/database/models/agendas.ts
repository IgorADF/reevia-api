import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  ForeignKey,
  HasMany,
  HasOne,
  Model,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';
import { User, UserAttributes } from './user.model';
import { AgendaRules } from './agenda-rules';
import { AgendaSchedules } from './agenda-schedules';
import { AddProperties } from '@/@types/AddPropertie';

export interface AgendaAttributes {
  id: string;
  user_id: string;
  createdAt: Date;
  updatedAt: Date;
}

export type AgendaPartialAttributes = Partial<AgendaAttributes>;

export interface AgendaCreationAttributes
  extends Omit<AgendaAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export type AgendaAttributesWithUser = AddProperties<
  AgendaAttributes,
  { user: UserAttributes }
>;

export type AgendaAttributesWithRules = AddProperties<
  AgendaAttributes,
  { agendaRules: AgendaRules }
>;

@Table({
  tableName: 'Agendas',
})
export class Agenda extends Model<AgendaAttributes, AgendaCreationAttributes> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @ForeignKey(() => User)
  @Column({ allowNull: false, unique: true })
  user_id: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  /******** Associations ********/

  @BelongsTo(() => User)
  user: User;

  @HasOne(() => AgendaRules)
  agendaRules: AgendaRules;

  @HasMany(() => AgendaSchedules)
  agendaSchedules: AgendaSchedules;
}
