# Hiyalingo on the public site (since 28 December 2026)

`chamelingo/` is now the 253-language app, made by `public38.py` from the private copy's working folder. The first public app (106 languages, courses, classes, homework, money tools) lives on in `chamelingo/classic/`, with its own save (`chamelingo-classic-1`) and offline worker. Old class, homework and quiz links (`#p`, `#h`, `#q`) open there. The notes below are about that older app.

# Hiyalingo: source and rebuild guide

The app was called Chamelingo until 26 December 2026 and Hollaloo until 28 December 2026. `public38.py` was run once under the old name and still matches it. The folder, web address, save keys and cache names keep the old word on purpose, so links and saved progress still work.

The live app is `../chamelingo/` (https://arenaproducts7.github.io/play/chamelingo/). This folder holds the word lists, scripts and tests that make it. It is public, so never put keys, personal details or business plans here.

## What is where

| Path | What it is |
|---|---|
| `src/master.txt` | The English list: `id|English|picture`, grouped in units. The order matters. |
| `src/<code>.txt` | One language each, same line order as `master.txt`: `words|how to say it`. `tests/spell.js` checks the result. |
| `langs.py` | Language table: names, codes, regions, tips, voices |
| `w2/vars.txt`, `w2/countries.txt` | Country versions; countries with their money and city languages |
| `build.py` | Makes `data.js`, `lang/*.json`, `pics.webp` and the sound files |
| `gen*.py`, `redo.py`, `spk.json` | Make the voices and record which speaker each language uses |
| `lic.txt`, `credits.json` | Voice licences, and the credits the app shows |
| `eng/` | Source of the on-device Listen, Photo and translate engine |
| `index.source.html` | The page before `public.py` adds the share tags and the password script |
| `tests/` | Browser tests (Playwright) |

`app.js`, `more.js`, `install.js`, `app.css`, `skins.*`, `sw.js`, the fonts and all sounds have no other source: edit the ones in `../chamelingo/`.

## Set up

The scripts expect to live in `/root/app`, with the site in `/root/app/site` and this repo at `/home/user/play`.

1. Copy this folder to `/root/app`, and the test files from `tests/` to `/root/app` too.
2. Copy `../chamelingo/` to `/root/app/site`, then copy `index.source.html` over `/root/app/site/index.html`.
3. In `/root/app/site/more.js`, change `ENGINE = false` to `ENGINE = true`. `public.py noengine` turns it off again.
4. For the engine: `cd eng && npm install && node build.mjs`. This writes `engine.js` and the wasm files into the site.

## Change and release

- **Look or behaviour:** edit the files in `/root/app/site`.
- **Words:** edit `src/`. `python build.py <codes>` rebuilds those languages. The original voice recordings (wav) are not kept, so make them again for any language you rebuild (`gen.py` for the first nine, `gen2.py` for the rest, `genvar.py` for country versions). The mp3 files in `../chamelingo/audio` are the only copies: keep them safe.
- **Chinese:** never rebuild the 17 original units. Their recordings can't be reproduced with these scripts.
- **Release:** `python release.py <n>` stamps the version, then `python public.py noengine` copies to this repo. Run `node live.js` once it is online. The last public release is 6, so the next is 7.
- `build.py` and `emo.py` also need the Fluent emoji and currency packages from npm, unpacked in `/tmp` and `/root/ft`; the paths are in the scripts.
- `artifact.py` makes the smaller copy for use inside Claude: one sound file per language. That copy has since had a separate update with other features, so compare the two before replacing either.
- Keep the `APPS` list in `../index.html`, and never overwrite `../board-config.js`.

Test servers: `node eng/srv.js` for the engine tests. Each test names the address it opens near the top. `play2.js` takes `P=0` to `8` and language codes. `spell.js` checks every writing exercise, `axs.js` every screen in every look, `lis.js listen|photo` the engine.

## Listen and Photo are switched off on the public site

GitHub's key scanner blocks `engine.js` because it reads part of it as a Mistral AI key. It looks like a false alarm: `Mistral3ForConditionalGeneration`, a class name in the public transformers.js library, is 32 characters long. Don't disguise the text to get past the scanner. The repo's owner has to allow it on GitHub. Then run `python public.py` without `noengine`, push, and test both on the live site.

## Known limits

- 106 lesson languages, 55 with recorded voices. The rest use the device's own voice or say there isn't a clear one.
- Words were written and checked by computer. Native speakers should check them, first the creoles, Fijian, Ndebele, Latin, Ancient Greek, Sanskrit and Ge'ez.
- Malayalam's voice is unclear. Sinhala, Sesotho, Setswana, Xhosa and Tatar voices could not be checked by computer.
- Not tested: a real phone, the live currency feed (a saved copy is the fallback), the engine on the public site. Listen was tested with a pretend microphone, Photo with made-up signs. Vertical Japanese isn't read.
- Use only voices whose licence allows commercial use (see `lic.txt`). Never Meta's MMS voices.
- Friends, class and progress live only on the device and travel by link. There are no accounts and nothing is stored online.
