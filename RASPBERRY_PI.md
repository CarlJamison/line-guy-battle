# Raspberry Pi 3B setup

This branch is intended for Raspberry Pi OS (64-bit or 32-bit) on a Raspberry Pi 3B with 1 GB RAM. The browser used for the game should be Chromium; a second device can run each controller.

## Recommended setup

1. Use Raspberry Pi OS Lite only if a separate machine or kiosk browser is used for the display. Desktop is required for a display browser.
2. Install Node.js 18 or newer.
3. Enable the 1 GB system safely and avoid desktop services that consume RAM.
4. Disable memory-heavy startup applications and reboot before playing.

```bash
sudo apt update
sudo apt install -y nodejs npm
node --version
npm --version
```

If `node --version` reports older than 18, install a current Node.js release using the official NodeSource installer or nvm rather than the Raspberry Pi OS package.

From the repository:

```bash
npm ci --omit=dev
PORT=3000 HOST=0.0.0.0 npm run start:pi
```

Open `http://<pi-address>:3000/` on the Pi browser. Connect controllers from phones or tablets using the QR code.

## Install as a service

Copy the unit file and edit `WorkingDirectory` if the repository is elsewhere:

```bash
sudo cp raspberry-pi/line-guy-battle.service /etc/systemd/system/line-guy-battle.service
sudo systemctl daemon-reload
sudo systemctl enable --now line-guy-battle
curl http://127.0.0.1:3000/health
```

The unit uses `/opt/line-guy-battle` by default. To preserve the default or move the checkout, update `WorkingDirectory`, `ExecStart`, and `Environment=PORT=3000`.

## Pi-specific limits

- The display canvas is capped at 960 px in low-memory/mobile/ARM browsers.
- Game logic runs at about 60 ticks per second instead of 100.
- Node.js is limited to a 192 MB old-generation heap.
- Port 3000 avoids requiring the service to run as root.
- Low-power mode runs rendering at 30 FPS and game logic at 30 Hz by default.
- URL overrides are available with `?quality=low`, `?quality=balanced`, or `?quality=high`.

## Performance notes

A 1 GB Pi 3B is suitable for the server and for a few local clients. A local Chromium display is the main memory cost. Close other applications, use 32-bit Chromium if it is the only display browser available, and keep controller devices on a separate Wi-Fi device if latency or CPU pressure is high.

If more than 8-10 active controllers are expected, test with the intended Wi-Fi/router combination first. The application does not impose a built-in player limit.
