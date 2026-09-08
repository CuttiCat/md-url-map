import { defineConfig } from "tsdown"

export default defineConfig([
  {
    entry: "./lib/index.ts",
    format: ["esm"],
    platform: "neutral",
    tsconfig: "./tsconfig.build.json",
    outDir: "./dist",
    clean: true,
    dts: true,
  },
  {
    entry: { "md-url-map": "./bin/md-url-map/index.ts" },
    format: ["esm"],
    platform: "node",
    tsconfig: "./tsconfig.bin.json",
    outDir: "./dist/bin",
    clean: false,
    dts: false,
  },
])
