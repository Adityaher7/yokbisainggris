# 03 — Role-Based Access Control and Authorization

## 1. Roles

| Role | Purpose | Assignment rule |
|---|---|---|
| learner | Standard account | Default for every approved registration. |
| content_editor | Draft/edit content and media metadata | Admin assignment; no self-publishing. |
| content_reviewer | Review content and request changes | Separate from editor for published content. |
| publisher | Publish approved versions and archive content | Restricted staff assignment. |
| moderator | Review user reports and apply policy actions | Case-scoped access; no routine access to private chats. |
| support_agent | Handle account/support tickets | Minimal profile/account metadata; no unrestricted message access. |
| administrator | Manage access, configuration and staff roles | Very limited number; MFA/re-auth required. |
| owner | Break-glass product ownership | Manual, audited assignment; not a normal daily role. |

A user may have multiple roles. The system MUST evaluate permissions, not role-name strings in UI. Deny by default.

## 2. Permission matrix

Legend: C=create, R=read, U=update, D=delete/archive, A=approve, P=publish, M=moderate, —=no access.

| Resource/action | learner | editor | reviewer | publisher | moderator | support | admin | owner |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Own profile/preferences | CRUD | CRUD | CRUD | CRUD | CRUD | own only | own only | own only |
| Other public profile fields | limited R | limited R | limited R | limited R | limited R | limited R | limited R | limited R |
| Own learning/progress | CRUD own | own | own | own | own | no | no | no |
| Content drafts | — | CRUD | R | R | — | — | R | R |
| Review content | — | — | A | R | — | — | A | A |
| Publish approved content | — | — | — | P | — | — | P | P |
| Invitations | — | — | — | — | — | — | CRUD | CRUD |
| User role assignment | — | — | — | — | — | — | limited | CRUD |
| Reports | own submit/status | — | — | — | M | ticket-limited | oversight metadata | oversight |
| Private chat body | own member view | — | — | — | reported snapshot only | — | — | no routine access |
| Account support metadata | own | — | — | — | report context only | limited | limited | limited |
| Feature flags | — | — | — | — | — | — | CRUD | CRUD |
| Security audit events | own security events | — | — | — | case-scoped | ticket-scoped | security metadata | full security metadata |

## 3. Authorization rules

1. Every API handler declares required permission and resource ownership check.
2. Object identifiers are never proof of ownership.
3. For child records, ownership is verified through the parent chain in the same transaction.
4. List endpoints scope in the database query; never fetch all then filter in application memory.
5. Admin access does not automatically grant private-message access.
6. Moderation access is case-scoped and time-bounded; every evidence view is audited.
7. Role changes require recent authentication, reason, actor audit and notification to affected user.
8. A role cannot grant permissions above the actor’s own role ceiling.
9. Support impersonation is prohibited in Alpha. If later introduced, it requires explicit user-visible banner, time limit and full audit.
10. Break-glass owner access requires re-authentication and generates high-severity audit event.

## 4. Required authorization tests

- Horizontal access: User A cannot read/update/delete User B's resources.
- Vertical access: learner cannot call editor/moderator/admin operations.
- Parent-child: a valid child ID under another user's parent is rejected.
- Role ceiling: editor cannot assign admin; moderator cannot self-escalate.
- Conversation membership: non-member cannot fetch messages, send messages or access attachments.
- Case scope: moderator assigned to Case A cannot inspect Case B unless granted.
- Revocation: removed role/session takes effect within the next request; cached authorization must not outlive revocation policy.
- Bulk endpoints: one foreign ID causes safe rejection and no partial unauthorized mutation.

All failures return safe `403` or `404` according to resource enumeration policy and create a security event where appropriate.
