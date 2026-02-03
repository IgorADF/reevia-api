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
import { Notifications } from './notifications.model';
import { Agenda } from './agendas';
import { DateTime } from 'luxon';
import { FieldValidation } from './errors/FieldValidation';

export interface AgendaSchedulesAttributes {
  id: string;
  agenda_id: string;
  start_time: Date;
  end_time: Date;
  contact_name: string;
  contact_phone_number: string;
  createdAt: Date;
  updatedAt: Date;
}

export type AgendaSchedulesPartialAttributes =
  Partial<AgendaSchedulesAttributes>;

export interface AgendaSchedulesCreationAttributes
  extends Omit<AgendaSchedulesAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export interface AgendaSchedulesUpdateAttributes
  extends AgendaSchedulesCreationAttributes {}

@Table({
  tableName: 'AgendaSchedules',
})
export class AgendaSchedules extends Model<
  AgendaSchedulesAttributes,
  AgendaSchedulesCreationAttributes
> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @ForeignKey(() => Agenda)
  @Column({ allowNull: false })
  agenda_id: string;

  @Column({
    allowNull: false,
    validate: {
      validateDateOffset(value: Date) {
        if (!value || DateTime.fromJSDate(value).offset !== 0) {
          throw new FieldValidation();
        }
      },
    },
  })
  start_time: Date;

  @Column({
    allowNull: false,
    validate: {
      validateDateOffset(value: Date) {
        if (!value || DateTime.fromJSDate(value).offset !== 0) {
          throw new FieldValidation();
        }
      },
    },
  })
  end_time: Date;

  @Column({ allowNull: false })
  contact_name: string;

  @Column({ allowNull: false })
  contact_phone_number: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  /******** Associations ********/

  @BelongsTo(() => Agenda)
  agenda: Agenda;

  @HasMany(() => Notifications, { onDelete: 'SET NULL' })
  notifications: Notifications;
}
