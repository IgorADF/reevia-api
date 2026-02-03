import { InferAttributes, InferCreationAttributes } from 'sequelize';
import {
  Column,
  CreatedAt,
  DataType,
  Model,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';

export type AccountIntentionsAttributes = InferAttributes<
  AccountIntentions,
  { omit: 'deletedAt' | 'version' }
>;

export type AccountIntentionsPartialAttributes =
  Partial<AccountIntentionsAttributes>;

export type AccountIntentionsCreationAttributes = InferCreationAttributes<
  AccountIntentions,
  {
    omit: 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'version';
  }
>;

export type AccountIntentionsUpdateAttributes =
  Partial<AccountIntentionsCreationAttributes>;

@Table({
  tableName: 'AccountIntentions',
})
export class AccountIntentions extends Model<
  AccountIntentionsAttributes,
  AccountIntentionsCreationAttributes
> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @Column({
    allowNull: false,
  })
  code: number;

  @Column({
    allowNull: false,
  })
  email: string;

  @Column({
    allowNull: false,
  })
  language: string;

  @Column({
    allowNull: false,
  })
  expire_dt: Date;

  @Column({
    allowNull: false,
  })
  tries: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}
