# Git & Pull Request Workflow

This repository follows a strict branch-and-PR discipline to keep history clean, reviewable, and safe.

---

## 1. Branch Rules

| Branch | Purpose | Rule |
| --- | --- | --- |
| `main` | Protected baseline / future production releases | **Never touch `main` directly.** No direct commits, no direct pushes, no unapproved merges. |
| `develop` | Default integration branch | Receives all work **only** via Pull Requests from feature branches. |
| `feat/<short-name>` | New features or capabilities | Branch from `develop`, PR into `develop`. |
| `fix/<short-name>` | Bug fixes | Branch from `develop`, PR into `develop`. |
| `docs/<short-name>` | Documentation-only changes | Branch from `develop`, PR into `develop`. |
| `chore/<short-name>` | Tooling, scaffolding, config, CI | Branch from `develop`, PR into `develop`. |

---

## 2. Atomic Commit Convention

Commit **every single logical change separately** using Conventional Commits:

```text
<type>: <concise imperative summary>
```

Allowed types:
- `feat`: new feature or capability
- `fix`: bug fix
- `docs`: documentation change
- `chore`: build, config, scaffolding, or maintenance
- `refactor`: code restructuring without changing behavior
- `test`: adding or updating tests

Examples:
- `docs: add system architecture diagram and design`
- `chore: scaffold backend folder structure`
- `feat: implement POST /api/advice/ask endpoint`

---

## 3. Feature Branch → PR → Merge Flow

```bash
# 1. Start from an up-to-date develop branch
git checkout develop
git pull origin develop

# 2. Create a dedicated feature branch
git checkout -b feat/your-feature

# 3. Make atomic commits (one logical change per commit)
git add <specific-file>
git commit -m "feat: add specific change"

# 4. Push the branch
git push -u origin feat/your-feature

# 5. Open a PR targeting develop (never main!)
gh pr create --base develop --head feat/your-feature

# 6. Merge the PR into develop and clean up the branch
gh pr merge --merge --delete-branch
```
