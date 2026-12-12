/* Character registry. Each character file registers itself before game.js runs. */
(function () {
  "use strict";

  const arena = window.BallArena || (window.BallArena = {});
  arena.characters = arena.characters || {};

  arena.register = function register(definition) {
    if (!definition || !definition.id) {
      throw new Error("Character definition is missing an id");
    }
    arena.characters[definition.id] = definition;
  };

  arena.characterOrder = ["blaze", "frost", "archer", "volt", "umbra", "cyrene"];
  arena.summonOrder = ["mahoraga", "chimera"];
  arena.codexOrder = [...arena.characterOrder, ...arena.summonOrder];
  arena.trainingOrder = [...arena.characterOrder, ...arena.summonOrder];

  // Retired character ids keep working so old saved lineups do not break.
  arena.idAliases = {
    thorn: "archer",
    aegis: "cyrene",
  };

  arena.resolveId = function resolveId(id) {
    if (!id) return id;
    const alias = arena.idAliases && arena.idAliases[id];
    return alias && arena.characters[alias] ? alias : id;
  };
})();
