'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.createTable(
        'AccountIntentions',
        [
          {
            field: 'id',
            allowNull: false,
            primaryKey: true,
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
          },
          {
            field: 'code',
            type: Sequelize.INTEGER,
            allowNull: false,
          },
          {
            field: 'email',
            type: Sequelize.STRING,
            allowNull: false,
          },
          {
            field: 'language',
            type: Sequelize.STRING,
            allowNull: false,
          },
          {
            field: 'expire_dt',
            type: Sequelize.DATE,
            allowNull: false,
          },
          {
            field: 'tries',
            type: Sequelize.INTEGER,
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
      await queryInterface.dropTable('AccountIntentions', { transaction: t });
    });
  },
};
