'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.addConstraint('AgendaOverwriteDays', {
        fields: ['agenda_rule_id', 'day'],
        type: 'unique',
        name: 'unique_day_for_agenda',
        transaction: t,
      });
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.removeConstraint(
        'AgendaOverwriteDays',
        'unique_day_for_agenda',
        {
          transaction: t,
        },
      );
    });
  },
};
