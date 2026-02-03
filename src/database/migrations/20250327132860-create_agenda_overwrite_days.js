'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.createTable(
        'AgendaOverwriteDays',
        [
          {
            field: 'id',
            allowNull: false,
            primaryKey: true,
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
          },
          {
            field: 'agenda_rule_id',
            allowNull: false,
            type: Sequelize.UUID,
            references: {
              key: 'id',
              model: 'AgendaRules',
            },
          },
          {
            field: 'day',
            type: Sequelize.DATEONLY, //Independente de fuso horário
            allowNull: false,
          },
          {
            field: 'is_available',
            type: Sequelize.BOOLEAN,
            allowNull: false,
          },
          {
            field: 'first_period_start',
            type: Sequelize.STRING,
          },
          {
            field: 'first_period_end',
            type: Sequelize.STRING,
          },
          {
            field: 'has_second_period',
            type: Sequelize.BOOLEAN,
            allowNull: false,
          },
          {
            field: 'second_period_start',
            type: Sequelize.STRING,
          },
          {
            field: 'second_period_end',
            type: Sequelize.STRING,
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
      await queryInterface.dropTable('AgendaOverwriteDays', { transaction: t });
    });
  },
};
