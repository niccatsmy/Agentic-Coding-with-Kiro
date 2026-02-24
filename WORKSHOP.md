# Agentic Coding with Kiro (V3)

A hands-on guide to spec-driven development with Kiro. CLI-first, with IDE callouts where relevant.

## What We're Building

An AI-powered chatbot: React frontend, Lambda backend, DynamoDB storage, Bedrock AI.

```
┌──────────────┐     ┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│  React App   │────>│ API Gateway │────>│   Lambda     │────>│  DynamoDB    │
│  (Cloudscape │     │  (REST)     │     │  (Node 20)   │     │  (Tables)    │
│   + Vite)    │     │             │     │              │────>│              │
└──────────────┘     └─────────────┘     │  Services:   │     └──────────────┘
                                         │  - Chat      │
                                         │  - AI        │     ┌──────────────┐
                                         │  - Conv.     │────>│  Bedrock     │
                                         └──────────────┘     │  (Claude)    │
                                                              └──────────────┘
```

| Layer | Tech |
|---|---|
| Frontend | React, Cloudscape Design System, Zustand, Vite |
| API | API Gateway (REST), CORS |
| Backend | Lambda (Node.js 22, TypeScript), Zod validation |
| Data | DynamoDB (on-demand), two tables |
| AI | Bedrock (Claude), prompt compaction |
| Infra | CDK (TypeScript) |

**The chatbot is the vehicle. The goal is learning spec-driven development with Kiro.**

The original AWS workshop is available at [Agentic Coding with Kiro](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec), but this guide is self-contained.

**Important:** If running this workshop in an AWS-supplied account, follow the architecture guidance from the [Architecture Design](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/01-foundation/04-architecture-design) section. Deviating may cause permission issues in temporary accounts.

---

## Part 1: The .kiro Directory — How It All Fits Together

Everything the agent needs to know about your project lives in `.kiro/`:

```
.kiro/
├── steering/     ← How you work (conventions, standards) — always loaded
├── specs/        ← What you're building (per-feature plans) — feature-scoped
├── skills/       ← Reusable workflows (portable) — open standard, 30+ tools
├── hooks/        ← Automated checks — validation, linting, git diffs
├── agents/       ← Specialized configs — CLI only, optional
└── settings/     ← MCP servers, tool config
```

### When to use what

Use this decision flowchart when deciding where something belongs:

- **Knowledge that applies to ALL tasks?** — Steering doc. Standards, conventions, architecture guidelines. Loaded based on inclusion mode (`always`, `fileMatch`, `manual`, or `auto`).
- **A specific feature to plan and build?** — Spec. Start with `/plan`, generate the 3-file format, implement from it.
- **A repeatable process done the same way every time?** — Skill. "When asked to create a spec, generate 3 files in this format." Fires every time someone does that type of work.
- **Need specialized tool access or lifecycle hooks?** — Custom agent. Strict tool restrictions, pre-approved permissions, complex hook chains.

### Skills vs Specs

A **spec** is a living project artifact: the blueprint for "AI Chat Conversations" with requirements, design, tasks. It guides implementation, gets updated when reality diverges from the plan, and remains as documentation and institutional memory after shipping. Think of it like a blueprint that evolves as you build.

A **skill** is a reusable process: "when asked to create a spec, generate 3 files in this format." It fires every time someone does that type of work. Think of it like a standard operating procedure.

Why the workshop teaches both:
- In the IDE, you click "Create Spec" and the panel guides you through it — the process is built in
- In the CLI, there's no spec panel. You need to tell the agent how to create specs consistently
- A `create-spec` skill solves this: it teaches the CLI agent the same process the IDE panel provides
- The skill is committed to git — every team member and every compatible tool gets the same process

Skills follow the open [Agent Skills standard](https://agentskills.io), adopted by 30+ tools including Claude Code, Cursor, VS Code, Gemini CLI, Junie, and more. A skill written for Kiro CLI also works in other tools. Specs are Kiro-specific (the 3-file format in `.kiro/specs/`).

**How teams share skills:**
- Commit `.kiro/skills/` to the repo — everyone gets them via `git pull`
- Import from GitHub URLs for community/public skills
- Global skills in `~/.kiro/skills/` for personal workflows across all projects

### IDE vs CLI comparison

| Capability | IDE | CLI |
|---|---|---|
| Specs | Native panel, click to create | Files in `.kiro/specs/`, create via skill or prompt |
| Planning | Spec creation wizard | `/plan` (read-only conversation) |
| Skills | Auto-activate from `.kiro/skills/` | Auto-activate or invoke manually |
| Steering | Auto-loaded, 4 inclusion modes | Auto-loaded for default agent |
| Hooks | `.kiro.hook` files, 10+ event types | Agent-level JSON config, 5 lifecycle events |
| Task tracking | Live status in spec panel | Checkbox updates in `tasks.md` |
| Context mgmt | Automatic | `/clear`, `/compact`, `/context` |

---

## Part 2: Foundation Setup

### 2.1 Project scaffolding

```bash
mkdir MyCoolChatbot && cd MyCoolChatbot
git init
```

Monorepo structure:

```
MyCoolChatbot/
├── implementation/
│   ├── infrastructure/    # CDK stacks
│   ├── backend/           # Lambda handlers + services
│   └── frontend/          # React app
├── scripts/               # Deploy, setup, validation scripts
├── .kiro/
│   ├── steering/          # Always-loaded context
│   ├── specs/             # Feature specs
│   ├── skills/            # Reusable workflows
│   ├── hooks/             # Agent lifecycle scripts
│   └── settings/          # MCP, tool config
├── package.json           # Root workspace config
├── tsconfig.base.json     # Shared TypeScript config
└── .gitignore
```

Initialize npm workspaces, TypeScript configs, ESLint, Jest, React. Follow the workshop's [Foundation section](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/01-foundation) for exact setup.

> **Tip:** Use `!` prefix for bash commands in Kiro CLI (e.g., `!npm init -y`). No need to leave the conversation.

### 2.2 Steering docs

Steering docs capture your repo's conventions — think of them as a "custodian" for the codebase. They live in `.kiro/steering/` and are loaded into every agent conversation automatically.

Create these steering docs:

| File | Inclusion | Purpose |
|---|---|---|
| `project-context.md` | `always` | Architecture decisions, tech stack, monorepo structure |
| `project-standards.md` | `always` | TypeScript, Node runtime, coding standards, test coverage |
| `aws-architecture.md` | `fileMatch: *infrastructure*` | Serverless best practices, API Gateway, Bedrock, DynamoDB |

Each file needs front matter:

```yaml
---
inclusion: always
---
```

(or `fileMatch` with a `fileMatchPattern` for targeted docs)

**What goes in steering docs:** Tech stack decisions, coding conventions, testing standards, AWS best practices, naming patterns, performance targets.

**What does NOT go in steering docs:** Feature requirements, user stories, product scope. Those belong in specs.

Use prompts to have the agent help write each one, or write them directly from your team's existing knowledge.

> **Tip:** Start with one steering file. The whole team contributes over time. Point to other files for specifics rather than creating one massive doc. For multi-repo setups (iOS/Android), each repo gets its own steering docs. Share conventions across repos via skills, not steering.

Verify with `/context show` — your steering docs should appear in the loaded context.

> **IDE:** Steering docs work identically. The IDE also supports `manual` and `auto` inclusion modes beyond `always` and `fileMatch`.

### 2.3 Create the spec-creation skill

This is the bridge between CLI and IDE's native spec panel. It teaches the agent how to generate the 3-file spec format consistently.

Create `.kiro/skills/create-spec/SKILL.md`:

```yaml
---
name: create-spec
description: Create a feature specification with requirements, design, and tasks files. Use when planning a new feature or creating spec files in .kiro/specs/.
---
```

The skill body contains instructions for:
- Creating the 3-file structure in `.kiro/specs/<feature-name>/`
- EARS format for requirements (WHEN/SHALL criteria)
- Design file structure (schemas, API contracts, component hierarchy)
- Tasks file structure (ordered checkboxes, infra --> backend --> frontend)
- Sizing constraints (under 300 lines total)
- Reading steering docs for project conventions before generating

The Agent Skills format uses frontmatter (name, description) + markdown instructions. The name and description are loaded at startup for progressive disclosure — the full instructions load only when the skill activates.

> **Tip:** Commit `.kiro/skills/` to git. Everyone on the team gets the skill via `git pull`. It also works in Claude Code, Cursor, and 30+ other tools that support the Agent Skills standard.

Verify with `/context show` — the skill should appear in loaded context.

### 2.4 MCP servers (optional)

MCP tools extend the agent's capabilities. The AWS documentation MCP is useful for CDK patterns during implementation.

Create `.kiro/settings/mcp.json`:

```json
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

Verify with `/mcp` — you should see the server connected. You may need to restart the CLI.

> **Tip:** Some MCPs (Jira, Figma) require more setup — OAuth flows, API tokens, etc. Start with the AWS docs MCP. Add others later as needed.

### 2.5 Hooks

Hooks automate checks that run during the agent lifecycle. Create a `stop` hook that shows what the agent changed after every turn.

For CLI users, hooks require a custom agent. Create `.kiro/agents/dev.json`:

```json
{
  "name": "dev",
  "description": "Development agent with git diff on stop",
  "resources": [
    { "type": "file", "uri": "file://.kiro/steering/**/*.md" }
  ],
  "includeMcpJson": true,
  "hooks": {
    "stop": [
      { "command": "git diff --stat" }
    ]
  }
}
```

Switch to the agent:

```
/agent swap dev
```

Now after every agent turn, you'll see which files were modified. This is how you catch unwanted deletions — the hook shows every file the agent touched. Review before committing.

> **Tip:** This is one of the most effective trust-building patterns. The git diff hook gives you visibility into every change. If the agent deleted or modified files you didn't expect, you see it immediately. Over time, you learn when to trust larger changes and when to inspect closely.

> **IDE:** Hooks are `.kiro.hook` files with natural language actions. 10+ event types including file saves, spec task execution, and manual triggers. Create hooks through the IDE's hook UI.

### 2.6 Commit and clear

```
!git add . && git commit -m "Project foundation: structure, steering docs, skill, hooks"
/clear
```

> **Tip:** Use `/clear` aggressively. Context "rot" — stale context from previous work — degrades response quality. The agent starts making decisions based on old conversation state rather than current code. Start each major task with a clean slate. Your steering docs, specs, and skills are on disk — the agent reads them when it needs them.

---

## Part 3: Your First Spec — AI Chat Conversations

This is the core learning phase. You'll plan a feature, generate a spec, review it, and implement from it.

### 3.1 Start planning with `/plan`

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
- User authentication (login, register, Cognito) — separate feature spec
- Security hardening (JWT rotation, MFA, encryption, GDPR) — separate feature spec
- Monitoring and alerting — covered by steering doc guidelines

Key decisions to think through:
- DynamoDB table design: separate tables vs single-table?
- Bedrock model selection and prompt engineering approach
- Message pagination strategy (cursor-based vs offset)
- Real-time updates: polling vs WebSocket vs request-response for now?
- Conversation context window: how many messages to send to Bedrock?
- Error handling: what happens when Bedrock is slow or fails?

Help me think through what this feature needs.
```

The `/plan` agent is read-only — it can't write files. This is intentional. You're designing before building. If the agent tries to jump to code, redirect: "We're still planning."

> **IDE:** Open the Specs panel, click `+`, choose "Feature", describe "AI Chat Conversations". The IDE guides you through requirements -> design -> tasks with a wizard.

### 3.2 Answer questions and approve the plan

The plan agent will ask about:
- DynamoDB table design and access patterns
- Bedrock integration approach (model, streaming, context management)
- UI component structure and state management
- API contract details
- Error handling and edge cases

This conversation IS requirements refinement. The agent reads the steering docs (architecture patterns, coding standards) and asks about feature-specific decisions. Answer the questions, refine scope, and approve the plan when it covers the right scope.

Check before approving:
- Are all requirements covered?
- Does it reference steering docs for conventions?
- Is anything out of scope creeping in (auth flows, MFA, encryption)?

### 3.3 Generate the spec files

After plan approval, prompt the agent to write the spec files. The `create-spec` skill from Part 2 should auto-activate here.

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

tasks.md: Order tasks so infrastructure comes first, then backend, then
  frontend. Each task should be completable in a single session.
```

If the skill doesn't auto-activate, reference it: "Use the create-spec skill to generate spec files for AI Chat."

Files created:
- `.kiro/specs/ai-chat/requirements.md` — EARS format (WHEN/SHALL criteria)
- `.kiro/specs/ai-chat/design.md` — schemas, contracts, components
- `.kiro/specs/ai-chat/tasks.md` — ordered implementation steps

> **Tip:** Don't let the agent explore the whole filesystem to "understand the project" before writing specs. Point it at your steering docs — that's what they're for. Exploratory reads are an anti-pattern: context bloats with irrelevant file contents, and response quality drops. Be direct about what context the agent needs.

> **IDE:** The spec panel generates these files automatically and shows live task status with checkboxes.

### 3.4 Review the spec

**Requirements checklist:**
- [ ] User stories cover: start conversation, send message, receive AI response, view history
- [ ] EARS criteria are present (WHEN user sends a message / THE SYSTEM SHALL...)
- [ ] Performance targets specified (response time, pagination limits)
- [ ] Error scenarios covered (Bedrock timeout, invalid input)
- [ ] Auth/security concerns are explicitly OUT of scope

**Design checklist:**
- [ ] DynamoDB table schemas defined (partition key, sort key, GSIs)
- [ ] API contracts specified (endpoints, request/response types)
- [ ] Lambda handler structure is clear
- [ ] Bedrock integration approach defined (model, prompt format, context window)
- [ ] React component hierarchy specified
- [ ] Zustand store shapes defined
- [ ] Key decisions documented with rationale

**Tasks checklist:**
- [ ] Infrastructure tasks first (DynamoDB tables, API Gateway, Lambda definition)
- [ ] Backend tasks second (handler code, services, repositories)
- [ ] Frontend tasks third (components, stores, wiring)
- [ ] Each task is one session of work
- [ ] Tasks have checkboxes
- [ ] Total across 3 files is under 300 lines

> **Tip:** The spec is a contract. During implementation, the agent uses `design.md` as the source of truth for table names, keys, API routes. If the spec is wrong, the code will be wrong. Review now, not later.

### 3.5 Commit and manage context

```
!git add .kiro/specs/ai-chat/ && git commit -m "Add AI Chat Conversations feature spec"
/clear
```

> **Tip:** After committing a spec, `/clear` is better than `/compact`. The spec files are on disk — the agent reads them when it needs them. No need to keep the planning conversation in context. Start fresh for implementation.

---

## Part 4: Implement from Spec

### 4.1 Pick a task and point the agent at the spec

Start a fresh conversation (or `/clear` first). Then give the agent a precise prompt:

```
Implement task 1 from .kiro/specs/ai-chat/tasks.md

Use .kiro/specs/ai-chat/design.md for the table schemas and API contracts.
The implementation must match the design.md specifications.
```

> **Tip:** One-shot prompting works well for implementation. Clear context -> precise prompt -> the agent reads the spec -> writes code. Don't build up a long conversation. If you need to implement three tasks, do three separate clear-prompt-implement cycles rather than one long session.

> **IDE:** Click the task in the spec panel. The agent has spec context automatically.

### 4.2 Watch how the agent uses the spec

Pay attention to how the agent works:
- It reads `design.md` for schemas and contracts
- It reads `requirements.md` for acceptance criteria
- Partition keys, sort keys, GSIs come from the spec, not the agent's general knowledge
- The EARS criteria tell it what the code must satisfy
- If the agent deviates from the spec, catch it in review

> **Tip:** Build trust incrementally. Start with one infrastructure task (e.g., DynamoDB table). Review the output against `design.md`. Does it match? Table names, keys, GSIs correct? If yes, move to the next task with more confidence. If not, refine your spec or steering docs — the problem is usually in the instructions, not the agent.

### 4.3 Review against spec

- [ ] Table names, keys, GSIs match `design.md`
- [ ] API routes match endpoint contracts
- [ ] Encryption/backup settings follow `aws-architecture.md` steering doc
- [ ] No files deleted or modified that you didn't expect

> **Tip:** Check the git diff hook output from Part 2.5. Every file the agent touched should be intentional. If it deleted or modified files you didn't expect, investigate before committing.

### 4.4 Deploy and test

Deploy infrastructure, run the app, test the feature. Note gaps between spec and reality — use these to improve specs and steering docs for next time.

> **Tip:** This workshop is greenfield (building from scratch). In brownfield projects, you'd spend more time on steering docs describing existing patterns, and use `/context add` to load existing code into context. Specs in brownfield describe changes to existing code, not new features from scratch. The same pattern applies — just with more emphasis on understanding what already exists.

### 4.5 Commit

```
!git add implementation/ && git commit -m "Implement AI Chat infrastructure from spec"
/clear
```

---

## Part 5: Second Spec — User Authentication

Participants repeat the pattern with less hand-holding. The goal is to show the workflow is repeatable and that specs build on each other.

### Feature description

User Authentication: registration, login, logout, token management, Cognito setup, protected routes. This feature spans:

| Layer | Implementation |
|---|---|
| Infrastructure | Cognito user pool, app client, identity pool, API Gateway authorizer |
| Backend | AuthHandler Lambda, AuthService, token management, Cognito SDK |
| Frontend | LoginForm, RegisterForm, ForgotPasswordForm, authStore, ProtectedRoute |

### The workflow

1. **Plan:** `/plan` with the feature description. Reference steering docs and the ai-chat spec for consistent patterns.

```
/plan

I'm creating a feature spec for "User Authentication" — registration,
login, logout, and session management.

Context:
- .kiro/steering/project-context.md
- .kiro/steering/project-standards.md
- .kiro/steering/aws-architecture.md

Existing spec to reference for consistent patterns:
- .kiro/specs/ai-chat/design.md (API patterns, DynamoDB conventions)

The spec goes in .kiro/specs/user-auth/ with three files.

This feature covers:
- User registration with email and password
- Login with credential validation
- JWT token issuance and refresh
- Logout and session invalidation
- Protected API routes (Cognito authorizer)
- Login/register UI with form validation
- Auth state management and protected route wrapper

Does NOT cover:
- MFA/TOTP (security hardening feature)
- JWT key rotation (security hardening feature)
- GDPR compliance (security hardening feature)
- Chat functionality (AI Chat feature)

Help me think through what this feature needs.
```

2. **Answer questions, approve plan.** Note how the agent references the ai-chat spec to stay consistent with existing API patterns and DynamoDB conventions. Specs build on each other.

3. **Generate spec.** The `create-spec` skill should auto-activate again.

```
Write the spec files for User Authentication based on that plan.

Create .kiro/specs/user-auth/requirements.md, design.md, tasks.md.
Reference ai-chat/design.md for consistent API and data patterns.
```

4. **Review.** Same checklists as Part 3 — EARS criteria, TypeScript interfaces, ordered tasks, under 300 lines total.

5. **Commit and clear.**

```
!git add .kiro/specs/user-auth/ && git commit -m "Add User Authentication feature spec"
/clear
```

> **Tip:** This is where shared skills pay off. The `create-spec` skill ensures consistent spec format across features. New team members get the same workflow just by pulling the repo. No onboarding doc needed for "how we write specs."

---

## Part 6: Custom Agents (Optional)

The `dev` agent from Part 2.5 is minimal — just a git diff hook. Custom agents become valuable when different tasks need different tool access, permissions, or automated checks. Here's a practical example.

### When custom agents help

- **Restricted tool access**: A review agent that can only read files, not modify them
- **Pre-approved permissions**: Reduce permission prompts for trusted, repetitive operations
- **Task-specific hooks**: Different hooks for different workflows (reviewing vs. developing vs. deploying)
- **Shared team workflows**: Committed to git alongside skills so the whole team gets consistent agents

### Example: A code review agent

Your team does code reviews. You want an agent that reviews PRs against your project standards — but it should only read code, never modify it. Create `.kiro/agents/code-review.json`:

```json
{
  "name": "code-review",
  "description": "Read-only agent for reviewing code against project standards",
  "resources": [
    { "type": "file", "uri": "file://.kiro/steering/**/*.md" },
    { "type": "skill", "uri": "skill://review-pr" }
  ],
  "includeMcpJson": true,
  "allowedTools": ["read_file", "list_directory", "search_files"],
  "hooks": {
    "agentSpawn": [
      { "command": "bash -c 'echo \"Branch: $(git branch --show-current)\"; git log --oneline -5'" }
    ]
  }
}
```

This agent:
- **Can only read** — `allowedTools` restricts it to read/search operations, so it can't accidentally modify code during a review
- **Loads project standards** — steering docs give it your naming conventions, patterns, and architecture guidelines
- **Uses a review skill** — a `review-pr` skill (you'd create this in `.kiro/skills/review-pr/SKILL.md`) teaches it your team's review checklist
- **Shows context on spawn** — the hook prints the current branch and recent commits so the reviewer starts with context

Switch to it when you want to review code:

```
/agent swap code-review
```

Then ask it to review changes:

```
Review the changes on this branch against our project standards. Focus on API contract consistency, error handling patterns, and naming conventions.
```

Switch back to `dev` when you're ready to write code again:

```
/agent swap dev
```

### Other agent ideas

| Agent | Purpose | Key config |
|-------|---------|------------|
| `code-review` | Read-only PR review against standards | `allowedTools` restricted to reads, loads review skill |
| `infra-deploy` | CDK deployment with safety checks | `postToolUse` hook runs `cdk diff`, loads AWS architecture steering |
| `db-migrate` | Database migration with validation | `agentSpawn` hook checks migration status, restricted to migration files |
| `docs-writer` | Documentation updates only | `allowedTools` restricted to markdown files, loads style guide |

> **Tip:** Most teams start with the `dev` agent from Part 2.5 and only add specialized agents when they hit a specific need — like wanting read-only reviews or automated deployment checks. Don't over-engineer agents upfront.

---

## Wrap-up

### What was built

```
.kiro/
├── steering/              ← How you work (always loaded)
│   ├── project-context.md
│   ├── project-standards.md
│   └── aws-architecture.md
├── specs/
│   ├── ai-chat/           ← Feature spec: AI-powered conversations
│   │   ├── requirements.md
│   │   ├── design.md
│   │   └── tasks.md
│   └── user-auth/         ← Feature spec: authentication
│       ├── requirements.md
│       ├── design.md
│       └── tasks.md
├── skills/
│   └── create-spec/       ← Reusable workflow: consistent spec generation
│       └── SKILL.md
├── hooks/                 ← Automated validation (if custom agent used)
├── agents/                ← Agent config (optional)
└── settings/              ← MCP servers
implementation/
└── ...                    ← Code written FROM the specs
```

### The pattern

```
Steering docs (how you work — standards, conventions)
    ↓ always in agent context
/plan (define a feature — read-only conversation)
    ↓ agent asks questions, refines requirements
Spec files via create-spec skill (requirements, design, tasks)
    ↓ review against checklists
/clear → implement each task → code
    ↓ review against design.md
Repeat for next feature
```

Where each piece fits:
- `steering/` = how you work (reusable across features)
- `skills/` = reusable workflows (portable across tools, shareable via git)
- `specs/` = what you build (per-feature, consumed during implementation)

### Discussion prompts

- How would this work in your brownfield codebase? What existing patterns would you capture in steering docs?
- What workflows would you turn into skills? PR review checklists? Migration playbooks? Incident response?
- Where do specs add value vs where are they overhead? What's the right granularity for your team?
- How would you handle specs that drift from implementation? When do you update the spec vs update the code?

---

## Appendix A: Security Hardening Spec (Take-Home Exercise)

A third feature spec for participants continuing after the workshop. This spec is different — it modifies existing code rather than creating new features.

```
/plan

I'm creating a feature spec for "Security Hardening" — layering security
controls on top of the existing chat and auth features.

Context:
- .kiro/steering/project-context.md
- .kiro/steering/aws-architecture.md

Existing specs to reference:
- .kiro/specs/ai-chat/design.md (what needs securing)
- .kiro/specs/user-auth/design.md (auth system to harden)

The spec goes in .kiro/specs/security/ with three files.

This feature covers:
- JWT key rotation with JWKS caching
- MFA/TOTP: setup, verification, backup codes, recovery
- Field-level encryption (AES-256-GCM via KMS) for sensitive data
- Input sanitization middleware (XSS, SQL injection, prototype pollution)
- Security headers (CSP, HSTS, X-Frame-Options)
- Per-user rate limiting on API endpoints
- GDPR compliance (data export, deletion, consent, audit logs)

This spec MODIFIES existing code — tasks should note which files they change.

Does NOT cover:
- Basic auth flows (that's user-auth)
- Chat functionality (that's ai-chat)

Help me think through what this feature needs.
```

**Review checklist:**
- [ ] JWT key rotation strategy defined
- [ ] MFA flow complete (setup, verification, backup codes, recovery)
- [ ] Encryption scope clear (which data, which algorithm, KMS config)
- [ ] Input sanitization covers OWASP Top 10 relevant attacks
- [ ] GDPR requirements complete (export, delete, consent, audit, retention)
- [ ] Tasks note which existing files they modify
- [ ] Total across 3 files under 300 lines

---

## Appendix B: Commands Quick Reference

| Command | What it does |
|---|---|
| `/plan` | Start a read-only planning conversation. The agent explores, asks questions, produces a plan. Can't write files. |
| `/clear` | Wipe conversation context. Start fresh. Use between major tasks. |
| `/compact` | Summarize conversation to reduce context size. Keeps key info, drops verbose history. |
| `/context show` | Show what's currently loaded — steering docs, skills, specs, MCP servers. |
| `/context add <path>` | Add a file or directory to context for the current conversation. |
| `/mcp` | Show connected MCP servers and their status. |
| `/agent swap <name>` | Switch to a custom agent. |
| `/agent create <name>` | Create a new custom agent config. |
| `!<command>` | Run a bash command without leaving the conversation (e.g., `!npm test`). |

---

## Appendix C: Hook Recipes

### Git diff on stop (show what changed)

```json
{
  "hooks": {
    "stop": [
      { "command": "git diff --stat" }
    ]
  }
}
```

### Linter on file write

```json
{
  "hooks": {
    "postToolUse": [
      {
        "matcher": "fs_write",
        "command": "npx eslint --fix $(cat /dev/stdin | jq -r '.file_path')"
      }
    ]
  }
}
```

### Spec size validation on write

```json
{
  "hooks": {
    "postToolUse": [
      {
        "matcher": "fs_write",
        "command": "bash .kiro/hooks/check-spec-size.sh"
      }
    ]
  }
}
```

The `check-spec-size.sh` script reads hook event JSON from stdin, checks if the written file is in `.kiro/specs/`, and validates line counts against budgets (requirements: 80, design: 120, tasks: 60 lines).

### Spec completeness on agent spawn

```json
{
  "hooks": {
    "agentSpawn": [
      { "command": "bash .kiro/hooks/check-spec-status.sh" }
    ]
  }
}
```

The `check-spec-status.sh` script scans `.kiro/specs/` subdirectories, verifies each has all 3 files, checks for EARS criteria in requirements and TypeScript interfaces in design, and reports status.

---

## Appendix D: Resources & Links

**Kiro Documentation**
- [Kiro Docs: Specs](https://kiro.dev/docs/specs)
- [Kiro Docs: Steering](https://kiro.dev/docs/steering)
- [Kiro Blog: From Chat to Specs](https://kiro.dev/blog/from-chat-to-specs-deep-dive)
- [Kiro Blog: Stop Repeating Yourself (Steering)](https://kiro.dev/blog/stop-repeating-yourself)
- [Kiro Blog: Kiro Adopts ACP](https://kiro.dev/blog/kiro-adopts-acp/)

**Standards & Community**
- [Agent Skills Standard](https://agentskills.io)
- [2026 Agentic Coding Trends Report](https://resources.anthropic.com/hubfs/2026%20Agentic%20Coding%20Trends%20Report.pdf)
- [Living Spec](https://github.com/tomasmihalyi/living-spec-power)

**Original AWS Workshop**
- [Agentic Coding with Kiro Workshop](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec)
- [Project Foundation](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/01-foundation)
- [Requirements Gathering](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/01-foundation/03-requirements-gathering)
- [Architecture Design](https://catalog.us-east-1.prod.workshops.aws/workshops/011d075f-d6fb-48d4-ad7b-41783305375c/en-US/03-spec/01-foundation/04-architecture-design)
