# Issue: Git workflow: git add -N in update-brief.yml may not stage files correctly

**Problem:** The GitHub Actions workflow `update-brief.yml` uses `git add -N` (new flag) to stage data files. The `-N` flag only marks newly added files in the index without modifying already-tracked files. This means if data files are edited (not just newly created), they may not be properly staged for commit, leading to data updates not being included in the next commit/push.

**Impact:** When the `fetch-brief.mjs`, `update-elections.mjs`, or other data update scripts modify existing data files, those changes may not be captured in the Git commit, resulting in stale data in the repository.

**Suggested fix:**
- Replace `git add -N data/brief src/data/brief.json ...` with `git add -A data/brief src/data/brief.json ...` or `git add -A` to stage all changes
- Or use `git add --all` to ensure both new and modified files are staged
- Add a verification step after `git add` to confirm the expected files are staged

**Acceptance criteria:**
- [ ] Data file modifications are properly staged in GitHub Actions workflows
- [ ] Both new and existing data files are committed when changed
- [ ] No data changes are silently lost between update and commit
- [ ] Workflow remains functional with the fix