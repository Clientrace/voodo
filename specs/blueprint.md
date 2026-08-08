# [Feature/System Name] Specification

## Scope — When to Use This Template

**This template is for feature and system specs only.** Use it when the document defines *behavior to be built*: something with inputs, outputs, states, and a definition of done.

| Use this template | Do **not** use this template |
| :--- | :--- |
| A new feature or user-facing capability | Standards, conventions, and style guides |
| A subsystem or service | Reference material describing what already exists |
| A data model or API contract | Architecture overviews and ADRs |
| A migration or refactor with a defined end state | Runbooks, checklists, onboarding docs |

**Standards documents organize by subject matter, not by this template.** A style guide has no change log ceremony, no acceptance criteria, and no "definition of done" — it is descriptive and permanent, whereas a feature spec is prescriptive and completed. Forcing one into this shape buries the content under empty scaffolding.

Current standards documents, which are exempt:

* `specs/ui.md` — UI standards: color, elements, styling conventions. Organized by subject (Foundation → Color → Elements → Geometry/Type/Motion → coding rules).

If a document does not clearly fit either category, it is probably a standards document. Default to exempt.

---

// ==== this section should auto filled by the agent ==== 
> **Version:** 1.2.0  
> **Last Updated:** YYYY-MM-DD  

---

## 1. Metadata & Change Log
*Treat this as the contract version history. Every breaking spec change bumps the minor/major version.*

| Version | Date | Author | Description of Changes | Linked Commit / PR |
| :--- | :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-03-01 | @alex | Initial signed specification | `#a1b2c3` |
| 1.1.0 | 2026-03-05 | @sam | Added Redis caching layer & TTL constraints | `#d4e5f6` |
// ==== this section should auto filled by the agent ==== 

---

## 2. Executive Goal & Boundaries

### 2.1 Intent / Objective
A concise 1-3 sentence description of *what* needs to be built and *why*. 

### 2.2 In-Scope
* [ ] Feature requirement 1
* [ ] Feature requirement 2

### 2.3 Explicit Out-of-Scope (Non-Goals)
*Critical: AI agents will aggressively add logical-seeming features unless forbidden here.*
* NOT adding multi-tenancy support in this iteration.
* NOT supporting mobile layouts for this release.

---

## 3. Strict Machine-Readable Contracts

### 3.1 Data Structures & Schemas
*Explicit Zod, JSON Schema, or TypeScript interfaces. Do not use plain prose for types.*

```typescript
// Input Contract
export interface CreateUserRequest {
  email: string; // Must match standard RFC 5322
  role: 'admin' | 'editor' | 'viewer';
  organizationId: string; // UUID v4
}
```

