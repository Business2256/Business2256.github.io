# Steady — feature overview

## Purpose

Steady is a private, local-first tool for reflection and day-to-day self-regulation. People can
choose what to notice, what to write down, and whether to keep a record. It is designed to be
useful across different circumstances and does not require a diagnosis.

The first release has a focused job: help someone notice a repeating pull or daily pattern, choose
a next step if they want, and return attention to what they were doing. It complements qualified
care; it does not diagnose, treat, or replace it.

## Current features

- **Loop Interrupt:** an optional, short flow to name a pull, choose a response, or leave without
  saving. Saving loop records can be turned off.
- **Journal:** quick notes and guided reflections, with editing, deletion, search, filters, and an
  option to hide entries from summaries.
- **Patterns:** user-defined tags and saved records in the user's own words.
- **Progress:** descriptive weekly activity and reflection views. No streaks, scores, or diagnosis.
- **Treatment Log:** optional check-ins, user-entered medication records, medication/event markers,
  simple trends, and a visit summary. It records what the user enters and does not suggest changes.
- **Privacy settings:** an optional daily reminder with generic notification copy, and an optional
  device-authenticated app lock. On Android, the enabled lock also blocks screenshots and app
  snapshots.
- **Local storage:** the vault is encrypted on-device. There is no account, analytics, ads, Drive
  sync, or network access in this build.
- **Navigation:** switching tabs preserves each section's position. Tapping the selected tab again
  returns that section to its root; tapping Home again also returns the home list to the top.
- **Notifications:** Android/iOS permission is requested once after onboarding and when the person
  enables or changes the optional daily reminder. If access is denied, Settings can open the app's
  notification settings, recheck access when the person returns, and continue to the reminder time
  picker. The reminder stays off unless permission is granted and scheduling succeeds.

## Design principles

1. Every tracking feature is optional; a person can leave a flow without saving.
2. Use neutral descriptions. Do not label an experience as a disorder or interpret a person's
   entries for them.
3. Keep the user in control of their data: view it, edit it, delete it, and choose what gets saved.
4. Do not make a medication, crisis, or treatment decision for the user.
5. Make privacy claims match what is implemented and verified. The current app lock and reminders
   need physical-device checks; Drive backup and complete Arabic/RTL support are future work.
6. Treat regulation as a set of useful modes, not personality types or diagnoses. Grounding,
   adapting, initiating, and stepping back can each help; each can also become strained when
   overused. Offer small adjustments without judging the person.

## Not included yet

- Google Drive backup/restore or cross-device sync.
- Full English/Arabic translation and RTL support throughout the app.
- A Steady-specific passcode or passphrase recovery flow.
- Clinical interpretation, diagnosis, medication advice, exposure prescriptions, or automated
  mental-health guidance.

## What we want to learn from a small pilot

- Does the general self-regulation framing make sense without making the app feel vague?
- Which feature is easiest to understand and most useful in an ordinary day?
- Are any labels medical, judgmental, confusing, or too diagnosis-specific?
- Do users understand what is saved and how to leave without saving?
- Can a person find the app lock and understand biometric/device-passcode behavior?
- Does the interface feel comfortable to read, and do the Meds/Trends tabs stay legible on a small
  phone?

For a task list and a privacy-focused test checklist, see [PILOT_TESTING.md](PILOT_TESTING.md).
