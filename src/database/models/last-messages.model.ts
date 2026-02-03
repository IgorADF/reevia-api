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
import { User } from './user.model';
import { ECameFromLastMessages } from '@/enums/ECameFromLastMessages';

export interface LastMessagesAttributes {
  id: string;
  user_id: string;
  came_from: string;
  send_phone_number: string;
  receiving_phone_number: string;
  message?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LastMessagesCreationAttributes
  extends Omit<LastMessagesAttributes, 'id' | 'createdAt' | 'updatedAt'>,
    Partial<{ createdAt: Date; updatedAt: Date }> {}

export interface LastMessagesUpdateAttributes
  extends LastMessagesCreationAttributes {}

@Table({
  tableName: 'LastMessages',
})
export class LastMessages extends Model<
  LastMessagesAttributes,
  LastMessagesCreationAttributes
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

  @Column({ allowNull: false })
  send_phone_number: string;

  @Column({
    allowNull: false,
    type: DataType.ENUM(
      ECameFromLastMessages.ASSISTENT,
      ECameFromLastMessages.USER,
    ),
  })
  came_from: string;

  @Column({ allowNull: false })
  receiving_phone_number: string;

  @Column
  message: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  /******** Associations ********/

  @BelongsTo(() => User)
  user: User;
}
