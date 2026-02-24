---
inclusion: always
---

# Spec-Driven Development

## Overview

This project uses a product spec and per-component specs in `.kiro/specs/`. Each spec has its own folder with the standard 3-file format. Steering docs in `.kiro/steering/` define how you work (standards, conventions). Specs define what you're building (requirements, architecture, tasks).

## Spec Hierarchy

```
.kiro/specs/
├── chatbot-app/        # Product spec: system architecture, entities, API surface, component boundaries
├── infrastructure/     # CDK stacks, AWS resources, deployment
├── backend/            # Lambda handlers, services, DynamoDB, Bedrock
├── frontend/           # React UI, components, state, routing
└── security/           # JWT, MFA, encryption, GDPR, middleware — layers on top
```

The **chatbot-app** spec is the product-level spec. It defines the overall system architecture, core entities, API surface, and component responsibilities. All component specs reference `chatbot-app/design.md` for the architecture they're implementing.

### chatbot-app
Product-level spec. Core entities (User, Conversation, Message), system architecture (React → API Gateway → Lambda → DynamoDB/Bedrock/Cognito), API surface, component responsibility boundaries. All component specs reference this design. Does not map to a single implementation directory — it defines what all components collectively build.

### infrastructure
AWS CDK stacks: DatabaseStack (DynamoDB), AuthStack (Cognito), SecurityStack (WAF), ComputeStack (Lambda), ApiStack (API Gateway), MonitoringStack (CloudWatch). Resource naming, stack dependencies, environment configuration. Maps to `implementation/infrastructure/`.

### backend
Lambda function handlers: ChatHandler (Bedrock integration), AuthHandler (token validation). Services: AuthService, ChatService, AIService, ConversationService, CacheService. DynamoDB repository layer. Request validation (Joi). Maps to `implementation/backend/`.

### frontend
React application with AWS Cloudscape Design System. Auth UI, chat interface, conversation management. Zustand stores (auth, chat, conversations, UI). API client with auth interceptors. Routing with protected routes. Accessibility and PWA. Built with Vite for fast development and optimized production builds. Maps to `implementation/frontend/`.

### security
Security hardening that layers on top of backend and frontend. JWT service (key rotation, JWKS caching), MFA/TOTP service, encryption service (AES-256-GCM, KMS), input sanitization middleware, security headers, GDPR compliance (data export, deletion, consent, audit), security monitoring. Code lives in `implementation/backend/` and `implementation/frontend/` — the spec tracks the work, not a separate deployment unit.

## Spec Dependencies

```
chatbot-app
    │
    ▼
infrastructure
    │
    ├────────┐
    ▼        ▼
backend   frontend
    │        │
    └────────┘
         │
         ▼
     security
```

**Spec creation order**: chatbot-app → infrastructure → backend → frontend → security

When working on a component, always check its upstream dependencies:
- **chatbot-app** has no spec dependencies (references steering docs only)
- **infrastructure** depends on: chatbot-app (system architecture, component boundaries)
- **backend** depends on: chatbot-app (entities, API surface), infrastructure (DynamoDB schema, Lambda config, API routes)
- **frontend** depends on: chatbot-app (entities, API surface), infrastructure (API URL, Cognito config), backend (API contracts)
- **security** depends on: chatbot-app, infrastructure, backend, frontend (layers on top of all)

## Spec Sizing

Specs are loaded into the agent's context window via `@` references. Oversized specs waste context and crowd out the code the agent needs to see. Write specs for the agent, not for an auditor.

**Target line counts per file:**
- requirements.md: under 110 lines
- design.md: under 160 lines
- tasks.md: under 80 lines

**Total per component: under 350 lines across all three files.**

### What to include

**requirements.md** — Brief user stories (1-2 lines each). EARS notation (WHEN/SHALL) works well for acceptance criteria but isn't required for every requirement. Non-functional requirements as bullet points with numbers (e.g., "< 500ms p95"). Error scenarios only where the handling is non-obvious.

**design.md** — One architecture diagram (ASCII or brief description). Data models as TypeScript interfaces (just the fields, no JSDoc). API contracts as endpoint + request/response type (not full examples). Component list with one-line descriptions. Key decisions with brief rationale.

**tasks.md** — Checkbox list grouped by phase. One line per task. Dependencies noted inline. No time estimates (the agent doesn't use them). No acceptance criteria (that's in requirements.md).

### What to leave out

- Input/output specifications per requirement (the design covers this)
- Traceability matrices
- Glossaries and document control sections
- Detailed error handling tables (handle this in code, not spec)
- Performance expectations repeated per-requirement (state once in non-functional section)
- Full code examples (the agent will write its own)
- Version history and approval checklists

### Where verbose detail goes

If you need comprehensive documentation (for stakeholders, audits, onboarding), put it in `docs/` or keep it in `specifications/` as reference material. The `.kiro/specs/` files are working documents for the agent, not the system of record for compliance.

## 3-File Format

Every spec folder contains exactly three files:

### requirements.md
What the component must do. EARS format (WHEN/SHALL) is recommended for acceptance criteria but not mandatory for every requirement.

```
WHEN [condition]
THE SYSTEM SHALL [expected behavior]
```

Include: user stories, acceptance criteria, error scenarios, performance targets. Do not include implementation details — that belongs in design.md.

### design.md
How the component will be built. Include: architecture diagram, data models (TypeScript interfaces), API contracts, component list, key decisions.

Reference `chatbot-app/design.md` for system architecture and component boundaries. Reference steering docs for development standards (`PROJECT_STANDARDS.md`, `DEVELOPMENT_SETUP.md`). Reference other component designs when there are integration points (e.g., frontend design references backend API contracts).

### tasks.md
Ordered implementation tasks with checkboxes. Each task should be completable in a single session. Include dependencies on tasks in other component specs where relevant.

```markdown
## Phase N: [Phase Name]
- [ ] Task description
  - Depends on: infrastructure 1.2
- [ ] Task description
```

Update task status as work progresses.

## Referencing Specs

In Kiro CLI chat, reference specs with file paths:
```
@.kiro/specs/frontend/design.md
@.kiro/specs/backend/requirements.md
```

When implementing a component, load its spec for context:
```
@.kiro/specs/frontend/tasks.md
@.kiro/specs/frontend/design.md
Let's start with task 1.
```

## Creating a New Component Spec

1. Create the folder: `.kiro/specs/<component-name>/`
2. Start with requirements.md — define what the component does using EARS format
3. Write design.md — define how it will be built, referencing steering docs and upstream specs
4. Write tasks.md — break the design into ordered, trackable tasks
5. Add a dependency entry to this document if the component interacts with others

Do not skip steps. Requirements must exist before design. Design must exist before tasks.

## Keeping Specs in Sync

When implementation reveals that a requirement or design needs to change:
1. Update the component spec first (requirements.md or design.md)
2. Update tasks.md to reflect the change
3. If the change affects another component's contract (e.g., API shape), update that component's spec too
4. Note the change in a commit message referencing the spec

## Working with Kiro

### Starting a new component
```
I need to implement the backend component.
@.kiro/specs/backend/requirements.md
@.kiro/specs/backend/design.md
@.kiro/specs/backend/tasks.md
Let's start with Phase 1.
```

### Continuing work
```
@.kiro/specs/backend/tasks.md
Continue with the next unchecked task.
```

### When you need context from another component
```
@.kiro/specs/chatbot-app/design.md
@.kiro/specs/infrastructure/design.md
@.kiro/specs/backend/design.md
Show me how the backend integrates with the infrastructure.
```

### When requirements change
```
@.kiro/specs/backend/requirements.md
Update requirement 3 to support pagination with cursor-based tokens instead of offset.
Then update design.md and tasks.md accordingly.
```

## Spec Templates

### requirements.md Template
```markdown
# [Component Name] Requirements

## User Stories

### Story 1: [Title]
As a [role], I want [goal] so that [benefit].

**Acceptance Criteria:**
- WHEN [condition] THE SYSTEM SHALL [behavior]
- WHEN [condition] THE SYSTEM SHALL [behavior]

### Story 2: [Title]
...

## Non-Functional Requirements

### Performance
- API response time < 500ms p95
- Frontend initial load < 3s

### Security
- All endpoints require authentication
- Input validation on all user data

### Scalability
- Support 1000 concurrent users
- Handle 100 requests/second

## Error Scenarios

### Scenario 1: [Title]
WHEN [error condition]
THE SYSTEM SHALL [error handling behavior]
```

### design.md Template
```markdown
# [Component Name] Design

## Architecture

```
[ASCII diagram or brief description]
```

References:
- System architecture: `chatbot-app/design.md`
- Development standards: `PROJECT_STANDARDS.md`

## Data Models

```typescript
interface IEntity {
  id: string;
  field: string;
  timestamp: number;
}
```

## API Contracts

### Endpoint Name
- **Method**: POST /path
- **Request**: `IRequestType`
- **Response**: `IResponseType`
- **Errors**: 400, 401, 500

## Components

### ComponentName
Brief description of responsibility.

## Key Decisions

### Decision 1: [Title]
**Choice**: [What was chosen]
**Rationale**: [Why]
**Alternatives**: [What was considered]

## Dependencies

- infrastructure: DynamoDB table schema, Lambda configuration
- chatbot-app: Core entity definitions
```

### tasks.md Template
```markdown
# [Component Name] Tasks

## Phase 1: [Phase Name]
- [ ] Task description
- [ ] Task description
  - Depends on: infrastructure 1.2

## Phase 2: [Phase Name]
- [ ] Task description
- [ ] Task description

## Phase 3: [Phase Name]
- [ ] Task description
- [ ] Task description
```

## Best Practices

### Do
- Keep specs under 350 lines total
- Use TypeScript interfaces for data models
- Reference upstream specs for integration points
- Update tasks.md as you complete work
- Check dependencies before starting a component
- Use EARS format for clear acceptance criteria

### Don't
- Copy-paste code examples into specs
- Duplicate information across multiple specs
- Write specs without checking dependencies
- Start implementation before design is complete
- Let specs drift from implementation
- Include time estimates or detailed scheduling

### When to Update Specs
- Before starting implementation (create/review)
- When requirements change (update requirements.md)
- When design changes (update design.md)
- When completing tasks (check off in tasks.md)
- When API contracts change (update both sides)
- When adding new features (add to appropriate spec)

### Spec Review Checklist
- [ ] Requirements are clear and testable
- [ ] Design references upstream dependencies
- [ ] Data models use TypeScript interfaces
- [ ] API contracts specify request/response types
- [ ] Tasks are ordered and have dependencies noted
- [ ] Total line count under 350
- [ ] No implementation details in requirements
- [ ] No duplicate information across files
