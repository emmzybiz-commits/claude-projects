#!/usr/bin/env bash
# Install four third-party Claude Code marketing tools, pinned to the commits
# that were reviewed on 2026-12-26. Change a pin only after reviewing the diff.
# Sellbird is a separate app (it sends email) and is not installed here.
set -euo pipefail

SRC="${MARKETING_SRC:-$HOME/.local/share/marketing-plugins}"

fetch() { # owner/repo commit
    local dir="$SRC/${1##*/}"
    [ -d "$dir/.git" ] || git init -q "$dir"
    git -C "$dir" fetch -q --depth 1 "https://github.com/$1" "$2"
    git -C "$dir" checkout -q --detach "$2"
}

fetch sergebulaev/linkedin-skills     690673a8f3a35af334ce5b816dce40d533bad9fe
fetch zubair-trabzada/geo-seo-claude  989cae01e8ebbc42a9ec798eb9e7cb423f5ec89c
fetch AgriciDaniel/claude-ads         c2b4bd3f2194a4d8de8b9f015d9806b0cb71f9e8
fetch AgriciDaniel/claude-seo         63e1a5905c709e2149f0143d6c29b67892baa140

for name in linkedin-skills claude-ads claude-seo; do
    claude plugin marketplace add "$SRC/$name"
done
claude plugin install linkedin-skills@linkedin-skills
claude plugin install paid-ads@ai-marketing-hub-claude-ads
claude plugin install claude-seo@agricidaniel-claude-seo

# GEO SEO ships its own installer, not a plugin.
bash "$SRC/geo-seo-claude/install.sh" </dev/null
