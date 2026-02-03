'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.addColumn(
        'Notifications',
        'info_data',
        {
          type: Sequelize.JSON,
        },
        {
          transaction: t,
        },
      );
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.removeColumn('Notifications', 'info_data', {
        transaction: t,
      });
    });
  },
};
