# YourCraft

A single-player voxel sandbox by [Wyzuk](https://github.com/wyzuk). Explore procedurally generated valleys, build with unlimited blocks in Creative, or switch to Gather to collect materials and craft.

![YourCraft title screen](assets/screenshots/title.jpg)

## Play locally

Serve this folder over HTTP so the browser can load JavaScript modules. On Windows with Python installed, run this in the project directory.

```powershell
py -m http.server 5180 --bind 127.0.0.1
```

Open [YourCraft](http://127.0.0.1:5180/) in a WebGL-capable browser. Press **Play** to start in Sunlit Valley or continue the last world. No build step or external asset server is needed. To host the site, serve `index.html`, `style.css`, `assets/` and `src/` together on a static web host.

## Worlds and saves

Pause and choose **Worlds**. A new name creates a seeded world. Entering a saved name returns to its existing world. Leave the field blank for a random seed.

The browser saves your position, inventory, time of day and block edits every ten seconds during play, when paused and when leaving the page. Saves use local storage in the current browser profile and site origin. Changing the hostname or port opens a different save location. Clearing site data removes saved worlds. Very large builds can exceed the browser's storage quota.

![In-game view of Sunlit Valley](assets/screenshots/valley.jpg)

## Controls

| Action | Keyboard and mouse |
| --- | --- |
| Move and look | WASD and mouse. Drag to look if mouse capture is unavailable |
| Jump or swim up | Space |
| Sprint or sneak | Z or Shift |
| Mine or place a block | Left or right click, or Q or R |
| Select hotbar slot | 1–9 or scroll |
| Inventory | E |
| Switch between Creative and Gather | C |
| Toggle flight in Creative | F or double-tap Space |
| Ascend or descend in flight | Space or Shift |
| Pause | Esc or P |

On a touchscreen, use the left stick to move and drag the scene to look. Use the action buttons to mine, place, jump and descend. Double-tap the up arrow in Creative to fly. The bag opens inventory and the pause button opens worlds, modes and settings.

Select a hotbar slot in inventory, then pick a block from the Creative palette or swap a stack with your Gather backpack. In Gather, the crafting buttons use materials from your inventory. One log makes four planks. Four planks make a crafting table. One coal ore and one plank make four torches.

## Rendering

Terrain streams in 16 × 16 columns with a 64-block height limit. View distance ranges from 3 to 10 chunks. Light changes across a 12-minute day and night cycle. A texture atlas and batched geometry reduce draw calls, and submerged views use a shorter fog distance.

- **Low** reduces resolution and skips dynamic shadows and terrain reflections. This is the initial setting for touch devices.
- **Balanced** caps rendering at one pixel per CSS pixel and updates the water reflection about 16 times per second.
- **High** increases resolution on high-density screens and refreshes reflections every frame.

## Music and credits

The Web Audio player starts after a user interaction. The music button pauses playback and the skip button changes tracks. Download the original recordings from **Credits** or use [Meadowlight](assets/music/meadowlight.mp3), [Blue Lanterns](assets/music/blue-lanterns.mp3) and [Cloud Islands](assets/music/cloud-islands.mp3).

[Wyzuk](https://github.com/wyzuk/yourcraft) created YourCraft. This edition was rebuilt with OpenAI Codex. The [title landscape](assets/valley.webp) was made with the built-in Imagegen tool. [Artwork prompt](assets/art.md).

The project uses the [MIT license](LICENSE). Bundled third-party licenses cover [Three.js](assets/vendor/three.txt), [Simplex Noise](assets/vendor/simplex-noise.txt) and [Nunito Sans](assets/vendor/nunito.txt).
<!-- v53 formal release -->
