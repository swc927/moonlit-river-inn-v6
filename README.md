# Moonlit River Inn · 月渡客栈

**Version 6 · River portraits**

Step out of a two-storey Chinese inn into **Porcelain Quay**. Painted umbrellas line the market, lanterns reflect on the rain-wet paving, and a curved bridge leads across the canal to a blue-and-white porcelain workshop. Designed for desktop Chrome with WebGL 2.

[**Download the V6 game**](https://github.com/swc927/moonlit-river-inn-v6/releases/download/v6.0.0/Moonlit-River-Inn-v6.html) and open the saved HTML file in Chrome. The game, music and scenery work offline. No installation or account is needed.

| Inside Moonlit River Inn | An evening on the canal |
| --- | --- |
| ![A traveller at the foot of the lantern-lit staircase](docs/inn.jpg) | ![A skiff passing lanterns and willow trees in the rain](docs/quay.jpg) |

### Meet the people of the quay

1. Open **Market** and choose **Soup buns** or **Tea house**. During the conversation choose **Look closer** or press **C**. Asking about the shopkeeper’s story also brings the camera nearer. Use **Step back** or **C** to see the counter again. **F** closes the conversation.
2. Walk up the moon bridge in third person. Watch how the supporting boot rolls from heel to toe and how the shoulders turn against the hips. A carried umbrella limits the swing of that arm.
3. Take a **Boat ride**. Try the east gate in morning light. Look behind the boat to see the wake crossing the reflected roofline. Change the clock to evening and switch **Rain** on for the scattered lantern reflections.

These are original 3D characters with nine shared portrait designs. Their clothing is inspired by historical dress. This is a fictional place to explore, with no claim to represent one documented period.

### Start with the light

Set the clock to evening and watch the hanging oil-paper umbrellas. Their bamboo ribs and tassels move separately from the fabric. The 42 lanterns swing and flicker. Warm light spills onto the old floorboards and follows the moving fittings in the reflections. Walk upstairs and back down to see the shadows follow the height of each step.

Outside, try morning on the bridge, snow at dusk and a night boat ride. The outer canal passes the dyers’ balcony, willow gardens, a turning wooden waterwheel, rows of lanterns and flower candles. The new waterfront is scenery seen from the boat. The five walk-in shops and six working carts are on the central streets.

### Supper in the great hall

1. Choose **Market → Soup buns**. A-Xiu turns to you when you arrive. Ask about the pleats or buy the buns for 6 文. Each of the six kitchens serves its own dish. You start with 88 fictional copper coins.
2. Choose **Sit & eat at inn** to walk back to Scholar Lin. The woven basket travels with you. **Meals** also lets you pick a dish or join Yun at the lantern table. You can sit and drink tea without buying food.
3. Choose **Eat**, **Drink tea**, **Refill tea** or **Chat**. Each dish lasts three bites. V brings the tray and your hands into view. Use **Change dish** to swap between orders. Each one keeps its remaining portions.
4. Choose **Stand up** or walk away to pack the leftovers. Take the boat or browse a shop while carrying them. Tell Innkeeper Zhou the news from a stall for 18 文. The tea merchant offers jasmine or roasted oolong to send to your table.

Walking up on your own works too. Press **F** when the nearby action appears, or tap the prompt. Conversations are scripted and shown as text with animated gestures. Hall chatter and cups are ambient audio. The balance, conversations and meals last until the page reloads.

### Across the river

Choose **Walk outside** or press **E** to follow the traveller through the red doors. The walk pauses on the bridge to look at the willow trees and covered boats. At the workshop choose **Enter inn** to head back. Press a movement key to take over at any time. You can also turn around from the starting position and walk straight through the doors.

Choose **Market** in either scene to walk from your current location to any of five shops or six food carts. The traveller puts the umbrella away on entering a shop. You can also walk in directly. At the porcelain workshop, take either passage beside the counter to see the wheel, process chart, mural and teaware. At the four other shops, go through the open front. The tea house and silk shop face the inn across the water. The apothecary and bookshop are on the inn side.

Choose **Boat ride** from anywhere on foot. The traveller walks to the landing by the bookshop and boards a lantern-lit skiff. Watch the boatman scull down the canal. V switches between the view from the deck and the following camera. The boat goes around both banks and back through the east water gate to the same landing. The 373 m route takes 2 minutes 57 seconds of game time at normal speed including boarding and landing. The map shows the boat and metres remaining. Click **1×** to cycle through **2×**, **4×** and normal speed. Drag to look around and click **Centre** to follow the route again. **Leave boat** takes you directly back to shore.

Try **Snow** at dusk, or switch on **Rain** to see lanterns reflected in the rippling canal. Click the active weather again for a clear sky. The Market menu shows all six carts by dish. The food is for sale. Textiles, books and ceramics are display pieces.

Inside the inn, explore at your own pace or choose **Guided walk** for a circuit up the east staircase, across the rear gallery and down the west staircase. The sky and the lights change as you move the clock. A full day on the play control takes about 112 seconds.

## Play offline

Open `dist/Moonlit-River-Inn.html` in Chrome after building, or double-click the standalone copy supplied with the project. The scene, textures, music and scripts are embedded. Start walking or click Music to hear *Still Waters*. It fades into *Rain on Porcelain* and light rain at the threshold. To play your own recording, open the sliders beside Music and click **Choose audio file** in the scene where you want it. You can pick a different file in the other scene. Both choices are local to this tab and forgotten on reload. **Use original** restores the current scene’s instrumental.

| Control | Action |
| --- | --- |
| C | Toggle the close view while talking to a merchant or Innkeeper Zhou |
| F · I | Interact nearby, or take a bite when seated · open Meals and choose a seat |
| G · B · P | Open market directory · boat ride or leave boat · pause or resume boat |
| N · Snow | Start or stop snowfall, replacing rain |
| E | Start or stop the walk through the doors |
| U · Rain | Open or put away the umbrella outdoors · toggle weather and matching rain sounds |
| W A S D · Shift | Walk relative to the camera · move faster on level floors |
| Mouse drag · wheel | Look around · adjust follow distance |
| Up and down · left and right | Move forward and back · turn |
| V · R | Switch camera · return to the entrance |
| M · H | Toggle music · hide or show controls |
| Sun · moon · time slider · play | Morning · night · manual time · automatic cycle |
| Question mark | Jump to the tea table, counter, upper gallery, moon window, umbrella market, bridge or workshop |
| Touch | Drag the left joystick to move and drag the scene to look |

The stairs begin just past the first two tables. Align with the centre of the flight and walk forward. To see the whole place with the best framing, use a landscape window.

## Rebuild

Use Node 22 or newer, npm, and a WebGL 2 browser. The reference build used Node 26.7, Three.js 0.188 and esbuild 0.28.

```sh
npm ci
npm test
npm run build
npm run check
npm run market
npm run supper
npm run lighting
npm run portraits
```

The tests include the actual boot meshes on the sloped bridge, portrait texture bounds and facial animation. The portraits browser test visits all twelve sellers and keepers, opens and closes the closer camera and checks a narrow mobile viewport. Review the images in `dist/close` for sight lines.

The circuit test checks the rotating hull, camera, moorings and the turn around nine landmarks. Run `CIRCUIT_REPORT=dist/route.json node test-voyage.mjs` after building for a local centreline export. The lighting test checks the actual moving fixtures, light patches, contact shadows and a second trip at 4×.

For the 46-second V6 preview install FFmpeg and run `sh render-portraits.sh`. This edited film uses the real engine with close camera positions, cuts and time jumps. It plays the included original music. The older film scripts still use the current build when run here.

The optional ten-view comparison requires a separate V5 HTML file. V6 runs independently. To compare versions, run these commands from the V6 project after building. The result is `dist/Compare6.html` and a still in `dist/Portraits.jpg`.

```sh
node portraits-film.mjs --proof
INN_FILE=/path/to/v5.html node portraits-film.mjs --proof
node comparison.mjs --portraits
```

For browser tests use Chrome on macOS, set `CHROME_PATH` to a local Chrome executable, or install Playwright Chromium with `npx playwright install chromium`. The browser checks place captures under `dist/checks`, `dist/market` and `dist/supper`. With FFmpeg installed, run `sh render-supper.sh` for the 36-second `dist/Tea-and-Supper.mp4`. Use `node supper-film.mjs --proof` to inspect two images per second first. For the 42-second Winter Market film run `sh render-market.sh`. It renders the two banks, shop visits, snow and boat sequence into `dist/Winter-Market.mp4`. Add `--proof` to `node market-film.mjs` for a quick one-frame-per-second preview. For the 40-second outdoor film run `sh render-quay.sh` with FFmpeg on PATH. It captures 960 frames under `dist/quay-film` and writes `dist/Porcelain-Quay-Walkthrough.mp4` with H.264 and AAC. The original 39-second indoor camera sequence is available via `sh render-film.sh`. Allow about 650 MB of temporary space per film.

See [SOURCES](SOURCES.md) for art and music provenance and [PROJECT_HANDOVER](PROJECT_HANDOVER.md) for architecture, verification and limitations.
