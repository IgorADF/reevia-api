'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.createTable(
        'Notifications',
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
            field: 'agenda_schedule_id',
            allowNull: true,
            type: Sequelize.UUID,
            references: {
              key: 'id',
              model: 'AgendaSchedules',
            },
          },
          {
            field: 'type',
            type: Sequelize.STRING,
            allowNull: false,
          },
          {
            field: 'description',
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
      await queryInterface.dropTable('Notifications', { transaction: t });
    });
  },
};
