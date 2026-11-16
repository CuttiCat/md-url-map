import { defineConfig } from "tsdown"

export default defineConfig([
  {
    entry: "./lib/index.ts",
    platform: "neutral",
    tsconfig: "./tsconfig.build.json",
    dts: true,
  },
  {
    entry: { "md-url-map": "./bin/md-url-map/index.ts" },
    platform: "node",
    tsconfig: "./tsconfig.bin.json",
    outDir: "./dist/bin",
    clean: false,
    dts: false,
  },
])
