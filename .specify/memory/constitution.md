<!--
Sync Impact Report:
- Version change: INITIAL → 1.0.0
- Added sections: All sections (initial constitution)
- Principles defined: 7 core principles focused on code quality, testing, UX, and performance
- Templates requiring updates:
  ✅ plan-template.md (reviewed - compatible with constitution checks)
  ✅ spec-template.md (reviewed - compatible with user story approach)
  ✅ tasks-template.md (reviewed - compatible with test-first approach)
- Follow-up TODOs: None
-->

# Note App Constitution

## Core Principles

### I. Code Quality First (NON-NEGOTIABLE)

Every code contribution MUST meet the following quality standards before merge:

- **Clean Code**: Self-documenting code with meaningful names, single responsibility per function/class, maximum function length of 50 lines
- **Type Safety**: Strict typing enabled and enforced (no `any` types without explicit justification)
- **Code Review**: All changes require at least one approval from a maintainer who has verified principle compliance
- **Linting & Formatting**: Zero linting errors or warnings; auto-formatting on save configured and enforced
- **Documentation**: Public APIs and complex logic MUST include clear documentation with examples

**Rationale**: Code quality debt compounds exponentially. Enforcing standards from day one prevents technical debt accumulation and maintains long-term project velocity.

### II. Test-Driven Development (NON-NEGOTIABLE)

Development MUST follow the strict Red-Green-Refactor TDD cycle:

1. **Write Tests First**: Tests written and reviewed before implementation begins
2. **Tests Must Fail**: Verify tests fail initially (proving they test the right thing)
3. **Implement Minimally**: Write only enough code to make tests pass
4. **Refactor**: Clean up code while keeping tests green
5. **Coverage Gates**: Minimum 80% code coverage required; critical paths require 100%

**Rationale**: TDD ensures code correctness, provides living documentation, enables confident refactoring, and prevents regression. Tests define requirements before implementation bias occurs.

### III. Independent User Stories (MANDATORY)

Feature specifications and implementation tasks MUST be organized as independently testable user stories:

- **Priority-Driven**: Stories prioritized (P1, P2, P3...) by user value
- **MVP Slicing**: Each P1 story delivers a standalone viable increment
- **Independent Testing**: Every story can be tested without depending on other stories
- **Incremental Delivery**: Stories can be deployed independently to deliver value progressively
- **Clear Acceptance Criteria**: Given-When-Then scenarios define completion

**Rationale**: Independent stories enable parallel development, reduce risk, allow early user feedback, and ensure every increment delivers measurable value.

### IV. Testing Standards (MANDATORY)

Comprehensive testing strategy across multiple levels:

- **Unit Tests**: Test individual functions/methods in isolation; run in <1 second total; mock all external dependencies
- **Integration Tests**: Test component interactions, API contracts, data flow between services; run in <10 seconds
- **Contract Tests**: Verify API endpoints match documented contracts before and after changes
- **Performance Tests**: Critical paths must include performance assertions (response time, memory, throughput)
- **Test Organization**: Tests organized by user story to enable independent verification

**Rationale**: Multi-level testing catches different bug classes. Fast unit tests enable rapid feedback; integration tests verify system behavior; contract tests prevent breaking changes.

### V. User Experience Consistency (MANDATORY)

User-facing features MUST maintain consistency across the application:

- **Design System**: Use established UI components, patterns, and styling; no one-off custom components without justification
- **Accessibility**: WCAG 2.1 AA compliance required; semantic HTML, ARIA labels, keyboard navigation, screen reader support
- **Responsive Design**: Mobile-first approach; test on mobile, tablet, desktop viewports
- **Error Handling**: User-friendly error messages; no raw error stacks shown to users; provide actionable next steps
- **Loading States**: Show loading indicators for operations >200ms; skeleton screens for complex layouts
- **Feedback**: Immediate visual feedback for all user actions (clicks, form submissions, saves)

**Rationale**: Consistent UX reduces cognitive load, improves accessibility, builds user trust, and ensures the application is usable by everyone regardless of ability or device.

### VI. Performance Requirements (MANDATORY)

Performance budgets that MUST NOT be exceeded without explicit approval:

- **Response Time**: API endpoints <200ms p95, <500ms p99; UI interactions <100ms perceived response
- **Bundle Size**: JavaScript bundles <200KB gzipped; lazy-load routes and features
- **Memory**: Client-side memory usage <100MB for typical sessions; no memory leaks
- **Database**: Query execution <50ms p95; proper indexing on all foreign keys and frequent lookups
- **Rendering**: First Contentful Paint <1.5s; Time to Interactive <3.5s on 3G network
- **Monitoring**: Performance metrics tracked in CI/CD; regressions block deployment

**Rationale**: Performance is a feature. Slow applications frustrate users and reduce engagement. Proactive monitoring prevents performance degradation over time.

### VII. Observability & Debugging (MANDATORY)

All features MUST include comprehensive observability:

- **Structured Logging**: JSON logs with consistent fields (timestamp, level, context, user_id, request_id)
- **Error Tracking**: All errors logged with full context and stack traces; integration with error tracking service
- **Metrics**: Key operations instrumented (request rate, error rate, duration, business metrics)
- **Tracing**: Distributed tracing for cross-service requests; correlation IDs propagated
- **Debugging Info**: Development mode includes verbose logging; production logs sanitize sensitive data
- **Audit Trail**: User actions affecting data logged with who/what/when for compliance and debugging

**Rationale**: Debugging production issues without observability is guesswork. Comprehensive logging, metrics, and tracing enable rapid root cause analysis and reduce MTTR.

## Performance Standards

### Response Time Budgets

- **Critical Path Operations**: <100ms (note creation, editing, search)
- **Background Operations**: <1s (sync, export)
- **Startup Time**: App launch <2s cold start, <500ms warm start

### Resource Constraints

- **Memory**: <50MB typical usage, <100MB peak
- **Storage**: Efficient data structures; compression for large notes
- **Network**: Offline-first; batch sync operations; delta sync only

### Scalability Targets

- **Data Volume**: Support 10,000+ notes per user without degradation
- **Concurrent Operations**: Handle concurrent edits with conflict resolution
- **Search Performance**: Full-text search across all notes <200ms

## Development Workflow

### Feature Development Lifecycle

1. **Specification Phase**: Create spec with prioritized, independently testable user stories
2. **Planning Phase**: Research, design data models, define contracts
3. **Test Phase**: Write tests for first user story (P1), ensure they fail
4. **Implementation Phase**: Implement minimal code to pass tests
5. **Review Phase**: Code review verifies principle compliance
6. **Deployment Phase**: Deploy to staging, run integration tests, then production

### Quality Gates

Each phase has exit criteria that MUST be met before proceeding:

- **Spec Gate**: All acceptance criteria clearly defined; user stories prioritized and independent
- **Plan Gate**: Constitution check passed; no complexity violations; technical approach validated
- **Test Gate**: Tests written, reviewed, and failing; coverage targets defined
- **Implementation Gate**: All tests passing; code coverage ≥80%; linting clean; documentation complete
- **Review Gate**: At least one approval; no unresolved comments; manual testing verified
- **Deployment Gate**: CI/CD passing; performance tests passed; no new errors in monitoring

### Code Review Requirements

All pull requests MUST:

- Include link to spec/task
- Pass all automated checks (tests, linting, type checking)
- Include test coverage report showing ≥80%
- Update relevant documentation
- Verify constitution principle compliance in PR description
- Receive approval from at least one maintainer

## Governance

### Constitution Authority

This Constitution supersedes all other development practices, guidelines, or conventions. In case of conflict, Constitution principles take precedence.

### Amendment Process

Amendments to this Constitution require:

1. **Proposal**: Document proposed change with rationale and impact analysis
2. **Review**: Team review and discussion (minimum 3 business days)
3. **Approval**: Majority approval from maintainers
4. **Migration Plan**: If changes affect existing code, provide migration strategy
5. **Version Update**: Follow semantic versioning (MAJOR for removals, MINOR for additions, PATCH for clarifications)
6. **Propagation**: Update all dependent templates and documentation

### Compliance & Enforcement

- **Gate Checks**: All phases include Constitution compliance verification
- **Automated Checks**: CI/CD pipeline enforces testable principles (coverage, linting, performance)
- **Code Review**: Reviewers explicitly verify principle adherence
- **Complexity Justification**: Violations must be explicitly justified and approved
- **Periodic Audits**: Quarterly review of codebase for principle compliance

### Runtime Guidance

For AI-assisted development, refer to `.specify/templates/commands/*.md` for specific command execution workflows that implement these principles.

**Version**: 1.0.0 | **Ratified**: 2025-11-08 | **Last Amended**: 2025-11-08
