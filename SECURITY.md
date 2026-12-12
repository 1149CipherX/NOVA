# Security & Privacy Policy (`NOVA`)

## Offline-First Privacy Model
- NOVA runs locally on the user's device with zero accounts, zero tracking pixels, zero ads, and no NOVA-operated backend.
- Network requests occur only when explicitly using online modules (`World Desk`, `Live Earth`, `Network Tools`, `ArroxyDownloader`, or online Media playlists) through `src/lib/netClient.ts`, which enforces private-LAN guards and streamed response limits.

## Backup & App Lock Guarantees
- **Passphrase Backups (`AES-256-GCM`):** Protected using `PBKDF2` key derivation (`120,000` SHA-256 iterations) and `AES-256-GCM` authenticated encryption via Web Crypto.
- **Unencrypted Checksum JSON:** Verifies file integrity against accidental corruption or tampering, **not** cryptographic secrecy or signatures. Always add a passphrase when storing sensitive backups in cloud/shared folders.
- **App Lock (`src/lib/appLock.ts`):** Uses `PBKDF2-HMAC-SHA256` (`150,000` iterations in Web Crypto, `10,000` iterations in pure-JS fallback) and enforces persistent lockout backoff. App Lock is a UI barrier and does **not** encrypt raw WebView storage against rooted/ADB device inspection.

## Reporting a Vulnerability
Please open a private security advisory on GitHub or report reproduction steps without sharing personal backup secrets.
