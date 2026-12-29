# Security Specification — E-Library [SPATNOVA]

## 1. Data Invariants
1. **Books (`/books/{bookId}`)**: Readable by everyone (`get`, `list`). Only authenticated admins (`isAdmin()`) may create, edit content fields, or delete books. Non-admin readers may only increment `readersCount` by exactly `+1` during an `update`.
2. **Announcement (`/settings/announcement`)**: Readable by everyone (`get`). Listing `/settings` is forbidden. Only authenticated admins may create/update/delete `settings/announcement`.
3. **Student Profiles (`/users/{nis}`)**: Document ID `nis` must match `^[0-9]{4,20}$`. Only exact `get` lookups are allowed without admin auth; blanket `list` is restricted to `isAdmin()`. `nis` and `createdAt` are immutable on update.
4. **Student Library (`/users/{nis}/library/{bookId}`)**: Master Gate verifies `/users/{nis}` exists via `exists()`. `bookId` must match `^[a-zA-Z0-9_\-]+$`, `progress` must stay in `0..100`, `bookId` and `createdAt` are immutable.
5. **Admins (`/admins/{adminId}`)**: Readable only by the matching user or existing admin; writable only by existing admin.
6. **Timestamps & Payload Bounds**: Every `createdAt` on create and `updatedAt` on create/update must equal `request.time`. Every string field has explicit min/max length bounds matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated `create` on `/books/evil-1` -> DENIED (`!isAdmin()`)
2. Unauthenticated `update` changing `books/b1.title` -> DENIED (`affectedKeys` not `['readersCount']`)
3. Unauthenticated `update` setting `books/b1.readersCount` to `999999` -> DENIED (`!= existing + 1`)
4. Shadow field `isAdmin: true` injected on `/users/123456` create -> DENIED (`hasOnly`)
5. Non-numeric poisoned NIS `/users/../../admin` -> DENIED (`!isValidNis`)
6. Oversized `synopsis` (5000 chars) on `/books/b1` -> DENIED (`size() <= 2000`)
7. Spoofed timestamp `createdAt: "2020-01-01"` on `/users/123456` -> DENIED (`!= request.time`)
8. Student reading list of all users via `list /users` -> DENIED (`!isAdmin()`)
9. Mutating immutable `nis` on `/users/123456` update -> DENIED (`nis == existing.nis`)
10. Creating `/users/999999/library/b1` when `/users/999999` does not exist -> DENIED (Master Gate `exists()`)
11. Setting `progress: 500` on `/users/123456/library/b1` -> DENIED (`progress <= 100`)
12. Unauthenticated write to `/settings/announcement` -> DENIED (`!isAdmin()`)

## 3. Verification Note
Rules are authored for `rules_version = '2'` with default-deny catch-all at the top of `match /databases/{database}/documents`. Note that `isAdmin()` trusts verified runtime owner email (`raffri.setiawan11@guru.smp.belajar.id` with `email_verified == true`), Firebase Console Email/Password admin accounts (`sign_in_provider == 'password'`), or explicit `/admins/{uid}` documents. Because Email/Password provider is permitted for admins, ensure public self-registration is disabled in Firebase Console.
