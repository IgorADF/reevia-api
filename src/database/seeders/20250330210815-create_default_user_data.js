'use strict';

const { hashSync } = require('bcryptjs');
const { randomUUID } = require('node:crypto');

const userEmail = 'default@user.com';
const defaultRoundsToHashPassword = 6;

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (t) => {
      const password = '123456aA!';
      const hashedPassword = hashSync(password, defaultRoundsToHashPassword);

      const newUser = {
        id: randomUUID(),
        email: userEmail,
        name: 'Default User',
        password: hashedPassword,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await queryInterface.bulkInsert('Users', [newUser], { transaction: t });

      const users = await queryInterface.select(null, 'Users', {
        where: {
          email: userEmail,
        },
        transaction: t,
      });

      const user = users[0];

      const newAgenda = {
        id: randomUUID(),
        user_id: user.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await queryInterface.bulkInsert('Agendas', [newAgenda], {
        transaction: t,
      });

      // const newConnectedPhones = {
      //   id: randomUUID(),
      //   user_id: user.id,
      //   phone_number: '47991113368',
      //   createdAt: new Date(),
      //   updatedAt: new Date(),
      // };

      // await queryInterface.bulkInsert('ConnectedPhones', [newConnectedPhones], {
      //   transaction: t,
      // });
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (t) => {
      const users = await queryInterface.select(null, 'Users', {
        where: {
          email: userEmail,
        },
        transaction: t,
      });

      const user = users[0];

      await queryInterface.bulkDelete(
        'Agendas',
        {
          user_id: user.id,
        },
        { transaction: t },
      );

      await queryInterface.bulkDelete(
        'ConnectedPhones',
        {
          user_id: user.id,
        },
        { transaction: t },
      );

      await queryInterface.bulkDelete(
        'Users',
        {
          id: user.id,
        },
        { transaction: t },
      );
    });
  },
};
