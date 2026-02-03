'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.createTable(
        'ConnectedPhones',
        [
          {
            field: 'id',
            allowNull: false,
            primaryKey: true,
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
          },
          {
            field: 'user_id',
            allowNull: false,
            type: Sequelize.UUID,
            references: {
              key: 'id',
              model: 'Users',
            },
          },
          {
            field: 'name',
            type: Sequelize.STRING,
          },
          {
            field: 'phone_number',
            type: Sequelize.STRING,
          },
          {
            field: 'whatsapp_business_id',
            type: Sequelize.STRING,
            allowNull: false,
          },
          {
            field: 'whatsapp_waba_id',
            type: Sequelize.STRING,
            allowNull: false,
          },
          {
            field: 'whatsapp_phone_number_id',
            type: Sequelize.STRING,
            allowNull: false,
            unique: true,
          },
          {
            field: 'whatsapp_access_token',
            type: Sequelize.TEXT,
            allowNull: false,
          },
          {
            field: 'createdAt',
            allowNull: false,
            type: Sequelize.DATE,
          },
          {
            field: 'updatedAt',
            allowNull: false,
            type: Sequelize.DATE,
          },
        ],
        {
          transaction: t,
        },
      );
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.dropTable('ConnectedPhones', { transaction: t });
    });
  },
};
