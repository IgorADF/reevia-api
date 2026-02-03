'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.createTable(
        'AgendaRules',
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
            unique: true,
            allowNull: false,
            type: Sequelize.UUID,
            references: {
              key: 'id',
              model: 'Agendas',
            },
          },
          {
            field: 'duration',
            type: Sequelize.INTEGER,
            allowNull: false,
          },
          {
            field: 'timezone',
            type: Sequelize.STRING,
            allowNull: false,
          },
          {
            field: 'week_day_rules',
            type: Sequelize.JSON,
            allowNull: false,
          },
          {
            field: 'max_days_antecedence',
            type: Sequelize.INTEGER,
          },
          {
            field: 'min_hours_antecedence',
            type: Sequelize.INTEGER,
          },
          {
            field: 'interval',
            type: Sequelize.INTEGER,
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
      await queryInterface.dropTable('AgendaRules', { transaction: t });
    });
  },
};
