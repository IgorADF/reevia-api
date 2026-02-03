'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.createTable(
        'CompanyInfos',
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
            allowNull: false,
            type: Sequelize.UUID,
            unique: true,
            references: {
              key: 'id',
              model: 'Users',
            },
          },
          {
            field: 'name',
            allowNull: true,
            type: Sequelize.STRING,
          },
          {
            field: 'description',
            allowNull: true,
            type: Sequelize.TEXT,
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
      await queryInterface.dropTable('CompanyInfos', { transaction: t });
    });
  },
};
