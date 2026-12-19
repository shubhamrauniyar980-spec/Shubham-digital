# Security Specification — Shubham Digital Studio

## 1. Data Invariants
1. **Identity Isolation**: Every `/users/{userId}` document is strictly scoped to `request.auth.uid == userId` (or verified studio admin). No user may read or list another user's PII (`email`, `whatsappNumber`).
2. **Order Privacy & Ownership**: Signed-in customers may read/list only their own `/orders/{orderId}` records (`customerUid == request.auth.uid`). Guest and cross-user reads on `/orders` are denied; only the verified studio admin (`request.auth.token.email == 'admin@shubhamdigitalstudio.com'`) can list/update/delete all orders.
3. **Non-PII Order Status Lookup**: `/order_statuses/{orderId}` exposes only `{ orderId, service, packageOrPrice, status, createdAt, updatedAt }` via exact `get` lookup (`allow list: if false`) so customers can track status without querying PII or listing other orders.
4. **Strict Keys & Types**: No ghost fields allowed; `keys().hasAll(...)` and `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update.
5. **Temporal Integrity**: `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on status updates.
6. **Workflow State Enforcement**: Customer order creation must start with `status == 'New'`; valid statuses are `['New', 'Confirmed', 'Contacted', 'In Progress', 'Delivered', 'Cancelled']`; only the verified studio admin can update order status.
7. **Non-PII Public Reviews**: `/reviews/{reviewId}` stores only public review fields (`reviewId`, `reviewerName`, `serviceUsed`, `rating` 1..5, `comment`, `createdAt == request.time`), cannot be updated after posting, and can only be deleted by the verified studio admin.
8. **Admin Isolation**: Admin access is enforced server-side by `isStudioAdmin()` checking `request.auth.token.email == 'admin@shubhamdigitalstudio.com'`; non-admin authenticated users are immediately signed out of `/admin`.
