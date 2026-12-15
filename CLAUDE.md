@AGENTS.md

# SALORA website: working rules

- The owner is the SALORA founder, who does not code. Explain changes in plain language and do the technical work yourself.
- Business facts (menu, prices, brand rules, tagline "Elevate Your Taste") come from `C:\Users\tamzi\OneDrive\Documents\SALORA HQ\00 Brain\`; website notes in `website-tech.md` there. Update that file when something important about the site changes.
- **Git:** after every finished change, save a snapshot (`git add -A` + commit with a plain-English message ending in the Co-Authored-By line). Never commit `.env*` files or secrets. Never rewrite or delete history. If a GitHub remote named `origin` exists, push after committing.
- Try risky changes on a branch first and tell the owner how to undo.
