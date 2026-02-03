'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.removeConstraint(
        'Notifications',
        'Notifications_agenda_schedule_id_fkey',
        {
          transaction: t,
        },
      );

      await queryInterface.addConstraint('Notifications', {
        fields: ['agenda_schedule_id'],
        type: 'foreign key',
        name: 'Notifications_agenda_schedule_id_fkey',
        references: {
          table: 'AgendaSchedules',
          field: 'id',
        },
        onDelete: 'SET NULL',
        transaction: t,
      });
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.removeConstraint(
        'Notifications',
        'Notifications_agenda_schedule_id_fkey',
        {
          transaction: t,
        },
      );

      await queryInterface.addConstraint('Notifications', {
        fields: ['agenda_schedule_id'],
        type: 'foreign key',
        name: 'Notifications_agenda_schedule_id_fkey',
        references: {
          table: 'AgendaSchedules',
          field: 'id',
        },
        transaction: t,
      });
    });
  },
};
