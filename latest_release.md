## What's Changed

### ✨ New Features
- **Dust cover in tool changes**: with Dust cover turned on, a tool change and a tool length measurement open the cover before the spindle moves, and close it at the end.
- The change waits until the board confirms the cover has opened. If it doesn't confirm within a few seconds, ncSender pauses with Continue / Abort, so the spindle never comes down onto a closed cover.

This needs RapidChangeATC Air firmware v0.1.2 or later. Older firmware never confirms the cover, so every tool change with Dust cover on would pause: update the board from Accessories first.
