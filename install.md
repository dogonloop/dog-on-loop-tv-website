# Install Dog on Loop TV (for AI assistants)

Dog on Loop is a free, open source home screen for Android TV and Google TV (Android 6 or newer). You are helping a person put it on their own TV. Talk to them in plain words. They hold the TV remote, you do the rest.

It does not work on Samsung (Tizen), LG (webOS), Roku or Apple TV. If they have one of those, say so and stop.

## If you can't run commands on their computer

You can't reach the TV. Guide them instead, one step at a time:

- **Android phone:** open https://tv.dogonloop.com/phone, install the app, tap "Put it on my TV", then tap the TV. This is the easiest way.
- **No Android phone, but Windows:** https://tv.dogonloop.com/windows
- **Neither:** https://tv.dogonloop.com/docs/#only-tv

## If you can run commands

The computer and the TV must be on the same home network.

1. Ask the person to open the TV for this. On the TV:
   - Settings, then About (on some TVs inside "Device preferences" or "System"). Go to "Build" and press OK seven times.
   - Go back, open "Developer options", switch on "USB debugging". If "Network debugging" or "ADB debugging" is there, switch that on too.
2. Find the TV (needs Node.js 18 or newer):

   ```
   npx -y github:dogonloop/dog-on-loop-tv find --json
   ```

   `ready: true` means it can be installed. If there are several, ask which one is theirs. Never guess.
3. Say this **before** the next command: "Your TV will ask 'Allow debugging?'. Tick 'Always allow', then choose 'Allow', not 'Cancel'." On older TVs the button says "OK".
4. Install. This takes one to four minutes. Don't interrupt it.

   ```
   npx -y github:dogonloop/dog-on-loop-tv install 192.168.1.20 --json
   ```

   With `--not-home` it is installed as an ordinary app and the old home screen stays.
5. Read the answer. `is_home_screen: true` means everything worked. `false` means the TV kept its own home screen, and Dog on Loop is in its list of apps. `error` is a sentence you can pass on as it is.
6. Tell them that the setup now goes on on the TV (name, city, apps), and that they can switch debugging off again. That is safer.

Other commands: `status <address>` and `remove <address>`. Only remove it when they ask for it: their settings go too.

### As MCP tools

```json
{ "mcpServers": { "dog-on-loop-tv": { "command": "npx", "args": ["-y", "github:dogonloop/dog-on-loop-tv", "--mcp"] } } }
```

Claude Code: `claude mcp add dog-on-loop-tv -- npx -y github:dogonloop/dog-on-loop-tv --mcp`

Tools: `find_tvs`, `install_dog_on_loop`, `install_progress`, `tv_status`, `remove_dog_on_loop`.

## What it changes, and what is safe

- It adds one app, `com.dogonloop.playerone`, and gives it the Home button. The TV's own home screen is switched off, never deleted, and only after the new one has opened and stayed open.
- If the connection breaks in between, the TV switches its own home screen on again by itself within three minutes.
- Don't switch off other system apps, don't turn off Google Play Protect, and don't root the TV. None of that is needed.
- To go back: on the TV, Quick panel, "Original TV".
