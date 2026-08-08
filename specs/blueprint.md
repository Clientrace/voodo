# [Feature/System Name] Specification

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
