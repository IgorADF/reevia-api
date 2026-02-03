import {
  Column,
  CreatedAt,
  DataType,
  DeletedAt,
  HasMany,
  HasOne,
  Model,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';
import { ConnectedPhones } from './connected-phones.model';
import { LastMessages } from './last-messages.model';
import { Notifications } from './notifications.model';
import { Agenda, AgendaAttributes } from './agendas';
import { AddProperties } from '@/@types/AddPropertie';
import { CompanyInfos } from './company-infos';

export interface UserAttributes {
  id: string;
  email: string;
  name: string;
  password: string;
  is_first_login: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export type UserPartialAttributes = Partial<UserAttributes>;

export interface UserNoPassword extends Omit<UserAttributes, 'password'> {}

export type UserWithAgenda = AddProperties<
  UserAttributes,
  { agenda: AgendaAttributes }
>;

export interface UserCreationAttributes
  extends Omit<
    UserAttributes,
    'id' | 'createdAt' | 'updatedAt' | 'deletedAt'
  > {}

export type UserUpdateAttributes = Partial<
  Omit<UserCreationAttributes, 'password'>
>;

@Table({
  tableName: 'Users',
  paranoid: true,
  defaultScope: { attributes: { exclude: ['password'] } },
  scopes: {
    withPassword: { attributes: { include: ['password'] } },
  },
  hooks: {
    afterCreate: async (newUser, { transaction }) => {
      await Agenda.create({ user_id: newUser.id }, { transaction });
    },
  },
})
export class User extends Model<UserAttributes, UserCreationAttributes> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @Column({ allowNull: false, unique: true })
  email: string;

  @Column({ allowNull: false })
  name: string;

  @Column({ allowNull: false })
  password: string;

  @Column({ allowNull: false, defaultValue: true })
  is_first_login: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @DeletedAt
  deletedAt: Date;

  /******** Associations ********/

  @HasMany(() => ConnectedPhones)
  connectedPhones: ConnectedPhones[];

  @HasOne(() => Agenda)
  agenda: Agenda;

  @HasOne(() => CompanyInfos)
  companyDescriptions: CompanyInfos;

  @HasMany(() => LastMessages)
  lastMessages: LastMessages[];

  @HasMany(() => Notifications)
  notifications: Notifications;
}
