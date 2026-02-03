'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.addColumn(
        'ConnectedPhones',
        'whatsapp_code_verification_status',
        {
          type: Sequelize.STRING,
        },
        {
          transaction: t,
        },
      );

      await queryInterface.addColumn(
        'ConnectedPhones',
        'whatsapp_display_name_status',
        {
          type: Sequelize.STRING,
        },
        {
          transaction: t,
        },
      );
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.removeColumn(
        'ConnectedPhones',
        'whatsapp_code_verification_status',
        {
          transaction: t,
        },
      );

      await queryInterface.removeColumn(
        'ConnectedPhones',
        'whatsapp_display_name_status',
        {
          transaction: t,
        },
      );
    });
  },
};
