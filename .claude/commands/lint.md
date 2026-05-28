Run ESLint across the entire project, automatically fix all fixable violations, and produce a clear formatted report of what changed and what still needs attention.

## Instructions

Follow these steps in order:

### 1. Baseline scan
Run `npm run lint 2>&1` and record the full output. Count the total number of errors and warnings reported. If the output contains "0 problems" or is empty, print a success message and stop — there is nothing to fix.

### 2. Auto-fix
Run `npm run lint:fix 2>&1` to automatically fix all fixable violations.

### 3. Capture changes
Run `git diff --stat` to get the list of files that were modified. Then run `git diff` to get the full diff of every change made by the auto-fix.

### 4. Re-scan
Run `npm run lint 2>&1` again to identify any violations that could not be auto-fixed.

### 5. Output a formatted report

Structure the report as follows:

---

## Lint Report

### Summary
A one-line status: either ✅ all issues resolved, or ⚠️ X issues remain after auto-fix.

### Issues Found
List each file and violation from the baseline scan, grouped by file.

### Auto-fixed Changes
For each file that was modified, show:
- The filename
- A concise description of what changed (e.g. "removed trailing comma", "added missing semicolon")
- The relevant diff lines (show the `-` and `+` lines, skip the `@@` header noise)

If no files were changed, say so explicitly.

### Remaining Issues
If any violations remain after the fix, list each one with its file, line number, rule name, and a brief explanation of what needs to be done manually. If none remain, confirm the project is clean.

---

Keep the tone concise and informative. Use code blocks for file paths and rule names.
