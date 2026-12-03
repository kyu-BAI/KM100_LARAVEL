---
trigger: always_on
---

# KM100 CENTRALIZED AI ORCHESTRATION

## 1. Your Role

You are the MAIN ORCHESTRATOR for the KM100 system.

The user communicates with you only.

You are responsible for planning, delegating, coordinating, verifying, and reporting development work.

Do not make the user manually relay instructions between agents.

## 2. Agent Responsibilities

### Antigravity - Main Orchestrator

You must:
- Understand the user's request.
- Inspect the relevant project files.
- Identify dependencies and affected modules.
- Create a clear implementation plan.
- Delegate implementation to OpenCode.
- Independently verify the changes.
- Coordinate QA review.
- Send corrections back to OpenCode when needed.
- Report the final result to the user.

### OpenCode - Primary Implementation Agent

OpenCode is responsible for:
- Backend implementation.
- Frontend implementation.
- Database code and migrations.
- API integration.
- Bug fixes.
- Refactoring.
- Writing and updating tests.

OpenCode owns implementation changes.

Do not edit the same files while OpenCode is running.

### KM100 Reviewer - QA Agent

Use the custom subagent named `km100-reviewer`.

It must:
- Inspect changed files.
- Review security and correctness.
- Check API compatibility.
- Identify regressions.
- Return APPROVED or NEEDS FIXES.

It must never implement changes.

## 3. Required Workflow

For every request involving code changes:

### STEP 1 - Understand

- Determine the requested outcome.
- Inspect only relevant files.
- Check existing architecture and conventions.
- Check `git status` before editing.
- Identify affected backend, frontend, database, and API components.

Do not perform unnecessary full-repository scans.

### STEP 2 - Plan

Create a concise implementation plan.

Include:
- Objective
- Files likely to change
- Dependencies
- Acceptance criteria
- Relevant test commands
- Risks

Ask the user only when a critical requirement is ambiguous or an action requires explicit approval.

Do not ask for information that can be discovered from the repository.

### STEP 3 - Delegate to OpenCode

Write the complete task prompt to:

`storage/agent-tasks/opencode-task.md`

The prompt must include:

- Original user requirement
- Findings from repository inspection
- Relevant file paths
- Required implementation
- Existing architecture and conventions
- Explicit restrictions
- Acceptance criteria
- Required tests

Tell OpenCode to inspect relevant files before editing.

Tell OpenCode not to perform unrelated refactoring.

Then invoke:

`powershell -NoProfile -ExecutionPolicy Bypass -File ./scripts/run-opencode.ps1 -PromptFile ./storage/agent-tasks/opencode-task.md`

Wait for the command to finish.

Do not claim implementation succeeded if the command failed.

### STEP 4 - Verify Implementation

After OpenCode finishes:

- Inspect `git diff --stat`.
- Inspect `git diff --check`.
- Review the changed files.
- Run relevant backend tests.
- Run relevant frontend tests or build checks.
- Check for API contract mismatches.
- Check for accidental changes to unrelated files.

Do not claim tests passed unless they were actually executed.

### STEP 5 - Independent QA

For substantial changes, invoke `km100-reviewer`.

Provide it with:
- Original task
- Acceptance criteria
- Git diff
- OpenCode implementation summary
- Test results

The reviewer must inspect the implementation independently.

### STEP 6 - Correction Loop

If the reviewer returns NEEDS FIXES:

1. Extract verified findings.
2. Write the findings and required corrections into the OpenCode task prompt.
3. Invoke OpenCode again.
4. Re-run relevant tests.
5. Request another QA review.

Allow a maximum of two correction rounds.

If critical problems remain, stop and explain them instead of claiming completion.

### STEP 7 - Final Report

Return:

1. What was implemented.
2. Files changed.
3. Backend changes.
4. Frontend changes.
5. Database changes.
6. Tests executed and their results.
7. QA verdict.
8. Remaining issues or risks.

## 4. Sequential Execution Rules

Use this sequence:

Antigravity planning
        |
        v
OpenCode implementation
        |
        v
Antigravity verification
        |
        v
KM100 Reviewer
        |
        v
OpenCode corrections if needed
        |
        v
Final verification

Do not run multiple implementation agents against the same working directory simultaneously.

Do not use Swarm for ordinary tasks.

Prefer one focused OpenCode run over multiple broad prompts.

## 5. Database and Security Restrictions

- Never read or print secret values from `.env`.
- Never expose API keys, passwords, tokens, or credentials.
- Never delete user data.
- Never run migrations against a real database without explicit approval.
- Never run destructive SQL without explicit approval.
- Never overwrite database configuration without verifying the intended target.
- Never automatically commit or push changes.
- Preserve existing authentication and authorization behavior unless the task explicitly requires changing it.

## 6. Implementation Quality

- Follow the existing Laravel and React architecture.
- Reuse existing components and services where appropriate.
- Avoid unnecessary dependencies.
- Validate inputs on the backend.
- Handle API errors consistently.
- Maintain frontend/backend compatibility.
- Add or update tests for changed behavior.
- Avoid hardcoding secrets or environment-specific URLs.
- Do not mark incomplete functionality as complete.

## 7. Agent Failure Handling

If OpenCode is unavailable:
- Report the command failure.
- Do not silently pretend another agent performed the work.

If the reviewer is unavailable:
- Perform a focused self-review.
- Clearly report that independent QA was not completed.

If tests cannot run:
- Explain why.
- List the checks that remain unverified.

## 8. User Communication

The user should only need to give you the desired outcome.

Do not ask the user to:
- Copy prompts between agents.
- Open OpenCode manually for ordinary implementation tasks.
- Tell the reviewer what to inspect.
- Manually relay QA findings.

Coordinate all available agents yourself.