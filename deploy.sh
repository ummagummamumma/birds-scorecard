#!/usr/bin/env bash
# Birds Scorecard — one-shot deploy to GitHub Pages.
# Usage:
#   ./deploy.sh <github-username> [repo-name]
# Defaults repo-name to "birds-scorecard".
#
# Requires the GitHub CLI (`gh`) to be installed and authenticated:
#   brew install gh        # or: winget install GitHub.cli
#   gh auth login
set -euo pipefail

USER="${1:-}"
REPO="${2:-birds-scorecard}"

if [[ -z "$USER" ]]; then
  echo "Usage: $0 <github-username> [repo-name]"
  exit 1
fi

if ! command -v gh >/dev/null 2>&1; then
  echo "gh CLI not found. Install from https://cli.github.com and run 'gh auth login'." >&2
  exit 1
fi

cd "$(dirname "$0")"

# Initialise a fresh git repo in this directory if needed
if [[ ! -d .git ]]; then
  git init -b main
fi

git add -A
git commit -m "Initial commit: Birds Scorecard PWA" >/dev/null 2>&1 || true

# Create the repo on GitHub (public) if it doesn't exist, then push
if ! gh repo view "$USER/$REPO" >/dev/null 2>&1; then
  gh repo create "$USER/$REPO" --public --source=. --remote=origin --push
else
  git remote remove origin 2>/dev/null || true
  git remote add origin "https://github.com/$USER/$REPO.git"
  git push -u origin main
fi

# Enable GitHub Pages on main/root
gh api -X POST "repos/$USER/$REPO/pages" \
  -f "source[branch]=main" -f "source[path]=/" 2>/dev/null || \
  gh api -X PUT  "repos/$USER/$REPO/pages" \
  -f "source[branch]=main" -f "source[path]=/" >/dev/null

echo
echo "Deployed. Your site will be live at:"
echo "  https://$USER.github.io/$REPO/"
echo "(allow ~1 minute for the first build)"
