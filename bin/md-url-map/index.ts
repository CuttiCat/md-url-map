#!/usr/bin/env node

import { Command, CommanderError, Option } from "commander"
import type { FullyUndefinable } from "@cutticat/types"
import { map, type MapOptions } from "./commands/map.ts"
import { pack, type PackOptions } from "./commands/pack.ts"
import { restore, type RestoreOptions } from "./commands/restore.ts"
import { gitHosts } from "./git/index.ts"

// Types

type PackCliOptions = PackOptions &
  FullyUndefinable<{
    /** Do not print the rewritten path. */
    quiet: boolean
  }>

type RestoreCliOptions = RestoreOptions &
  FullyUndefinable<{
    /** Do not print the restored path. */
    quiet: boolean
  }>

// Constants

const baseOption = new Option("--base <url>", "Base URL for relative destinations").conflicts(
  "host"
)
const directoryOption = new Option("-C, --directory <dir>", "Package directory").default(".")
const fileOption = new Option("--file <path>", "Markdown path from the git root")
const inPlaceOption = new Option("-i, --in-place", "Overwrite the input file")
const mapHostOption = new Option("--host <host>", "Git host").choices(gitHosts).conflicts("base")
const mapOriginOption = new Option("--origin <url>", "Host origin URL")
const outputOption = new Option("-o, --output <file>", "Write to a file instead of stdout")
const ownerOption = new Option("--owner <owner>", "GitFlic / GitHub owner")
const packHostOption = new Option("--host <host>", "Force git host").choices(gitHosts)
const packOriginOption = new Option("--origin <url>", "Override origin from the repository URL")
const packQuietOption = new Option("-q, --quiet", "Do not print the rewritten path")
const projectOption = new Option("--project <project>", "GitFlic project slug")
const projectPathOption = new Option("--project-path <path>", "GitLab group/project path")
const readmeOption = new Option("--readme <path>", "README path relative to the package")
const refOption = new Option("--ref <ref>", "Git ref").default("main")
const repoOption = new Option("--repo <repo>", "GitHub repository name")
const restoreQuietOption = new Option("-q, --quiet", "Do not print the restored path")

// Entry point

main().catch(error => {
  if (error instanceof CommanderError) process.exit(error.exitCode)
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})

// Functions

async function main() {
  const program = new Command()
    .name("md-url-map")
    .description("Rewrite relative Markdown destinations")
    .showHelpAfterError()

  program
    .command("map")
    .description("Rewrite destinations in a Markdown file (stdout by default)")
    .argument("[file]", "Markdown file; omit or pass - to read stdin")
    .addOption(outputOption)
    .addOption(inPlaceOption)
    .addOption(baseOption)
    .addOption(mapHostOption)
    .addOption(ownerOption)
    .addOption(projectOption)
    .addOption(repoOption)
    .addOption(projectPathOption)
    .addOption(refOption)
    .addOption(fileOption)
    .addOption(mapOriginOption)
    .action(async (file: string | undefined, opts: Readonly<MapOptions>) => {
      const result = await map(file, opts)
      if (opts.output == null && opts.inPlace !== true) process.stdout.write(result.next)
    })

  program
    .command("pack")
    .description("Rewrite README.md from package.json repository, keeping .README.md.orig")
    .addOption(directoryOption)
    .addOption(readmeOption)
    .addOption(refOption)
    .addOption(fileOption)
    .addOption(packOriginOption)
    .addOption(packHostOption)
    .addOption(packQuietOption)
    .action(async (opts: Readonly<PackCliOptions>) => {
      const result = await pack(opts)
      if (result.changed && opts.quiet !== true) console.info(result.readmePath)
    })

  program
    .command("restore")
    .description("Move .README.md.orig left by pack back over README.md (no-op without it)")
    .addOption(directoryOption)
    .addOption(readmeOption)
    .addOption(restoreQuietOption)
    .action(async (opts: Readonly<RestoreCliOptions>) => {
      const result = await restore(opts)
      if (result.restored && opts.quiet !== true) console.info(result.readmePath)
    })

  await program.parseAsync()
}
