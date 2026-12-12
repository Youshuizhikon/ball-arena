# Character Modules

Each character lives in its own file and registers itself before `game.js` runs.

```text
registry.js   shared registry, playable order, codex order
blaze.js      宿傩
frost.js      五条悟
archer.js     红A（Archer）
volt.js       Saber
umbra.js      黄泉
cyrene.js     昔涟（Cyrene）
mahoraga.js   魔虚罗（召唤物）
chimera.js    嵌合兽（召唤物）
dummy.js      训练木桩
```

A character definition contains:

- identity, role, palette, stats and mobility multiplier
- passive / attack / tactical / ultimate definitions used by the codex and HUD
- optional `domain` configuration (name, chant, interval, intensity)
- optional `behavior` / `summon` configuration for character-specific systems
- optional `fx` values for impact and domain intensity

`index.html` only loads the page shell and these modules; shared combat, rendering,
camera, summons and input systems live in `game.js`. Summon-only characters are not
selectable in the normal battle line-up, but they are included in the training
character list so their skills can be tested directly.
