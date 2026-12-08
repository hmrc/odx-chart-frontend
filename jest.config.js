module.exports = {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src'],
  preset: 'ts-jest',
  transform: {
    '^.+\\.(t|j)sx?$': 'ts-jest'
  },
  testMatch: ['**/?(*.)+(test).[jt]s?(x)'],
  setupFilesAfterEnv: ['<rootDir>/tests/setupTests.ts'],
  coverageDirectory: 'tests/coverage',
  transformIgnorePatterns: ['node_modules/(?!(@pega|hmrc-gds-react-components)/)'],
  moduleNameMapper: {
    '^hmrc-gds-react-components$': '<rootDir>/node_modules/hmrc-gds-react-components/dist/entry.js',
    '\\.scss$': '<rootDir>/empty-module.js'
  }
};
