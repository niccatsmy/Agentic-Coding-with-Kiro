# Agentic Coding with Kiro (V2)

A guide for running the Agentic Coding with Kiro workshop using spec-driven development.

Based on the workshop [Agentic Coding with Kiro](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec)

## Workshop Objectives

1. Understand how steering documents and feature specs structure a project
2. Experience the full lifecycle: steering docs → feature spec → working code
3. Become comfortable using Kiro CLI for spec-driven development

## Audience & Format

- **Audience**: Developers (familiar with CDK, Lambda, DynamoDB)
- **Duration**: 2–3 hours
- **Tooling**: Kiro CLI
- **Goal**: Learn the spec-driven methodology. The chatbot is the vehicle, not the deliverable.

**IMPORTANT NOTE** If running this workshop in an AWS supplied account, use the architecture guidance supplied in the [Architecture Design](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/01-foundation/04-architecture-design). Substantially deviating from this may result in permission issues when attempting to deploy resources in temporary accounts. 

---

## How Kiro Handles Spec-Driven Development

Kiro IDE and Kiro CLI both support structured planning before implementation, but the mechanics differ.

**Kiro IDE** has a built-in spec system. Create a Feature Spec through the Kiro panel, and the agent generates three files in `.kiro/specs/`: `requirements.md` (Easy Approach to Requirements Syntax or EARS notation — WHEN/SHALL criteria), `design.md` (architecture, data models), and `tasks.md` (trackable steps with real-time status). Tasks execute from the IDE directly. Hooks support 10 event types and can be configured with natural language actions or shell commands.

**Kiro CLI** does not have this same prescriptive spec system. It has the `/plan` agent — a read-only conversational planner activated with `/plan` or `Shift+Tab`. It asks questions, explores your codebase, produces an implementation plan, and hands off to the execution agent. Plans live in conversation context, not files. Task tracking uses `/todo` (experimental). Hooks support 5 lifecycle events, configured in JSON, shell commands only.

**How this workshop handles both:**

- **IDE users**: Use the native spec system to create specs. The planning prompts, review checklists, and structure in this runbook guide *what* to put in your specs, regardless of how you create them.

- **CLI users**: The runbook provides prompts, steering docs, and bash hooks that recreate the spec-file workflow manually. The `/plan` agent drives the planning conversation; the execution agent writes the spec files after plan approval.

Steering docs (`.kiro/steering/`) work on both surfaces. The IDE auto-generates foundational files and supports four inclusion modes (always, fileMatch, manual, auto). The CLI loads them for the default agent automatically but needs explicit resource declarations for custom agents.

This workshop was adapted for Kiro CLI users. However prompts can be used within the Kiro IDE. The Spec feature will flow through the design process within the IDE (see: [Specs](https://kiro.dev/docs/specs/))

---

## Key Concept: Steering Docs vs Specs

Kiro draws a clear boundary between these two:

**Steering docs** = *how you work*. Standards, conventions, patterns, architecture guidelines. Reusable across projects. They live in `.kiro/steering/` and are loaded into every agent conversation.

**Specs** = *what you're building*. Requirements, design, and tasks for a specific feature. Project-specific. They live in `.kiro/specs/<feature-name>/` and are referenced when working on that feature.

A spec is **feature-oriented** — it describes something a user needs ("AI-powered chat conversations"), not a technical layer ("the backend" or "the infrastructure"). A single feature spec will produce code across infrastructure, backend, and frontend because features cut vertically through all layers.

---

## Workshop Structure

We create one spec, implement from it, then create a second spec. Full cycle first, then repeat the pattern.

| Phase | What Happens | Why does it matter |
|---|---|---|
| **0 — Foundation** | Project setup, steering docs, hooks | Steering docs = how you work. Specs = what you build. |
| **1 — AI Chat Spec** | Create the "AI Chat Conversations" spec | The 3-file format, EARS criteria, /plan workflow, vertical feature slicing |
| **2 — Implement from Spec** | Implement tasks from the AI Chat spec | The agent uses the spec to write code |
| **3 — User Auth Spec** | Create the "User Authentication" spec | Repeating the pattern, cross-spec references |
| **Wrap-up** | Discussion | Pattern is repeatable and requirements shareable|

### Why feature specs?

The original workshop has four sections (infrastructure, backend, frontend, security). Those are implementation *layers*, not features. A user doesn't need "infrastructure" — they need "AI-powered conversations". That feature requires DynamoDB tables (infrastructure), a Lambda handler calling Bedrock (backend), and a chat UI (frontend).

Kiro specs are *feature-oriented or bug-oriented*. (see: [Kiro Specs](https://kiro.dev/docs/specs/))

---

## Phase 0: Foundation (20 min)

The scaffolding that makes everything else work. Create this as a team so everyone is working from the same `steering` docs.

### 0.1 Create the project

Original Workshop [Project Foundation](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/01-foundation)


```bash
mkdir MyCoolChatbot && cd MyCoolChatbot
git init
```

Set up the monorepo structure:

```
MyCoolChatbot/
├── implementation/
│   ├── infrastructure/    # CDK stacks
│   ├── backend/           # Lambda handlers + services
│   └── frontend/          # React app
├── scripts/               # Deploy, setup, validation scripts
├── .kiro/
│   ├── steering/          # Always-loaded context — how you work
│   ├── specs/             # Feature specs — what you build
│   ├── hooks/             # Agent lifecycle scripts
│   └── agents/            # Agent configuration
├── package.json           # Root workspace config
├── tsconfig.base.json     # Shared TypeScript config
└── .gitignore
```

Initialize npm workspaces, TypeScript configs, ESLint, Jest, React — follow the workshop's Foundation section for exact setup.

### 0.2 Create steering docs

Use the templates in the [setup](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/01-foundation/01-project-setup) for inspiration on prompting to create your steering docs.

Steering docs go in `.kiro/steering/` and are loaded into the agent's context automatically. They capture *how you work*, the standards, conventions, architecture guidelines for your team or project. They do not capture what you're building as that's what specs are for.

| File | Inclusion | Purpose |
|---|---|---|
| `project-context.md` | `always` | Architecture decisions, tech stack rationale, development workflow, monorepo structure |
| `project-standards.md` | `always` | TypeScript version, Node runtime, coding standards, test coverage targets, accessibility |
| `aws-architecture.md` | `fileMatch: *infrastructure*` | Serverless best practices, API Gateway config, Bedrock, DynamoDB patterns |
| `security-requirements.md` | `fileMatch: *security*` | Auth patterns, data protection, AWS security, IAM policies |
| `spec-structure.md` | `always` | How specs are organised, sizing budgets, 3-file format |

Each file needs front matter:
```yaml
---
inclusion: always
---
```
(or `fileMatch` with a `fileMatchPattern` for targeted docs)

Inclusion determines when the doc is loaded. Using `always` means it's included into every conversation, regardless of what files you're working on. Use this for global context like architecture decisions and coding standards.

#### What goes in steering docs:

**Include:** Tech stack decisions and rationale, coding conventions, testing standards, AWS best practices, security guidelines, file naming patterns, communication patterns (REST, JSON, JWT), performance targets.

**Do not include:** Feature requirements, user stories, product scope. Those belong in specs. The Kiro docs are explicit about this: "This pattern defines how you work, not what you're building."

The agent will follow these conventions when writing code without being told each time.

#### Creating the spec-structure steering doc

Most steering docs (project-context, project-standards, aws-architecture, security-requirements) capture domain knowledge your team already has. Write those directly.

The **spec-structure** doc is different — it defines how spec-driven development works in your project. Use this prompt to have the agent create it:

Example prompt to guide spec driven process for this workshop:

```md
Create a steering doc at .kiro/steering/spec-structure.md that defines how
spec-driven development works in this project.

Front matter: inclusion: always

This is a process document — how the team works with specs, not product design.

Cover:
- Spec hierarchy: list the specs in .kiro/specs/ and what each covers
- Dependency order for creating specs (which specs reference which)
- 3-file format: what goes in requirements.md, design.md, tasks.md
- Sizing: specs are loaded into the agent's context, so keep them concise.
  Target under 80 lines for requirements, under 120 for design, under 60
  for tasks. Under 300 total per spec. (**might need to vary, keeping it succinct for the workshop)**
- What to leave out of specs (traceability matrices, full code examples,
  version history)
- How to reference specs (@.kiro/specs/<name>/design.md)
- How to keep specs in sync when changes affect other components

Important constraints:
- Each spec folder contains exactly three files. Do not create READMEs
  or other files in spec folders.
- Steering docs define how you work. Specs define what you build.
  Do not put product requirements or system architecture in this file.
```

### 0.3 Configure MCP servers

MCP tools are loaded from `.kiro/settings/mcp.json` on every agent start (including after `/compact`).

```
Create .kiro/settings/mcp.json with the AWS documentation MCP server configured:

{
  "mcpServers": {
    "aws-documentation": {
      "command": "uvx",
      "args": ["awslabs.aws-documentation-mcp-server@latest"],
      "env": {
        "FASTMCP_LOG_LEVEL": "ERROR",
        "AWS_DOCUMENTATION_PARTITION": "aws"
      }
    }
  }
}
```

Verify with `/mcp` — you should see the server connected. MCP servers are optional for this workshop but useful for CDK patterns.

You may need to re-start the cli to see the MCP loaded.

[Optional] Perhaps there are other MCPs you want to include? Popular options with official MCP servers include Github, [Atlasssian](https://www.atlassian.com/blog/announcements/remote-mcp-server), or the [AWS Diagram MCP](https://awslabs.github.io/mcp/servers/aws-diagram-mcp-server)

### 0.4 Hooks: IDE vs CLI

Hooks automate validation and other tasks during the agent lifecycle. The two tools handle them differently:

**Kiro IDE** — Hooks are defined as `.kiro.hook` files in `.kiro/hooks/` and fire based on events like file saves, file deletions, or manual triggers. They're not tied to a specific agent. Actions can be natural language prompts ("Ask Kiro") or shell commands. They work automatically for everyone on the project.

**Kiro CLI** — Hooks are agent-level. They're defined inside an agent config file (`.kiro/agents/<name>.json`) and only fire when that agent is active. Triggers are lifecycle events: `agentSpawn`, `userPromptSubmit`, `preToolUse`, `postToolUse`, `stop`. Actions are shell commands only. The built-in default agent (`kiro_default`) does not support custom hooks — you must create a named custom agent.

This means: in the IDE, hooks fire for everyone automatically. In the CLI, you need to create a custom agent and switch to it.

**If running this workshop in Kiro IDE**: Follow the workshop's Hook UI instructions directly. Create the two hooks with natural language actions as written. They'll fire automatically.

**If running in Kiro CLI**: You can create a custom agent with hooks (next step). This is optional — the spec-driven workflow works without hooks. Hooks add automated validation but aren't required.

### 0.5 Custom agents and hooks [CLI only — optional]

#### What are custom agents?

Custom agents let you configure specialised behaviours in Kiro CLI: which tools are available, what resources are loaded, and what hooks fire. 

Agents are defined in `.kiro/agents/<name>.json` (project-level) or `~/.kiro/agents/<name>.json` (global). Switch between agents with `/agent swap <name>`.

#### Creating a spec-dev agent with hooks

You can run `/agent create spec-dev` and set up the config file or try prompting:

```
Create a custom Kiro CLI agent for spec-driven development.

Create these 3 files:

1. .kiro/agents/spec-dev.json — a custom agent config:
   - name: "spec-dev"
   - description: "Spec-driven development agent with validation hooks"
   - resources: load steering docs (file://.kiro/steering/**/*.md)
   - includeMcpJson: true
   - hooks:
     - agentSpawn: run "bash .kiro/hooks/check-spec-status.sh"
     - postToolUse with matcher "fs_write": run "bash .kiro/hooks/check-spec-size.sh"

2. .kiro/hooks/check-spec-status.sh — "Specification Validator" (runs on agent start):
   - Scan all subdirectories under .kiro/specs/
   - For each spec found, check if it has all 3 files (requirements.md, design.md, tasks.md)
   - For existing files, validate expected sections:
     - requirements.md: must contain EARS criteria (WHEN/SHALL patterns)
     - design.md: must contain architecture/data model/API/interface sections
     - tasks.md: must contain task checkboxes (- [ ])
   - Check total line count per spec against 300-line budget
   - Report: specs ready, specs incomplete (with specific issues), no specs yet
   - If no specs exist, suggest starting with the first feature spec

3. .kiro/hooks/check-spec-size.sh — "Documentation Sync" (runs after file writes):
   - Read hook event JSON from stdin to get file_path
   - Only check files in .kiro/specs/, silently exit for anything else
   - Size check with these budgets:
     - requirements: 80 lines, design: 120 lines, tasks: 60 lines
   - Section completeness check:
     - requirements.md: warn if no EARS criteria (WHEN/SHALL)
     - design.md: warn if no TypeScript interfaces
     - tasks.md: warn if no task checkboxes
   - Cross-reference check: if the file references other spec paths
     (.kiro/specs/<name>/<file>.md), warn if those files don't exist
   - Output all warnings to stdout

Both hook scripts must be executable bash scripts.
Make them executable after creating.
```

Then switch to the agent:

```
/agent swap spec-dev
```

You'll need to swap to this agent at the start of each new conversation. The built-in `kiro_default` agent doesn't run these hooks — only the `spec-dev` agent does.

**If you prefer not to use a custom agent, skip this step.**

### 0.6 Commit foundation

```bash
git add .
git commit -m "Project foundation: structure, steering docs, hooks, agent config"
```

---

## Phase 1: Create the "AI Chat Conversations" Feature Spec (45 min)

This is the core learning phase for spec driven development.

### Why this feature

"AI Chat Conversations" is the core of the chatbot. It's what a user actually needs: send a message, get an AI response, see conversation history. This single feature cuts through every layer of the stack:

| What the feature needs | Layer | Implementation |
|---|---|---|
| DynamoDB tables for conversations + messages | Infrastructure | CDK constructs |
| API Gateway routes for `/conversations` and `/messages` | Infrastructure | CDK + API config |
| ChatHandler Lambda calling Bedrock | Backend | Lambda function + AIService |
| ConversationService + MessageRepository | Backend | Services + DynamoDB data access |
| ChatInterface + ConversationList components | Frontend | React + Cloudscape |
| chatStore + conversationStore | Frontend | Zustand state management |
| Input validation on messages | Security concern | Handled via steering doc guidance |

See example [Technical and Non Technical Requirements](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/01-foundation/03-requirements-gathering)


### Step 1: /plan

```
/plan

I'm creating a feature spec for "AI Chat Conversations" — the core chat
feature of our chatbot application.

Context (steering docs the agent should already have):
- .kiro/steering/project-context.md (architecture, tech stack)
- .kiro/steering/project-standards.md (coding standards, testing)
- .kiro/steering/aws-architecture.md (AWS patterns)

The spec goes in .kiro/specs/ai-chat/ with three files:
requirements.md, design.md, tasks.md.

This feature covers the full vertical slice:
- Users can start new conversations and view conversation history
- Users send messages and receive AI-powered responses via Bedrock (Claude)
- Messages persist in DynamoDB and are retrievable
- The chat UI shows message list, input, typing indicators, conversation sidebar
- API endpoints: POST/GET /conversations, POST/GET /conversations/{id}/messages

This means the spec will define work across layers:
- Infrastructure: DynamoDB tables (conversations, messages with GSIs),
  API Gateway routes, ChatHandler Lambda definition
- Backend: ChatHandler Lambda code, AIService (Bedrock client),
  ChatService, ConversationService, MessageRepository, validation schemas
- Frontend: ChatInterface, ConversationList, MessageBubble components,
  chatStore + conversationStore (Zustand), API client

What this spec does NOT cover (separate features):
- User authentication (login, register, Cognito) — that's a separate feature spec
- Security hardening (JWT rotation, MFA, encryption, GDPR) — separate feature spec
- Monitoring and alerting — covered by steering doc guidelines

Key decisions to think through:
- DynamoDB table design: separate tables for conversations and messages,
  or single-table design?
- Bedrock model selection and prompt engineering approach
- Message pagination strategy (cursor-based vs offset)
- Real-time updates: polling vs WebSocket vs just request-response for now?
- Conversation context window: how many previous messages to send to Bedrock?
- Error handling: what happens when Bedrock is slow or fails?

Help me think through what this feature needs.

Use the AWS documentation MCP server to research current serverless architecture patterns and incorporate AWS Well-Architected Framework principles into your design.

Create a high-level architecture diagram showing all major components and their relationships.
```

Use these examples as a guide:  
- [Requirements](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/01-foundation/03-requirements-gathering)
- [Architecture Design](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/01-foundation/04-architecture-design)


### Step 2: Answer the plan agent's questions

The plan agent may ask about:
- DynamoDB table design and access patterns, see [Table Design Example](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/04-backend/03-data-management)
- Bedrock integration approach (model, streaming, context management), see [Bedrock Integration Example](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/04-backend/04-integrations#exercise-4.1:-amazon-bedrock-integration)
- UI component structure and state management, see [UI Component Example](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/03-frontend/01-design-system)
- API contract details, see [API Design and Specification](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/04-backend/01-api-design)
- Error handling and edge cases

This conversation IS requirements refinement. The agent is reading the steering docs (architecture patterns, coding standards, security standards) and asking about feature-specific decisions.

### Step 3: Approve the plan

Check before approving:
- Are all the requirements covered?
- Does it reference the steering docs for conventions?
- Is anything out of scope creeping in (auth flows, MFA, encryption)?

### Step 4: Write the spec files

```
Write the spec files for the AI Chat feature based on that plan.

Create:
- .kiro/specs/ai-chat/requirements.md 
- .kiro/specs/ai-chat/design.md 
- .kiro/specs/ai-chat/tasks.md 

Follow the sizing and format rules in the steering docs.

requirements.md: Use EARS format (WHEN/SHALL) for acceptance criteria.
  Cover: starting conversations, sending messages, receiving AI responses,
  viewing history, error scenarios, performance targets.

design.md: Include DynamoDB table schemas (TypeScript interfaces),
  API endpoint contracts (method + path + request/response types),
  Lambda handler structure, React component hierarchy, Zustand store shapes,
  Bedrock integration approach. Keep it concise — interfaces and contracts,
  not full implementations.

tasks.md: Order tasks so infrastructure comes first (tables, API routes,
  Lambda definition), then backend (handler code, services, repositories),
  then frontend (components, stores, API client). Each task should be
  completable in a single session.
```

### Step 5: High Level Review

**Requirements check:**
- [ ] User stories cover: start conversation, send message, receive AI response, view history
- [ ] EARS criteria are present (WHEN user sends a message / THE SYSTEM SHALL...)
- [ ] Performance targets specified (response time, pagination limits)
- [ ] Error scenarios covered (Bedrock timeout, invalid input)
- [ ] Auth/security concerns are OUT of scope (noted as assumptions or separate feature)

**Design check:**
- [ ] DynamoDB table schemas defined (partition key, sort key, GSIs)
- [ ] API contracts specified (endpoints, request/response types)
- [ ] Lambda handler structure is clear
- [ ] Bedrock integration approach defined (model, prompt format, context window)
- [ ] React component hierarchy specified
- [ ] Zustand store shapes defined
- [ ] Component interactions are clear (which component calls which store/API)

**Tasks check:**
- [ ] Infrastructure tasks first (DynamoDB tables, API Gateway, Lambda definition)
- [ ] Backend tasks second (handler code, services, repositories)
- [ ] Frontend tasks third (components, stores, wiring)
- [ ] Each task is one session of work
- [ ] Tasks have checkboxes
- [ ] Total across 3 files is under 300 lines 


The hooks should have validated the spec on write. If `check-spec-size.sh` fired, discuss what it flagged — sizing, missing EARS criteria, missing interfaces.

### Step 6: Commit and compact

Remember to manage your context!

```
!git add .kiro/specs/ai-chat/
!git commit -m "Add AI Chat Conversations feature spec"
/compact
```

---

## Phase 2: Implement from Spec

Pick a task from the AI Chat spec's `tasks.md`. You can implement one task at a time or run all tasks consecutively.

**IDE users**: Open `tasks.md` in the Kiro spec panel and click the task to start implementation. The agent has spec context automatically.

**CLI users**: Point the agent at the task and spec files:

```
Implement task 1 from .kiro/specs/ai-chat/tasks.md

Use .kiro/specs/ai-chat/design.md for the table schemas and API contracts.
The implementation must match the design.md specifications.
```

**What to look out for:**
- The agent reads `tasks.md` to know *what* to do and `design.md` to know *how* to build it
- Partition keys, sort keys, GSIs come from `design.md`, not from the agent's general knowledge
- The EARS criteria in `requirements.md` inform what the code needs to satisfy
- If the agent deviates from the spec, you catch it in review — the spec is the contract

### Review the code

Does the code match what the spec said?

- [ ] Table names, partition keys, sort keys match `design.md`
- [ ] GSIs are present and correctly configured
- [ ] API routes match the endpoint contracts in `design.md`
- [ ] Encryption and backup settings follow `aws-architecture.md` steering doc

If something doesn't match, dig in to whether the implementation is incorrect or whether the spec requires updating.

### Run the app

Deploy and run the app! You may still need to debug some issues. Take note of what works and what doesn't. Does it differ or was there a gap in the specifications? You can use this to improve on your specs and steering docs.

You may want to ask the agent to do this for you or use the agent to troubleshoot any errors.

### Commit

```
!git add implementation/
!git commit -m "Implement from AI Chat spec"
```

---

## Phase 3: Create the "User Authentication" Feature Spec

Second spec. Participants repeat the pattern with less hand-holding.

### Feature Description

User Authentication involves Cognito setup (infrastructure), auth handler and token management (backend), login/register UI and protected routes (frontend). It shows how a second spec references the first (API patterns, DynamoDB patterns from ai-chat).

| What the feature needs | Layer | Implementation |
|---|---|---|
| Cognito user pool, app client, identity pool | Infrastructure | CDK constructs |
| API Gateway Cognito authorizer | Infrastructure | CDK + API config |
| AuthHandler Lambda, AuthService | Backend | Lambda function + Cognito SDK |
| Token management, session handling | Backend | Services |
| LoginForm, RegisterForm, ForgotPasswordForm | Frontend | React + Cloudscape |
| authStore, ProtectedRoute wrapper | Frontend | Zustand + React Router |

### Step 1: `/plan`

```
/plan

I'm creating a feature spec for "User Authentication" — registration,
login, logout, and session management.

Context (steering docs):
- .kiro/steering/project-context.md
- .kiro/steering/project-standards.md
- .kiro/steering/aws-architecture.md
- .kiro/steering/security-requirements.md

Existing spec to reference:
- .kiro/specs/ai-chat/design.md (API patterns, DynamoDB patterns to follow)

The spec goes in .kiro/specs/user-auth/ with three files:
requirements.md, design.md, tasks.md.

This feature covers:
- User registration with email and password
- User login with credential validation
- JWT token issuance and refresh
- Logout and session invalidation
- Protected API routes (Cognito authorizer on API Gateway)
- Login/register UI with form validation
- Auth state management (authStore)
- Protected route wrapper for frontend routing

Spans across layers:
- Infrastructure: Cognito user pool, app client, identity pool, IAM roles
- Backend: AuthHandler Lambda, AuthService, token management, Cognito SDK
- Frontend: LoginForm, RegisterForm, ForgotPasswordForm, authStore, ProtectedRoute

Does NOT cover:
- MFA/TOTP (that's the security hardening feature)
- JWT key rotation (security hardening)
- GDPR compliance (security hardening)
- Chat functionality (that's the AI Chat feature)

Key decisions:
- Cognito user pool vs custom auth
- Password policy (length, complexity)
- Token expiry times (access: 15min, refresh: 7 days?)
- Session management approach
- Frontend auth state persistence (localStorage vs sessionStorage)

Help me think through what this feature needs.

Use the AWS Documentation MCP to check for best practices.
```

- Example [Authentication & Authorisation Requirements](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/05-security/01-authentication-authorization)

### Step 2: Answer questions, approve plan

Participants should be more independent here. The pattern is the same as Phase 1 — the agent asks questions, you refine, you approve.

Note how the agent references the ai-chat spec to stay consistent with existing API patterns and DynamoDB conventions. Specs build on each other.

### Step 3: Write the spec files

```
Write the spec files for the User Authentication feature based on that plan.

Create:
- .kiro/specs/user-auth/requirements.md
- .kiro/specs/user-auth/design.md
- .kiro/specs/user-auth/tasks.md

Follow the sizing and format rules in the steering docs.

requirements.md: Use EARS format for acceptance criteria.
  Cover: registration, login, token refresh, logout, protected routes,
  error scenarios, performance targets.

design.md: Include Cognito configuration, API endpoint contracts,
  Lambda handler structure, React component hierarchy, authStore shape.
  Reference ai-chat/design.md for consistent patterns.

tasks.md: Infrastructure first (Cognito, API Gateway authorizer),
  then backend (auth handler, services), then frontend (forms, store,
  protected routes).
```

### Step 4: Review

**Requirements check:**
- [ ] Registration flow: input validation, Cognito signup, email verification
- [ ] Login flow: credential validation, token issuance, error handling
- [ ] Token refresh mechanism is defined
- [ ] Logout invalidates tokens/sessions
- [ ] Auth/security boundary is clear — no MFA/encryption/GDPR leaking in

**Design check:**
- [ ] Cognito configuration specified (password policy, app client settings)
- [ ] API contracts match the pattern from ai-chat spec
- [ ] AuthHandler Lambda structure is clear
- [ ] Frontend forms have validation rules
- [ ] authStore shape is defined
- [ ] ProtectedRoute component behavior is specified

**Tasks check:**
- [ ] Infrastructure tasks first, backend second, frontend third
- [ ] Each task is one session of work
- [ ] Total across 3 files is under 300 lines

### Step 5: Commit and compact

```
!git add .kiro/specs/user-auth/
!git commit -m "Add User Authentication feature spec"
/compact
```

---

## Wrap-up

### What participants built

```
.kiro/
├── steering/              ← How you work (always loaded)
│   ├── project-context.md
│   ├── project-standards.md
│   ├── aws-architecture.md
│   ├── security-requirements.md
│   └── spec-structure.md
├── specs/
│   ├── ai-chat/          ← Feature spec: AI-powered conversations
│   │   ├── requirements.md
│   │   ├── design.md
│   │   └── tasks.md
│   └── user-auth/        ← Feature spec: authentication
│       ├── requirements.md
│       ├── design.md
│       └── tasks.md
├── hooks/                 ← Automated spec validation
└── agents/                ← Agent config
implementation/
└── infrastructure/        ← CDK code written FROM the spec
```

### The pattern for spec-driven development

```
Steering docs (how you work — standards, conventions, architecture)
    ↓ always in agent context
/plan conversation (define a feature)
    ↓ agent asks questions, refines requirements
requirements.md (WHAT the feature does — EARS criteria)
    ↓
design.md (HOW it works — schemas, contracts, components across all layers)
    ↓
tasks.md (ordered implementation steps — infra → backend → frontend)
    ↓
implement each task → code
```

### Feature specs vs component specs

The workshop used a feature-oriented approach because that's how Kiro's spec system works. Each spec describes something a user needs. The tasks within a spec cross technical layers.

An alternative is component-oriented specs (one for infrastructure, one for backend, etc.). That creates cleaner separation between layers but requires cross-referencing between specs. For teams that prefer component specs, the original workshop runbook (v1) takes that approach.

### What comes next (not in the workshop)

The chatbot has one more feature that would get its own spec:

**"Security Hardening" feature spec** (`.kiro/specs/security/`):

What it covers:
- JWT key rotation and JWKS caching
- MFA/TOTP for user accounts
- Field-level encryption for sensitive data (KMS)
- Input sanitization middleware (XSS, injection prevention)
- GDPR compliance (data export, deletion, consent)
- Security headers (CSP, HSTS, X-Frame-Options)

This spec is different — it modifies existing code rather than creating new features. Tasks would note which existing files they change.

### Key takeaways for discussion

1. **Steering docs define how you work.** Standards, conventions, architecture guidelines. Loaded into every conversation. Not feature requirements.
2. **Specs define what you're building.** One spec per feature. Requirements, design, and tasks in three files. Feature-oriented, not layer-oriented.
5. **The agent uses specs as contracts.** During implementation, the spec is the source of truth — not the agent's general knowledge. If the code doesn't match the spec, one of them is wrong.
5. **Hooks can enforce quality automatically.** Sizing, section completeness, EARS criteria — checked on every write.
6. **The pattern is repeatable.** Auth feature, security feature, any new feature — same workflow: /plan → requirements → design → tasks → implement.

---

## Appendix: Security Hardening Feature Spec

For participants continuing after the workshop.

### Security Hardening Feature Spec

```
/plan

I'm creating a feature spec for "Security Hardening" — layering security
controls on top of the existing chat and auth features.

Context (steering docs):
- .kiro/steering/project-context.md
- .kiro/steering/security-requirements.md

Existing specs to reference:
- .kiro/specs/ai-chat/design.md (what needs securing)
- .kiro/specs/user-auth/design.md (auth system to harden)

The spec goes in .kiro/specs/security/ with three files:
requirements.md, design.md, tasks.md.

This feature covers:
- JWT key rotation with JWKS caching
- MFA/TOTP: setup, verification, backup codes, recovery flow
- Field-level encryption: AES-256-GCM via KMS for sensitive data
- Input sanitization middleware: XSS, SQL injection, prototype pollution
- Security headers: CSP, HSTS, X-Frame-Options, X-Content-Type-Options
- Per-user rate limiting on API endpoints
- GDPR compliance: data export, account deletion, consent management, audit logs
- Security monitoring: failed auth tracking, anomaly detection

This spec MODIFIES existing code — it doesn't create new features:
- Adds middleware to existing Lambda handlers
- Adds MFA challenge flow to existing auth UI
- Adds encryption to existing data storage
- Adds security headers to existing API responses

Does NOT cover:
- Basic auth flows (that's user-auth)
- Chat functionality (that's ai-chat)
- AWS resource definitions (WAF, Cognito are in user-auth infra)

Key decisions:
- Key rotation frequency and JWKS cache TTL
- MFA enforcement policy (required vs optional)
- Which fields get encrypted (email, PII, message content?)
- GDPR data retention periods
- Rate limiting thresholds (per-user, per-IP)
- CSP policy (strict vs permissive)

Help me think through what this feature needs.
```

**Review checklist:**
- [ ] JWT key rotation strategy is defined
- [ ] MFA flow is complete (setup, verification, backup codes, recovery)
- [ ] Encryption scope is clear (which data, which algorithm, KMS config)
- [ ] Input sanitization covers OWASP Top 10 relevant attacks
- [ ] Security headers are listed with values
- [ ] Rate limiting thresholds are specified
- [ ] GDPR requirements are complete (export, delete, consent, audit, retention)
- [ ] Tasks note which existing files they modify
- [ ] No basic auth or chat logic leaking in
- [ ] Total across 3 files is under 300 lines

---

## Implementation Order (Full Project)

For participants implementing the full chatbot after the workshop:

1. **AI Chat feature** — infrastructure tasks first (DynamoDB, API Gateway, Lambda definitions), then backend (handler code, services, Bedrock integration), then frontend (components, stores, API client).

2. **User Authentication feature** — infrastructure tasks (Cognito), then backend (auth handler, token management), then frontend (login/register UI, auth state, protected routes).

3. **Security Hardening feature** — backend middleware first (JWT rotation, input sanitization, rate limiting), then encryption services, then frontend security (MFA UI, CSP), then GDPR compliance.

Within each feature, deploy infrastructure before writing backend code (AWS resources must exist). Test backend before building frontend (API must work).

---

## Resources

- [Agentic Coding with Kiro Workshop](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec)
- [Kiro Docs: Specs](https://kiro.dev/docs/specs)
- [Kiro Docs: Steering](https://kiro.dev/docs/steering)
- [Kiro Blog: From Chat to Specs](https://kiro.dev/blog/from-chat-to-specs-deep-dive)
- [Kiro Blog: Stop Repeating Yourself (Steering)](https://kiro.dev/blog/stop-repeating-yourself)
- [Kiro adopts ACP](https://kiro.dev/blog/kiro-adopts-acp/)
- [2026 Agentic Coding Trends Report](https://resources.anthropic.com/hubfs/2026%20Agentic%20Coding%20Trends%20Report.pdf)
- [Living Spec](https://github.com/tomasmihalyi/living-spec-power)

