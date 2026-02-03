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

export interface CompanyInfosAttributes {
  id: string;
  user_id: string;
  name?: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CompanyInfosCreationAttributes
  extends Omit<CompanyInfosAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

@Table({
  tableName: 'CompanyInfos',
})
export class CompanyInfos extends Model<
  CompanyInfosAttributes,
  CompanyInfosCreationAttributes
> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @ForeignKey(() => User)
  @Column({ allowNull: false, unique: true })
  user_id: string;

  @Column
  name?: string;

  @Column({ type: DataType.TEXT })
  description?: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  /******** Associations ********/

  @BelongsTo(() => User)
  user: User;
}
