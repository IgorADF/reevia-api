import {
  Column,
  CreatedAt,
  DataType,
  Model,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';

export interface LogsAttributes {
  id: string;
  from?: string;
  data?: string;
  is_error: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface LogsCreationAttributes
  extends Omit<LogsAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export type LogsUpdateAttributes = Partial<LogsCreationAttributes>;

@Table({
  tableName: 'Logs',
})
export class Logs extends Model<LogsAttributes, LogsCreationAttributes> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @Column
  from: string;

  @Column
  data: string;

  @Column({
    allowNull: false,
  })
  is_error: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}
