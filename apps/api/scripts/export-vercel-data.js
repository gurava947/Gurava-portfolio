import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { DATABASE_NAME, openDatabase } from "../db/connection.js";
import { migrateDatabase } from "../db/migrate.js";
import { seedDatabase } from "../db/seed.js";
import { createProjectRepository } from "../repositories/projectRepository.js";
import { createSettingsRepository } from "../repositories/settingsRepository.js";
import { createPortfolioRepository } from "../repositories/portfolioRepository.js";
import { createProjectService } from "../services/projectService.js";
import { createSettingsService } from "../services/settingsService.js";
import { createApiController } from "../controllers/apiController.js";

const database = openDatabase(":memory:");
const publicDirectory = resolve(import.meta.dirname, "../../web/public");
const outputPath = resolve(publicDirectory, "portfolio-data.json");

try {
  migrateDatabase(database);
  seedDatabase(database);

  const projectRepository = createProjectRepository(database);
  const settingsRepository = createSettingsRepository(database);
  const portfolioRepository = createPortfolioRepository(database);
  const controller = createApiController({
    projects: createProjectService(projectRepository),
    settings: createSettingsService(settingsRepository),
    portfolio: portfolioRepository,
    databaseName: DATABASE_NAME,
  });

  let payload;
  controller.getPortfolio({}, { json(value) { payload = value; } }, (error) => { throw error; });
  if (!Array.isArray(payload?.data?.projects)) {
    throw new Error("Vercel export did not include a project catalog.");
  }
  if (!Array.isArray(payload.data.certificates) || payload.data.certificates.length === 0) {
    throw new Error("Vercel export did not include certificate data.");
  }

  mkdirSync(publicDirectory, { recursive: true });
  writeFileSync(outputPath, `${JSON.stringify(payload)}\n`);
  console.log(`Exported ${payload.data.projects.length} projects and ${payload.data.certificates.length} certificates to ${outputPath}.`);
} finally {
  database.close();
}
