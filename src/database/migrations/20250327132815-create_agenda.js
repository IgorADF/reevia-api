'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.createTable(
        'Agendas',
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
            unique: true,
            allowNull: false,
            type: Sequelize.UUID,
            references: {
              key: 'id',
              model: 'Users',
            },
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
      await queryInterface.dropTable('Agendas', { transaction: t });
    });
  },
};
