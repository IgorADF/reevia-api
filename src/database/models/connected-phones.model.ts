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
import { User, UserAttributes, UserWithAgenda } from './user.model';
import { AddProperties } from '@/@types/AddPropertie';

export interface ConnectedPhonesAttributes {
  id: string;
  user_id: string;
  name?: string;
  phone_number?: string;
  whatsapp_business_id: string;
  whatsapp_waba_id: string;
  whatsapp_phone_number_id: string;
  whatsapp_access_token: string;
  whatsapp_code_verification_status?: string;
  whatsapp_display_name_status?: string;
  is_whatsapp_display_name_approved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type ConnectedPhonesPartialAttributes =
  Partial<ConnectedPhonesAttributes>;

export interface ConnectedPhonesCreationAttributes
  extends Omit<
    ConnectedPhonesAttributes,
    'id' | 'createdAt' | 'updatedAt' | 'is_whatsapp_display_name_approved'
  > {}

export type ConnectedPhonesUpdateAttributes =
  Partial<ConnectedPhonesCreationAttributes>;

export type ConnectedPhonesAttributesWithUser = AddProperties<
  ConnectedPhonesAttributes,
  { user: UserAttributes }
>;

export type ConnectedPhonesAttributesWithUserWithAgenda = AddProperties<
  ConnectedPhonesAttributes,
  { user: UserWithAgenda }
>;

@Table({
  tableName: 'ConnectedPhones',
})
export class ConnectedPhones extends Model<
  ConnectedPhonesAttributes,
  ConnectedPhonesCreationAttributes
> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  id: string;

  @Column
  name: string;

  @ForeignKey(() => User)
  @Column({ allowNull: false })
  user_id: string;

  @Column
  phone_number: string;

  @Column({ allowNull: false })
  whatsapp_business_id: string;

  @Column({ allowNull: false })
  whatsapp_waba_id: string;

  @Column({ allowNull: false, unique: true })
  whatsapp_phone_number_id: string;

  @Column({ allowNull: false })
  whatsapp_access_token: string;

  @Column
  whatsapp_code_verification_status?: string;

  @Column
  whatsapp_display_name_status?: string;

  @Column({
    type: DataType.VIRTUAL,
    get(this: ConnectedPhones) {
      if (!this.whatsapp_display_name_status) {
        return false;
      }

      const default_approved_status_from_whatsappapi = 'APPROVED';
      return (
        this.whatsapp_display_name_status ===
        default_approved_status_from_whatsappapi
      );
    },
  })
  is_whatsapp_display_name_approved: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  /******** Associations ********/

  @BelongsTo(() => User)
  user: User;
}
