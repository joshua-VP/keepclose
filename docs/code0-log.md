# Code0 activity log

## 1. People model, routes and validation

- **Date:** 25 December 2026
- **Prompt:** Add a "People" backend feature following the patterns of the existing
  login code: model, validators, routes, controller and tests.
  <!-- TODO: paste the exact prompt you used -->
- **How Code0 helped:** It created the first draft of `Person.js`,
  `peopleValidators.js` and `peopleRoutes.js`. The unedited draft is saved in the
  commit "Add first draft of People model, routes and validators".
- **What was still missing:** the controller, the connection in `app.js`, and tests.
- **Problems found in review** (with Claude Code):
  - responses would have exposed `_id` and `userId` instead of `id`
  - search text was read from the request body instead of the URL
  - "every 1.5 days" and a phone number of just `+ ` were accepted
- **What I checked myself:** <!-- TODO -->
- **Final outcome:** The feature was completed and corrected in the commit "Complete
  the People feature with screens and tests", with 18 tests.
- **Screenshot:** <!-- TODO: the approved plan -->

## 2. TODO: activity title

- **Date:**
- **Prompt:**
- **How Code0 helped:**
- **What I checked or changed myself:**
- **Final outcome:**
- **Screenshot:**
