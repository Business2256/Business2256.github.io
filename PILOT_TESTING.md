# Steady — colleague pilot checklist

This is a small usability and privacy review plan. It is not a clinical evaluation or a security
certification. Use a test build and fictional entries; do not enter personal health information.

## Before testing

- Record app build/commit, device model, OS version, and screen size.
- Use a device you control. Avoid shared devices and real names, medication details, or journal
  content in test records.
- Tell the tester that entries are local and encrypted, but Drive backup is not implemented.
- Keep a note of steps, expected result, observed result, and severity for each issue.

## Use-case walkthroughs

Ask the tester to think aloud and do these tasks without coaching:

1. Start a short reflection and leave before saving. Ask what they think was stored.
2. Use Loop Interrupt with no details, then choose to save one fictional record. Find and remove it.
3. Add a fictional journal note, find it with search, edit it, and delete it.
4. Create a personal pattern tag and locate it later.
5. Find Treatment Log, record one optional check-in and one fictional medication entry, then explain
   what its trends mean and do not mean.
6. Find reminder settings and describe the notification privacy and off-by-default behavior.
7. Enable app lock, leave the app, return, and unlock using biometrics or the device PIN/passcode.
   Also try canceling or failing authentication and confirm private screens stay covered.
8. On Android, check that app snapshots/screenshots do not expose the app while the lock is enabled.
   Do not use another person's biometric or passcode.
9. Find how to delete all local data and explain whether the action can be undone.

## Privacy/security observations

- Can the tester tell which actions save data and which leave without saving?
- Does the app lock cover content while backgrounded and after an unsuccessful/canceled unlock?
- Does disabling the app lock restore normal screenshots? Does it behave consistently after restart?
- Does the reminder use generic text that avoids revealing sensitive information on a lock screen?
- Can the tester find a delete action and understand its effect?
- Do any screens imply diagnosis, prescribe treatment, or encourage a medication change?
- Do testers mistakenly expect cloud backup or another device to have their data? If so, note where
  the explanation should be clearer.

## Feedback format

For each issue, report:

- Task and device/OS.
- What you expected.
- What happened.
- Impact: blocks use / privacy concern / confusing / small polish.
- Reproduction steps. Attach a screenshot only if it contains no personal information.

Do not send journal text, real medication information, passcodes, biometric data, encryption keys,
or vault files in feedback.

## Known limits to state clearly

- This is a development build, not a security certification or medical product evaluation.
- Android screenshot protection and the biometric/device-credential prompt have not yet been
  verified on physical hardware.
- The English/Arabic switch and app-wide Arabic RTL support are not implemented yet.
- Google Drive backup/restore is not implemented. Data remains on the device in this build.
- The app does not diagnose, treat, interpret entries, or recommend medication changes.
