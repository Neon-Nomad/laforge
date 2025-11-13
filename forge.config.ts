
import { ForgeConfig } from './forge/src/compiler/types';

const config: ForgeConfig = {
  domain: ['./examples/blog/domain.ts'],
  outDir: "generated",
  db: "postgres",
  dialect: "postgres-rds",
  audit: true,
  multiTenant: true,
};

export default config;
