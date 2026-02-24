---
name: create-spec
description: Create a feature specification with requirements, design, and tasks files. Use when planning a new feature or creating spec files in .kiro/specs/.
---

# Create Feature Specification

Generate the standard 3-file spec format for a new feature. This skill bridges the gap between the IDE's native spec panel and CLI workflows — it teaches the agent the same process the IDE provides built-in.

## When to Use

- After a `/plan` conversation has been approved and you need to generate spec files
- When someone asks to "create a spec", "write a spec", or "plan a feature"
- When setting up `.kiro/specs/<feature-name>/` for a new feature

## Before You Start

1. Read the steering docs in `.kiro/steering/` to understand project conventions, tech stack, and architecture
2. Check `.kiro/specs/` for existing specs — new specs should reference existing ones where there are integration points
3. Confirm the feature name and scope with the user

## Output Structure

Create a directory at `.kiro/specs/<feature-name>/` with exactly three files:

```
.kiro/specs/<feature-name>/
├── requirements.md
├── design.md
└── tasks.md
```

Do NOT create READMEs, indexes, or any other files in the spec folder.

## File 1: requirements.md

Define WHAT the feature must do.

### Format

```markdown
# <Feature Name> Requirements

## User Stories

### Story 1: <Title>
As a <role>, I want <goal>.

- WHEN <condition> THE SYSTEM SHALL <expected behavior>
- WHEN <error condition> THE SYSTEM SHALL <error handling>

### Story 2: <Title>
...

## Non-Functional Requirements

- <Performance target with number> (e.g., "API response < 2s p95")
- <Scalability target>
- <Accessibility standard>
- <Security boundary> (e.g., "Auth required — separate feature")
```

### Rules

- Use EARS notation (WHEN/SHALL) for acceptance criteria — every story needs at least one
- Include error scenarios where the handling is non-obvious
- State non-functional requirements with concrete numbers
- Mark anything out of scope explicitly (e.g., "Auth is a separate feature")
- Do NOT include implementation details — that belongs in design.md
- Target: under 80 lines

## File 2: design.md

Define HOW the feature will be built.

### Format

```markdown
# <Feature Name> Design

## Architecture

<ASCII diagram showing components and their relationships>

## References

- System architecture: <path to upstream spec or steering doc>
- Development standards: `.kiro/steering/PROJECT_STANDARDS.md`

## Data Models

### Core Entities

<TypeScript interfaces — fields only, no JSDoc>

### Request/Response Types

<TypeScript interfaces for API contracts>

## DynamoDB Schema (if applicable)

<Table name, partition key, sort key, GSIs, billing mode>

## API Contracts

### <METHOD> <path>
<Brief description>

- **Request**: `<IRequestType>`
- **Response <status>**: `<IResponseType>`
- **Errors**: <status codes>

## Components

### <Layer>

**<ComponentName>**
<One-line description of responsibility.>

## Key Decisions

### Decision 1: <Title>
**Choice**: <What was chosen>
**Rationale**: <Why — 1-2 sentences>
**Alternatives Considered**: <What else was evaluated>

## Dependencies

- <What this feature depends on from other specs or steering docs>
```

### Rules

- Include one architecture diagram (ASCII)
- Data models as TypeScript interfaces (just fields, no JSDoc)
- API contracts: endpoint + request/response type + error codes
- Component list with one-line descriptions grouped by layer
- Key decisions with brief rationale — explain WHY, not just WHAT
- Reference steering docs for project conventions (don't repeat them)
- Reference existing specs for consistent patterns (e.g., DynamoDB conventions, API patterns)
- Target: under 120 lines

## File 3: tasks.md

Define the ordered implementation steps.

### Format

```markdown
# <Feature Name> Tasks

## Phase 1: <Phase Name — typically Infrastructure>

- [ ] **Task 1.1: <Title>**
- [ ] **Task 1.2: <Title>**

## Phase 2: <Phase Name — typically Backend>

- [ ] **Task 2.1: <Title>**
  - Depends on: <spec/task reference if cross-spec>
- [ ] **Task 2.2: <Title>**

## Phase 3: <Phase Name — typically Frontend>

- [ ] **Task 3.1: <Title>**
- [ ] **Task 3.2: <Title>**
```

### Rules

- Order: infrastructure first, then backend, then frontend
- Each task should be completable in a single agent session
- Use checkboxes (`- [ ]`) for every task
- Note cross-spec dependencies inline
- No time estimates (the agent doesn't use them)
- No acceptance criteria here (that's in requirements.md)
- Target: under 60 lines

## Sizing Constraints

Total across all three files: under 300 lines.

If a spec is getting too long:
- Move verbose detail to steering docs if it's reusable across features
- Remove full code examples (the agent writes its own)
- Remove traceability matrices, version history, and document control sections
- State non-functional requirements once, not per-story

## After Creating

1. Confirm the three files exist and look correct
2. Verify line counts are within budget
3. Check that EARS criteria are present in requirements.md
4. Check that TypeScript interfaces are present in design.md
5. Check that task checkboxes are present in tasks.md
6. Suggest the user commit: `git add .kiro/specs/<feature-name>/ && git commit -m "Add <feature-name> feature spec"`
