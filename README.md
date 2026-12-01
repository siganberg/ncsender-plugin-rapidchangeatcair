# RapidChangeATC Air

ncSender tool changer plugin for the RapidChange ATC magazine fitted with the
wireless RapidChangeATC Air board.

It started as a copy of the Rapid Change ATC plugin and differs in how the
changer is set up:

- **Magazines** is a map of the machine's travel. Each magazine, the tool
  setter and the Manual Loading Area is placed by dragging it, turned with a
  tap, and made exact by sending the spindle there and setting it from the
  spindle's position.
- A magazine is drawn to its real outline (60 mm body, 28.5 mm IR housings at
  both ends), with an optional tool setter built into one end.
- **Magazine Settings** holds what is not placement: collet size, model, slot
  distance, heights and sensor zones.

## Development

`node --test` runs the command generator's tests. The settings page is
`config.html`; the G-code is generated in `commands.js`.

## Releasing

`.scripts/release.sh` tags a version; the GitHub workflow builds the plugin
zip and publishes the release.
