require('dotenv').config();

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set in config.js');
}

if (!process.env.DATABASE_DIALECT) {
  throw new Error('DATABASE_DIALECT is not set in config.js');
}

//Alterações aqui também devem refletir no db module
module.exports = {
  development: {
    url: process.env.DATABASE_URL,
    dialect: process.env.DATABASE_DIALECT,
    seederStorage: 'sequelize',
    timezone: '+00:00', // Force UTC
    dialectOptions: {
      useUTC: true, // For reading from DB
    },
  },
  test: {
    url: process.env.DATABASE_URL,
    dialect: process.env.DATABASE_DIALECT,
    seederStorage: 'sequelize',
    timezone: '+00:00', // Force UTC
    dialectOptions: {
      useUTC: true, // For reading from DB
    },
  },
  production: {
    url: process.env.DATABASE_URL,
    dialect: process.env.DATABASE_DIALECT,
    seederStorage: 'sequelize',
    timezone: '+00:00', // Force UTC
    dialectOptions: {
      useUTC: true, // For reading from DB
    },
    // dialectOptions: {
    //   ssl: {
    //     require: true,
    //     rejectUnauthorized: false, // change to `true` if using a valid CA certificate
    //   },
    // },
  },
};
