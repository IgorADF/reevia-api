import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  ForeignKey,
  Model,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';
import { AgendaRules } from './agenda-rules';
import { DateTime } from 'luxon';
import { FieldValidation } from './errors/FieldValidation';

export interface AgendaOverwriteDaysAttributes {
  id: string;
  agenda_rule_id: string;
  day: string;
  is_available: boolean;
  first_period_start?: string;
  first_period_end?: string;
  has_second_period: boolean;
  second_period_start?: string;
  second_period_end?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type AgendaOverwriteDaysPartialAttributes =
  Partial<AgendaOverwriteDaysAttributes>;

export interface AgendaOverwriteDaysCreationAttributes
  extends Omit<
    AgendaOverwriteDaysAttributes,
    'id' | 'createdAt' | 'updatedAt'
  > {}

export interface AgendaOverwriteDaysUpdateAttributes
  extends AgendaOverwriteDaysCreationAttributes {}

export type WhereAgendaOverwriteDays = Partial<AgendaOverwriteDaysAttributes>;

@Table({
  tableName: 'AgendaOverwriteDays',
})
export class AgendaOverwriteDays extends Model<
  AgendaOverwriteDaysAttributes,
  AgendaOverwriteDaysCreationAttributes
> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @ForeignKey(() => AgendaRules)
  @Column({ allowNull: false, unique: 'unique_day_for_agenda' })
  agenda_rule_id: string;

  @Column({
    allowNull: false,
    validate: {
      validateDateOffset(value: Date) {
        if (!value || DateTime.fromJSDate(value).offset !== 0) {
          throw new FieldValidation();
        }
      },
    },
    unique: 'unique_day_for_agenda',
  })
  day: Date;

  @Column({ allowNull: false })
  is_available: boolean;

  @Column
  first_period_start?: string;

  @Column
  first_period_end?: string;

  @Column({ allowNull: false })
  has_second_period: boolean;

  @Column
  second_period_start?: string;

  @Column
  second_period_end?: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  /******** Associations ********/

  @BelongsTo(() => AgendaRules)
  agendaRules: AgendaRules;
}
