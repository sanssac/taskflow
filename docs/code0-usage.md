# Code0 Development Experience

## Activity 1: Backend validation

- Task: Add server-side validation for task titles, descriptions, status, priority, due dates, MongoDB IDs, and unknown request fields, with consistent JSON errors.
- How Code0 helped: Inspected the existing controller, Mongoose schema, and error middleware, then added validation that reuses the schema's existing status and priority values.
- What I independently verified: Ran `npm test`; 20 tests passed and 0 failed.
- Outcome: Invalid task input and malformed IDs return HTTP 400; missing tasks and routes remain 404. Error responses use a consistent JSON shape.
- Changes I made after review: No follow-up code changes were made after the review.

## Activity 2: Form usability and accessibility

- Task: Improve create/edit form validation, field-level feedback, keyboard accessibility, focus visibility, and API failure messages.
- How Code0 helped: Added field-specific validation messages linked to their controls, focus on the first invalid field, visible keyboard focus styling, and a clearer network connection error.
- What I independently verified: Ran `npm run build`; Vite completed successfully. Browser interaction checks were not run.
- Outcome: The client builds with the form improvements. Manual keyboard, create/edit, and API-unavailable behavior still needs browser verification.
- Changes I made after review: No follow-up code changes were made after the review.

## Activity 3: API testing

- Task: Add HTTP integration tests for persistence and CRUD, validation, list filters, malformed IDs, and missing tasks using an isolated in-memory MongoDB rather than the development database.
- How Code0 helped: Inspected the server startup and database connection structure and prepared an approved plan to separate app setup from production startup and run integration tests against an ephemeral database.
- What I independently verified: The integration-test implementation has not been run; this work item is approved but its implementation has not started.
- Outcome: API integration tests are not yet in place. The existing controller tests use stubbed persistence and do not verify HTTP behavior against MongoDB.
- Changes I made after review: No implementation changes have been made for this activity yet.

## Activity 4: Code review and refactoring

- Task: Review TaskFlow for maintainability, common bugs, duplicated logic, unclear names, missing error handling, and README limitations.
- How Code0 helped: Reviewed the client and server code and identified possible date-only timezone shifts, overlapping filter requests, unclear PUT semantics, API response parsing behavior, and repeated controller error forwarding. A PR Reviewer also flagged the date display, stale filter results, and PUT behavior.
- What I independently verified: Read the relevant client/server files and README. No tests were run for this review.
- Outcome: The review produced refactoring suggestions and documentation limitations; it did not itself change application code.
- Changes I made after review: No refactor or README updates were applied as a result of this review.
