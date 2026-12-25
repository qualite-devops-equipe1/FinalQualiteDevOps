module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/tests", "<rootDir>/src"],
  setupFiles: ["<rootDir>/tests/setup-env.ts"],
  transform: {
    "^.+\\.ts$": [
      "ts-jest",
      {
        tsconfig: {
          module: "commonjs",
          target: "es2022",
          moduleResolution: "node",
          esModuleInterop: true,
          strict: true,
          skipLibCheck: true,
        },
      },
    ],
  },
  collectCoverageFrom: ["src/services/**/*.ts"],
  // Contrat de qualité, section 3 : couverture de lignes des services >= 60 %.
  // Avec --coverage, Jest échoue sous ce seuil, donc le job Tests aussi.
  coverageThreshold: { global: { lines: 60 } },
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov"],
}
