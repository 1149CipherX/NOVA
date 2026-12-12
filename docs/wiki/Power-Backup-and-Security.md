# Power Backup & Security

## What Power Backup (`v11.50`) Saves
Backups exported from **Settings → Backup & restore** cover:
- **Identity & Progress:** Profile name, bio, photo (`nova_profile_db`), XP, Level, Streak, Streak Shield, and Badges.
- **Appearance & Behavior:** Theme presets (`nova_settings`), Customization Studio overrides (`nova_studio_prefs`), and experimental feature flags.
- **Personalization & Activity:** Topic interests (`nova_interest_profile`), usage history (`nova_last_open`, `nova_search_recent`, etc.), most-used modules (`nova_freq`), and favourites/likes (`nova_favs`, formula favourites, pins).
- **Documents & Custom Study Data:** Custom materials (`nova_custom_material`), subject PDFs/docs (`nova_subject_files_db` up to **12 MB/file**, **40 MB total**), VFS files, reminders, sticky notes, SRS cards, and Life OS voice notes (up to **4 MB/clip**, **12 MB total**).
- **Playlists & Bounded Media Player:** YouTube custom playlists (`nova_yt_playlists`), offline Media Player playlists, track metadata, resume positions, and video frame thumbnails (`nova_media_thumbs`), plus optional bounded offline media tracks up to **3 MB/track / 10 MB total** (oversized videos are safely skipped with clear warnings).

## Encryption & Rollback Safety
- **AES-256-GCM (Recommended):** Providing a passphrase encrypts & authenticates the backup with `PBKDF2` (`120,000` SHA-256 iterations) + `AES-256-GCM`.
- **Checksum JSON:** Blank passphrase exports integrity-checked JSON (protects against accidental corruption, not adversarial forgery).
- **Pre-Restore Snapshot & Rollback:** Before restoring, NOVA saves an exact pre-restore snapshot (`capturePreRestoreSnapshot`) so you can roll back cleanly in one tap, and rolls back touched `localStorage` + IndexedDB entries automatically if a write fails.
- **Replace Older Backup Mode:** Overwrites the linked backup file or reuses a consistent filename instead of leaving dated duplicates.

## App Lock
- Stretches PIN/Password/Pattern via `PBKDF2-HMAC-SHA256` (`150,000` WebCrypto iterations, `10,000` pure-JS fallback) with progressive lockout backoff and optional native biometric prompts. App Lock deters casual UI access and does not replace passphrase-encrypted backups.
