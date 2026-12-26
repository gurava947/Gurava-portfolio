import { existsSync } from "node:fs";
import { resolve } from "node:path";

// Has to be the first import of an entry file: db/connection.js reads its path as it loads. Values that
// are already set in the environment win over the file.
const file = resolve(import.meta.dirname, ".env");
if (existsSync(file)) process.loadEnvFile(file);
