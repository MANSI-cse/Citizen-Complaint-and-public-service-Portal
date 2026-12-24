# Commit and upload changes

This project is maintained as **one repository**. Do not initialize separate Git repositories inside the frontend, backend, or documentation folders.

## Before staging

From the repository root, confirm the intended changes:

```bash
git status
git diff --check
git diff
```

Check that `.env`, local complaint data, and other private files are not included. The root `.gitignore` excludes the normal `.env` and backend data paths. Do not use `git add -f` on private files.

## Commit and push

For an existing clone with an `origin` remote:

```bash
git add -A
git diff --cached --check
git diff --cached
git commit -m "docs: describe the portal setup and API"
git push -u origin HEAD
```

Review the staged diff before committing; `git add -A` stages all current changes in this repository. Use a message that accurately describes your changes. The example message above is only an example.

To confirm the remote before pushing:

```bash
git remote -v
git branch --show-current
```

If Git reports that no remote is configured, add the correct repository URL first. Do not force-push or rewrite published history unless the repository maintainers explicitly approve it.

## First-time GitHub upload

Create one GitHub repository, clone it, place the project files in that clone, then use the same review, staging, commit, and push steps above. Avoid creating a README or license on GitHub if the local project already has those files and you intend to push them.

For application setup rather than publishing code, follow the repository-root [README](../README.md).
