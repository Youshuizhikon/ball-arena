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

  arena.characterOrder = ["blaze", "frost", "thorn", "volt", "umbra", "aegis"];
  arena.summonOrder = ["mahoraga", "chimera"];
  arena.codexOrder = [...arena.characterOrder, ...arena.summonOrder];
  arena.trainingOrder = [...arena.characterOrder, ...arena.summonOrder];
})();
