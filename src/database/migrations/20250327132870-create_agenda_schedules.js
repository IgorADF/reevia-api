'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.createTable(
        'AgendaSchedules',
        [
          {
            field: 'id',
            allowNull: false,
            primaryKey: true,
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
          },
          {
            field: 'agenda_id',
            allowNull: false,
            type: Sequelize.UUID,
            references: {
              key: 'id',
              model: 'Agendas',
            },
          },
          {
            field: 'start_time',
            type: Sequelize.DATE,
            allowNull: false,
          },
          {
            field: 'end_time',
            type: Sequelize.DATE,
            allowNull: false,
          },
          {
            field: 'contact_name',
            type: Sequelize.STRING,
            allowNull: false,
          },
          {
            field: 'contact_phone_number',
            type: Sequelize.STRING,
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
      await queryInterface.dropTable('AgendaSchedules', { transaction: t });
    });
  },
};
