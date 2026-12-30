# Threat model (draft, 0.1.0)

## Assets

| Class | Examples | Where it lives |
|---|---|---|
| Highly sensitive | journal text, loop notes, tags, weekly reflections | encrypted vault file |
| Sensitive | activity log, support contacts, preferences | encrypted vault file |
| Security | vault key | OS secure storage (Keystore / DPAPI / Keychain) |

There is no server, no account and no network code in this build, so the backend half of the
original brief has no attack surface here yet.

## Adversaries considered

1. **Someone with brief access to an unlocked device.** App data sits in the app's private storage;
   on a non-rooted Android device other apps cannot read it. On Windows another user account cannot
   read `%APPDATA%` of this user by default. The optional app lock requests platform authentication
   when the app is opened and after it leaves the foreground. On Android, `FLAG_SECURE` also blocks
   screenshots and app snapshots while the lock is enabled. Physical-device behavior has not yet
   been verified.
2. **Device theft.** The vault is ciphertext; the key is in OS-backed storage, which is protected by
   the device lock on Android and by the user's Windows credentials.
3. **Extraction of the vault file** (adb backup, file copy, sync folder): useless without the key.
4. **Tampering with the vault file**: AES-GCM authentication fails, the app refuses to open it and
   writes nothing.
5. **Dependencies**: Flutter packages are declared in `pubspec.yaml` and locked in `pubspec.lock`;
   no analytics, ads or crash SDKs are included.
6. **Logs**: nothing is logged. No `print` in release paths; no exception text containing record
   content is surfaced to the UI.

## Not defended against (stated honestly)

- A compromised OS, malware with the app's privileges, or a rooted/jailbroken device.
- Coercion to unlock the device or the app.
- A malicious build installed outside the official release process.
- Loss of the device **and** the key: there is no recovery path. No server means no reset.
- Flash storage wear-levelling: deleted records may persist in controller blocks. Deleting inside the
  app removes them from the vault, not from the physical medium.
- Shoulder surfing while the app is open. Android screenshot protection applies only while the
  optional app lock is enabled; other-platform capture protection is not implemented.

## Known gaps in 0.1.0

| Gap | Consequence | Planned fix |
|---|---|---|
| No independent app passphrase/recovery gate | platform authentication gates the UI, while the vault key remains in OS secure storage | consider a separate recovery/passphrase design with explicit migration and recovery tests |
| No encrypted export | device loss = data loss | sealed export file with user passphrase |
| No sync | no cross-device use | E2EE sync of opaque ciphertexts |
| Single-document writes | a crash mid-write loses the newest change (previous file intact) | double-buffer: write A/B alternately and keep the last good generation |

## Cryptographic choices

- **AES-256-GCM** (`package:cryptography`, `AesGcm.with256bits()`), 96-bit random nonce per write,
  128-bit tag. Nonces come from the library's CSPRNG.
- **Key**: 256 bits from `Random.secure()`, base64 in secure storage under `steady.vault.key.v1`.
- **No custom primitives.** No key derivation in this version (no passphrase yet), so no KDF
  parameters to misconfigure.

## Review checklist before calling this production-ready

- [ ] Human review of the crypto path (`core/crypto.dart`, `core/vault.dart`)
- [ ] Passphrase KDF parameters documented and benchmarked on a low-end Android device
- [ ] Recovery flow tested: wrong passphrase, lost recovery key, restored backup
- [ ] Android: verify `allowBackup` behaviour and whether the vault should be excluded from backups
- [ ] Windows: verify credential storage binding to the user profile
- [ ] Dependency audit with `dart pub outdated` and advisory review
