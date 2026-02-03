import { pathsToModuleNameMapper } from 'ts-jest';
import { Config } from 'jest';

const config: Config = {
  moduleNameMapper: pathsToModuleNameMapper(
    {
      '@/*': ['./*'],
    },
    {
      prefix: '<rootDir>/',
    },
  ),
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  testTimeout: 60000,
  setupFiles: ['<rootDir>/../jest-setup-env.ts'],
};

export default config;
