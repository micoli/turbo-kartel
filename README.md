# Turbo Kartel

*The underworld drives flat out.*

Open-source 3D kart racing in the browser, set in a cartoon animal underworld. No game server: the host's browser runs the race and the others connect peer-to-peer with a code, a link or a QR code.

- Up to 8 racers, free places filled by bots at three levels, so it can be played alone
- Single race or Grand Prix over the four tracks
- 11 drivers, 8 karts with different speed, acceleration, handling and weight, 10 colours
- Drift to charge a mini-turbo, ramps, mud, ravines
- Up to three items in hand, each launched with its own key: nitro, rotten fish, banana peel, bulletproof vest, police raid
- Voice chat, French and English, keyboard, gamepad and touch screen

## Controls

| Action | Keyboard | Gamepad |
|---|---|---|
| Accelerate | `W` or `↑` (`Z` on AZERTY) | A or right trigger |
| Brake, reverse | `S` or `↓` | Left trigger |
| Steer | `A` `D` or `←` `→` (`Q` `D` on AZERTY) | Left stick or d-pad |
| Drift | `Space` or `Shift` | Right bumper |
| Launch item 1, 2, 3 | `1` `2` `3` | X, Y, B |
| Look back | `C` | Left bumper |
| Microphone | `M` (`,` on AZERTY) | |

Every key except `Escape` can be changed in the menu, under Key bindings; the choice is kept on the device. The menu also has auto accelerate, on by default on touch screens. Pressing the accelerator just before the green light gives a flying start.

## Playing on phones

`npm run lan` serves the game over HTTPS on port 4174 of the local network; accept the self-signed certificate on the phone.

## Development

Requires Node.js 24 or later.

```bash
npm ci
```

```bash
npm run dev
```

```bash
npm test
```

```bash
npm run build
```

```bash
npm run sim
```

`npm run sim` runs whole races between bots on every track and level, and fails when a bot gets stuck. `SIM_SEED=7 SIM_DIFFICULTY=hard npm run sim` replays one seed.

On local addresses, `?debug=1` to `?debug=4` shows several players side by side, without a network.

## Models

`npm run models` rebuilds every GLB of `public/models` from [tools/models](tools/models), or only the ones named after `--`, e.g. `npm run models -- sedan fox`.

## Deployment

Pushing to `main` runs the tests and publishes the game on GitHub Pages (set the repository's Pages source to GitHub Actions). Error reporting stays off unless the repository variable `VITE_SENTRY_DSN` is set; the secret `SENTRY_AUTH_TOKEN` uploads the source maps to a Sentry project named `turbo-kartel`.

## License

MIT
