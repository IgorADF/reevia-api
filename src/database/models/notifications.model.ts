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
import { AgendaSchedules } from './agenda-schedules';
import {
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';
import { User } from './user.model';
import { ENotificationTypes } from '@/enums/ENotificationTypes';

export type ScheduleInfoData = {
  start_time: Date;
  end_time: Date;
  contact_name: string;
  contact_phone_number: string;
};

export type NotificationsAttributes = InferAttributes<
  Notifications,
  { omit: 'deletedAt' | 'version' }
>;

export type NotificationsPartialAttributes = Partial<NotificationsAttributes>;

export type NotificationsCreationAttributes = InferCreationAttributes<
  Notifications,
  {
    omit:
      | 'id'
      | 'createdAt'
      | 'updatedAt'
      | 'deletedAt'
      | 'version'
      | 'user'
      | 'agendaSchedules';
  }
>;

@Table({
  tableName: 'Notifications',
})
export class Notifications extends Model<
  InferAttributes<Notifications>,
  InferCreationAttributes<
    Notifications,
    { omit: 'id' | 'createdAt' | 'updatedAt' }
  >
> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @ForeignKey(() => User)
  @Column({ allowNull: false })
  user_id: string;

  @ForeignKey(() => AgendaSchedules)
  @Column({ allowNull: true })
  agenda_schedule_id?: string;

  @Column({
    allowNull: false,
    validate: { isIn: [Object.values(ENotificationTypes)] },
  })
  type: string;

  @Column({
    allowNull: false,
  })
  action_by_system_user: boolean;

  @Column({ type: DataType.JSON })
  info_data?: ScheduleInfoData;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  /******** Associations ********/

  @BelongsTo(() => User)
  declare user: NonAttribute<User>;

  @BelongsTo(() => AgendaSchedules)
  declare agendaSchedules?: NonAttribute<AgendaSchedules>;
}
