/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/packages/"],
  testMatch: ["**/__tests__/**/*.test.ts"],
  testPathIgnorePatterns: ["/node_modules/", "/apps/", "/e2e/", "\\.spec\\.ts$"],
  moduleNameMapper: {
    "^@unpluggedmint/wallet-core$": "<rootDir>/packages/wallet-core/src",
  },
};
