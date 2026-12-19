# VERDICT: character art

7 of 16 characters are done (in `web/public/art/`). The other 9 show a "Revealed at launch" lock until their art exists.

**Make the two marked ★ first.** Famous wallets (vitalik.eth, punk6529.eth, jesse.base.eth) all land on those, so they're the cards people will share most.

## How to add one

1. In ChatGPT (or any image tool), paste the **style block**, then the character line. Ask for a **square** image.
2. Make 3–4 versions and keep the one that looks most like the existing 7 (open `web/public/art/` to compare).
3. Save the raw image as `art-source/<id>.png` (the originals of the first 7 are already there).
4. Run the mugshot script from the project root. It cuts the character out, puts it in front of the height chart, makes it black and white with film grain, and writes both site files:
   ```bash
   pip install "rembg[cpu]"   # once
   python3 scripts/mugshot.py art-source web
   ```
5. Add the id to `ART_READY` in `web/src/lib/art.ts`.

Don't worry about the background or colours in the raw image: the script replaces them, so every character ends up matching.

## Style block (paste every time)

```
Premium collectible character portrait for a high-end digital art collection. Stylized 3D render
in the look of a luxury designer vinyl figure: smooth sculpted forms, rich materials (silk, velvet,
brushed brass), soft cinematic studio key light with a warm rim light, shallow depth of field,
subtle film grain. Chest-up portrait, centered, character looking slightly off-camera. Solid
deep-coloured background with a soft vignette, no scenery. Witty, classy, slightly absurd.
No text, no letters, no logos, no watermark, no frame.
```

## Remaining characters

| id | Character line (after the style block) |
|---|---|
| ★ `jpeg-sommelier` | Background: deep wine red. A refined anthropomorphic poodle sommelier in a black waistcoat and tastevin necklace, swirling a wine glass that holds a tiny framed pixel-art picture instead of wine, eyes half-closed in appreciation. |
| ★ `unwilling-collector` | Background: dusty mauve. A weary anthropomorphic badger museum curator in a cardigan, buried up to the chest in a pile of strange unwanted trinkets, junk coins and odd little statues, holding one up with a deeply unimpressed look. |
| `stablecoin-puritan` | Background: muted sage green. A stern, prim anthropomorphic beaver in a starched grey three-piece suit and round spectacles, clutching a thick leather ledger to its chest, deeply disapproving expression. |
| `tourist` | Background: warm coral. A wide-eyed, excited anthropomorphic flamingo tourist in a loud Hawaiian shirt, bucket hat and fanny pack, a vintage camera around its neck, holding a giant paper map upside down. |
| `serial-flipper` | Background: burnt orange. A smug anthropomorphic fox in a vintage racing jacket, mid-way through flipping a gold coin with its thumb, one eyebrow raised. |
| `fat-finger-martyr` | Background: deep crimson. An anthropomorphic raccoon in a pose of saintly suffering, one comically oversized bandaged finger raised, a thin halo of glowing red warning triangles above its head. |
| `base-native` | Background: bright electric blue. A confident young anthropomorphic otter in a clean blue hoodie, relaxed grin, holding a tiny paper boat. |
| `old-money` | Background: oxblood. An elderly anthropomorphic basset hound in a tweed suit with a monocle and pocket watch chain, sitting in a worn leather armchair, unimpressed. |
| `contract-whisperer` | Background: near-black with a cool blue glow. A hooded anthropomorphic raven in a dark robe, conducting floating lines of glowing code with one claw like an orchestra. |

## Brand assets (optional)

- **X profile picture:** a red letter V on near-black (or use the favicon `web/src/app/icon.svg`).
- **X banner (1500×500):** the 7 character portraits side by side on near-black. Easiest to build in Canva from the files in `web/public/art/`.
