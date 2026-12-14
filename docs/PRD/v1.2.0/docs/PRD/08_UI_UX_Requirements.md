# 08 — UI/UX Requirements

## Global navigation

Use a responsive web-first layout with clear destinations for Home, Learn, Practice, Library, and Profile. Social/Feed destinations may be feature-flagged until released. Do not expose incomplete features as active navigation.

## Screen inventory

| Screen | Primary behavior | Required states |
|---|---|---|
| Welcome | Explain value and access model | loading, unavailable |
| Invitation | Validate invite and explain expiry | invalid, expired, used |
| Registration/Login | Secure account access | validation, rate limit, recovery |
| Consent | Explain purpose and record choice | accepted, declined, withdrawn |
| Onboarding | Goals, profile, time, preferences | skippable optional fields |
| Placement | Skill-specific assessment | progress, interruption, retry |
| Dashboard | Next useful learning action | first-use, returning, offline |
| Learning catalogue | Filter by skill/level | empty, loading, error |
| Lesson | Objective, explanation, exercise, feedback | answer states, saved, retry |
| Life Mode | Select duration and run session | paused, resumed, stopped |
| Learning Hacks | Learn technique and practice | completed, bookmarked |
| Cat selection | View five approved cats | selected, hidden, growth option |
| Cat companion | Optional contextual interaction | unavailable, muted |
| Offline Library | Download/manage packs | queued, downloading, failed, updated |
| Progress | Skill-specific progress and reviews | insufficient data, trend |
| Search | Search permitted content | empty, no result, error |
| Friends | Search/request/manage friends | pending, blocked, empty |
| Chat | Messages and consent-aware assistance | sending, failed, offline, blocked |
| Speaking | Record/play/compare | permission denied, no device, poor audio |
| Competition | Rules, match, results | waiting, disconnected, finished |
| Feed/Break | Browse educational items with stop controls | no content, report, loading |
| Notifications | Review and manage notifications | empty, read/unread |
| Settings | Native Mode, privacy, preferences | saved, failed |
| Data ownership | Export/delete requests | pending, complete, error |
| Help | Explain features and report issue | searchable, empty |
| Admin | Invite, roles, audit and reports | permission denied, empty |
| CMS | Draft/review/publish/archive | validation, review required |
| Moderation | Restricted report review | redacted, access denied |

## Native Mode UI behavior

The toggle must be available in settings and its current state visible. ON uses English UI and English learning guidance. OFF enables Indonesian support. Changing the toggle must not reset content progress. Legal/consent flows must use an approved comprehension strategy before a binding consent action.

## AI chat feedback UI

Private coaching appears as a compact expandable area under the user's own message. It should not alter the message silently. Shared suggestions are separate and require both parties' consent. The user can dismiss or disable coaching.

## Feed and Learning Break

Use finite batches or clear stopping points, user controls, mute/hide/report actions, and content context. Avoid autoplay with sound by default. Wordless clips require a short context description and accessible alternative.

## Cat UI

Show all five characters clearly and consistently. The selection view must not imply fixed learning roles. Growth is optional and can be disabled. Companion interactions must be dismissible.

## Accessibility

- Keyboard navigation and visible focus.
- Semantic headings and labels.
- Screen-reader names for controls.
- WCAG 2.2 AA target for contrast and core flows.
- Text resize without loss of content.
- Captions/transcripts for meaningful audio/video.
- Reduced-motion support.
- No information conveyed by color alone.
- Error messages identify how to recover.
- Touch targets should be comfortably usable on mobile web.

## Responsive and browser support

Target current stable Chrome, Edge, Firefox and Safari; test current and previous major versions where feasible. Responsive web layouts must support desktop, tablet and mobile widths. Exact support matrix must be verified during release testing.
