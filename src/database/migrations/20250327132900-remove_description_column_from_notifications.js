'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.removeColumn('Notifications', 'description', {
        transaction: t,
      });
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.addColumn(
        'Notifications',
        'description',
        {
          type: Sequelize.TEXT,
          allowNull: false,
        },
        {
          transaction: t,
        },
      );
    });
  },
};
