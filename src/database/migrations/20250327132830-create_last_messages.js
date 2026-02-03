'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.createTable(
        'LastMessages',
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
            field: 'came_from',
            allowNull: false,
            type: Sequelize.ENUM('assistent', 'user'),
          },
          {
            field: 'send_phone_number',
            allowNull: false,
            type: Sequelize.STRING,
          },
          {
            field: 'receiving_phone_number',
            allowNull: false,
            type: Sequelize.STRING,
          },
          {
            field: 'message',
            type: Sequelize.TEXT,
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
      await queryInterface.dropTable('LastMessages', { transaction: t });
    });
  },
};
