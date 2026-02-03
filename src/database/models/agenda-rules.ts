import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';
import { AddProperties } from '@/@types/AddPropertie';
import {
  AgendaOverwriteDays,
  AgendaOverwriteDaysAttributes,
} from './agenda-overwrite-days';
import { DayRule } from '@/@types/DayRule';
import { Agenda } from './agendas';

export type WeekDayRule = DayRule & {
  day_of_week: number;
};

export interface AgendaRulesAttributes {
  id: string;
  agenda_id: string;
  duration: number;
  timezone: string;
  week_day_rules: WeekDayRule[];
  max_days_antecedence: number | null;
  min_hours_antecedence: number | null;
  interval: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export type AgendaRulesPartialAttributes = Partial<AgendaRulesAttributes>;

export type AgendaRulesAttributesWithIncludes = AddProperties<
  AgendaRulesAttributes,
  { agendaOverwriteDays: AgendaOverwriteDaysAttributes[] }
>;

export type AgendaRulesAttributesWithAgenda = AddProperties<
  AgendaRulesAttributes,
  { agenda: Agenda }
>;

export interface AgendaRulesCreationAttributes
  extends Omit<AgendaRulesAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export interface AgendaRulesUpdateAttributes
  extends AgendaRulesCreationAttributes {}

@Table({
  tableName: 'AgendaRules',
})
export class AgendaRules extends Model<
  AgendaRulesAttributes,
  AgendaRulesCreationAttributes
> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @ForeignKey(() => Agenda)
  @Column({ allowNull: false, unique: true })
  agenda_id: string;

  @Column({ allowNull: false })
  duration: number;

  @Column({ allowNull: false })
  timezone: string;

  @Column({ allowNull: false, type: DataType.JSON })
  week_day_rules: WeekDayRule[];

  @Column
  max_days_antecedence?: number;

  @Column
  min_hours_antecedence?: number;

  @Column
  interval?: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  /******** Associations ********/

  @BelongsTo(() => Agenda)
  agenda: Agenda;

  @HasMany(() => AgendaOverwriteDays)
  agendaOverwriteDays: AgendaOverwriteDays[];
}
