# CLAUDE.md

This file gives guidance to Claude Code (and other AI assistants) when working in
this repository.

## Current state

> **This repository is currently empty.** As of the last update there were no
> commits, source files, build configuration, or tooling on the default branch.
> The sections below are a scaffold: fill them in as real code and conventions
> land, and delete this notice once the project has substance.

There is no application, library, or service code here yet. Until the first code
is committed:

- Do **not** invent or document structure, frameworks, build commands, or tests
  that do not exist in the tree. Verify against the actual files before writing
  anything down here.
- When you add the first real code (language runtime, package manifest, entry
  point, tests), update this file in the same change so it reflects reality.

## Repository

- **GitHub:** `eddiehastings55/eddiehastings-`
- **Default branch:** not yet created (the remote is an empty Git repository).

## Git workflow & conventions

These are the established working conventions for this repository:

- **Feature branch:** Develop changes on `claude/claude-md-docs-0tfmjn` (or the
  specific feature branch assigned for a given task). Create the branch locally
  if it does not exist.
- **Commits:** Use clear, descriptive commit messages. Commit work in logical
  units rather than one large dump.
- **Pushing:** Push with `git push -u origin <branch-name>`. On network errors,
  retry with exponential backoff (2s, 4s, 8s, 16s).
- **Never** push to a different branch than the one assigned without explicit
  permission.
- **Pull requests:** Do not open a PR unless the user explicitly asks for one.

## How to grow this file

When the project gains real content, document at minimum:

1. **Overview** — what the project does and its primary technology/stack.
2. **Project structure** — key directories and their responsibilities.
3. **Setup** — how to install dependencies and configure a local environment.
4. **Common commands** — build, run, test, lint, and format commands (verified,
   not assumed).
5. **Architecture** — important modules, data flow, and design decisions a new
   contributor wouldn't infer from a single file.
6. **Conventions** — code style, naming, testing expectations, and any
   project-specific patterns to follow.

Keep entries concrete and verifiable. Prefer documenting the few things that are
non-obvious over restating what any reader can see from the file tree.
