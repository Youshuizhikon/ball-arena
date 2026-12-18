(() => {
  "use strict";

  const TAU = Math.PI * 2;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const core = window.BallArenaCore;
  const bus = core.bus;
  const rng = core.rng;
  const settings = core.settings;
  const rand = (min, max) => rng.range(min, max);
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const angleDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

  const canvas = document.getElementById("game");
  const stage = document.getElementById("stage");
  if (!canvas || !stage) return;

  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const UI = {
    redPanel: document.getElementById("redPanel"),
    bluePanel: document.getElementById("bluePanel"),
    redAvatar: document.getElementById("redAvatar"),
    blueAvatar: document.getElementById("blueAvatar"),
    redCharm: document.getElementById("redCharm"),
    blueCharm: document.getElementById("blueCharm"),
    redFaction: document.getElementById("redFaction"),
    blueFaction: document.getElementById("blueFaction"),
    redName: document.getElementById("redName"),
    blueName: document.getElementById("blueName"),
    redRole: document.getElementById("redRole"),
    blueRole: document.getElementById("blueRole"),
    redTrait: document.getElementById("redTrait"),
    blueTrait: document.getElementById("blueTrait"),
    redHpText: document.getElementById("redHpText"),
    blueHpText: document.getElementById("blueHpText"),
    redHpFill: document.getElementById("redHpFill"),
    blueHpFill: document.getElementById("blueHpFill"),
    redHpGhost: document.getElementById("redHpGhost"),
    blueHpGhost: document.getElementById("blueHpGhost"),
    redHpShell: document.querySelector("#redPanel .hp-shell"),
    blueHpShell: document.querySelector("#bluePanel .hp-shell"),
    showcaseCard: document.getElementById("showcaseCard"),
    showcaseTitle: document.getElementById("showcaseTitle"),
    showcaseSub: document.getElementById("showcaseSub"),
    showcaseBtn: document.getElementById("showcaseBtn"),
    showcaseExitBtn: document.getElementById("showcaseExitBtn"),
    pveSkillHud: document.getElementById("pveSkillHud"),
    redShieldChip: document.getElementById("redShieldChip"),
    blueShieldChip: document.getElementById("blueShieldChip"),
    redUltLabel: document.getElementById("redUltLabel"),
    blueUltLabel: document.getElementById("blueUltLabel"),
    redUltFill: document.getElementById("redUltFill"),
    blueUltFill: document.getElementById("blueUltFill"),
    redUltValue: document.getElementById("redUltValue"),
    blueUltValue: document.getElementById("blueUltValue"),
    redUltRow: document.getElementById("redUltFill")?.closest(".ult-row"),
    blueUltRow: document.getElementById("blueUltFill")?.closest(".ult-row"),
    redEnergyRow: document.getElementById("redEnergyRow"),
    blueEnergyRow: document.getElementById("blueEnergyRow"),
    redEnergyFill: document.getElementById("redEnergyFill"),
    blueEnergyFill: document.getElementById("blueEnergyFill"),
    redEnergyValue: document.getElementById("redEnergyValue"),
    blueEnergyValue: document.getElementById("blueEnergyValue"),
    redSwitchBtn: document.getElementById("redSwitchBtn"),
    blueSwitchBtn: document.getElementById("blueSwitchBtn"),
    redScore: document.getElementById("redScore"),
    blueScore: document.getElementById("blueScore"),
    roundCore: document.querySelector(".round-core"),
    roundNumber: document.getElementById("roundNumber"),
    timer: document.getElementById("timer"),
    statusText: document.getElementById("statusText"),
    statusDot: document.getElementById("statusDot"),
    callout: document.getElementById("roundCallout"),
    calloutKicker: document.getElementById("calloutKicker"),
    calloutTitle: document.getElementById("calloutTitle"),
    skillToast: document.getElementById("skillToast"),
    skillToastTag: document.getElementById("skillToastTag"),
    skillToastOwner: document.getElementById("skillToastOwner"),
    skillToastTitle: document.getElementById("skillToastTitle"),
    incantation: document.getElementById("incantation"),
    incantationKicker: document.getElementById("incantationKicker"),
    incantationGhost: document.getElementById("incantationGhost"),
    incantationWord: document.getElementById("incantationWord"),
    incantationOwner: document.getElementById("incantationOwner"),
    incantationProgress: document.getElementById("incantationProgress"),
    sideNoticeLeft: document.getElementById("sideNoticeLeft"),
    sideNoticeRight: document.getElementById("sideNoticeRight"),
    blackFlash: document.getElementById("blackFlash"),
    pauseBtn: document.getElementById("pauseBtn"),
    pauseLabel: document.getElementById("pauseLabel"),
    pauseOverlay: document.getElementById("pauseOverlay"),
    restartBtn: document.getElementById("restartBtn"),
    endOverlay: document.getElementById("endOverlay"),
    endCard: document.getElementById("endCard"),
    endOrb: document.getElementById("endOrb"),
    endWinner: document.getElementById("endWinner"),
    endDetail: document.getElementById("endDetail"),
    endRedScore: document.getElementById("endRedScore"),
    endBlueScore: document.getElementById("endBlueScore"),
    autoNote: document.getElementById("autoNote"),
    rematchBtn: document.getElementById("rematchBtn"),
    infoBtn: document.getElementById("infoBtn"),
    rulesModal: document.getElementById("rulesModal"),
    modalCloseBtn: document.getElementById("modalCloseBtn"),
    codexRoster: document.getElementById("codexRoster"),
    codexDetail: document.getElementById("codexDetail"),
    selectModal: document.getElementById("selectModal"),
    selectCloseBtn: document.getElementById("selectCloseBtn"),
    selectGrid: document.getElementById("selectGrid"),
    selectRedName: document.getElementById("selectRedName"),
    selectBlueName: document.getElementById("selectBlueName"),
    selectSideButtons: Array.from(document.querySelectorAll("[data-select-side]")),
    selectCodexLink: document.getElementById("selectCodexLink"),
    speedButtons: Array.from(document.querySelectorAll("[data-speed]")),
    trainingBtn: document.getElementById("trainingBtn"),
    trainingBtnLabel: document.getElementById("trainingBtnLabel"),
    modeBadgeText: document.getElementById("modeBadgeText"),
    teamModeSelect: document.getElementById("teamModeSelect"),
    teamEditBtn: document.getElementById("teamEditBtn"),
    teamModal: document.getElementById("teamModal"),
    teamCloseBtn: document.getElementById("teamCloseBtn"),
    teamCancelBtn: document.getElementById("teamCancelBtn"),
    teamApplyBtn: document.getElementById("teamApplyBtn"),
    teamRedSizeSelect: document.getElementById("teamRedSizeSelect"),
    teamBlueSizeSelect: document.getElementById("teamBlueSizeSelect"),
    teamRedSlots: document.getElementById("teamRedSlots"),
    teamBlueSlots: document.getElementById("teamBlueSlots"),
    teamRedCount: document.getElementById("teamRedCount"),
    teamBlueCount: document.getElementById("teamBlueCount"),
    teamSizeNote: document.getElementById("teamSizeNote"),
    teamFormNote: document.getElementById("teamFormNote"),
    roundLabel: document.getElementById("roundLabel"),
    shortcutHint: document.getElementById("shortcutHint"),
    trainingDock: document.getElementById("trainingDock"),
    hordeBtn: document.getElementById("hordeBtn"),
    hordeBtnLabel: document.getElementById("hordeBtnLabel"),
    hordeHud: document.getElementById("hordeHud"),
    hordeWave: document.getElementById("hordeWave"),
    hordeKills: document.getElementById("hordeKills"),
    hordeState: document.getElementById("hordeState"),
    hordeCharacter: document.getElementById("hordeCharacter"),
    hordeRestartBtn: document.getElementById("hordeRestartBtn"),
    hordeExitBtn: document.getElementById("hordeExitBtn"),
    hordeMoveButtons: Array.from(document.querySelectorAll("[data-horde-move]")),
    hordeSkillButtons: Array.from(document.querySelectorAll("[data-horde-skill]")),
    trainingCharacter: document.getElementById("trainingCharacter"),
    trainingFreeCast: document.getElementById("trainingFreeCast"),
    trainingPauseBtn: document.getElementById("trainingPauseBtn"),
    trainingCameraBtn: document.getElementById("trainingCameraBtn"),
    trainingExpandBtn: document.getElementById("trainingExpandBtn"),
    trainingTextBtn: document.getElementById("trainingTextBtn"),
    trainingMusicBtn: document.getElementById("trainingMusicBtn"),
    trainingResetBtn: document.getElementById("trainingResetBtn"),
    trainingExitBtn: document.getElementById("trainingExitBtn"),
    trainingDamage: document.getElementById("trainingDamage"),
    trainingHint: document.getElementById("trainingHint"),
    trainingMoveKeys: Array.from(document.querySelectorAll("[data-move]")),
    trainingSkillButtons: Array.from(document.querySelectorAll("[data-training-skill]")),
    trainingBasicName: document.getElementById("trainingBasicName"),
    trainingBasicMeta: document.getElementById("trainingBasicMeta"),
    trainingMeleeName: document.getElementById("trainingMeleeName"),
    trainingMeleeMeta: document.getElementById("trainingMeleeMeta"),
    trainingTacticalName: document.getElementById("trainingTacticalName"),
    trainingTacticalMeta: document.getElementById("trainingTacticalMeta"),
    trainingUltimateName: document.getElementById("trainingUltimateName"),
    trainingUltimateMeta: document.getElementById("trainingUltimateMeta"),
    trainingDomainName: document.getElementById("trainingDomainName"),
    trainingDomainMeta: document.getElementById("trainingDomainMeta"),
    pveBtn: document.getElementById("pveBtn"),
    pveBtnLabel: document.getElementById("pveBtnLabel"),
    pveDock: document.getElementById("pveDock"),
    pvePauseBtn: document.getElementById("pvePauseBtn"),
    pveCameraBtn: document.getElementById("pveCameraBtn"),
    pveMusicBtn: document.getElementById("pveMusicBtn"),
    pveRestartBtn: document.getElementById("pveRestartBtn"),
    pveExitBtn: document.getElementById("pveExitBtn"),
    pveState: document.getElementById("pveState"),
    pveHint: document.getElementById("pveHint"),
    pvePlayerSelect: document.getElementById("pvePlayerSelect"),
    pveOpponentSelect: document.getElementById("pveOpponentSelect"),
    pveMoveKeys: Array.from(document.querySelectorAll("[data-pve-move]")),
    pveSkillButtons: Array.from(document.querySelectorAll("[data-pve-skill]")),
    pveBasicName: document.getElementById("pveBasicName"),
    pveBasicMeta: document.getElementById("pveBasicMeta"),
    pveMeleeName: document.getElementById("pveMeleeName"),
    pveMeleeMeta: document.getElementById("pveMeleeMeta"),
    pveTacticalName: document.getElementById("pveTacticalName"),
    pveTacticalMeta: document.getElementById("pveTacticalMeta"),
    pveUltimateName: document.getElementById("pveUltimateName"),
    pveUltimateMeta: document.getElementById("pveUltimateMeta"),
    pveDomainName: document.getElementById("pveDomainName"),
    pveDomainMeta: document.getElementById("pveDomainMeta"),
    gameCanvas: document.getElementById("game"),
    fxCanvas: document.getElementById("fxCanvas"),
    particleCanvas: document.getElementById("particleCanvas"),
    pixiCanvas: document.getElementById("pixiCanvas"),
    fxBtn: document.getElementById("fxBtn"),
    fxLabel: document.getElementById("fxLabel"),
    sfxBtn: document.getElementById("sfxBtn"),
    sfxLabel: document.getElementById("sfxLabel"),
    aiDebugBtn: document.getElementById("aiDebugBtn"),
    aiDebugLabel: document.getElementById("aiDebugLabel"),
    aiDebugPanel: document.getElementById("aiDebugPanel"),
    aiDebugBody: document.getElementById("aiDebugBody"),
    aiDebugClose: document.getElementById("aiDebugClose"),
    cameraBtn: document.getElementById("cameraBtn"),
    cameraLabel: document.getElementById("cameraLabel"),
    expandBtn: document.getElementById("expandBtn"),
    expandLabel: document.getElementById("expandLabel"),
    textModeBtn: document.getElementById("textModeBtn"),
    textModeLabel: document.getElementById("textModeLabel"),
    tuneBtn: document.getElementById("tuneBtn"),
    tuneModal: document.getElementById("tuneModal"),
    tuneCloseBtn: document.getElementById("tuneCloseBtn"),
    tuneDoneBtn: document.getElementById("tuneDoneBtn"),
    tuneResetBtn: document.getElementById("tuneResetBtn"),
    tuneGrid: document.getElementById("tuneGrid"),
    bgm: document.getElementById("bgm"),
    bgmBtn: document.getElementById("bgmBtn"),
    bgmLabel: document.getElementById("bgmLabel"),
    bgmSelect: document.getElementById("bgmSelect"),
    bgmPrevBtn: document.getElementById("bgmPrevBtn"),
    bgmNextBtn: document.getElementById("bgmNextBtn"),
  };


  const INFINITE_HP_THRESHOLD = 9999;
  const FX_SCALE = 1.55;
  const DOMAIN_RESERVE = 75;
  const DOMAIN_FORCE_AFTER = 2;

  function savingForDomain(fighter) {
    return (
      !!fighter &&
      !!fighter.char.domain &&
      fighter.domainCd <= 0 &&
      !teamHasDomain(fighter.team) &&
      (fighter.forceDomain || fighter.meter >= DOMAIN_RESERVE)
    );
  }

  function noteTechniqueCast(fighter, amount = 1) {
    if (!fighter || (S.mode !== "battle" && S.mode !== "pve") || fighter.dead) return;
    fighter.techniqueCount = (fighter.techniqueCount || 0) + amount;
    if (
      fighter.char.domain &&
      fighter.techniqueCount >= (fighter.domainThreshold || DOMAIN_FORCE_AFTER)
    ) {
      fighter.forceDomain = true;
    }
  }

  const TUNE_FIELDS = [
    { key: "maxHp", label: "生命上限", unit: "HP", min: 30, max: 9999, step: 1, integer: true },
    { key: "speed", label: "移动速度", unit: "SPD", min: 40, max: 400, step: 1, integer: true },
    { key: "damage", label: "普攻伤害", unit: "DMG", min: 1, max: 150, step: 1, integer: true },
    { key: "attackCooldown", label: "攻击间隔", unit: "SEC", min: 0.15, max: 3, step: 0.05 },
    { key: "reach", label: "近战距离", unit: "RNG", min: 0, max: 180, step: 1, integer: true, meleeOnly: true },
    { key: "projectileSpeed", label: "弹速", unit: "PROJ", min: 100, max: 1500, step: 10, integer: true, rangedOnly: true },
    { key: "radius", label: "体型半径", unit: "SIZE", min: 12, max: 64, step: 1, integer: true },
  ];

  const MIRROR_PANELS = [
    { id: "left", x: -440, y: -170, w: 14, h: 340, axis: "x" },
    { id: "right", x: 440, y: -170, w: 14, h: 340, axis: "x" },
    { id: "top", x: -230, y: -280, w: 460, h: 14, axis: "y" },
    { id: "bottom", x: -230, y: 280, w: 460, h: 14, axis: "y" },
  ];

  const CANG_PALETTE = {
    light: "#effeff",
    hot: "#9feeff",
    color: "#58cfff",
    deep: "#172e91",
    rgb: "88, 207, 255",
  };

  const PURPLE_PALETTE = {
    light: "#fff4ff",
    hot: "#e0b6ff",
    color: "#a347ff",
    deep: "#3d0a63",
    rgb: "163, 71, 255",
  };

  const HE_PALETTE = {
    light: "#fff6ea",
    hot: "#ffb183",
    color: "#ff2f46",
    deep: "#580510",
    rgb: "255, 47, 70",
  };

  const MOB_PALETTE = {
    light: "#fff1e6",
    hot: "#ff9a72",
    color: "#ff405b",
    deep: "#3a050d",
    rgb: "255, 64, 91",
  };

  const MOB_CHAR = {
    id: "mob",
    name: "杂兵",
    style: "melee",
    palette: MOB_PALETTE,
    stats: { maxHp: 20, speed: 80, radius: 13, damage: 4, attackCooldown: 1, reach: 20 },
    meter: { label: "杂兵", max: 100, gain: 0, regen: 0, isCursedEnergy: false },
    tactical: { name: "杂兵", cooldown: 0 },
    ultimate: { name: "杂兵", cooldown: 0 },
  };

  const CHARACTERS = window.BallArena?.characters || {};
  const CHARACTER_ORDER = window.BallArena?.characterOrder || ["blaze", "frost", "archer", "volt", "umbra", "cyrene"];
  const CODEX_ORDER = window.BallArena?.codexOrder || [...CHARACTER_ORDER, "mahoraga", "chimera"];
  const TRAINING_ORDER = window.BallArena?.trainingOrder || [...CODEX_ORDER];

  // Physical codes the game consumes while a play mode is active. The capture
  // guard prevents the browser from scrolling or moving focus on these.
  const GAME_KEY_CODES = new Set([
    "KeyW",
    "KeyA",
    "KeyS",
    "KeyD",
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "KeyJ",
    "KeyF",
    "KeyK",
    "KeyL",
    "KeyU",
    "KeyH",
    "KeyQ",
    "KeyG",
    "KeyR",
    "ShiftLeft",
    "ShiftRight",
    "Tab",
    "Space",
  ]);

  function isPlayMode() {
    if (S.mode === "pve") return !!S.pve.active;
    if (S.mode === "training") return !!S.training.active;
    if (S.mode === "horde") return !!S.horde.active;
    return false;
  }

  function teamFighters(team) {
    const primary = team === "red" ? red : blue;
    const allies = team === "red" ? redAllies : blueAllies;
    return [primary, ...allies].filter(Boolean);
  }

  function allFighters() {
    return [...teamFighters("red"), ...teamFighters("blue")];
  }

  function teamHasLiving(team) {
    return teamFighters(team).some((fighter) => fighter && !fighter.dead);
  }

  function teamRepresentative(team) {
    return teamFighters(team).find((fighter) => fighter && !fighter.dead) ||
      (team === "red" ? red : blue);
  }

  function enemyTeamOf(team) {
    return team === "red" ? "blue" : "red";
  }

  function enemyUnitsOf(team) {
    return [
      ...teamFighters(enemyTeamOf(team)),
      ...summons.filter((unit) => unit && !unit.dead && unit.team !== team),
    ].filter((unit) => unit && !unit.dead);
  }

  function nearestEnemy(fighter) {
    if (!fighter) return null;
    const candidates = enemyUnitsOf(fighter.team);
    let best = null;
    let bestDist = Infinity;
    for (const unit of candidates) {
      const dist = Math.hypot(unit.x - fighter.x, unit.y - fighter.y);
      if (dist < bestDist) {
        bestDist = dist;
        best = unit;
      }
    }
    return best;
  }

  function teamSizesFromMode(mode) {
    const match = /^(\d)v(\d)$/.exec(String(mode || ""));
    if (!match) return { red: 1, blue: 1, label: "1v1" };
    const redSize = clamp(Number(match[1]) || 1, 1, 3);
    const blueSize = clamp(Number(match[2]) || 1, 1, 3);
    return { red: redSize, blue: blueSize, label: `${redSize}v${blueSize}` };
  }

  function fillTeamLineups() {
    const roster = CHARACTER_ORDER.filter((id) => CHARACTERS[id] && !CHARACTERS[id].summonOnly);
    if (!roster.length) return;
    const sizes = S.teamSize || { red: 1, blue: 1 };
    const redSize = clamp(sizes.red || 1, 1, 3);
    const blueSize = clamp(sizes.blue || 1, 1, 3);
    const fallbackRed = roster.includes(S.lineup.red) ? S.lineup.red : roster[0];
    const fallbackBlue = roster.includes(S.lineup.blue)
      ? S.lineup.blue
      : roster.find((id) => id !== fallbackRed) || roster[0];

    const red = [fallbackRed];
    const blue = [fallbackBlue === fallbackRed ? roster.find((id) => id !== fallbackRed) || fallbackBlue : fallbackBlue];
    const used = new Set([...red, ...blue]);
    const pool = roster.filter((id) => !used.has(id));

    while (red.length < redSize && pool.length) {
      const id = pool.shift();
      red.push(id);
      used.add(id);
    }
    const bluePool = roster.filter((id) => !used.has(id));
    while (blue.length < blueSize && bluePool.length) {
      const id = bluePool.shift();
      blue.push(id);
      used.add(id);
    }

    S.lineups = { red, blue };
    S.lineup = { red: red[0], blue: blue[0] };
    S.teamSize = { red: red.length, blue: blue.length };
  }

  function updateTeamModeUi() {
    if (!UI.teamModeSelect) return;
    UI.teamModeSelect.value = S.teamMode || `${S.teamSize.red}v${S.teamSize.blue}`;
    if (UI.modeBadgeText) {
      UI.modeBadgeText.textContent = `${S.teamMode || "1v1"} · ${allFighters().length} FIGHTERS`;
    }
  }

  function applyTeamMode(mode) {
    if (S.mode === "training" || S.mode === "horde") return;
    const sizes = teamSizesFromMode(mode);
    S.teamMode = sizes.label;
    S.teamSize = { red: sizes.red, blue: sizes.blue };
    fillTeamLineups();
    S.scores = { red: 0, blue: 0 };
    S.round = 1;
    syncLineupPresentation();
    updateTeamModeUi();
    beginRound(1);
    showSkillToast(
      getCharacter(S.lineup.red),
      `${S.teamMode} 队伍战`,
      "编成",
    );
  }

  function playableRoster() {
    return CHARACTER_ORDER.filter((id) => CHARACTERS[id] && !CHARACTERS[id].summonOnly);
  }

  function teamSlotLabel(index) {
    return index === 0 ? "主战" : `援护 ${index}`;
  }

  function normalizeDraftSlots(team) {
    const roster = playableRoster();
    const used = new Set();
    for (const other of ["red", "blue"]) {
      if (other === team) continue;
      for (const id of teamDraft.slots[other].slice(0, teamDraft.sizes[other])) used.add(id);
    }
    const slots = teamDraft.slots[team].slice(0, 3);
    for (let i = 0; i < 3; i += 1) {
      if (!roster.includes(slots[i]) || (i > 0 && used.has(slots[i]))) {
        slots[i] = roster.find((id) => !used.has(id) && !slots.slice(0, i).includes(id)) || roster[0];
      }
      if (i < teamDraft.sizes[team]) used.add(slots[i]);
    }
    teamDraft.slots[team] = slots;
  }

  function renderTeamEditor() {
    if (!teamDraft) return;
    normalizeDraftSlots("red");
    normalizeDraftSlots("blue");
    if (UI.teamRedSizeSelect) UI.teamRedSizeSelect.value = String(teamDraft.sizes.red);
    if (UI.teamBlueSizeSelect) UI.teamBlueSizeSelect.value = String(teamDraft.sizes.blue);
    if (UI.teamSizeNote) UI.teamSizeNote.textContent = `${teamDraft.sizes.red}v${teamDraft.sizes.blue}`;
    if (UI.teamRedCount) UI.teamRedCount.textContent = `${teamDraft.sizes.red} 人`;
    if (UI.teamBlueCount) UI.teamBlueCount.textContent = `${teamDraft.sizes.blue} 人`;

    const roster = playableRoster();
    const buildRows = (team, container) => {
      if (!container) return;
      container.innerHTML = teamDraft.slots[team].map((selected, index) => {
        const options = roster.map((id) => {
          const character = CHARACTERS[id];
          return `<option value="${id}" ${selected === id ? "selected" : ""}>${escapeHtml(character.name)} · ${escapeHtml(character.role)}</option>`;
        }).join("");
        const character = CHARACTERS[selected] || CHARACTERS[roster[0]];
        return `
          <label class="team-slot-row${index === 0 ? " is-main" : ""}" data-team-slot-row ${index >= teamDraft.sizes[team] ? "hidden" : ""}>
            <span class="team-slot-index">${teamSlotLabel(index)}</span>
            <span class="team-slot-orb" style="background:${character.palette.color};box-shadow:0 0 12px ${character.palette.color}66"></span>
            <select data-team="${team}" data-slot="${index}">${options}</select>
          </label>
        `;
      }).join("");
    };
    buildRows("red", UI.teamRedSlots);
    buildRows("blue", UI.teamBlueSlots);
    if (UI.teamFormNote) {
      UI.teamFormNote.textContent = "主战球可使用完整领域与终结技；援护球使用基础攻击和战术。双方角色不能重复。";
      UI.teamFormNote.classList.remove("is-error");
    }
  }

  function openTeamModal() {
    if (modalOpen || !UI.teamModal) return;
    if (S.mode === "training") {
      setTrainingHint("请先返回对战，再编辑队伍", 1.8);
      return;
    }
    if (S.mode === "horde") return;
    const red = (S.lineups?.red?.length ? S.lineups.red : [S.lineup.red]).slice(0, 3);
    const blue = (S.lineups?.blue?.length ? S.lineups.blue : [S.lineup.blue]).slice(0, 3);
    teamDraft = {
      sizes: {
        red: clamp(S.teamSize?.red || red.length || 1, 1, 3),
        blue: clamp(S.teamSize?.blue || blue.length || 1, 1, 3),
      },
      slots: {
        red: [...red, ...playableRoster()].slice(0, 3),
        blue: [...blue, ...playableRoster()].slice(0, 3),
      },
    };
    modalOpen = true;
    lastFocus = document.activeElement;
    renderTeamEditor();
    UI.teamModal.hidden = false;
    document.body.classList.add("modal-open");
    window.setTimeout(() => UI.teamRedSizeSelect?.focus(), 20);
  }

  function closeTeamModal() {
    if (!UI.teamModal || UI.teamModal.hidden) return;
    UI.teamModal.hidden = true;
    teamDraft = null;
    modalOpen = false;
    document.body.classList.remove("modal-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  function refreshTeamSlotOrb(select) {
    const row = select?.closest(".team-slot-row");
    const character = CHARACTERS[select?.value];
    const orb = row?.querySelector(".team-slot-orb");
    if (!character || !orb) return;
    orb.style.background = character.palette.color;
    orb.style.boxShadow = `0 0 12px ${character.palette.color}66`;
  }

  function handleTeamSlotChange(event) {
    const select = event.target.closest("select[data-team]");
    if (!select || !teamDraft) return;
    const team = select.dataset.team;
    const slot = Number(select.dataset.slot);
    const previous = teamDraft.slots[team]?.[slot];
    if (!teamDraft.slots[team]) return;
    teamDraft.slots[team][slot] = select.value;
    refreshTeamSlotOrb(select);

    // Selecting a character already in another active slot swaps the two,
    // so the list always stays unique and readable.
    for (const otherTeam of ["red", "blue"]) {
      const container = otherTeam === "red" ? UI.teamRedSlots : UI.teamBlueSlots;
      for (let otherSlot = 0; otherSlot < teamDraft.sizes[otherTeam]; otherSlot += 1) {
        if (otherTeam === team && otherSlot === slot) continue;
        if (teamDraft.slots[otherTeam][otherSlot] !== select.value) continue;
        teamDraft.slots[otherTeam][otherSlot] = previous;
        const otherSelect = container?.querySelector(
          `select[data-team="${otherTeam}"][data-slot="${otherSlot}"]`,
        );
        if (otherSelect) {
          otherSelect.value = previous;
          refreshTeamSlotOrb(otherSelect);
        }
      }
    }

    if (UI.teamFormNote) {
      UI.teamFormNote.textContent = "主战球可使用完整领域与终结技；援护球使用基础攻击和战术。双方角色不能重复。";
      UI.teamFormNote.classList.remove("is-error");
    }
  }

  function handleTeamSizeChange() {
    if (!teamDraft) return;
    teamDraft.sizes.red = clamp(Number(UI.teamRedSizeSelect?.value) || 1, 1, 3);
    teamDraft.sizes.blue = clamp(Number(UI.teamBlueSizeSelect?.value) || 1, 1, 3);
    renderTeamEditor();
  }

  function activeDraftTeam(team) {
    return teamDraft.slots[team].slice(0, teamDraft.sizes[team]);
  }

  function applyTeamDraft() {
    if (!teamDraft) return;
    const red = activeDraftTeam("red");
    const blue = activeDraftTeam("blue");
    const all = [...red, ...blue];
    if (new Set(all).size !== all.length) {
      if (UI.teamFormNote) {
        UI.teamFormNote.textContent = "双方不能选择同一个角色，请先替换重复项。";
        UI.teamFormNote.classList.add("is-error");
      }
      return;
    }
    S.lineups = { red: [...red], blue: [...blue] };
    S.lineup = { red: red[0], blue: blue[0] };
    S.teamSize = { red: red.length, blue: blue.length };
    S.teamMode = `${red.length}v${blue.length}`;
    S.scores = { red: 0, blue: 0 };
    S.round = 1;
    closeTeamModal();
    syncLineupPresentation();
    updateTeamModeUi();
    beginRound(1);
    showSkillToast(getCharacter(S.lineup.red), `${S.teamMode} 队伍编成`, "编成");
  }

  const view = {
    w: 0,
    h: 0,
    dpr: 1,
    scale: 1,
    pf: { x: 0, y: 0, w: 0, h: 0 },
    motes: [],
  };

  const camera = {
    x: 0,
    y: 0,
    mode: "auto",
    initialized: false,
  };

  const S = {
    phase: "countdown",
    paused: false,
    mode: "battle",
    textMode: "full",
    speed: 1,
    seed: rng.seed,
    round: 1,
    scores: { red: 0, blue: 0 },
    lineup: { red: "blaze", blue: "frost" },
    lineups: { red: ["blaze"], blue: ["frost"] },
    teamMode: "1v1",
    teamSize: { red: 1, blue: 1 },
    codexId: "blaze",
    selectSide: "red",
    countdown: 3.2,
    countdownMax: 3.2,
    lastCountdownLabel: "",
    calloutLife: 0,
    elapsed: 0,
    lastTimerSec: -1,
    time: 0,
    shake: 0,
    hitStop: 0,
    hitStopPeak: 0,
    shakeDirX: 0,
    shakeDirY: 0,
    shakeDirStrength: 0,
    slowmo: 0,
    slowmoScale: 1,
    impactFrame: 0,
    impactFrameHold: 0,
    impactFrameRgb: "255, 255, 255",
    sigFx: [],
    residues: [],
    ultClash: null,
    lastUltimate: null,
    ubw: null,
    memoSprite: null,
    cyreneCosmos: null,
    starArrows: [],
    cine: null,
    showcase: null,
    screenFlash: 0,
    screenFlashRgb: "255, 255, 255",
    impactLines: 0,
    impactLinesRgb: "255, 255, 255",
    darkPulse: 0,
    domain: null,
    domain2: null,
    domainClash: null,
    pendingDomainClash: null,
    acheron: null,
    hollow: {
      active: false,
      done: false,
      phase: "idle",
      timer: 0,
      gojo: null,
      foe: null,
      cang: null,
      cangTrail: [],
      blueX: 0,
      blueY: 0,
      blueR: 0,
      redOrb: null,
      pierce: null,
      pierceCd: 0,
      pullStrength: 0,
    },
    incantation: null,
    overtime: false,
    resultDelay: 0,
    resultAuto: 0,
    endShown: false,
    winner: null,
    lastAutoSec: -1,
    celebrateTimer: 0,
    training: {
      active: false,
      characterId: "blaze",
      freeCast: true,
      savedLineup: null,
      savedScores: null,
      savedRound: 1,
      savedCameraMode: "auto",
      keys: new Set(),
      touchMove: { up: false, down: false, left: false, right: false },
      mouse: { x: 0, y: 0, set: false },
      damageDealt: 0,
      uiTimer: 0,
      hint: "",
      hintTimer: 0,
      dummyAnchor: { x: 0, y: 0 },
    },
    pve: {
      active: false,
      keys: new Set(),
      touchMove: { up: false, down: false, left: false, right: false },
      mouse: { x: 0, y: 0, set: false },
      savedLineup: null,
      savedLineups: null,
      savedScores: null,
      savedRound: 1,
      savedCameraMode: "auto",
      uiTimer: 0,
      hintTimer: 0,
      hint: "",
      state: "",
      defaultHint: "WASD 移动，鼠标瞄准，J 普攻，K 战术，L 终结，U 领域。",
    },
    statTuning: {},
    sukunaSummoned: false,
    chimeraSummoned: false,
    voidMahoragaAttempted: false,
    horde: {
      active: false,
      over: false,
      kills: 0,
      wave: 1,
      spawnTimer: 0,
      spawnSide: 0,
      hudTimer: 0,
      characterId: "blaze",
      keys: new Set(),
      mouse: { x: 0, y: 0, set: false },
      mobs: [],
      shots: [],
      cooldowns: { basic: 0, melee: 0, tactical: 0, ultimate: 0, domain: 0, combo: 0, teleport: 0 },
      domainTimer: 0,
      domainTick: 0,
      savedLineup: null,
      savedScores: null,
      savedRound: 1,
      savedCameraMode: "auto",
    },
    music: {
      muted: false,
      blocked: false,
      unlocked: false,
      failed: false,
      trackIndex: 0,
    },
  };

  let red = null;
  let blue = null;
  let hudRefreshTimer = 0;
  let aiDebugOn = false;
  let aiDebugTimer = 0;

  let weatherFx = null;

  let redAllies = [];
  let blueAllies = [];
  let summons = [];
  let projectiles = [];
  let particles = [];
  let rings = [];
  let slashes = [];
  let beams = [];
  let floaters = [];
  let echoes = [];
  let bolts = [];
  let modalOpen = false;
  let lastFocus = null;
  let teamDraft = null;
  let vfx = null;
  let playerInput = null;
  let lockTarget = null;
  let sfx = null;
  let toastTimer = 0;
  let toastHideTimer = 0;
  let blackFlashTimer = 0;
  const panelTimers = { red: 0, blue: 0 };
  const sideNoticeTimers = { left: 0, right: 0 };

  function formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function padRound(n) {
    return String(n).padStart(2, "0");
  }

  function getCharacter(id) {
    const resolved = window.BallArena?.resolveId ? window.BallArena.resolveId(id) : id;
    return CHARACTERS[resolved] || CHARACTERS.blaze;
  }

  function getSkills(character) {
    const skills = [
      { type: "被动", ...character.passive, className: "" },
      { type: "普攻", ...character.attack, className: "" },
      ...(character.ranged ? [{ type: "术式", ...character.ranged, className: "" }] : []),
      { type: "战术", ...character.tactical, className: "" },
      {
        type: character.domain ? "术式" : "终结",
        ...character.ultimate,
        className: character.domain ? "" : "codex-skill--ultimate",
      },
    ];
    if (character.combo) {
      skills.push({
        type: "组合",
        ...character.combo,
        className: "codex-skill--ultimate codex-skill--combo",
      });
    }
    if (character.awakening) {
      skills.push({
        type: "觉醒",
        ...character.awakening,
        className: "codex-skill--ultimate codex-skill--awakening",
      });
    }
    if (character.counter) {
      skills.push({
        type: "秘技",
        ...character.counter,
        className: "codex-skill--ultimate codex-skill--counter",
      });
    }
    if (character.domain) {
      skills.push({
        ...character.domain,
        type: "领域",
        className: "codex-skill--ultimate codex-skill--domain",
      });
    }
    return skills;
  }

  function paletteVars(character) {
    return {
      "--fighter-accent": character.palette.color,
      "--fighter-hot": character.palette.hot,
      "--fighter-rgb": character.palette.rgb,
      "--orb-light": character.palette.light,
      "--orb-hot": character.palette.hot,
      "--orb-color": character.palette.color,
      "--orb-deep": character.palette.deep,
    };
  }

  function applyPaletteVars(element, character) {
    const vars = paletteVars(character);
    for (const [key, value] of Object.entries(vars)) {
      element.style.setProperty(key, value);
    }
  }

  /* ------------------------------------------------------------------------
     Setup and sizing
     ------------------------------------------------------------------------ */

  function resize() {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    view.w = rect.width;
    view.h = rect.height;
    view.dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.scale = clamp(Math.min(view.w / 1080, view.h / 600), 0.66, 1.12);

    canvas.width = Math.round(view.w * view.dpr);
    canvas.height = Math.round(view.h * view.dpr);
    canvas.style.width = `${view.w}px`;
    canvas.style.height = `${view.h}px`;
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);

    view.pf = {
      x: -view.w / 2,
      y: -view.h / 2,
      w: view.w,
      h: view.h,
    };
    if (!camera.initialized) {
      camera.x = 0;
      camera.y = 0;
      camera.initialized = true;
    }

    makeMotes();
    for (const fighter of allFighters()) {
      fighter.r = (fighter.tune?.radius ?? getCharacter(fighter.charId).stats.radius) * view.scale;
      fighter.speed = (fighter.tune?.speed ?? getCharacter(fighter.charId).stats.speed) * view.scale;
      constrainFighter(fighter);
    }
  }

  function makeMotes() {
    const count = Math.round(clamp((view.w * view.h) / 22000, 14, 38));
    view.motes = Array.from({ length: count }, (_, index) => ({
      x: rand(14, Math.max(15, view.w - 14)),
      y: rand(14, Math.max(15, view.h - 14)),
      size: rand(0.5, 1.55),
      phase: rand(0, TAU),
      drift: rand(0.12, 0.38),
      rise: rand(0.06, 0.18),
      color: index % 5 === 0 ? CHARACTERS.blaze.palette.rgb : index % 5 === 1 ? CHARACTERS.frost.palette.rgb : "152, 176, 219",
    }));
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);
  window.addEventListener("resize", resize, { passive: true });

  /* ------------------------------------------------------------------------
     Fighters
     ------------------------------------------------------------------------ */

  function cameraFocusTarget() {
    if (S.cine && S.cine.focus) {
      return { x: S.cine.focus.x, y: S.cine.focus.y };
    }
    if (S.acheron && S.acheron.active) {
      return { x: S.acheron.cameraX, y: S.acheron.cameraY };
    }
    if (S.mode === "horde" && red && !red.dead) {
      return { x: red.x, y: red.y };
    }
    if (!red || !blue) {
      return { x: view.pf.x + view.pf.w / 2, y: view.pf.y + view.pf.h / 2 };
    }
    // A locked camera must never chase a corpse — fall through to the living
    // group when the followed fighter is dead.
    if (camera.mode === "red" && !red.dead) return { x: red.x, y: red.y };
    if (camera.mode === "blue" && !blue.dead) return { x: blue.x, y: blue.y };
    const points = [...allFighters(), ...summons].filter((unit) => unit && !unit.dead);
    if (!points.length) {
      return { x: view.pf.x + view.pf.w / 2, y: view.pf.y + view.pf.h / 2 };
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const unit of points) {
      minX = Math.min(minX, unit.x);
      maxX = Math.max(maxX, unit.x);
      minY = Math.min(minY, unit.y);
      maxY = Math.max(maxY, unit.y);
    }
    return { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };
  }

  function snapCamera() {
    const target = cameraFocusTarget();
    camera.x = target.x;
    camera.y = target.y;
    camera.initialized = true;
  }

  function updateCamera(dt) {
    const target = cameraFocusTarget();
    const smoothing = dt <= 0 ? 1 : 1 - Math.exp(-5.4 * dt);
    camera.x += (target.x - camera.x) * smoothing;
    camera.y += (target.y - camera.y) * smoothing;
  }

  function cycleCameraMode() {
    const modes = ["auto", "red", "blue"];
    camera.mode = modes[(modes.indexOf(camera.mode) + 1) % modes.length];
    updateCameraUi();
  }

  function updateCameraUi() {
    if (!UI.cameraLabel) return;
    const labels = {
      auto: "镜头 自动",
      red: red ? `镜头 ${red.name}` : "镜头 我方",
      blue: blue ? `镜头 ${blue.name}` : "镜头 对手",
    };
    UI.cameraLabel.textContent = labels[camera.mode] || labels.auto;
    if (UI.trainingCameraBtn) UI.trainingCameraBtn.textContent = labels[camera.mode] || labels.auto;
    if (UI.cameraBtn) {
      UI.cameraBtn.setAttribute("aria-label", `切换镜头模式，当前：${labels[camera.mode] || labels.auto}`);
    }
  }

  function toggleExpanded() {
    const expanded = !document.body.classList.contains("is-expanded");
    document.body.classList.toggle("is-expanded", expanded);
    if (UI.expandBtn) {
      UI.expandBtn.classList.toggle("is-active", expanded);
      UI.expandBtn.setAttribute("aria-pressed", String(expanded));
      UI.expandBtn.setAttribute("aria-label", expanded ? "还原对战窗口" : "放大对战窗口");
    }
    if (UI.expandLabel) UI.expandLabel.textContent = expanded ? "还原" : "放大";
    if (UI.trainingExpandBtn) UI.trainingExpandBtn.textContent = expanded ? "还原" : "放大";
    window.requestAnimationFrame(() => {
      resize();
      updateCamera(0);
    });
  }

  function updateTextModeUi() {
    const labels = {
      full: "文字 原样",
      top: "文字 顶部",
      hidden: "文字 隐藏",
    };
    const label = labels[S.textMode] || labels.full;
    if (UI.textModeLabel) UI.textModeLabel.textContent = label;
    if (UI.trainingTextBtn) UI.trainingTextBtn.textContent = label;
    if (UI.textModeBtn) {
      UI.textModeBtn.setAttribute("aria-label", `切换文字特效显示模式，当前：${label}`);
    }
  }

  function applyTextMode() {
    document.body.classList.remove("text-mode-full", "text-mode-top", "text-mode-hidden");
    document.body.classList.add(`text-mode-${S.textMode}`);
    updateTextModeUi();
  }

  function cycleTextMode() {
    const modes = ["full", "top", "hidden"];
    S.textMode = modes[(modes.indexOf(S.textMode) + 1) % modes.length];
    applyTextMode();
  }


  function createFighter(team, characterId = null, slotIndex = 0) {
    const fallbackId = S.lineup[team] || S.lineups?.[team]?.[0];
    const character = getCharacter(characterId || fallbackId);
    const baseCfg = character.stats;
    const cfg = { ...baseCfg, ...(S.statTuning[character.id] || {}) };
    const pf = view.pf;
    const cx = pf.x + pf.w / 2;
    const cy = pf.y + pf.h / 2;
    const side = Math.max(pf.w * 0.26, 70);
    const scale = view.scale;
    const isRed = team === "red";
    const allyRank = Math.ceil(slotIndex / 2);
    const allyDir = slotIndex % 2 === 1 ? 1 : -1;

    return {
      team,
      charId: character.id,
      isAlly: slotIndex > 0,
      slotIndex,
      char: character,
      tune: { ...cfg },
      palette: character.palette,
      name: character.name,
      x:
        cx +
        (isRed ? -side : side) +
        (isRed ? -1 : 1) * allyRank * 24 * scale +
        rand(-1, 1) * pf.w * 0.045,
      y:
        cy +
        (isRed ? pf.h * 0.055 : -pf.h * 0.055) +
        allyDir * allyRank * pf.h * 0.14 +
        rand(-1, 1) * pf.h * 0.06,
      vx: 0,
      vy: 0,
      r: cfg.radius * scale,
      speed: cfg.speed * scale,
      mobility: character.mobility || 1.18,
      maxHp: cfg.maxHp,
      hp: cfg.maxHp >= INFINITE_HP_THRESHOLD ? Infinity : cfg.maxHp,
      infiniteHp: cfg.maxHp >= INFINITE_HP_THRESHOLD,
      facing: isRed ? 0 : Math.PI,
      action: "idle",
      actionTimer: 0,
      actionMax: 0,
      cooldown: isRed ? 0.35 : 0.55,
      attackAngle: isRed ? 0 : Math.PI,
      chargeAngle: isRed ? 0 : Math.PI,
      flash: 0,
      dead: false,
      hitsTaken: 0,
      voidMark: 0,
      seed: rand(0, TAU),
      trail: [],
      trailTimer: 0,
      strafe: rng.next() < 0.5 ? -1 : 1,
      strafeTimer: rand(1.2, 2.4),
      tacticCd: character.tactical.cooldown * rand(0.45, 0.8),
      echoTimer: 0,
      meter: Math.min(character.meter.max, character.meter.start || 0),
      meterMax: character.meter.max,
      energy: character.energy ? Math.min(character.energy.max, character.energy.start || 0) : 0,
      energyMax: character.energy ? character.energy.max : 0,
      meterReady: false,
      ultDelay: 0,
      specialCd: 0,
      domainCd: 0,
      domainUsed: false,
      techniqueCount: 0,
      forceDomain: false,
      domainThreshold: 2 + Math.floor(rng.next() * 3),
      rangedThreshold: 14 + Math.floor(rng.next() * 13),
      aiIntent: "skill",
      aiIntentTimer: rand(0.7, 1.5),
      fusionCd: 0,
      meleeCd: 0,
      rangedCd: 0,
      chargedCd: 0,
      teleportCd: 0,
      lastMeleeHit: -999,
      lastTechniqueHit: -999,
      lastHitTarget: null,
      blackFlashCd: 0,
      blackFlashComboCd: 0,
      cast: null,
      shotCount: 0,
      shield: 0,
      shieldTimer: 0,
      guardTimer: 0,
      guardCd: 0,
      projectionStacks: 0,
      projectionReady: false,
      slowTimer: 0,
      slowFactor: 1,
      stunTimer: 0,
      stunStyle: "ice",
      critReady: false,
      evadeFlash: 0,
    };
  }

  function resetFighters() {
    if (!S.lineups) fillTeamLineups();
    if (S.mode === "pve") {
      const redIds = (S.lineups?.red?.length ? S.lineups.red : [S.lineup.red])
        .filter((id) => CHARACTERS[id] && id !== "dummy");
      const blueIds = (S.lineups?.blue?.length ? S.lineups.blue : [S.lineup.blue])
        .filter((id) => CHARACTERS[id] && id !== "dummy");
      if (!redIds.length) redIds.push("blaze");
      if (!blueIds.length) blueIds.push("frost");
      red = createFighter("red", redIds[0], 0);
      blue = createFighter("blue", blueIds[0], 0);
      redAllies = redIds.slice(1).map((id, index) => createFighter("red", id, index + 1));
      blueAllies = blueIds.slice(1).map((id, index) => createFighter("blue", id, index + 1));
    } else if (S.training.active) {
      const trainingId = S.training.characterId || (S.lineup.red !== "dummy" ? S.lineup.red : "blaze");
      const dummyId = S.lineups?.blue?.[0] || (S.lineup.blue !== "dummy" ? S.lineup.blue : "frost");
      red = createFighter("red", trainingId, 0);
      blue = createFighter("blue", dummyId, 0);
      redAllies = [];
      blueAllies = [];
    } else {
      const redIds = S.lineups?.red?.length ? S.lineups.red : [S.lineup.red];
      const blueIds = S.lineups?.blue?.length ? S.lineups.blue : [S.lineup.blue];
      red = createFighter("red", redIds[0], 0);
      blue = createFighter("blue", blueIds[0], 0);
      redAllies = redIds.slice(1).map((id, index) => createFighter("red", id, index + 1));
      blueAllies = blueIds.slice(1).map((id, index) => createFighter("blue", id, index + 1));
    }
    summons = [];
    S.sukunaSummoned = false;
    S.chimeraSummoned = false;
    S.voidMahoragaAttempted = false;
    for (const fighter of allFighters()) constrainFighter(fighter);
  }

  function constrainFighter(fighter) {
    if (!fighter) return;
    if (!Number.isFinite(fighter.x) || !Number.isFinite(fighter.y)) {
      fighter.x = view.pf.x + view.pf.w / 2;
      fighter.y = view.pf.y + view.pf.h / 2;
      fighter.vx = 0;
      fighter.vy = 0;
      return;
    }
    // The arena is an endless plane; only guard against runaway numeric drift.
    fighter.x = clamp(fighter.x, -1e6, 1e6);
    fighter.y = clamp(fighter.y, -1e6, 1e6);
  }

  function createSummon(characterId, owner, options = {}) {
    const character = getCharacter(characterId);
    if (!character || !owner) return null;
    const scale = view.scale;
    const summon = createFighter(owner.team);
    const stats = character.stats;
    const summonTarget = nearestEnemy(owner);
    const angle = summonTarget
      ? Math.atan2(summonTarget.y - owner.y, summonTarget.x - owner.x)
      : owner.facing || 0;
    const perp = angle + Math.PI / 2;
    const offset = options.offset || 92 * scale;

    summon.charId = character.id;
    summon.char = character;
    summon.name = character.name;
    summon.palette = character.palette;
    summon.tune = { ...stats };
    summon.maxHp = stats.maxHp;
    summon.hp = stats.maxHp;
    summon.infiniteHp = false;
    summon.r = stats.radius * scale;
    summon.speed = stats.speed * scale;
    summon.mobility = character.mobility || 1.2;
    summon.x = owner.x + Math.cos(perp) * offset - Math.cos(angle) * 24 * scale;
    summon.y = owner.y + Math.sin(perp) * offset - Math.sin(angle) * 24 * scale;
    summon.vx = 0;
    summon.vy = 0;
    summon.cooldown = 0.35;
    summon.skillCd = 2.2;
    summon.synergyCd = 3.2;
    summon.chimeraCd = 5.5;
    summon.dashCd = 2.4;
    summon.isSummon = true;
    summon.summonOwner = owner;
    summon.summonId = character.id;
    summon.summonType = character.summonType || "guardian";
    summon.lifeTimer = character.behavior?.lifetime || Infinity;
    summon.age = 0;
    summon.adaptStacks = 0;
    summon.flash = 0;
    summon.dead = false;
    summon.team = owner.team;
    summon.action = "idle";
    summon.actionTimer = 0;
    summon.actionMax = 0;
    summon.meter = 0;
    summon.meterMax = 1;
    summon.meterReady = false;
    constrainFighter(summon);
    summons.push(summon);
    return summon;
  }

  function summonMahoraga(owner) {
    if (S.sukunaSummoned || (S.mode !== "battle" && S.mode !== "pve") || !owner || owner.dead) return null;
    if (summons.some((unit) => unit.charId === "mahoraga" && !unit.dead)) return null;
    S.sukunaSummoned = true;
    const summon = createSummon("mahoraga", owner);
    if (!summon) return null;
    summon.adaptStacks = 0;

    const scale = view.scale;
    spawnRing(summon.x, summon.y, 8 * scale, 160 * scale, 0.9, "255, 214, 128", 3.6);
    spawnRing(summon.x, summon.y, 6 * scale, 110 * scale, 0.7, "255, 244, 218", 2.2);
    spawnBurst(summon.x, summon.y, summon.palette, 46, 340);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU;
      spawnLightning(
        summon.x,
        summon.y,
        summon.x + Math.cos(a) * rand(90, 210) * scale,
        summon.y + Math.sin(a) * rand(90, 210) * scale,
        i % 2 === 0 ? "#fff2d5" : "#ffbd55",
        0.32,
        8,
      );
    }
    S.screenFlash = Math.max(S.screenFlash, 0.32);
    S.screenFlashRgb = "255, 210, 120";
    S.darkPulse = Math.max(S.darkPulse, 0.34);
    S.shake = Math.max(S.shake, 24);
    S.hitStop = Math.max(S.hitStop, 0.11);
    bus.emit("ability:cast", { ability: "sukuna.summon", caster: owner, target: summon });
    // The ground takes the weight of the summon.
    spawnSignatureFx("mahoraga", summon.x, summon.y, 0, { radius: 190 });
    showSideNotice(owner.team, "召唤", "魔虚罗", 1.5);
    return summon;
  }

  function summonChimera(owner) {
    if (S.chimeraSummoned || (S.mode !== "battle" && S.mode !== "pve") || !owner || owner.dead) return null;
    S.chimeraSummoned = true;
    const chimera = createSummon("chimera", owner, { offset: 74 * view.scale });
    if (!chimera) return null;
    spawnRing(chimera.x, chimera.y, 8 * view.scale, 130 * view.scale, 0.72, "130, 235, 105", 3);
    spawnBurst(chimera.x, chimera.y, chimera.palette, 30, 300);
    S.screenFlash = Math.max(S.screenFlash, 0.18);
    S.screenFlashRgb = "156, 255, 112";
    S.shake = Math.max(S.shake, 14);
    bus.emit("ability:cast", { ability: "sukuna.chimera", caster: owner, target: chimera });
    // Afterimages of the pounce, aimed at the nearest enemy.
    let foe = null;
    let bestDist = Infinity;
    for (const unit of enemyUnitsOf(owner.team)) {
      if (!unit || unit.dead) continue;
      const dist = Math.hypot(unit.x - chimera.x, unit.y - chimera.y);
      if (dist < bestDist) {
        bestDist = dist;
        foe = unit;
      }
    }
    const pounceAngle = foe
      ? Math.atan2(foe.y - chimera.y, foe.x - chimera.x)
      : owner.facing || 0;
    for (let i = 0; i < 4; i += 1) {
      spawnSignatureFx("chimera", chimera.x, chimera.y, pounceAngle, {
        radius: chimera.r * 1.1,
      });
    }
    showSideNotice(owner.team, "嵌合", "嵌合兽", 1.4);
    return chimera;
  }

  function moveFighter(fighter, dirX, dirY, dt, speedFactor = 1, agility = 7) {
    const length = Math.hypot(dirX, dirY);
    if (length > 0.001) {
      dirX /= length;
      dirY /= length;
    }

    const slowed = fighter.slowTimer > 0 ? fighter.slowFactor : 1;
    const mobility = fighter.mobility || 1;
    const targetVx = dirX * fighter.speed * speedFactor * slowed * mobility;
    const targetVy = dirY * fighter.speed * speedFactor * slowed * mobility;
    const smoothing = 1 - Math.exp(-agility * dt);
    fighter.vx += (targetVx - fighter.vx) * smoothing;
    fighter.vy += (targetVy - fighter.vy) * smoothing;
    fighter.x += fighter.vx * dt;
    fighter.y += fighter.vy * dt;
    constrainFighter(fighter);
  }

  function separateFighters() {
    const units = allFighters().filter((unit) => unit && !unit.dead);
    if (units.length < 2) return;
    for (let i = 0; i < units.length; i += 1) {
      for (let j = i + 1; j < units.length; j += 1) {
        const a = units[i];
        const b = units[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dist = Math.hypot(dx, dy);
        const minDist = a.r + b.r + 18 * view.scale;
        if (dist >= minDist) continue;
        if (dist < 0.001) {
          dx = rand(-1, 1);
          dy = rand(-1, 1);
          dist = Math.hypot(dx, dy) || 1;
        }
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = minDist - dist;
        a.x -= nx * overlap * 0.5;
        a.y -= ny * overlap * 0.5;
        b.x += nx * overlap * 0.5;
        b.y += ny * overlap * 0.5;
        const relative = a.vx * nx + a.vy * ny - (b.vx * nx + b.vy * ny);
        if (relative > 0) {
          const impulse = Math.min(relative * 0.32, 62);
          a.vx -= nx * impulse;
          a.vy -= ny * impulse;
          b.vx += nx * impulse;
          b.vy += ny * impulse;
        }
        constrainFighter(a);
        constrainFighter(b);
      }
    }
  }

  /* ------------------------------------------------------------------------
     Roster, codex and fighter selection
     ------------------------------------------------------------------------ */

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
      const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
      return entities[character];
    });
  }

  function entryVarsStyle(character) {
    return [
      `--entry-color:${character.palette.color}`,
      `--entry-rgb:${character.palette.rgb}`,
      `--entry-orb-light:${character.palette.light}`,
      `--entry-orb-hot:${character.palette.hot}`,
      `--entry-orb-color:${character.palette.color}`,
      `--entry-orb-deep:${character.palette.deep}`,
    ].join(";");
  }

  function syncLineupPresentation() {
    const redChar = getCharacter(S.lineup.red);
    const blueChar = getCharacter(S.lineup.blue);

    applyPaletteVars(UI.redPanel, redChar);
    applyPaletteVars(UI.bluePanel, blueChar);
    UI.redName.textContent = redChar.name;
    UI.blueName.textContent = blueChar.name;
    UI.redRole.textContent = redChar.roleShort;
    UI.blueRole.textContent = blueChar.roleShort;
    UI.redTrait.textContent = redChar.trait;
    UI.blueTrait.textContent = blueChar.trait;
    UI.redCharm.textContent = redChar.glyph;
    UI.blueCharm.textContent = blueChar.glyph;
    UI.redFaction.textContent = "P1 · 我方";
    UI.blueFaction.textContent = "P2 · 对手";
    UI.redPanel.setAttribute("aria-label", `我方出战 · ${redChar.name} · ${redChar.role}`);
    UI.bluePanel.setAttribute("aria-label", `对手出战 · ${blueChar.name} · ${blueChar.role}`);
    UI.redScore.style.color = redChar.palette.color;
    UI.blueScore.style.color = blueChar.palette.color;
    UI.selectRedName.textContent = redChar.name;
    UI.selectBlueName.textContent = blueChar.name;
    UI.endRedScore.style.color = redChar.palette.color;
    UI.endBlueScore.style.color = blueChar.palette.color;

    if (red) updateFighterHud(red);
    if (blue) updateFighterHud(blue);
  }

  function renderCodexRoster() {
    if (!UI.codexRoster) return;
    UI.codexRoster.innerHTML = CODEX_ORDER.map((id) => {
      const character = getCharacter(id);
      const active = S.codexId === id;
      const marks = [];
      if (character.summonOnly) marks.push('<span class="codex-badge codex-badge--summon">召</span>');
      if (S.lineup.red === id) marks.push('<span class="codex-badge codex-badge--red">我</span>');
      if (S.lineup.blue === id) marks.push('<span class="codex-badge codex-badge--blue">敌</span>');
      return `
        <button
          class="codex-entry${active ? " is-active" : ""}"
          type="button"
          data-codex-id="${id}"
          aria-pressed="${active}"
          aria-label="查看${escapeHtml(character.name)}的技能"
          style="${entryVarsStyle(character)}"
        >
          <span class="codex-orb" aria-hidden="true"></span>
          <span class="codex-entry-copy">
            <span class="codex-entry-name"><strong>${escapeHtml(character.name)}</strong><small>${character.en}</small></span>
            <span class="codex-entry-role">${escapeHtml(character.role)} · ${character.element}</span>
          </span>
          <span class="codex-entry-badges">${marks.join("")}</span>
        </button>
      `;
    }).join("");

    requestAnimationFrame(() => {
      const active = UI.codexRoster.querySelector(".is-active");
      if (!active) return;
      const targetLeft = active.offsetLeft - (UI.codexRoster.clientWidth - active.offsetWidth) / 2;
      UI.codexRoster.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: reduceMotion ? "auto" : "smooth",
      });
    });
  }

  function codexSkillMarkup(skill) {
    return `
      <article class="codex-skill ${skill.className || ""}">
        <span class="codex-skill-icon" aria-hidden="true">${escapeHtml(skill.glyph)}</span>
        <div class="codex-skill-body">
          <div class="codex-skill-head">
            <span class="codex-skill-type">${skill.type}</span>
            <span class="codex-skill-name">${escapeHtml(skill.name)}</span>
            <span class="codex-skill-meta">${escapeHtml(skill.meta || "")}</span>
          </div>
          <p class="codex-skill-desc">${escapeHtml(skill.desc)}</p>
        </div>
      </article>
    `;
  }

  function renderCodexDetail() {
    if (!UI.codexDetail) return;
    const character = getCharacter(S.codexId);
    const p1Assigned = S.lineup.red === character.id;
    const p2Assigned = S.lineup.blue === character.id;
    const difficulty = "●".repeat(character.difficulty) + "○".repeat(Math.max(0, 3 - character.difficulty));
    const skills = getSkills(character).map(codexSkillMarkup).join("");
    const rangeLabel = character.style === "melee" ? "近战" : "远程";
    const isCursedEnergy = !!character.meter.isCursedEnergy;
    const resourceChip = isCursedEnergy
      ? `${rangeLabel} · 咒力上限 ${character.meter.max}`
      : `${rangeLabel} · ${character.meter.max} 层${character.meter.label || "充能"}`;
    const domainChip = character.domain
      ? `<span class="codex-chip">领域 · ${escapeHtml(character.domain.name)}</span>`
      : "";
    const mechanicChip = character.mechanic
      ? `<span class="codex-chip codex-chip--mechanic">${escapeHtml(character.mechanic)}</span>`
      : "";
    const vars = paletteVars(character);

    UI.codexDetail.style.setProperty("--accent", vars["--fighter-accent"]);
    UI.codexDetail.style.setProperty("--accent-rgb", vars["--fighter-rgb"]);
    UI.codexDetail.style.setProperty("--accent-hot", vars["--fighter-hot"]);
    UI.codexDetail.style.setProperty("--orb-light", vars["--orb-light"]);
    UI.codexDetail.style.setProperty("--orb-hot", vars["--orb-hot"]);
    UI.codexDetail.style.setProperty("--orb-color", vars["--orb-color"]);
    UI.codexDetail.style.setProperty("--orb-deep", vars["--orb-deep"]);

    UI.codexDetail.innerHTML = `
      <div class="codex-identity">
        <div class="codex-portrait-wrap" aria-hidden="true">
          <span class="codex-portrait"></span>
        </div>
        <div class="codex-id-copy">
          <span class="codex-id-kicker">CHARACTER ${character.index} / ${character.en}</span>
          <h3>${escapeHtml(character.name)}<small>${character.en}</small></h3>
          <p class="codex-tagline">${escapeHtml(character.tagline)}</p>
          <div class="codex-chips">
            <span class="codex-chip">${escapeHtml(character.role)}</span>
            <span class="codex-chip">${character.element}属性</span>
            <span class="codex-chip codex-chip--muted">难度 ${difficulty}</span>
            <span class="codex-chip codex-chip--muted">${resourceChip}</span>
            ${mechanicChip}
            ${domainChip}
          </div>
        </div>
        <div class="codex-actions">
          ${character.summonOnly
            ? '<span class="codex-chip codex-chip--mechanic">召唤物 · 不可直接出战</span>'
            : `<button class="assign-button assign-button--red${p1Assigned ? " is-current" : ""}" type="button" data-assign-side="red" ${p1Assigned ? "disabled" : ""}>
            ${p1Assigned ? "我方出战" : "派为我方"}
          </button>
          <button class="assign-button assign-button--blue${p2Assigned ? " is-current" : ""}" type="button" data-assign-side="blue" ${p2Assigned ? "disabled" : ""}>
            ${p2Assigned ? "对手出战" : "派为对手"}
          </button>`}
        </div>
      </div>

      <div class="codex-stats">
        <div class="codex-stat"><span class="codex-stat-label">生命</span><span class="codex-stat-value">${character.stats.maxHp} <small>HP</small></span></div>
        <div class="codex-stat"><span class="codex-stat-label">移动速度</span><span class="codex-stat-value">${Math.round(character.stats.speed)} <small>SPD</small></span></div>
        <div class="codex-stat"><span class="codex-stat-label">普攻伤害</span><span class="codex-stat-value">${character.stats.damage} <small>DMG</small></span></div>
        <div class="codex-stat">
          <span class="codex-stat-label">${isCursedEnergy ? "咒力上限" : `${character.meter.label || "终结"}上限`}</span>
          <span class="codex-stat-value">${character.meter.max} <small>${isCursedEnergy ? "CE" : "层"}</small></span>
        </div>
      </div>

      <div class="codex-skills">${skills}</div>
    `;
  }

  function renderSelectGrid() {
    if (!UI.selectGrid) return;
    const activeSide = S.selectSide;
    for (const button of UI.selectSideButtons) {
      const active = button.dataset.selectSide === activeSide;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    }
    UI.selectRedName.textContent = getCharacter(S.lineup.red).name;
    UI.selectBlueName.textContent = getCharacter(S.lineup.blue).name;

    UI.selectGrid.innerHTML = CHARACTER_ORDER.map((id) => {
      const character = getCharacter(id);
      const currentSide = S.lineup[activeSide] === id;
      const otherSide = activeSide === "red" ? "blue" : "red";
      const assignedOther = S.lineup[otherSide] === id;
      const marks = [];
      if (S.lineup.red === id) marks.push('<span class="is-p1">我</span>');
      if (S.lineup.blue === id) marks.push('<span class="is-p2">敌</span>');
      return `
        <button
          class="select-option${currentSide ? " is-current-side" : ""}${assignedOther ? " is-other-side" : ""}"
          type="button"
          data-select-id="${id}"
          aria-label="选择${escapeHtml(character.name)}作为${activeSide === "red" ? "我方" : "对手"}"
          style="${entryVarsStyle(character)}"
        >
          <span class="select-option-orb" aria-hidden="true"></span>
          <span class="select-option-copy">
            <strong>${escapeHtml(character.name)}</strong>
            <span>${escapeHtml(character.role)}</span>
          </span>
          <span class="select-option-marks">${marks.join("")}</span>
        </button>
      `;
    }).join("");
  }

  function showSideNotice(team, kicker, title, duration = 1.4) {
    const el = team === "blue" ? UI.sideNoticeRight : UI.sideNoticeLeft;
    if (!el) return;
    const side = team === "blue" ? "right" : "left";
    const kickerEl = el.querySelector(".side-notice-kicker");
    const titleEl = el.querySelector(".side-notice-title");
    if (kickerEl) kickerEl.textContent = kicker;
    if (titleEl) titleEl.textContent = title;
    window.clearTimeout(sideNoticeTimers[side]);
    el.hidden = false;
    el.classList.remove("is-visible");
    void el.offsetWidth;
    el.classList.add("is-visible");
    sideNoticeTimers[side] = window.setTimeout(() => {
      el.classList.remove("is-visible");
      sideNoticeTimers[side] = window.setTimeout(() => {
        el.hidden = true;
      }, 240);
    }, duration * 1000);
  }

  function showSkillToast(character, title, tag = "技能") {
    if (!UI.skillToast) return;
    window.clearTimeout(toastTimer);
    window.clearTimeout(toastHideTimer);
    UI.skillToast.style.setProperty("--toast-accent", character.palette.color);
    UI.skillToast.style.setProperty("--toast-rgb", character.palette.rgb);
    UI.skillToastTag.textContent = tag;
    UI.skillToastOwner.textContent = character.name;
    UI.skillToastTitle.textContent = title;
    UI.skillToast.hidden = false;
    UI.skillToast.classList.remove("is-visible");
    void UI.skillToast.offsetWidth;
    UI.skillToast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => {
      UI.skillToast.classList.remove("is-visible");
      toastHideTimer = window.setTimeout(() => {
        UI.skillToast.hidden = true;
      }, 260);
    }, 1550);
  }

  function startIncantation(fighter, words, duration, tag, onComplete) {
    if (!fighter || fighter.dead || S.phase !== "battle" || S.incantation) return false;
    if (!Array.isArray(words) || words.length === 0) return false;

    const cast = {
      fighter,
      words,
      duration,
      elapsed: 0,
      interval: duration / words.length,
      index: -1,
      tag,
      onComplete,
    };
    S.incantation = cast;
    fighter.cast = cast;
    fighter.action = "idle";
    fighter.actionTimer = 0;
    fighter.vx *= 0.18;
    fighter.vy *= 0.18;

    const palette = fighter.palette;
    UI.incantation.style.setProperty("--chant-accent", palette.color);
    UI.incantation.style.setProperty("--chant-hot", palette.light);
    UI.incantation.style.setProperty("--chant-rgb", palette.rgb);
    UI.incantationKicker.textContent = tag;
    UI.incantationOwner.textContent = fighter.name;
    UI.incantationProgress.innerHTML = words.map(() => "<i></i>").join("");
    UI.incantation.hidden = false;
    UI.incantation.classList.toggle("is-right", fighter.team === "blue");
    UI.incantation.classList.remove("is-visible");
    void UI.incantation.offsetWidth;
    UI.incantation.classList.add("is-visible");
    setIncantationWord(cast, 0, true);
    bus.emit("ability:chant", {
      caster: fighter,
      words,
      tag,
      duration,
    });
    return true;
  }

  function setIncantationWord(cast, index, force = false) {
    const nextIndex = Math.max(0, Math.min(cast.words.length - 1, index));
    if (!force && cast.index === nextIndex) return;
    cast.index = nextIndex;
    const word = cast.words[nextIndex];
    UI.incantationWord.textContent = word;
    UI.incantationWord.classList.toggle("is-alt", nextIndex % 2 === 1);
    UI.incantationWord.classList.remove("is-changing");
    void UI.incantationWord.offsetWidth;
    UI.incantationWord.classList.add("is-changing");
    UI.incantationGhost.textContent =
      nextIndex > 0 ? cast.words.slice(0, nextIndex).join(" · ") : "";

    const dots = UI.incantationProgress.querySelectorAll("i");
    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle("is-done", dotIndex <= nextIndex);
    });
  }

  function updateIncantation(dt) {
    const cast = S.incantation;
    if (!cast) return;
    if (!cast.fighter || cast.fighter.dead || S.phase !== "battle") {
      cancelIncantation();
      return;
    }
    cast.elapsed += dt;
    const index = Math.min(
      cast.words.length - 1,
      Math.floor(cast.elapsed / cast.interval),
    );
    setIncantationWord(cast, index);
    if (cast.elapsed >= cast.duration) {
      finishIncantation();
    }
  }

  function finishIncantation() {
    const cast = S.incantation;
    if (!cast) return;
    const callback = cast.onComplete;
    cancelIncantation();
    if (typeof callback === "function") callback();
  }

  function cancelIncantation() {
    const cast = S.incantation;
    if (!cast) return;
    if (cast.fighter) cast.fighter.cast = null;
    S.incantation = null;
    UI.incantation.hidden = true;
    UI.incantation.classList.remove("is-visible", "is-right");
    UI.incantationWord.classList.remove("is-changing", "is-alt");
    UI.incantationProgress.innerHTML = "";
  }

  function showBlackFlashCutIn() {
    if (!UI.blackFlash) return;
    window.clearTimeout(blackFlashTimer);
    if (S.incantation) UI.incantation.classList.add("is-suppressed");
    UI.blackFlash.hidden = false;
    UI.blackFlash.classList.remove("is-visible");
    void UI.blackFlash.offsetWidth;
    UI.blackFlash.classList.add("is-visible");
    blackFlashTimer = window.setTimeout(() => {
      UI.blackFlash.classList.remove("is-visible");
      UI.blackFlash.hidden = true;
      UI.incantation.classList.remove("is-suppressed");
    }, 760);
  }

  function recordStrike(attacker, target, kind) {
    if (!attacker || !target || attacker.dead || target.dead || S.phase !== "battle") return;
    if (attacker.charId !== "blaze" && attacker.charId !== "frost") return;
    if (kind !== "melee" && kind !== "technique") return;

    if (attacker.lastHitTarget !== target.team) {
      attacker.lastMeleeHit = -999;
      attacker.lastTechniqueHit = -999;
    }
    attacker.lastHitTarget = target.team;

    const now = S.elapsed;
    if (kind === "melee") attacker.lastMeleeHit = now;
    else attacker.lastTechniqueHit = now;

    if (attacker.blackFlashCd > 0) return;
    const window = 0.65;
    const hasMelee = now - attacker.lastMeleeHit <= window;
    const hasTechnique = now - attacker.lastTechniqueHit <= window;
    if (hasMelee && hasTechnique) triggerBlackFlash(attacker, target);
  }

  function triggerBlackFlash(attacker, target) {
    if (!attacker || !target || target.dead || S.phase !== "battle") return;
    if (attacker.blackFlashCd > 0) return;

    attacker.blackFlashCd = 6;
    const scale = view.scale;
    const angle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
    const bonus = 22 + Math.min(220, target.maxHp) * 0.06;
    target.stunTimer = Math.max(target.stunTimer, 0.24);
    target.stunStyle = "black";
    damageFighter(target, bonus, angle, "blackFlash", attacker);

    const hitX = target.x;
    const hitY = target.y;
    for (let i = 0; i < 9; i += 1) {
      const startAngle = rand(0, TAU);
      const startRadius = rand(80, 220) * scale;
      spawnLightning(
        hitX + Math.cos(startAngle) * startRadius,
        hitY + Math.sin(startAngle) * startRadius,
        hitX,
        hitY,
        i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#ff2948" : "#ff9a7a",
        0.26 + rand(0, 0.12),
        7,
      );
    }
    spawnRing(hitX, hitY, target.r * 0.4, target.r * 8, 0.65, "255, 35, 58", 3.4);
    spawnRing(hitX, hitY, target.r * 0.2, target.r * 5.4, 0.5, "255, 255, 255", 2);
    spawnRing(hitX, hitY, target.r * 0.16, target.r * 3.2, 0.38, "30, 4, 10", 2.4);
    triggerImpactLines("255, 52, 72", 1.25);
    spawnBurst(
      hitX,
      hitY,
      { light: "#fff4ec", hot: "#ff9c86", color: "#ff2747", rgb: "255, 39, 71" },
      34,
      360,
    );
    floaters.push({
      x: hitX,
      y: hitY - target.r - 24 * scale,
      vy: -18 * scale,
      text: "黑闪",
      color: "#fff8f2",
      accent: "255, 46, 69",
      life: 0.95,
      maxLife: 0.95,
      size: 18 * scale,
    });
    S.screenFlash = Math.max(S.screenFlash, 0.24);
    S.screenFlashRgb = "255, 42, 64";
    S.darkPulse = Math.max(S.darkPulse, 0.52);
    S.shake = Math.max(S.shake, 21);
    S.hitStop = Math.max(S.hitStop, 0.1);
    S.hitStopPeak = Math.max(S.hitStopPeak, S.hitStop);
    bus.emit("ability:cast", {
      ability: "blackFlash",
      caster: attacker,
      target,
      angle,
    });
    showBlackFlashCutIn();
    showSkillToast(attacker.char, "黑闪", "咒术");
    if (!attacker.meterReady) gainMeter(attacker, 16);

    attacker.lastMeleeHit = -999;
    attacker.lastTechniqueHit = -999;
  }

  function performBlazeBlackFlashStrike(me, target) {
    if (me.charId !== "blaze" || !target || target.dead || S.phase !== "battle") return false;
    if (me.blackFlashCd > 0 || me.blackFlashComboCd > 0) return false;
    if (me.meterReady || me.meter < 15 || me.meter >= 72) return false;
    if (!spendMeter(me, 15)) return false;

    const scale = view.scale;
    me.blackFlashComboCd = 8;
    const angle = Math.atan2(target.y - me.y, target.x - me.x);
    slashes.push({
      x: target.x,
      y: target.y,
      angle: angle + rand(-0.4, 0.4),
      radius: target.r * 3.8,
      life: 0.26,
      maxLife: 0.26,
      rgb: "255, 69, 86",
      color: "#ff334f",
      hot: "#fff1e4",
      style: "black",
    });
    slashes.push({
      x: target.x,
      y: target.y,
      angle: angle + Math.PI / 2 + rand(-0.35, 0.35),
      radius: target.r * 3.2,
      life: 0.22,
      maxLife: 0.22,
      rgb: "255, 238, 220",
      color: "#fff8ee",
      hot: "#ffad92",
      style: "black",
    });
    spawnRing(target.x, target.y, target.r * 0.2, target.r * 4, 0.32, "255, 82, 94", 2);
    spawnBurst(target.x, target.y, me.palette, 16, 240);
    floaters.push({
      x: me.x,
      y: me.y - me.r - 26 * scale,
      vy: -22 * scale,
      text: "黑闪",
      color: "#fff7ed",
      accent: "255, 48, 72",
      life: 0.75,
      maxLife: 0.75,
      size: 17 * scale,
    });

    damageFighter(target, 8, angle, "technique", me);
    if (target.dead || S.phase !== "battle") return true;
    recordStrike(me, target, "technique");
    return true;
  }

  function tryGojoMelee(me, target, dist) {
    if (me.charId !== "frost" || me.meleeCd > 0) return false;
    const scale = view.scale;
    const recentTech =
      S.elapsed - me.lastTechniqueHit <= 0.72 && me.lastHitTarget === target.team;
    const punchRange = me.r + target.r + 44 * scale;
    const maxRange = recentTech ? 230 * scale : punchRange;
    if (dist > maxRange) return false;

    const angle = Math.atan2(target.y - me.y, target.x - me.x);
    me.meleeCd = 1.15;
    me.action = "recover";
    me.actionTimer = 0.25;
    me.actionMax = 0.25;
    me.cooldown = Math.max(me.cooldown, 0.3);

    if (dist > punchRange) {
      const startX = me.x;
      const startY = me.y;
      const offset = target.r + me.r + 26 * scale;
      me.x = target.x - Math.cos(angle) * offset;
      me.y = target.y - Math.sin(angle) * offset;
      constrainFighter(me);
      addEchoAt(startX, startY, me.r, me);
      addEchoAt((startX + me.x) / 2, (startY + me.y) / 2, me.r * 0.82, me);
      spawnLightning(startX, startY, me.x, me.y, me.palette.light, 0.2, 6);
    }

    const punchX = target.x - Math.cos(angle) * target.r;
    const punchY = target.y - Math.sin(angle) * target.r;
    spawnRing(punchX, punchY, target.r * 0.2, target.r * 3.4, 0.32, me.palette.rgb, 1.9);
    spawnRing(punchX, punchY, target.r * 0.12, target.r * 2.2, 0.24, "255, 255, 255", 1.2);
    spawnBurst(punchX, punchY, me.palette, 14, 190);
    S.shake = Math.max(S.shake, 3.4);

    const landed = damageFighter(target, 9, angle, "melee", me);
    if (landed && !target.dead && S.phase === "battle") {
      recordStrike(me, target, "melee");
      if (!me.meterReady) gainMeter(me, 4);
    }
    return true;
  }

  function openSelectModal(side = "red") {
    if (!UI.selectModal) return;
    if (!UI.rulesModal.hidden) return;
    S.selectSide = side;
    renderSelectGrid();
    renderCodexRoster();
    UI.selectModal.hidden = false;
    modalOpen = true;
    lastFocus = document.activeElement;
    document.body.classList.add("modal-open");
    window.setTimeout(() => UI.selectCloseBtn.focus(), 20);
  }

  function closeSelectModal() {
    if (!UI.selectModal || UI.selectModal.hidden) return;
    UI.selectModal.hidden = true;
    modalOpen = false;
    document.body.classList.remove("modal-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  function selectFighter(side, characterId) {
    if (!CHARACTERS[characterId] || (side !== "red" && side !== "blue")) return;
    if (CHARACTERS[characterId].summonOnly) {
      setTrainingHint("该角色是召唤物，无法直接出战", 2.2);
      return;
    }

    if (S.mode === "training") {
      closeSelectModal();
      if (side !== "red" || characterId === "dummy") {
        setTrainingHint("训练场只保留一个木桩，请点「派为我方」更换训练球", 2.4);
        return;
      }
      if (S.lineup.red !== characterId) {
        S.codexId = characterId;
        setupTrainingArena(characterId);
        renderCodexRoster();
        renderCodexDetail();
        setTrainingHint(`已切换训练球：${getCharacter(characterId).name}`, 1.8);
      }
      return;
    }

    if (S.lineup[side] === characterId) {
      closeSelectModal();
      return;
    }

    const otherSide = side === "red" ? "blue" : "red";
    if (S.lineup[otherSide] === characterId) {
      S.lineup[otherSide] = S.lineup[side];
    }
    S.lineup[side] = characterId;
    S.codexId = characterId;
    S.scores = { red: 0, blue: 0 };
    S.round = 1;
    fillTeamLineups();
    updateTeamModeUi();

    closeSelectModal();
    syncLineupPresentation();
    renderCodexRoster();
    renderCodexDetail();
    if (UI.selectModal && !UI.selectModal.hidden) renderSelectGrid();
    beginRound(1);
    showSkillToast(getCharacter(characterId), "出战", "换阵");
  }

  /* ------------------------------------------------------------------------
     Round lifecycle
     ------------------------------------------------------------------------ */

  function showCallout(kicker, title, isFight = false) {
    S.calloutLife = isFight ? 1.45 : 0.85;
    UI.calloutKicker.textContent = kicker;
    UI.calloutTitle.textContent = title;
    UI.callout.classList.remove("is-pop");
    void UI.calloutTitle.offsetWidth;
    UI.callout.classList.add("is-visible");
    if (isFight) {
      UI.callout.classList.add("is-fight");
    } else {
      UI.callout.classList.remove("is-fight");
    }
    void UI.calloutTitle.offsetWidth;
    UI.callout.classList.add("is-pop");
  }

  function hideCallout() {
    UI.callout.classList.remove("is-visible", "is-fight", "is-pop");
  }

  function resetHollowState() {
    S.hollow.active = false;
    S.hollow.done = false;
    S.hollow.phase = "idle";
    S.hollow.timer = 0;
    S.hollow.gojo = null;
    S.hollow.foe = null;
    S.hollow.cang = null;
    S.hollow.cangTrail = [];
    S.hollow.blueX = 0;
    S.hollow.blueY = 0;
    S.hollow.blueR = 0;
    S.hollow.redOrb = null;
    S.hollow.pierce = null;
    S.hollow.pierceCd = 0;
    S.hollow.pullStrength = 0;
  }

  function beginRound(roundNumber) {
    S.round = roundNumber;
    setRoundWeather(roundNumber);
    S.phase = "countdown";
    S.paused = false;
    S.countdown = S.countdownMax;
    S.lastCountdownLabel = "3";
    S.calloutLife = 0;
    S.elapsed = 0;
    S.lastTimerSec = -1;
    S.shake = 0;
    S.hitStop = 0;
    S.screenFlash = 0;
    S.darkPulse = 0;
    S.domain = null;
    S.domain2 = null;
    S.domainClash = null;
    S.pendingDomainClash = null;
    resetTeamFocus();
    S.acheron = null;
    resetHollowState();
    S.overtime = false;
    S.resultDelay = 0;
    S.resultAuto = 0;
    S.endShown = false;
    S.winner = null;
    S.lastAutoSec = -1;

    projectiles = [];
    particles = [];
    rings = [];
    slashes = [];
    beams = [];
    floaters = [];
    echoes = [];
    bolts = [];
   S.memoSprite = null;
    S.cyreneCosmos = null;
    S.starArrows = [];
    S.sigFx = [];
    S.residues = [];
    S.ultClash = null;
    S.lastUltimate = null;
    // Round-local memory: a fresh round starts at elapsed 0, so the previous
    // round's timestamps would read as "just cast" and mute both teams.
    S.lastUltimateByTeam = { red: -99, blue: -99 };

    cancelIncantation();

    if (UI.skillToast) {
      window.clearTimeout(toastTimer);
      window.clearTimeout(toastHideTimer);
      UI.skillToast.classList.remove("is-visible");
      UI.skillToast.hidden = true;
    }

    resetFighters();
    snapCamera();
    updateCameraUi();
    syncLineupPresentation();
    updateFighterHud(red, true);
    updateFighterHud(blue, true);
    updateTeamModeUi();
    UI.redPanel.classList.remove("is-hit", "is-winner");
    UI.bluePanel.classList.remove("is-hit", "is-winner");
    UI.roundNumber.textContent = padRound(S.round);
    UI.timer.textContent = "00:00";
    UI.endOverlay.hidden = true;
    UI.endCard.className = "end-card";
    UI.pauseBtn.disabled = false;
    UI.autoNote.textContent = "5 秒后自动开始下一回合";

    syncScoreUI();
    syncPauseUI();
    refreshStatus();

    showCallout(`ROUND ${padRound(S.round)}`, "3", false);
    spawnRing(red.x, red.y, red.r * 0.6, red.r * 2.4, 0.7, red.palette.rgb, 1.5);
    spawnRing(blue.x, blue.y, blue.r * 0.6, blue.r * 2.5, 0.7, blue.palette.rgb, 1.5);
    syncBgm();
    if (S.mode === "pve") {
      applyPveLabels();
      updatePvePanel();
    }
  }

  function startBattle() {
    S.phase = "battle";
    S.elapsed = 0;
    S.calloutLife = 0.68;
    UI.pauseBtn.disabled = false;
    refreshStatus();
    spawnRing(red.x, red.y, red.r, red.r * 2.8, 0.45, red.palette.rgb, 1);
    spawnRing(blue.x, blue.y, blue.r, blue.r * 3, 0.45, blue.palette.rgb, 1);
    syncBgm();
  }

  function finishRound(winnerTeam) {
    if (S.phase !== "battle") return;

    if (S.acheron && S.acheron.active) {
      S.acheron.pendingWinner = winnerTeam;
      return;
    }

    S.acheron = null;

    if (S.hollow.active) {
      S.hollow.active = false;
      S.hollow.phase = "done";
      S.hollow.redOrb = null;
      S.hollow.pierce = null;
      S.hollow.pullStrength = 0;
    }
    clearDomains();
    S.phase = "result";
    S.paused = false;
    cancelIncantation();
    S.winner = winnerTeam;
    S.scores[winnerTeam] += 1;
    S.resultDelay = 1.05;
    S.resultAuto = 5.0;
    S.endShown = false;
    S.lastAutoSec = -1;
    S.celebrateTimer = 0.3;

    UI.pauseBtn.disabled = true;
    syncScoreUI();
    syncPauseUI();
    refreshStatus();
    if (S.mode === "pve") updatePvePanel();
    showCallout("ROUND COMPLETE", "K.O.", true);

    const winner = teamRepresentative(winnerTeam);
    const loser = teamRepresentative(winnerTeam === "red" ? "blue" : "red");
    if (winner) UI[`${winnerTeam}Panel`].classList.add("is-winner");
    if (loser) {
      spawnBurst(loser.x, loser.y, loser.palette, reduceMotion ? 18 : 48, 260);
      spawnRing(loser.x, loser.y, loser.r, loser.r * 6.5, 0.85, loser.palette.rgb, 2.2);
    }
  }

  function startNextRound() {
    beginRound(S.round + 1);
  }

  function manualRestart() {
    if (S.mode === "training") {
      resetTrainingDummy();
      return;
    }
    if (S.phase === "result") {
      startNextRound();
    } else {
      beginRound(S.round);
    }
  }

  function updateResult(dt) {
    if (S.calloutLife > 0) {
      S.calloutLife -= dt;
      if (S.calloutLife <= 0) hideCallout();
    }

    S.resultDelay -= dt;
    S.resultAuto -= dt;

    if (!S.endShown && S.resultDelay <= 0) {
      showEndOverlay();
    }

    if (S.endShown) {
      const secs = Math.max(1, Math.ceil(S.resultAuto));
      if (secs !== S.lastAutoSec) {
        S.lastAutoSec = secs;
        UI.autoNote.textContent = `${secs} 秒后自动开始下一回合`;
      }
    }

    const winner = teamRepresentative(S.winner);
    S.celebrateTimer -= dt;
    if (winner && !winner.dead && S.celebrateTimer <= 0) {
      S.celebrateTimer = rand(0.22, 0.42);
      spawnCelebration(winner);
    }

    if (S.resultAuto <= 0) {
      startNextRound();
    }
  }

  function showEndOverlay() {
    if (!S.winner) return;
    const team = S.winner;
    const winner = teamRepresentative(team);
    if (!winner) return;
    const endings = {
      blaze: `${winner.name}展开伏魔御厨子，将对手淹没在无尽的斩击之中。`,
      frost: `${winner.name}以无量空处吞没对手，让战斗在信息洪流中结束。`,
      archer: `${winner.name}展开无限剑制，剑丘上的投影同时落下，对手无处可逃。`,
      volt: `${winner.name}解放圣剑的真名，黄金光炮贯穿战场，胜负在光芒中落定。`,
      umbra: `${winner.name}的刀锋斩断最后一段残梦，紫红雷光在战场尽头熄灭。`,
      cyrene: `${winner.name}把千万次轮回写进涟漪，记忆花海淹没整座战场。`,
    };

    S.endShown = true;
    hideCallout();
    UI.endWinner.textContent = winner.name;
    UI.endDetail.textContent = endings[winner.charId] || `${winner.name}赢下了这场对决。`;
    UI.endCard.className = "end-card";
    UI.endCard.style.setProperty("--accent", winner.palette.color);
    UI.endCard.style.setProperty("--accent-rgb", winner.palette.rgb);
    UI.endCard.style.setProperty("--accent-hot", winner.palette.hot);
    UI.endCard.style.setProperty("--orb-light", winner.palette.light);
    UI.endCard.style.setProperty("--orb-hot", winner.palette.hot);
    UI.endCard.style.setProperty("--orb-color", winner.palette.color);
    UI.endCard.style.setProperty("--orb-deep", winner.palette.deep);
    UI.endOrb.style.background = `radial-gradient(circle at 32% 26%, ${winner.palette.light} 0%, ${winner.palette.hot} 13%, ${winner.palette.color} 43%, ${winner.palette.deep} 100%)`;
    UI.endOrb.style.boxShadow = `0 0 0 1px rgba(255, 255, 255, 0.26), 0 0 42px rgba(${winner.palette.rgb}, 0.4)`;
    UI.endRedScore.textContent = String(S.scores.red);
    UI.endBlueScore.textContent = String(S.scores.blue);
    UI.endRedScore.style.color = getCharacter(S.lineup.red).palette.color;
    UI.endBlueScore.style.color = getCharacter(S.lineup.blue).palette.color;
    UI.endOverlay.hidden = false;
    UI.autoNote.textContent = `${Math.max(1, Math.ceil(S.resultAuto))} 秒后自动开始下一回合`;

    spawnRing(winner.x, winner.y, winner.r, winner.r * 3.4, 0.6, winner.palette.rgb, 1.4);
  }

  /* ------------------------------------------------------------------------
     Main update
     ------------------------------------------------------------------------ */

  function updateCountdown(dt) {
    S.countdown -= dt;
    let label;
    if (S.countdown > 2.2) label = "3";
    else if (S.countdown > 1.4) label = "2";
    else if (S.countdown > 0.6) label = "1";
    else label = "FIGHT!";

    if (label !== S.lastCountdownLabel) {
      S.lastCountdownLabel = label;
      const isFight = label === "FIGHT!";
      showCallout(`ROUND ${padRound(S.round)}`, label, isFight);
      if (isFight) {
        S.lastCountdownLabel = label;
      }
    }

    if (S.countdown <= 0) {
      startBattle();
    }
  }

  function updateBattle(dt) {
    if (S.mode === "horde") {
      updateHorde(dt);
      return;
    }
    if (S.mode === "training") {
      updateTrainingBattle(dt);
      return;
    }

    updateCamera(dt);

    if (S.acheron && S.acheron.active) {
      updateAcheron(dt);
      return;
    }

    if (S.calloutLife > 0) {
      S.calloutLife -= dt;
      if (S.calloutLife <= 0) hideCallout();
    }

    S.elapsed += dt;
    const sec = Math.floor(S.elapsed);
    if (sec !== S.lastTimerSec) {
      S.lastTimerSec = sec;
      UI.timer.textContent = formatTime(S.elapsed);
    }

    if (!S.overtime && S.elapsed >= 25) {
      S.overtime = true;
      refreshStatus();
      const cx = camera.x;
      const cy = camera.y;
      spawnRing(cx, cy, 20, Math.max(view.w, view.h) * 0.32, 0.9, "255, 229, 186", 1.6);
      floaters.push({
        x: cx,
        y: cy - 8,
        vy: -20,
        text: "决胜阶段",
        color: "#ffe2b3",
        accent: "255, 181, 93",
        life: 1.5,
        maxLife: 1.5,
        size: 16,
      });
    }

    for (const fighter of allFighters()) updateFighterState(fighter, dt);
    if (S.incantation) updateIncantation(dt);
    if (S.mode === "pve") updatePveInput(dt);

    if (S.acheron && S.acheron.active) {
      updateAcheron(dt);
      return;
    }

    maybeStartHollow();
    if (S.hollow.active) {
      updateHollow(dt);
    } else {
      if (S.mode !== "pve" && red && !red.dead) updateFighterAI(red, aiPickTarget(red), dt);
      if (blue && !blue.dead) updateFighterAI(blue, aiPickTarget(blue), dt);
      for (const ally of [...redAllies, ...blueAllies]) {
        if (!ally || ally.dead || S.phase !== "battle") continue;
        updateAllyAI(ally, aiPickTarget(ally), dt);
      }
    }
    if (S.phase === "battle") separateFighters();
    if (S.phase === "battle") updateSummons(dt);
    if (S.phase === "battle") updateProjectiles(dt);
    if (S.phase === "battle") updateDomain(dt);
    if (S.phase === "battle") checkTeamWipe();
  }

  function checkTeamWipe() {
    if (S.phase !== "battle") return;
    if (!teamHasLiving("red")) {
      finishRound("blue");
      return;
    }
    if (!teamHasLiving("blue")) {
      finishRound("red");
    }
  }

  function spawnSummonImpact(unit, target, power = 1, angle = 0) {
    const scale = view.scale;
    const radius = target?.r || unit.r;
    spawnRing(target.x, target.y, radius * 0.2, radius * (3.2 + power) * FX_SCALE, 0.34, unit.palette.rgb, 2.2);
    spawnRing(target.x, target.y, radius * 0.12, radius * 2.2, 0.26, "255, 250, 232", 1.3);
    spawnBurst(target.x, target.y, unit.palette, reduceMotion ? 10 : 24, 260 + power * 100);
    for (let i = 0; i < 3; i += 1) {
      slashes.push({
        x: target.x,
        y: target.y,
        angle: angle + rand(-0.55, 0.55),
        radius: radius * (2.8 + power * 0.5),
        life: 0.26,
        maxLife: 0.3,
        rgb: unit.palette.rgb,
        color: unit.palette.color,
        hot: unit.palette.light,
        style: "black",
      });
    }
    for (let i = 0; i < 4; i += 1) {
      spawnLightning(
        target.x + rand(-90, 90) * scale,
        target.y + rand(-70, 70) * scale,
        target.x,
        target.y,
        i % 2 === 0 ? "#fff8e8" : unit.palette.color,
        0.2,
        6,
      );
    }
    S.shake = Math.max(S.shake, 7 + power * 4);
    S.hitStop = Math.max(S.hitStop, 0.035);
    S.screenFlash = Math.max(S.screenFlash, 0.06);
    S.screenFlashRgb = unit.palette.rgb;
  }

  function summonBasicAttack(unit, target) {
    const stats = unit.tune || unit.char.stats;
    const angle = Math.atan2(target.y - unit.y, target.x - unit.x);
    const dist = Math.hypot(target.x - unit.x, target.y - unit.y);
    const reach = unit.r + target.r + stats.reach * view.scale + 14 * view.scale;
    if (dist > reach) return false;
    unit.attackAngle = angle;
    unit.action = "attack";
    unit.actionTimer = 0.2;
    unit.actionMax = 0.2;
    unit.cooldown = stats.attackCooldown;
    const landed = damageFighter(target, stats.damage, angle, "melee", unit);
    spawnSummonImpact(unit, target, unit.charId === "mahoraga" ? 1.35 : 0.9, angle);
    if (landed && unit.charId === "chimera") {
      target.slowTimer = Math.max(target.slowTimer, 0.6);
      target.slowFactor = 0.8;
    }
    return true;
  }

  function mahoragaWorldSlash(unit, target) {
    if (!target || target.dead) return;
    const scale = view.scale;
    const angle = Math.atan2(target.y - unit.y, target.x - unit.x);
    unit.skillCd = 10;
    unit.action = "cast";
    unit.actionTimer = 0.55;
    unit.actionMax = 0.55;
    damageFighter(target, 14, angle, "ultimate", unit);
    for (let i = 0; i < 4; i += 1) {
      slashes.push({
        x: target.x + rand(-30, 30) * scale,
        y: target.y + rand(-24, 24) * scale,
        angle: angle + rand(-0.8, 0.8),
        radius: target.r * (6 + i * 0.8),
        life: 0.3 + i * 0.02,
        maxLife: 0.36,
        rgb: unit.palette.rgb,
        color: "#ffd27a",
        hot: "#fff8e8",
        style: "black",
      });
    }
    spawnRing(target.x, target.y, 12 * scale, 220 * scale, 0.6, "255, 214, 128", 3);
    spawnBurst(target.x, target.y, unit.palette, 36, 360);
    for (let i = 0; i < 7; i += 1) {
      const a = angle + rand(-1.1, 1.1);
      spawnLightning(
        unit.x,
        unit.y,
        unit.x + Math.cos(a) * rand(160, 380) * scale,
        unit.y + Math.sin(a) * rand(160, 380) * scale,
        i % 2 === 0 ? "#fff8e8" : "#ffd27a",
        0.28,
        9,
      );
    }
    S.screenFlash = Math.max(S.screenFlash, 0.2);
    S.screenFlashRgb = "255, 220, 145";
    S.shake = Math.max(S.shake, 20);
    S.hitStop = Math.max(S.hitStop, 0.07);
    triggerImpactLines("255, 214, 128", 1.15);
    showSkillToast(unit.char, "世界斩", "式神");
  }

  function mahoragaSynergy(unit, owner, target) {
    if (!owner || owner.dead || !target || target.dead) return;
    const angle = Math.atan2(target.y - unit.y, target.x - unit.x);
    unit.synergyCd = 8.5;
    damageFighter(target, 9, angle, "melee", unit);
    for (let i = 0; i < 4; i += 1) {
      slashes.push({
        x: target.x,
        y: target.y,
        angle: angle + i * 0.55 + rand(-0.2, 0.2),
        radius: target.r * (3.4 + i * 0.55),
        life: 0.3,
        maxLife: 0.34,
        rgb: i % 2 === 0 ? "255, 47, 70" : "255, 214, 128",
        color: i % 2 === 0 ? "#ff2f46" : "#ffd27a",
        hot: "#fff5e5",
        style: "black",
      });
    }
    spawnRing(target.x, target.y, 10 * view.scale, 150 * view.scale, 0.5, "255, 210, 120", 2.6);
    spawnRing(target.x, target.y, 8 * view.scale, 100 * view.scale, 0.4, "255, 47, 70", 2);
    spawnBurst(target.x, target.y, { light: "#fff6e0", hot: "#ffbc76", color: "#ff334d", rgb: "255, 51, 77" }, 28, 310);
    gainMeter(owner, 6);
    S.screenFlash = Math.max(S.screenFlash, 0.14);
    S.screenFlashRgb = "255, 190, 120";
    S.shake = Math.max(S.shake, 14);
    S.hitStop = Math.max(S.hitStop, 0.05);
    showSkillToast(unit.char, "魔虚罗·共斩", "协同");
  }

  function chimeraDash(unit, target) {
    if (!target || target.dead) return;
    const angle = Math.atan2(target.y - unit.y, target.x - unit.x);
    const offset = target.r + unit.r + 8 * view.scale;
    addEchoAt(unit.x, unit.y, unit.r, unit);
    unit.x = target.x - Math.cos(angle) * offset;
    unit.y = target.y - Math.sin(angle) * offset;
    constrainFighter(unit);
    addEchoAt(unit.x, unit.y, unit.r * 0.85, unit);
    unit.dashCd = 6;
    damageFighter(target, 7, angle, "melee", unit);
    spawnSummonImpact(unit, target, 1.05, angle);
    unit.cooldown = 0.2;
  }

  function updateSummons(dt) {
    if (!summons.length) return;
    for (const unit of summons) {
      if (!unit || unit.dead) continue;
      const target = nearestEnemy(unit);
      if (!target || target.dead) continue;
      unit.age += dt;
      unit.lifeTimer -= dt;
      unit.flash = Math.max(0, unit.flash - dt);
      unit.actionTimer = Math.max(0, unit.actionTimer - dt);
      unit.cooldown -= dt;
      unit.skillCd -= dt;
      unit.synergyCd -= dt;
      unit.dashCd -= dt;
      unit.chimeraCd -= dt;
      unit.trailTimer -= dt;
      if (unit.trailTimer <= 0) {
        unit.trailTimer = 0.04;
        unit.trail.unshift({ x: unit.x, y: unit.y });
        if (unit.trail.length > 8) unit.trail.pop();
      }

      if (unit.lifeTimer <= 0) {
        unit.dead = true;
        spawnBurst(unit.x, unit.y, unit.palette, 24, 280);
        continue;
      }

      const dx = target.x - unit.x;
      const dy = target.y - unit.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      const nx = dx / dist;
      const ny = dy / dist;
      const desired = unit.summonType === "beast" ? 64 * view.scale : 104 * view.scale;
      let dirX = 0;
      let dirY = 0;
      if (dist > desired + 28 * view.scale) {
        dirX += nx;
        dirY += ny;
      } else if (dist < desired - 28 * view.scale) {
        dirX -= nx;
        dirY -= ny;
      }
      dirX += -ny * 0.52;
      dirY += nx * 0.52;
      moveFighter(unit, dirX, dirY, dt, unit.charId === "chimera" ? 1.12 : 1.0, 8.5);

      for (const other of [...allFighters(), ...summons]) {
        if (!other || other === unit || other.dead) continue;
        const ox = unit.x - other.x;
        const oy = unit.y - other.y;
        const od = Math.hypot(ox, oy);
        const minDist = unit.r + other.r + 4 * view.scale;
        if (od > 0.001 && od < minDist) {
          const push = (minDist - od) * 0.55;
          unit.x += (ox / od) * push;
          unit.y += (oy / od) * push;
        }
      }

      const stats = unit.tune || unit.char.stats;
      const reach = unit.r + target.r + stats.reach * view.scale + 14 * view.scale;
      if (dist <= reach && unit.cooldown <= 0) {
        summonBasicAttack(unit, target);
      }

      if (unit.charId === "mahoraga") {
        if (unit.skillCd <= 0 && dist < 620 * view.scale) {
          mahoragaWorldSlash(unit, target);
        }
        if (
          unit.synergyCd <= 0 &&
          unit.summonOwner &&
          !unit.summonOwner.dead &&
          Math.hypot(unit.summonOwner.x - unit.x, unit.summonOwner.y - unit.y) < 420 * view.scale
        ) {
          mahoragaSynergy(unit, unit.summonOwner, target);
        }
        if (
          !S.chimeraSummoned &&
          (unit.hp / Math.max(1, unit.maxHp) < 0.45 || unit.age > 4.0)
        ) {
          summonChimera(unit);
        }
      } else if (unit.charId === "chimera" && unit.dashCd <= 0 && dist > 90 * view.scale) {
        chimeraDash(unit, target);
      }

      if (
        (unit.charId === "chimera" || unit.charId === "mahoraga") &&
        Math.hypot(unit.vx, unit.vy) > unit.speed * 0.55 &&
        rng.next() < 0.08
      ) {
        addEchoAt(unit.x, unit.y, unit.r * 0.9, unit);
      }
    }
    summons = summons.filter((unit) => unit && !unit.dead);
  }

  function updateFighterState(fighter, dt) {
    if (!fighter) return;
    fighter.flash = Math.max(0, fighter.flash - dt);
    fighter.evadeFlash = Math.max(0, fighter.evadeFlash - dt);
    fighter.cooldown = Math.max(0, (fighter.cooldown || 0) - dt);
    fighter.tacticCd = Math.max(0, fighter.tacticCd - dt);
    fighter.specialCd = Math.max(0, fighter.specialCd - dt);
    fighter.domainCd = Math.max(0, fighter.domainCd - dt);
    fighter.fusionCd = Math.max(0, fighter.fusionCd - dt);
    fighter.meleeCd = Math.max(0, fighter.meleeCd - dt);
    fighter.teleportCd = Math.max(0, (fighter.teleportCd || 0) - dt);
    fighter.guardTimer = Math.max(0, (fighter.guardTimer || 0) - dt);
    fighter.guardCd = Math.max(0, (fighter.guardCd || 0) - dt);
    fighter.dodgeCd = Math.max(0, (fighter.dodgeCd || 0) - dt);
    fighter.invulnTimer = Math.max(0, (fighter.invulnTimer || 0) - dt);
    fighter.rangedCd = Math.max(0, (fighter.rangedCd || 0) - dt);
    fighter.chargedCd = Math.max(0, (fighter.chargedCd || 0) - dt);
    fighter.blackFlashCd = Math.max(0, fighter.blackFlashCd - dt);
    fighter.blackFlashComboCd = Math.max(0, fighter.blackFlashComboCd - dt);
    fighter.slowTimer = Math.max(0, fighter.slowTimer - dt);
    fighter.stunTimer = Math.max(0, fighter.stunTimer - dt);
    fighter.voidMark = Math.max(0, (fighter.voidMark || 0) - dt);

    // How long the ultimate has been sitting ready (drives the AI's patience).
    if (fighter.meterReady) fighter.fullMeterTime = (fighter.fullMeterTime || 0) + dt;
    else fighter.fullMeterTime = 0;

    // Squash & stretch: a hit compresses the orb, then it springs back.
    if (fighter.squash) {
      fighter.squash = Math.max(0, fighter.squash - dt * 4.2);
      if (fighter.squash <= 0) fighter.squash = 0;
    }
    if (fighter.stretch) {
      fighter.stretch = Math.max(0, fighter.stretch - dt * 3.4);
      if (fighter.stretch <= 0) fighter.stretch = 0;
    }

    // HP ghost bar trails the real value, then catches up.
    if (!fighter.isSummon && !fighter.isAlly && fighter.maxHp > 0) {
      const targetHp = fighter.infiniteHp ? fighter.maxHp : fighter.hp;
      if (fighter.hpGhost == null) fighter.hpGhost = targetHp;
      if (fighter.hpGhost > targetHp) {
        fighter.hpGhost = Math.max(targetHp, fighter.hpGhost - fighter.maxHp * 0.42 * dt);
      } else if (fighter.hpGhost < targetHp) {
        fighter.hpGhost = targetHp;
      }
      updateHpGhostHud(fighter);
    }

    if (fighter.shieldTimer > 0) {
      fighter.shieldTimer = Math.max(0, fighter.shieldTimer - dt);
      if (fighter.shieldTimer <= 0) {
        fighter.shield = 0;
        updateShieldHud(fighter);
      }
    }

    if (fighter.char.meter.regen && !fighter.meterReady) {
      gainMeter(fighter, fighter.char.meter.regen * dt);
    }

    if (fighter.char.energy && !fighter.dead) {
      fighter.energy = Math.min(
        fighter.energyMax,
        (fighter.energy || 0) + (fighter.char.energy.regen || 0) * dt,
      );
      updateEnergyHud(fighter);
    }


    // If the opponent is about to open a domain, stop spending and reserve
    // cursed energy naturally. Never teleport-fill the meter.
    const opponent = fighter === red ? blue : red;
    if (
      (S.mode === "battle" || S.mode === "pve") &&
      fighter.char.domain &&
      !teamHasDomain(fighter.team) &&
      opponent &&
      !opponent.dead &&
      !fighter.dead
    ) {
      const opponentDomainThreat =
        opponent.char.domain &&
        (opponent.cast?.tag === "领域咏唱" ||
          opponent.meterReady ||
          opponent.meter >= opponent.meterMax * 0.9);
      if (opponentDomainThreat) fighter.forceDomain = true;
    }

    if (
      S.mode !== "training" &&
      fighter.meter >= fighter.meterMax &&
      !fighter.meterReady &&
      !fighter.dead
    ) {
      fighter.meterReady = true;
      fighter.ultDelay = fighter.char.meter.isCursedEnergy ? 0.22 : 0.28;
      updateMeterHud(fighter);
    }

    if (
      S.mode !== "training" &&
      !(S.mode === "pve" && fighter === red) &&
      fighter.meterReady
    ) {
      const domainBlocked = !!fighter.char.domain && teamHasDomain(fighter.team);
      // A blocked domain must not block the damaging ultimate as well, and a
      // domain on cooldown must not hold the ultimate hostage until it is back.
      const canCast =
        !isVoidLocked(fighter) &&
        !fighter.cast &&
        (!!fighter.char.domain || fighter.stunTimer <= 0);
      if (canCast) fighter.ultDelay = Math.max(0, fighter.ultDelay - dt);
      // Allies must target the enemy team, not "the other primary".
      const target = fighter.isAlly ? nearestEnemy(fighter) : fighter === red ? blue : red;
      if (canCast && fighter.ultDelay <= 0) {
        if (S.phase === "battle" && target && !target.dead && !fighter.dead) {
          // P0: hold the ultimate until it is worth spending instead of
          // dumping it the instant the meter fills.
          if (aiShouldSpendUltimate(fighter, target)) {
            let useDomain = !!fighter.char.domain && (fighter.domainCd || 0) <= 0 && !domainBlocked;
            // A domain is one-per-team, so an ally must never burn the slot the
            // player is holding a charged domain for.
            if (useDomain && fighter.isAlly && S.mode === "pve" && red && !red.dead) {
              const playerHoldsDomain =
                !!red.char.domain &&
                red.meterReady &&
                (red.domainCd || 0) <= 0 &&
                !teamHasDomain(red.team);
              if (playerHoldsDomain) useDomain = false;
            }
            castUltimate(fighter, target, useDomain ? "domain" : "ultimate");
          } else {
            fighter.ultDelay = 0.3;
          }
        } else {
          fighter.meter = 0;
          fighter.meterReady = false;
          updateMeterHud(fighter);
        }
      }
    }
  }

  /* ------------------------------------------------------------------
     AI decision layer
     P0 — utility scoring instead of a random intent roll
     P1 — projectile interception and threat dodging
     P2 — per-character resource budget
     ------------------------------------------------------------------ */

  // How each character wants to spend its meter.
  //   tacticFloor — never dip below this fraction of the ultimate threshold
  //                 unless the tactical can finish the target
  //   ultFloor    — meter fraction before the ultimate is worth holding for
  //   dodgeChance — how reliably the AI reacts to incoming fire
  const AI_RESOURCE_PLANS = {
    blaze: { tacticFloor: 0.55, ultFloor: 0.82, dodgeChance: 0.4 },
    frost: { tacticFloor: 0.5, ultFloor: 0.85, dodgeChance: 0.5 },
    archer: { tacticFloor: 0.25, ultFloor: 0.95, dodgeChance: 0.7 },
    volt: { tacticFloor: 0.3, ultFloor: 0.9, dodgeChance: 0.55 },
    umbra: { tacticFloor: 0.45, ultFloor: 0.9, dodgeChance: 0.5 },
    cyrene: { tacticFloor: 0.35, ultFloor: 1, dodgeChance: 0.6 },
  };

  function aiResourcePlan(me) {
    const char = me.char;
    const meterMax = me.meterMax || 100;
    const ult = char.ultimate;
    const ultThreshold = ult?.threshold || meterMax;
    const plan = AI_RESOURCE_PLANS[char.id] || {};
    return {
      ultThreshold,
      tacticFloor: Math.round(ultThreshold * (plan.tacticFloor ?? 0.5)),
      ultFloor: Math.round(ultThreshold * (plan.ultFloor ?? 0.9)),
      dodgeChance: plan.dodgeChance ?? 0.5,
      // A domain is the biggest single payoff, so protect the meter for it.
      reserveForDomain:
        !!char.domain && (me.domainCd || 0) <= 0 && !teamHasDomain(me.team),
    };
  }

  // Where the target will be by the time a shot fired now reaches it.
  function predictIntercept(from, target, shotSpeed, maxLead = 1.1) {
    const speed = Math.max(1, shotSpeed);
    let tx = target.x;
    let ty = target.y;
    for (let i = 0; i < 2; i += 1) {
      const flight = Math.min(maxLead, Math.hypot(tx - from.x, ty - from.y) / speed);
      tx = target.x + (target.vx || 0) * flight;
      ty = target.y + (target.vy || 0) * flight;
    }
    return { x: tx, y: ty };
  }

  // Time of closest approach against every hostile projectile in flight.
  function detectIncomingThreat(me, horizon = 0.55) {
    if (!projectiles.length) return null;
    let worst = null;
    for (const shot of projectiles) {
      if (!shot) continue;
      const ownerTeam = shot.owner?.team;
      if (shot.owner === me) continue;
      if (ownerTeam && ownerTeam === me.team) continue;
      const relX = me.x - shot.x;
      const relY = me.y - shot.y;
      // A shot already past us cannot hurt us.
      if (relX * (shot.vx || 0) + relY * (shot.vy || 0) > 0) continue;
      const relVX = (shot.vx || 0) - (me.vx || 0);
      const relVY = (shot.vy || 0) - (me.vy || 0);
      const speedSq = relVX * relVX + relVY * relVY;
      if (speedSq < 400) continue;
      const time = -(relX * relVX + relY * relVY) / speedSq;
      if (time <= 0 || time > horizon) continue;
      const missX = relX + relVX * time;
      const missY = relY + relVY * time;
      const miss = Math.hypot(missX, missY);
      const reach = me.r + (shot.r || 8) + 12 * view.scale;
      if (miss > reach) continue;
      if (!worst || miss < worst.miss) {
        worst = { shot, time, miss, relVX, relVY };
      }
    }
    return worst;
  }

  // P1: sidestep or dash when something is about to land.
  function aiTryDefend(me, threat, plan, dt = 0.016) {
    if (!threat) return false;
    const speed = Math.hypot(threat.relVX, threat.relVY) || 1;
    // Perpendicular to the shot's relative velocity.
    const px = -threat.relVY / speed;
    const py = threat.relVX / speed;
    // Step to the side of the firing line that is closer to us already.
    const side =
      px * (me.x - threat.shot.x) + py * (me.y - threat.shot.y) >= 0 ? 1 : -1;
    if ((me.dodgeCd || 0) <= 0 && rng.next() < plan.dodgeChance) {
      if (castDodge(me, px * side, py * side)) return true;
    }
    // No dodge available: at least slide off the line.
    moveFighter(me, px * side, py * side, dt, 1.15, 9);
    return true;
  }

  // P2: is there enough meter left after this tactical to still reach the plan?
  function aiCanSpendTactical(me, plan, target) {
    const tactical = me.char.tactical;
    if (!tactical) return false;
    const cost = tactical.cost || 0;
    if (cost <= 0) return true;
    const meter = me.meter || 0;
    if (meter < cost) return false;
    if (savingForDomain(me)) return false;
    const foeHp = target.hp / Math.max(1, target.maxHp);
    // A kill is always worth the meter.
    if (foeHp < 0.22) return true;
    return meter - cost >= plan.tacticFloor;
  }

  // A/B switches for the benchmark. All enabled in normal play.
  const aiTuning = { inertia: true, opening: true, focus: true };

  // A3 — is the opponent stuck in a commitment we can punish?
  function aiFoeOpening(target) {
    if (!target || target.dead) return 0;
    let opening = 0;
    if (target.cast) opening = Math.max(opening, 1);
    if ((target.stunTimer || 0) > 0.1) opening = Math.max(opening, 0.85);
    if (target.action === "chargedCang") opening = Math.max(opening, 0.9);
    if (target.action === "windup") opening = Math.max(opening, 0.6);
    if (target.action === "recover") opening = Math.max(opening, 0.35);
    return opening;
  }

  // P0: score every option and take the best one.
  function chooseAIIntent(me, target, dist, ctx) {
    const char = me.char;
    const stats = me.tune || char.stats;
    const scale = view.scale;
    const hpPct = me.hp / Math.max(1, me.maxHp);
    const foeHpPct = target.hp / Math.max(1, target.maxHp);
    const meter = me.meter || 0;
    const meterMax = me.meterMax || 100;
    const isMelee = char.style === "melee";
    const reach = me.r + target.r + (stats.reach || 26) * scale;
    // Kill instinct: press the advantage when the opponent is nearly dead, and
    // only give ground when we are the ones about to die.
    const finishing = foeHpPct < 0.35;
    const losing = hpPct < 0.3;
    // A3: a target mid-chant / stunned / whiffing is a free window.
    const opening = aiTuning.opening ? aiFoeOpening(target) : 0;
    const scores = {};

    // Domain — the biggest swing; best when the opponent is already bleeding.
    if (
      char.domain &&
      me.meterReady &&
      (me.domainCd || 0) <= 0 &&
      !teamHasDomain(me.team)
    ) {
      scores.domain = 72 + (1 - foeHpPct) * 60 + (1 - hpPct) * 25 + opening * 18;
    }

    // Ultimate — the finishing blow when no domain is waiting.
    const ult = char.ultimate;
    if (ult) {
      const threshold = ult.threshold || meterMax;
      const ready = me.meterReady || meter >= threshold;
      const rangeOk = !isMelee || dist < 460 * scale;
      if (ready && rangeOk) {
        let score = 56 + (1 - foeHpPct) * 46 + opening * 12;
        // Keep the meter for the domain if one is still available.
        if (ctx.plan.reserveForDomain) score -= 58;
        if (ctx.threat) score -= 18;
        if (score > 0) scores.ultimate = score;
      }
    }

    // Tactical — reliable value, but must respect the resource budget.
    if (
      char.tactical &&
      (me.tacticCd || 0) <= 0 &&
      aiCanSpendTactical(me, ctx.plan, target)
    ) {
      const rangeOk = isMelee
        ? dist < 520 * scale
        : dist > 70 * scale && dist < 580 * scale;
      if (rangeOk) scores.tactical = 40 + (1 - foeHpPct) * 22 + opening * 14;
    }

    // Basic — only scores while the swing is actually ready, so it cannot be
    // the only option during cooldown.
    if (me.cooldown <= 0) {
      const inRange = isMelee ? dist <= reach * 1.06 : dist < 560 * scale;
      if (inRange) {
        scores.basic =
          34 + (ctx.threat ? -12 : 8) + (finishing ? 26 : 0) + opening * 24;
      }
    }

    // Approach — the default filler. Close the gap and set up the next swing
    // instead of backing off while the attack is on cooldown.
    scores.approach =
      26 + (finishing ? 34 : 0) + (isMelee ? 6 : 0) - (losing ? 8 : 0) + opening * 22;

    // Reposition — giving up ground. Only when genuinely losing or resetting
    // spacing, never while the opponent is nearly dead or standing wide open.
    if (!finishing && opening < 0.5) {
      if (losing) scores.reposition = ctx.threat ? 56 : 36;
      else if (ctx.threat) scores.reposition = 22;
      else if (!isMelee) scores.reposition = 16;
      else scores.reposition = 4;
    }

    // A2 — commitment inertia: keep the current plan unless another option
    // clearly beats it, so the AI stops dithering between approach and retreat.
    const previous = ctx.previous;
    if (aiTuning.inertia && previous && scores[previous] !== undefined) scores[previous] *= 1.16;

    // Weighted jitter so the AI does not look like a metronome.
    let best = "approach";
    let bestScore = -Infinity;
    const rounded = {};
    for (const intent of Object.keys(scores)) {
      rounded[intent] = Math.round(scores[intent] * 10) / 10;
      const jittered = scores[intent] * rand(0.93, 1.07);
      if (jittered > bestScore) {
        bestScore = jittered;
        best = intent;
      }
    }

    // D3 — expose the decision so the debug panel can show it.
    me.aiDebug = {
      intent: best,
      scores: rounded,
      opening,
      target: target.char ? target.char.name : target.name || "-",
      foeHp: Math.round(foeHpPct * 100),
      myHp: Math.round(hpPct * 100),
      threat: ctx.threat ? "!" : "-",
      reserveDomain: !!ctx.plan.reserveForDomain,
      ultFloor: ctx.plan.ultFloor,
      tacticFloor: ctx.plan.tacticFloor,
      focus: teamFocusTarget(me.team),
      at: S.time,
    };
    return best;
  }

  // P0: don't dump the ultimate the instant the meter fills.
  function aiShouldSpendUltimate(fighter, target) {
    if (!target || target.dead) return true;
    const foeHp = target.hp / Math.max(1, target.maxHp);
    const myHp = fighter.hp / Math.max(1, fighter.maxHp);
    // Do not triple-stack ultimates: a teammate already committed recently.
    if (foeHp > 0.5 && S.elapsed - teamLastUltimate(fighter.team) < 1.1) return false;
    // Finisher, or losing badly enough that the swing is worth it.
    if (foeHp < 0.6) return true;
    if (myHp < 0.4) return true;
    // Do not hoard forever, but give the domain its window first.
    return (fighter.fullMeterTime || 0) > 5;
  }

  /* ------------------------------------------------------------------
     C1 — team focus fire. A hit marks its victim as the team's target so
     everyone converges, instead of each fighter picking its own opponent.
     ------------------------------------------------------------------ */
  const teamFocus = {
    red: { unit: null, until: 0 },
    blue: { unit: null, until: 0 },
  };

  function setTeamFocus(team, unit, duration = 2.8, force = false) {
    if (!aiTuning.focus) return;
    if (!team || !unit || unit.dead) return;
    const slot = teamFocus[team] || (teamFocus[team] = { unit: null, until: 0 });
    const current = teamFocusTarget(team);
    if (current && current !== unit && !force) {
      // Keep the locked target unless the new one is clearly weaker.
      const currentHp = current.hp / Math.max(1, current.maxHp);
      const nextHp = unit.hp / Math.max(1, unit.maxHp);
      if (nextHp > currentHp - 0.1) return;
    }
    slot.unit = unit;
    slot.until = S.elapsed + duration;
  }

  function teamFocusTarget(team) {
    const slot = teamFocus[team];
    if (!slot || !slot.unit || slot.unit.dead) return null;
    if (S.elapsed > slot.until) return null;
    return slot.unit;
  }

  function resetTeamFocus() {
    teamFocus.red.unit = null;
    teamFocus.red.until = 0;
    teamFocus.blue.unit = null;
    teamFocus.blue.until = 0;
  }

  /* ------------------------------------------------------------------
     AI target selection — focus fire instead of always hitting the closest.
     ------------------------------------------------------------------ */
  function aiPickTarget(fighter) {
    const enemies = enemyUnitsOf(fighter.team).filter((unit) => unit && !unit.dead);
    if (!enemies.length) return null;
    if (enemies.length === 1) return enemies[0];

    // A killable target beats everything — switch the whole team onto it.
    let weakest = null;
    for (const unit of enemies) {
      const hp = unit.hp / Math.max(1, unit.maxHp);
      if (hp < 0.35 && (!weakest || hp < weakest.hp / Math.max(1, weakest.maxHp))) {
        weakest = unit;
      }
    }
    if (weakest && aiTuning.focus) {
      setTeamFocus(fighter.team, weakest, 2.8, true);
      return weakest;
    }

    // Otherwise follow the team's marked target.
    const focus = teamFocusTarget(fighter.team);
    if (focus && focus !== fighter && aiTuning.focus) return focus;

    const scale = view.scale;
    let best = null;
    let bestScore = -Infinity;
    for (const unit of enemies) {
      const dist = Math.hypot(unit.x - fighter.x, unit.y - fighter.y);
      const hp = unit.hp / Math.max(1, unit.maxHp);
      // Wounded and nearby targets are worth the detour.
      let score = (1 - hp) * 1.7 - dist / (900 * scale);
      if (unit.isSummon) score -= 0.3;
      if ((unit.shield || 0) > 0) score -= 0.12;
      if (score > bestScore) {
        bestScore = score;
        best = unit;
      }
    }
    return best || enemies[0];
  }

  function teamLastUltimate(team) {    const map = S.lastUltimateByTeam || (S.lastUltimateByTeam = { red: -99, blue: -99 });
    return map[team] ?? -99;
  }

  function markTeamUltimate(team) {
    const map = S.lastUltimateByTeam || (S.lastUltimateByTeam = { red: -99, blue: -99 });
    map[team] = S.elapsed;
  }

  function updateFighterAI(me, target, dt) {
    if (!me || !target || me.dead || target.dead || S.phase !== "battle") return;

    if (isVoidLocked(me)) {
      const damping = Math.exp(-6 * dt);
      me.vx *= damping;
      me.vy *= damping;
      me.x += me.vx * dt;
      me.y += me.vy * dt;
      constrainFighter(me);
      me.action = "idle";
      me.actionTimer = 0;
      return;
    }

    if (me.cast) {
      const damping = Math.exp(-8 * dt);
      me.vx *= damping;
      me.vy *= damping;
      me.x += me.vx * dt;
      me.y += me.vy * dt;
      constrainFighter(me);
      return;
    }

    me.strafeTimer -= dt;
    if (me.strafeTimer <= 0) {
      me.strafe *= -1;
      me.strafeTimer = rand(1.3, 2.8);
    }

    if (me.stunTimer > 0) {
      const damping = Math.exp(-5 * dt);
      me.vx *= damping;
      me.vy *= damping;
      me.x += me.vx * dt;
      me.y += me.vy * dt;
      constrainFighter(me);
      return;
    }

    const dx = target.x - me.x;
    const dy = target.y - me.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    const nx = dx / dist;
    const ny = dy / dist;
    me.facing = Math.atan2(dy, dx);
    const stats = me.tune || me.char.stats;
    const isMelee = me.char.style === "melee";

    // P1: read incoming fire before choosing anything. Only react while idle so
    // the windup / recover timers are never starved.
    me.aiReactCd = Math.max(0, (me.aiReactCd || 0) - dt);
    const threat = detectIncomingThreat(me, 0.5);
    const plan = aiResourcePlan(me);
    if (threat && me.aiReactCd <= 0 && me.action === "idle") {
      me.aiReactCd = 0.24;
      aiTryDefend(me, threat, plan, dt);
      return;
    }

    me.aiIntentTimer -= dt;
    // A2 — keep the previous plan only while it is still the same target; a
    // switch of target (or an expired timer) forces a fresh decision.
    const sameTarget = me.aiTargetRef === target;
    if (me.aiIntentTimer <= 0 || !sameTarget) {
      me.aiIntentTimer = rand(0.55, 1.15);
      me.aiTargetRef = target;
      me.aiIntent = chooseAIIntent(me, target, dist, {
        threat,
        plan,
        previous: sameTarget ? me.aiIntent : null,
      });
    }

    const hybridMelee = me.charId === "frost" || me.charId === "blaze";
    const wantsRanged =
      hybridMelee &&
      (me.aiIntent === "skill" || me.aiIntent === "basic") &&
      me.meter >= (me.rangedThreshold || 18) &&
      !me.meterReady &&
      !savingForDomain(me);
    const meleeBasic = isMelee || (me.charId === "frost" && !wantsRanged);

    if (
      me.charId === "frost" &&
      me.action === "idle" &&
      dist < 125 * view.scale &&
      (me.teleportCd || 0) <= 0 &&
      me.meter >= 36 &&
      !me.meterReady &&
      !savingForDomain(me) &&
      rng.next() < 0.65
    ) {
      if (gojoTeleport(me, target)) return;
    }

    if (me.action === "chargedCang") {
      me.actionTimer -= dt;
      moveRangedAtRange(me, target, dt, 0.26);
      if (rng.next() < 0.35) spawnChargeSparks(me, 2, CANG_PALETTE.rgb);
      if (me.actionTimer <= 0) {
        if (spendMeter(me, 25)) fireChargedCang(me, target);
        me.action = "recover";
        me.actionTimer = stats.recover + 0.2;
        me.actionMax = me.actionTimer;
        me.cooldown = stats.attackCooldown + 0.32;
        me.chargedCd = 5.5;
      }
      return;
    }

    if (me.action === "windup") {
      me.actionTimer -= dt;
      if (meleeBasic) {
        // P1: aim where the target will be at the end of the windup.
        const lead = predictIntercept(
          me,
          target,
          1000 * view.scale,
          Math.max(0.06, me.actionMax || 0.2),
        );
        me.attackAngle = Math.atan2(lead.y - me.y, lead.x - me.x);
        const lungeSpeed = 0.78 + Math.max(0, me.actionTimer) * 1.1;
        moveFighter(me, nx, ny, dt, lungeSpeed, 9.5);
        me.echoTimer -= dt;
        if (me.echoTimer <= 0) {
          me.echoTimer = 0.055;
          addEcho(me);
        }
        if (me.actionTimer <= 0) {
          performSlash(me, target);
          me.action = "recover";
          me.actionTimer = stats.recover;
          me.actionMax = stats.recover;
          me.cooldown = stats.attackCooldown + rand(0, 0.12);
        }
      } else {
        me.chargeAngle = Math.atan2(target.y - me.y, target.x - me.x);
        moveRangedAtRange(me, target, dt, 0.35);
        if (me.actionTimer <= 0) {
          const frostCang = me.charId === "frost";
          if (frostCang) {
            if (me.rangedCd <= 0 && fireProjectile(me, target)) me.rangedCd = me.char.ranged?.cooldown || 0.5;
          } else {
            fireProjectile(me, target);
          }
          me.action = "recover";
          me.actionTimer = stats.recover;
          me.actionMax = stats.recover;
          me.cooldown = frostCang ? me.char.ranged?.cooldown || 0.5 : stats.attackCooldown + rand(0, 0.24);
        }
      }
      return;
    }

    if (me.action === "recover") {
      me.actionTimer -= dt;
      if (meleeBasic) {
        moveFighter(me, -nx * 0.08, -ny * 0.08, dt, 0.38, 7);
      } else {
        moveRangedAtRange(me, target, dt, 0.62);
      }
      if (me.actionTimer <= 0) {
        me.action = "idle";
        me.actionTimer = 0;
      }
      return;
    }

    if (me.aiIntent === "reposition" && !me.forceDomain && !me.meterReady) {
      if (isMelee) {
        // A fighting withdrawal: keep orbiting instead of turning our back.
        moveFighter(me, -nx * 0.62 - ny * me.strafe * 0.5, -ny * 0.62 + nx * me.strafe * 0.5, dt, 0.78, 8.5);
        me.facing = Math.atan2(dy, dx);
      } else {
        moveRangedAtRange(me, target, dt, 1.05);
      }
      return;
    }

    const attackRange = isMelee || me.charId === "frost" ? me.r + target.r + (stats.reach || 26) * view.scale : 0;

    // P0: execute the highest-scoring intent. Falling through is intentional —
    // if a cast is blocked the AI keeps fighting instead of freezing.
    if (me.aiIntent === "domain" || me.aiIntent === "ultimate") {
      castUltimate(me, target, me.aiIntent === "domain" ? "domain" : "ultimate");
      if (me.cast || S.incantation) return;
    } else if (me.aiIntent === "tactical") {
      if (tryTactical(me, target, dist, attackRange)) return;
    }

    if (
      me.aiIntent === "skill" &&
      me.charId === "frost" &&
      me.hp / Math.max(1, me.maxHp) < 0.5 &&
      me.meter >= 25 &&
      !me.meterReady &&
      !savingForDomain(me) &&
      (me.chargedCd || 0) <= 0 &&
      me.cooldown <= 0
    ) {
      me.action = "chargedCang";
      me.actionTimer = 0.55;
      me.actionMax = 0.55;
      me.chargeAngle = Math.atan2(dy, dx);
      spawnRing(me.x, me.y, me.r * 0.35, me.r * 4.2, 0.55, CANG_PALETTE.rgb, 2.4);
      spawnChargeSparks(me, 10, CANG_PALETTE.rgb);
      me.cooldown = 0.35;
      return;
    }

    if (me.aiIntent === "skill") {
      // Signature first when the plan still has room for it, otherwise spend
      // the cheaper tactical so the meter floor is respected.
      if (trySignature(me, target, dist)) return;
      if (tryTactical(me, target, dist, attackRange)) return;
    }
    if (me.charId === "frost" && !wantsRanged && tryGojoMelee(me, target, dist)) return;

    if (meleeBasic && !wantsRanged) {
      if (dist <= attackRange && me.cooldown <= 0) {
        const enhancedCost = me.char.energy?.enhancedCost || 22;
        const enhanced =
          me.charId === "umbra" &&
          me.energy >= enhancedCost &&
          !me.meterReady &&
          rng.next() < 0.72 &&
          spendEnergy(me, enhancedCost);
        me.enhancedBasic = enhanced;
        me.action = "windup";
        me.actionTimer = enhanced ? stats.windup * 1.14 : stats.windup;
        me.actionMax = me.actionTimer;
        me.attackAngle = Math.atan2(dy, dx);
        me.echoTimer = 0;
        spawnChargeSparks(me, enhanced ? 15 : 7, enhanced ? "255, 63, 98" : me.palette.rgb);
        if (enhanced) {
          spawnRing(me.x, me.y, me.r * 0.3, me.r * 3.6, 0.4, "255, 63, 98", 1.8);
        }
        return;
      }
      // P1: chase the intercept point so a retreating target cannot simply walk away.
      const lead = predictIntercept(me, target, Math.max(140, me.speed), 0.5);
      const leadDx = lead.x - me.x;
      const leadDy = lead.y - me.y;
      const leadDist = Math.hypot(leadDx, leadDy) || 1;
      moveMeleeToward(me, target, leadDx / leadDist, leadDy / leadDist, dt);
      return;
    }

    if (isMelee) {
      moveRangedAtRange(me, target, dt, 1);
      return;
    }

    if (me.cooldown <= 0 && me.rangedCd <= 0 && !savingForDomain(me) && rng.next() < 0.75) {
      me.action = "windup";
      me.actionTimer = stats.windup;
      me.actionMax = stats.windup;
      me.chargeAngle = Math.atan2(dy, dx);
      spawnChargeSparks(me, 5, me.palette.rgb);
      return;
    }

    moveRangedAtRange(me, target, dt, 1);
  }

  function gojoTeleport(me, target) {
    if (!me || !target || me.dead || me.charId !== "frost") return false;
    if ((me.teleportCd || 0) > 0 || me.stunTimer > 0 || me.cast || S.phase !== "battle") return false;
    // Never blink away with an empty tank; keep enough to keep fighting.
    if (me.meter < 36) return false;
    if (!spendMeter(me, 18)) return false;

    const away = Math.atan2(me.y - target.y, me.x - target.x) + rand(-0.62, 0.62);
    const distance = (310 + rand(0, 45)) * view.scale;
    const startX = me.x;
    const startY = me.y;
    me.x = target.x + Math.cos(away) * distance;
    me.y = target.y + Math.sin(away) * distance;
    constrainFighter(me);
    me.teleportCd = 6;
    me.cooldown = Math.max(me.cooldown, 0.25);
    me.action = "idle";
    me.actionTimer = 0;

    addEchoAt(startX, startY, me.r, me);
    addEchoAt((startX + me.x) / 2, (startY + me.y) / 2, me.r * 0.7, me);
    addEchoAt(me.x, me.y, me.r, me);
    spawnRing(startX, startY, me.r * 0.3, me.r * 4.2, 0.42, CANG_PALETTE.rgb, 2.4);
    spawnRing(me.x, me.y, me.r * 0.25, me.r * 3.6, 0.36, "255, 255, 255", 1.8);
    spawnBurst(startX, startY, CANG_PALETTE, 18, 230);
    spawnBurst(me.x, me.y, CANG_PALETTE, 14, 200);
    for (let i = 0; i < 4; i += 1) {
      spawnLightning(
        startX + rand(-20, 20) * view.scale,
        startY + rand(-20, 20) * view.scale,
        me.x,
        me.y,
        i % 2 === 0 ? "#dff9ff" : CANG_PALETTE.hot,
        0.24,
        8,
      );
    }
    S.screenFlash = Math.max(S.screenFlash, 0.1);
    S.screenFlashRgb = "88, 207, 255";
    S.shake = Math.max(S.shake, 4);
    bus.emit("ability:cast", { ability: "gojo.teleport", caster: me, target });
    return true;
  }

  function fireAllyBolt(me, target) {
    const stats = me.tune || me.char.stats;
    const speed = (stats.projectileSpeed || 430) * view.scale;
    const dist = Math.hypot(target.x - me.x, target.y - me.y);
    const travel = dist / Math.max(1, speed);
    const aimX = target.x + target.vx * travel * 0.38;
    const aimY = target.y + target.vy * travel * 0.38;
    const angle = Math.atan2(aimY - me.y, aimX - me.x);
    const startDist = me.r + 8 * view.scale;
    projectiles.push({
      x: me.x + Math.cos(angle) * startDist,
      y: me.y + Math.sin(angle) * startDist,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 7 * view.scale,
      angle,
      damage: stats.damage,
      life: 2.2,
      age: 0,
      trail: [],
      trailTimer: 0,
      palette: me.palette,
      charId: me.charId,
      type: "basic",
      pierce: false,
      buildMeter: true,
      owner: me,
    });
    me.vx -= Math.cos(angle) * 45 * view.scale;
    me.vy -= Math.sin(angle) * 45 * view.scale;
    spawnRing(me.x + Math.cos(angle) * startDist, me.y + Math.sin(angle) * startDist, 2, 22 * view.scale, 0.22, me.palette.rgb, 1.2);
  }

  function updateAllyAI(me, target, dt) {
    if (!me || me.dead || S.phase !== "battle") return;
    if (me.cast) return;
    me.cooldown = Math.max(0, (me.cooldown || 0) - dt);
    me.strafeTimer = (me.strafeTimer || 0) - dt;
    if (me.strafeTimer <= 0) {
      me.strafe = (me.strafe || 1) * -1;
      me.strafeTimer = rand(1.1, 2.2);
    }
    if (me.stunTimer > 0) {
      const damping = Math.exp(-5 * dt);
      me.vx *= damping;
      me.vy *= damping;
      me.x += me.vx * dt;
      me.y += me.vy * dt;
      constrainFighter(me);
      return;
    }
    if (!target || target.dead) return;

    const stats = me.tune || me.char.stats;
    const dx = target.x - me.x;
    const dy = target.y - me.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    const nx = dx / dist;
    const ny = dy / dist;
    me.facing = Math.atan2(dy, dx);
    const melee = me.char.style === "melee";
    const attackReach = melee ? me.r + target.r + (stats.reach || 26) * view.scale : 0;

    if (
      me.tacticCd <= 0 &&
      dist < 520 * view.scale &&
      rng.next() < 0.55 &&
      tryTactical(me, target, dist, attackReach)
    ) {
      return;
    }

    if (melee) {
      const reach = attackReach;
      if (dist > reach) {
        moveMeleeToward(me, target, nx, ny, dt);
      } else if (me.cooldown <= 0) {
        me.attackAngle = Math.atan2(dy, dx);
        performSlash(me, target);
        me.cooldown = (stats.attackCooldown || 0.9) + rand(0, 0.16);
      } else {
        moveMeleeToward(me, target, nx * 0.7, ny * 0.7, dt);
      }
      return;
    }

    const ideal = 320 * view.scale;
    if (dist > ideal * 1.18) {
      moveFighter(me, nx, ny, dt, 1, 8);
    } else if (dist < ideal * 0.62) {
      moveFighter(me, -nx, -ny, dt, 0.92, 8);
    } else {
      moveFighter(me, -ny * me.strafe * 0.8, nx * me.strafe * 0.8, dt, 0.72, 8);
    }
    if (dist < 600 * view.scale && me.cooldown <= 0) {
      fireAllyBolt(me, target);
      me.cooldown = (stats.attackCooldown || 1) + rand(0, 0.18);
    }
  }

  function moveMeleeToward(me, target, nx, ny, dt) {
    let dirX = nx;
    let dirY = ny;
    const orbit = 0.14 + (me.charId === "umbra" ? 0.1 : 0);
    dirX += -ny * me.strafe * orbit;
    dirY += nx * me.strafe * orbit;

    const evadeFactor = me.charId === "cyrene" ? 0.55 : me.charId === "archer" ? 0.7 : 1;
    for (const shot of projectiles) {
      const rx = shot.x - me.x;
      const ry = shot.y - me.y;
      const projectileSpeed = Math.hypot(shot.vx, shot.vy) || 1;
      const ux = shot.vx / projectileSpeed;
      const uy = shot.vy / projectileSpeed;
      const along = rx * ux + ry * uy;
      const lateral = rx * -uy + ry * ux;
      const dangerWidth = me.r + shot.r + 16 * view.scale;
      if (along > -8 && along < projectileSpeed * 0.52 + 90 && Math.abs(lateral) < dangerWidth) {
        const side = lateral === 0 ? 1 : Math.sign(lateral);
        const urgency = 1 - Math.abs(lateral) / dangerWidth;
        dirX += -uy * side * (1.05 + urgency * 0.9) * evadeFactor;
        dirY += ux * side * (1.05 + urgency * 0.9) * evadeFactor;
      }
    }

    moveFighter(me, dirX, dirY, dt, 1, 8.5);
  }

  function moveRangedAtRange(me, target, dt, speedFactor) {
    const dx = target.x - me.x;
    const dy = target.y - me.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    const nx = dx / dist;
    const ny = dy / dist;
    const ideal = (me.charId === "volt" ? 345 : 390) * view.scale;

    let dirX = 0;
    let dirY = 0;
    if (dist < ideal * 0.86) {
      dirX -= nx * 1.65;
      dirY -= ny * 1.65;
    } else if (dist > ideal * 1.16) {
      dirX += nx * 0.95;
      dirY += ny * 0.95;
    }

    dirX += -ny * me.strafe * 0.72;
    dirY += nx * me.strafe * 0.72;

    moveFighter(me, dirX, dirY, dt, speedFactor, 6.4);
  }

  function tryTactical(me, target, dist, attackRange) {
    if (me.tacticCd > 0) return false;
    const scale = view.scale;
    const id = me.charId;

    if (id === "blaze") {
      if (dist < attackRange * 1.15) return false;
      if (me.meterReady || me.cast) return false;
      if (savingForDomain(me)) return false;
      if (me.meter < me.char.tactical.cost) return false;
      const started = startIncantation(
        me,
        me.char.tactical.chant || [me.char.tactical.name],
        me.char.tactical.castTime || 0.3,
        "术式咏唱",
        () => {
          if (S.phase !== "battle" || me.dead || target.dead) return;
          fireTechniqueProjectile(me, target, "dismantle");
          showSkillToast(me.char, me.char.tactical.name, "术式");
        },
      );
      if (!started) return false;
      spendMeter(me, me.char.tactical.cost);
      noteTechniqueCast(me);
      me.tacticCd = me.char.tactical.cooldown * rand(0.85, 1.15);
      return true;
    }

    if (id === "frost") {
      if (dist > 620 * scale) return false;
      if (me.meterReady || me.cast) return false;
      if (savingForDomain(me)) return false;
      if (me.meter < me.char.tactical.cost) return false;
      const useFusion = me.fusionCd <= 0 && rng.next() < 0.45;
      const words = useFusion ? ["术式顺转", "苍", "术式反转", "赫"] : me.char.tactical.chant;
      const started = startIncantation(
        me,
        words,
        useFusion ? 0.9 : me.char.tactical.castTime || 0.55,
        "术式咏唱",
        () => {
          if (S.phase !== "battle" || me.dead || target.dead) return;
          if (useFusion) {
            fireFusionPair(me, target);
            me.fusionCd = 12;
          } else {
            fireReversal(me, target);
            showSkillToast(me.char, me.char.tactical.name, "术式");
          }
        },
      );
      if (!started) return false;
      spendMeter(me, me.char.tactical.cost);
      noteTechniqueCast(me, useFusion ? 2 : 1);
      me.tacticCd = me.char.tactical.cooldown * rand(0.85, 1.15);
      return true;
    }

    if (id === "volt") {
      if (dist > 430 * scale || dist < 36 * scale) return false;
      const startX = me.x;
      const startY = me.y;
      const angle = Math.atan2(target.y - me.y, target.x - me.x);
      const offset = target.r + me.r + 24 * scale;
      me.x = target.x + Math.cos(angle) * offset;
      me.y = target.y + Math.sin(angle) * offset;
      constrainFighter(me);
      addEchoAt(startX, startY, me.r, me);
      addEchoAt((startX + me.x) / 2, (startY + me.y) / 2, me.r * 0.9, me);
      addEchoAt(me.x, me.y, me.r, me);
      spawnRing(startX, startY, me.r * 0.35, me.r * 3.2, 0.35, "255, 224, 138", 2);
      spawnRing(me.x, me.y, me.r * 0.4, me.r * 3.8, 0.38, "111, 155, 255", 2);
      for (let i = 0; i < 4; i += 1) {
        slashes.push({
          x: target.x,
          y: target.y,
          angle: angle + (i - 1.5) * 0.28,
          radius: target.r * (3 + i * 0.55),
          life: 0.24 + i * 0.025,
          maxLife: 0.3,
          rgb: i % 2 === 0 ? "255, 224, 138" : "111, 155, 255",
          color: i % 2 === 0 ? "#fff7d2" : "#dbe8ff",
          hot: "#ffffff",
        });
      }
      spawnBurst(
        target.x,
        target.y,
        { light: "#fffdf3", hot: "#ffe08a", color: "#6f9bff", rgb: "111, 155, 255" },
        22,
        260,
      );
      damageFighter(target, 18, angle, "technique", me);
      target.slowTimer = Math.max(target.slowTimer || 0, 0.85);
      target.slowFactor = 0.75;
      S.screenFlash = Math.max(S.screenFlash, 0.1);
      S.screenFlashRgb = "255, 232, 160";
      S.shake = Math.max(S.shake, 7);
      bus.emit("ability:cast", {
        ability: "saber.tactical",
        caster: me,
        target,
        angle,
        scale,
      });
    } else if (id === "umbra") {
      if (me.meterReady || savingForDomain(me)) return false;
      if (dist > 430 * scale || dist < 45 * scale) return false;
      const skillCost = me.char.energy?.skillCost || 38;
      if (!spendEnergy(me, skillCost)) return false;
      const startX = me.x;
      const startY = me.y;
      const angle = Math.atan2(target.y - me.y, target.x - me.x);
      const offset = target.r + me.r + 24 * scale;
      me.x = target.x + Math.cos(angle) * offset;
      me.y = target.y + Math.sin(angle) * offset;
      constrainFighter(me);
      addEchoAt(startX, startY, me.r, me);
      addEchoAt(me.x, me.y, me.r, me);
      spawnBurst(startX, startY, me.palette, 18, 220);
      spawnBurst(me.x, me.y, me.palette, 22, 260);
      spawnRing(me.x, me.y, me.r * 0.35, me.r * 4.2, 0.4, me.palette.rgb, 2.2);
      for (let i = 0; i < 5; i += 1) {
        spawnLightning(
          startX + rand(-30, 30) * scale,
          startY + rand(-30, 30) * scale,
          target.x + rand(-35, 35) * scale,
          target.y + rand(-35, 35) * scale,
          i % 2 === 0 ? "#fff1fb" : "#ff6a96",
          0.22,
          7,
        );
      }
      damageFighter(target, 16, angle, "technique", me);
      target.voidMark = Math.max(target.voidMark || 0, 3);
      grantShield(me, 19, 3);
      if (!me.meterReady) gainMeter(me, 3);
      noteTechniqueCast(me);
      S.screenFlash = Math.max(S.screenFlash, 0.1);
      S.screenFlashRgb = me.palette.rgb;
      S.shake = Math.max(S.shake, 5);
    } else if (id === "archer") {
      if (dist < 46 * scale) return false;
      if (me.cast) return false;
      const cost = me.char.tactical.cost || 2;
      if (me.meter < cost) return false;
      const started = startIncantation(
        me,
        me.char.tactical.chant || [me.char.tactical.name],
        me.char.tactical.castTime || 0.42,
        "投影",
        () => {
          if (S.phase !== "battle" || me.dead || target.dead) return;
          fireHoundArrow(me, target);
          showSkillToast(me.char, me.char.tactical.name, "投影");
        },
      );
      if (!started) return false;
      spendMeter(me, cost);
      me.tacticCd = me.char.tactical.cooldown * rand(0.85, 1.15);
      return true;
    } else if (id === "cyrene") {
      if (dist < 60 * scale) return false;
      if (me.cast) return false;
      const cost = me.char.tactical.cost || 3;
      if (me.meter < cost) return false;
      const started = startIncantation(
        me,
        me.char.tactical.chant || [me.char.tactical.name],
        me.char.tactical.castTime || 0.5,
        "术式",
        () => {
          if (S.phase !== "battle" || me.dead) return;
          // Re-acquire at the end of the cast so the bloom lands on the target.
          const live = target && !target.dead ? target : enemyUnitsOf(me.team)[0];
          if (!live) return;
          castCyreneBloom(me, live);
          showSkillToast(me.char, me.char.tactical.name, "术式");
        },
      );
      if (!started) return false;
      spendMeter(me, cost);
      me.tacticCd = me.char.tactical.cooldown * rand(0.85, 1.15);
      return true;
    } else {
      return false;
    }

    me.tacticCd = me.char.tactical.cooldown;
    if (id === "frost") {
      bus.emit("ability:cast", {
        ability: "gojo.he",
        caster: me,
        target,
        angle: Math.atan2(target.y - me.y, target.x - me.x),
      });
    } else if (id === "blaze") {
      bus.emit("ability:cast", {
        ability: "sukuna.dismantle",
        caster: me,
        target,
        angle: Math.atan2(target.y - me.y, target.x - me.x),
      });
    }
    showSkillToast(me.char, me.char.tactical.name, "战术");
    return true;
  }

  function trySignature(me, target, dist) {
    const signature = me.char.ultimate;
    if (!signature || !signature.cost || !signature.threshold) return false;
    if (me.specialCd > 0 || me.meterReady || me.meter < signature.threshold) return false;
    if (savingForDomain(me)) return false;
    if (me.charId === "blaze" && dist < 100 * view.scale) return false;
    if (me.cast || S.incantation) return false;
    if (me.meter < signature.cost) return false;

    const started = startIncantation(
      me,
      signature.chant || [signature.name],
      signature.castTime || 0.8,
      "术式咏唱",
      () => {
        if (S.phase !== "battle" || me.dead || target.dead) return;
        fireTechniqueProjectile(me, target, me.charId === "blaze" ? "fire" : "purple");
        showSkillToast(me.char, signature.name, "术式");
      },
    );
    if (!started) return false;

    spendMeter(me, signature.cost);
    noteTechniqueCast(me);
    me.specialCd = (signature.cooldown || 9) * rand(0.85, 1.15);
    return true;
  }

  function fireTechniqueProjectile(me, target, type) {
    const scale = view.scale;
    const configs = {
      dismantle: { speed: 660, radius: 5, damage: 14, life: 1.7 },
      fire: { speed: 380, radius: 11, damage: 24, life: 2.4 },
      reversal: { speed: 700, radius: 10, damage: 16, life: 2.8 },
      purple: { speed: 300, radius: 34, damage: 30, life: 3 },
      unlimited: { speed: 300, radius: 36, damage: 38, life: 3 },
    };
    const config = configs[type];
    if (!config) return;
    const abilityByType = {
      dismantle: "sukuna.dismantle",
      fire: "sukuna.fire",
      reversal: "gojo.he",
      purple: "gojo.purple",
      unlimited: "gojo.purple",
    };
    if (abilityByType[type]) {
      bus.emit("ability:cast", { ability: abilityByType[type], caster: me, target });
    }
    const speed = config.speed * scale;
    const angle = Math.atan2(target.y - me.y, target.x - me.x);
    const startDist = me.r + (config.radius + 8) * scale;

    projectiles.push({
      x: me.x + Math.cos(angle) * startDist,
      y: me.y + Math.sin(angle) * startDist,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: config.radius * scale,
      angle,
      damage: config.damage,
      life: config.life,
      age: 0,
      trail: [],
      trailTimer: 0,
      palette: type === "purple" || type === "unlimited" ? PURPLE_PALETTE : me.palette,
      charId: me.charId,
      type,
      pierce: type === "purple" || type === "unlimited",
      buildMeter: false,
      owner: me,
    });

    me.vx -= Math.cos(angle) * 95 * scale;
    me.vy -= Math.sin(angle) * 95 * scale;
    S.shake = Math.max(S.shake, type === "purple" || type === "unlimited" ? 12 : 2.5);

    // Signature marks left by the technique itself.
    const spawnX = me.x + Math.cos(angle) * startDist;
    const spawnY = me.y + Math.sin(angle) * startDist;
    if (type === "dismantle") {
      spawnSignatureFx("blaze", spawnX, spawnY, angle, { length: 120, width: 9 });
    } else if (type === "fire") {
      spawnSignatureFx("blaze", spawnX, spawnY, angle, {
        length: 150,
        width: 22,
        rgb: "255, 122, 58",
      });
    } else if (type === "purple" || type === "unlimited") {
      spawnSignatureFx("frost", spawnX, spawnY, angle, { mode: "purple", radius: 120 });
    }

    if (type === "dismantle") {
      for (let i = 0; i < 3; i += 1) {
        spawnLightning(
          me.x + Math.cos(angle) * startDist,
          me.y + Math.sin(angle) * startDist,
          me.x + Math.cos(angle) * startDist + Math.cos(angle + rand(-0.5, 0.5)) * 80 * scale,
          me.y + Math.sin(angle) * startDist + Math.sin(angle + rand(-0.5, 0.5)) * 80 * scale,
          "#fff1df",
          0.18,
          4,
        );
      }
    } else if (type === "fire") {
      spawnRing(me.x, me.y, me.r * 0.4, me.r * 3, 0.35, "255, 120, 70", 1.4);
      for (let i = 0; i < 12; i += 1) {
        const a = angle + rand(-0.8, 0.8);
        particles.push({
          x: me.x + Math.cos(angle) * startDist,
          y: me.y + Math.sin(angle) * startDist,
          vx: Math.cos(a) * rand(35, 130) * scale,
          vy: Math.sin(a) * rand(35, 130) * scale - 25 * scale,
          life: rand(0.2, 0.5),
          maxLife: 0.5,
          size: rand(1, 2.8) * scale,
          color: rng.next() < 0.5 ? "#ffd08a" : "#ff604a",
          drag: 2.4,
          gravity: 10,
          shape: "dot",
        });
      }
    } else if (type === "reversal") {
      spawnRing(me.x, me.y, me.r * 0.4, me.r * 5.6, 0.55, "255, 94, 100", 2.6);
      spawnRing(me.x, me.y, me.r * 0.2, me.r * 3.2, 0.4, "255, 248, 236", 1.4);
      spawnBurst(me.x, me.y, { light: "#fff5e5", hot: "#ffb078", color: "#ff5e64", rgb: "255, 94, 100" }, 22, 260);
      S.screenFlash = Math.max(S.screenFlash, 0.12);
      S.screenFlashRgb = "255, 104, 108";
      S.shake = Math.max(S.shake, 7);
    } else if (type === "purple") {
      spawnRing(me.x, me.y, me.r * 0.5, me.r * 8.2, 0.75, "171, 108, 255", 3.4);
      spawnRing(me.x, me.y, me.r * 0.3, me.r * 5.4, 0.55, "255, 255, 255", 1.9);
      spawnRing(me.x, me.y, me.r * 0.2, me.r * 3.4, 0.42, "83, 15, 145", 2.2);
      spawnBurst(me.x, me.y, PURPLE_PALETTE, 34, 340);
      for (let i = 0; i < 6; i += 1) {
        const a = angle + rand(-1.1, 1.1);
        spawnLightning(
          me.x,
          me.y,
          me.x + Math.cos(a) * rand(70, 170) * scale,
          me.y + Math.sin(a) * rand(70, 170) * scale,
          i % 2 === 0 ? "#ffffff" : "#c78cff",
          0.22,
          6,
        );
      }
      S.screenFlash = Math.max(S.screenFlash, 0.24);
      S.screenFlashRgb = "203, 147, 255";
      S.darkPulse = Math.max(S.darkPulse, 0.2);
      S.shake = Math.max(S.shake, 13);
      S.hitStop = Math.max(S.hitStop, 0.04);
      for (let i = 0; i < 4; i += 1) {
        spawnLightning(
          me.x + rand(-60, 60) * scale,
          me.y + rand(-60, 60) * scale,
          me.x + Math.cos(angle) * startDist,
          me.y + Math.sin(angle) * startDist,
          i % 2 === 0 ? "#d9b5ff" : "#7bd6ff",
          0.25,
          7,
        );
      }
    } else if (type === "unlimited") {
      spawnRing(me.x, me.y, me.r * 0.5, me.r * 9, 0.8, "199, 153, 255", 3.4);
      S.screenFlash = Math.max(S.screenFlash, 0.28);
      S.screenFlashRgb = "214, 172, 255";
      S.darkPulse = Math.max(S.darkPulse, 0.35);
      S.shake = Math.max(S.shake, 17);
    }
  }

  function distancePointToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lengthSq = dx * dx + dy * dy;
    if (lengthSq <= 0.0001) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lengthSq));
    return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
  }

  function computeBankAim(me, target, speed) {
    const scale = view.scale;
    const predictedTime = Math.min(0.34, Math.hypot(target.x - me.x, target.y - me.y) / Math.max(1, speed));
    const predicted = {
      x: target.x + target.vx * predictedTime * 0.7,
      y: target.y + target.vy * predictedTime * 0.7,
    };
    let best = null;

    MIRROR_PANELS.forEach((panel) => {
      const margin = 10 * scale;
      let bankX;
      let bankY;
      let tCross;
      if (panel.axis === "x") {
        const mirrorX = 2 * panel.x - predicted.x;
        const denom = mirrorX - me.x;
        if (Math.abs(denom) < 0.01) return;
        tCross = (panel.x - me.x) / denom;
        if (tCross <= 0.04 || tCross >= 0.99) return;
        bankX = panel.x;
        bankY = me.y + (predicted.y - me.y) * tCross;
        if (bankY < panel.y + margin || bankY > panel.y + panel.h - margin) return;
      } else {
        const mirrorY = 2 * panel.y - predicted.y;
        const denom = mirrorY - me.y;
        if (Math.abs(denom) < 0.01) return;
        tCross = (panel.y - me.y) / denom;
        if (tCross <= 0.04 || tCross >= 0.99) return;
        bankX = me.x + (predicted.x - me.x) * tCross;
        bankY = panel.y;
        if (bankX < panel.x + margin || bankX > panel.x + panel.w - margin) return;
      }

      const firstLeg = Math.hypot(bankX - me.x, bankY - me.y);
      if (firstLeg < me.r + 70 * scale) return;
      const clearance = distancePointToSegment(
        predicted.x,
        predicted.y,
        me.x,
        me.y,
        bankX,
        bankY,
      );
      if (clearance < target.r + 24 * scale) return;

      const secondLeg = Math.hypot(predicted.x - bankX, predicted.y - bankY);
      const score = firstLeg + secondLeg * 1.1;
      if (!best || score < best.score) {
        best = { x: bankX, y: bankY, wall: panel.id, score };
      }
    });

    return best;
  }

  function fireReversal(me, target, options = {}) {
    if (me?.charId === "frost") {
      bus.emit("ability:cast", { ability: "gojo.he", caster: me, target });
    }
    const scale = view.scale;
    const speed = (options.speed || 700) * scale;
    let angle;
    let bounces = 0;
    let bank = null;

    if (options.aimPoint) {
      angle = Math.atan2(options.aimPoint.y - me.y, options.aimPoint.x - me.x);
      bounces = options.bounces ?? 1;
    } else if (options.intercept) {
      const targetShot = options.intercept;
      const travel = Math.min(0.22, Math.hypot(targetShot.x - me.x, targetShot.y - me.y) / speed);
      angle = Math.atan2(
        targetShot.y + targetShot.vy * travel - me.y,
        targetShot.x + targetShot.vx * travel - me.x,
      );
    } else {
      bank = computeBankAim(me, target, speed);
      angle = bank
        ? Math.atan2(bank.y - me.y, bank.x - me.x)
        : Math.atan2(target.y - me.y, target.x - me.x);
      if (bank) bounces = 1;
    }

    const startDist = me.r + 10 * scale;
    projectiles.push({
      x: me.x + Math.cos(angle) * startDist,
      y: me.y + Math.sin(angle) * startDist,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 13 * scale,
      angle,
      damage: 16,
      life: 2.8,
      age: 0,
      trail: [],
      trailTimer: 0,
      palette: HE_PALETTE,
      charId: me.charId,
      type: "reversal",
      pierce: true,
      buildMeter: false,
      bounces,
      bankWall: bank ? bank.wall : null,
      owner: me,
    });

    me.vx -= Math.cos(angle) * 55 * scale;
    me.vy -= Math.sin(angle) * 55 * scale;
    spawnRing(me.x, me.y, me.r * 0.4, me.r * 5.8, 0.55, "255, 66, 82", 2.8);
    spawnRing(me.x, me.y, me.r * 0.2, me.r * 3.4, 0.4, "255, 248, 236", 1.5);
    // 赫 shoves everything away from the caster.
    spawnSignatureFx("frost", me.x, me.y, angle, { mode: "red", radius: 74 });
    for (let i = 0; i < 4; i += 1) {
      const a = angle + rand(-0.8, 0.8);
      spawnLightning(
        me.x,
        me.y,
        me.x + Math.cos(a) * rand(55, 130) * scale,
        me.y + Math.sin(a) * rand(55, 130) * scale,
        i % 2 === 0 ? "#fff3e4" : "#ff3048",
        0.18,
        5,
      );
    }
    spawnBurst(
      me.x,
      me.y,
      { light: "#fff5e5", hot: "#ffb078", color: "#ff5e64", rgb: "255, 94, 100" },
      22,
      260,
    );
    if (bank) {
      spawnRing(bank.x, bank.y, 2, 24 * scale, 0.34, "255, 146, 114", 1.4);
    }
    S.screenFlash = Math.max(S.screenFlash, 0.12);
    S.screenFlashRgb = "255, 104, 108";
    S.shake = Math.max(S.shake, 7);
    return true;
  }

  function fireFusionPair(me, target) {
    const scale = view.scale;
    if (me?.charId === "frost") {
      bus.emit("ability:cast", { ability: "gojo.fusion", caster: me, target });
    }
    const angle = Math.atan2(target.y - me.y, target.x - me.x);
    const perp = angle + Math.PI / 2;
    const dist = Math.hypot(target.x - me.x, target.y - me.y);
    const spread = clamp(dist * 0.14, 30 * scale, 62 * scale);
    const startDist = me.r + 10 * scale;
    const startBlue = {
      x: me.x + Math.cos(angle) * startDist + Math.cos(perp) * spread,
      y: me.y + Math.sin(angle) * startDist + Math.sin(perp) * spread,
    };
    const startRed = {
      x: me.x + Math.cos(angle) * startDist - Math.cos(perp) * spread,
      y: me.y + Math.sin(angle) * startDist - Math.sin(perp) * spread,
    };
    const duration = clamp(dist / (700 * scale), 0.36, 0.64);
    const curve = clamp(dist * 0.22, 34 * scale, 92 * scale);
    const blueControl = {
      x: (startBlue.x + target.x) / 2 + Math.cos(perp) * curve,
      y: (startBlue.y + target.y) / 2 + Math.sin(perp) * curve,
    };
    const redControl = {
      x: (startRed.x + target.x) / 2 - Math.cos(perp) * curve,
      y: (startRed.y + target.y) / 2 - Math.sin(perp) * curve,
    };

    const blue = {
      x: startBlue.x,
      y: startBlue.y,
      vx: Math.cos(angle) * 300 * scale,
      vy: Math.sin(angle) * 300 * scale,
      r: 30 * scale,
      angle,
      damage: 0,
      life: duration + 2,
      age: 0,
      trail: [],
      trailTimer: 0,
      palette: CANG_PALETTE,
      charId: me.charId,
      type: "blue",
      enhanced: true,
      buildMeter: false,
      fusionPart: true,
      fusionStartX: startBlue.x,
      fusionStartY: startBlue.y,
      fusionControlX: blueControl.x,
      fusionControlY: blueControl.y,
      fusionTarget: target,
      fusionT: 0,
      fusionDuration: duration,
      fusionArrived: false,
      owner: me,
    };
    const reversal = {
      x: startRed.x,
      y: startRed.y,
      vx: Math.cos(angle) * 300 * scale,
      vy: Math.sin(angle) * 300 * scale,
      r: 10 * scale,
      angle,
      damage: 0,
      life: duration + 2,
      age: 0,
      trail: [],
      trailTimer: 0,
      palette: HE_PALETTE,
      charId: me.charId,
      type: "reversal",
      buildMeter: false,
      bounces: 0,
      fusionPart: true,
      fusionStartX: startRed.x,
      fusionStartY: startRed.y,
      fusionControlX: redControl.x,
      fusionControlY: redControl.y,
      fusionTarget: target,
      fusionT: 0,
      fusionDuration: duration,
      fusionArrived: false,
      owner: me,
    };
    blue.fusionPartner = reversal;
    reversal.fusionPartner = blue;
    projectiles.push(blue, reversal);

    spawnRing(me.x, me.y, me.r * 0.35, me.r * 4.6, 0.5, CANG_PALETTE.rgb, 2.2);
    spawnRing(me.x, me.y, me.r * 0.24, me.r * 3.6, 0.42, HE_PALETTE.rgb, 1.8);
    spawnBurst(
      me.x,
      me.y,
      { light: "#fff4ff", hot: "#ffb38e", color: "#b04dff", rgb: "176, 77, 255" },
      22,
      230,
    );
    S.screenFlash = Math.max(S.screenFlash, 0.1);
    S.screenFlashRgb = "203, 147, 255";
    S.shake = Math.max(S.shake, 4);
  }

  function spawnUnlimitedPurple(owner, target, x, y, impact = false) {
    const scale = view.scale;
    const angle = Math.atan2(target.y - owner.y, target.x - owner.x);

    if (impact) {
      const landed = damageFighter(target, 38, angle, "ultimate", owner);
      if (landed) recordStrike(owner, target, "ultimate");
    }

    spawnRing(x, y, 8 * scale, 165 * scale, 0.8, "185, 120, 255", 3.8);
    spawnRing(x, y, 8 * scale, 112 * scale, 0.68, "255, 255, 255", 2.4);
    spawnRing(x, y, 4 * scale, 74 * scale, 0.56, "142, 52, 255", 2.2);
    spawnRing(x, y, 3 * scale, 42 * scale, 0.45, "255, 178, 255", 1.6);
    triggerImpactLines("198, 137, 255", 1.1);
    spawnBurst(
      x,
      y,
      { light: "#fff6ff", hot: "#e3b6ff", color: "#a34dff", rgb: "163, 77, 255" },
      46,
      380,
    );
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * TAU + rand(-0.2, 0.2);
      spawnLightning(
        x,
        y,
        x + Math.cos(a) * rand(80, 240) * scale,
        y + Math.sin(a) * rand(80, 240) * scale,
        i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#c48cff" : "#ff9de6",
        0.24 + rand(0, 0.12),
        7,
      );
    }
    S.screenFlash = Math.max(S.screenFlash, 0.36);
    S.screenFlashRgb = "213, 164, 255";
    S.darkPulse = Math.max(S.darkPulse, 0.42);
    S.shake = Math.max(S.shake, 20);
    S.hitStop = Math.max(S.hitStop, 0.085);
    showSkillToast(owner.char, "无限制·茈", "组合");
  }

  function resolveCangHeFusion() {
    for (const blueShot of projectiles) {
      if (!blueShot.fusionPart || blueShot.type !== "blue") continue;
      const redShot = blueShot.fusionPartner;
      if (!redShot || redShot.type !== "reversal" || !projectiles.includes(redShot)) continue;
      if (!blueShot.fusionArrived || !redShot.fusionArrived) continue;
      const owner = blueShot.owner;
      const target = blueShot.fusionTarget || (owner === red ? blue : red);
      if (!target || target.dead) continue;
      projectiles = projectiles.filter((shot) => shot !== blueShot && shot !== redShot);
      spawnUnlimitedPurple(owner, target, target.x, target.y, true);
      return true;
    }
    return false;
  }

  function fireProjectile(me, target) {
    const scale = view.scale;
    const stats = me.tune || me.char.stats;
    const cangCost = me.charId === "frost" && S.mode !== "horde" ? me.char.ranged?.cost || 2 : 0;
    if (cangCost && !(S.mode === "training" && S.training.freeCast) && !spendMeter(me, cangCost)) return false;
    if (me.charId === "frost") noteTechniqueCast(me);
    const speed = (Number(stats.projectileSpeed) || 460) * scale;
    const dist = Math.hypot(target.x - me.x, target.y - me.y);
    const travel = dist / speed;
    const lead = me.charId === "volt" ? 0.56 : 0.5;
    const jitter = me.charId === "volt" ? 9 : 7;
    const aimX = target.x + target.vx * travel * lead + rand(-jitter, jitter) * scale;
    const aimY = target.y + target.vy * travel * lead + rand(-jitter, jitter) * scale;
    const angle = Math.atan2(aimY - me.y, aimX - me.x);
    const startDist = me.r + 8 * scale;
    const isFrost = me.charId === "frost";
    const shotPalette = isFrost ? CANG_PALETTE : me.palette;

    projectiles.push({
      x: me.x + Math.cos(angle) * startDist,
      y: me.y + Math.sin(angle) * startDist,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: (isFrost ? 11 : me.charId === "volt" ? 6.5 : 8) * scale,
      angle,
      damage: stats.damage,
      life: isFrost ? 3.6 : 2.6,
      age: 0,
      trail: [],
      trailTimer: 0,
      palette: shotPalette,
      charId: me.charId,
      type: me.charId === "frost" ? "blue" : me.charId === "volt" ? "volt" : "basic",
      pierce: isFrost,
      buildMeter: true,
      owner: me,
    });

    if (isFrost) {
      bus.emit("ability:cast", { ability: "gojo.cang", caster: me, target });
      // 苍 drags the space around it inward.
      spawnSignatureFx("frost", me.x + Math.cos(angle) * startDist, me.y + Math.sin(angle) * startDist, angle, {
        mode: "blue",
        radius: 88,
      });
    } else if (me.charId === "volt") {
      // Saber cuts the air with an arcing wind blade.
      spawnSignatureFx("volt", me.x + Math.cos(angle) * startDist, me.y + Math.sin(angle) * startDist, angle, {
        radius: 70,
      });
    }
    me.vx -= Math.cos(angle) * 70 * scale;
    me.vy -= Math.sin(angle) * 70 * scale;
    S.shake = Math.max(S.shake, 1.2);
    spawnRing(
      me.x + Math.cos(angle) * startDist,
      me.y + Math.sin(angle) * startDist,
      2,
      28 * scale,
      0.26,
      shotPalette.rgb,
      1.2,
    );
    for (let i = 0; i < 5; i += 1) {
      const a = angle + rand(-0.7, 0.7);
      const velocity = rand(40, 150) * scale;
      particles.push({
        x: me.x + Math.cos(angle) * startDist,
        y: me.y + Math.sin(angle) * startDist,
        vx: Math.cos(a) * velocity,
        vy: Math.sin(a) * velocity,
        life: rand(0.16, 0.34),
        maxLife: 0.34,
        size: rand(1, 2.3) * scale,
        color: rng.next() < 0.5 ? shotPalette.light : shotPalette.color,
        drag: 3,
        gravity: 0,
        shape: "dot",
      });
    }
    return true;
  }

  function fireChargedCang(me, target) {
    if (!me || !target || me.charId !== "frost" || target.dead) return;
    const scale = view.scale;
    const stats = me.tune || me.char.stats;
    const angle = Math.atan2(target.y - me.y, target.x - me.x);
    const speed = 335 * scale;
    const startDist = me.r + 50 * scale;
    noteTechniqueCast(me);
    projectiles.push({
      x: me.x + Math.cos(angle) * startDist,
      y: me.y + Math.sin(angle) * startDist,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 34 * scale,
      angle,
      damage: Math.round(stats.damage * 1.9),
      life: 4.2,
      age: 0,
      trail: [],
      trailTimer: 0,
      palette: CANG_PALETTE,
      charId: me.charId,
      type: "blue",
      enhanced: true,
      charged: true,
      pierce: true,
      buildMeter: false,
      owner: me,
    });

    me.vx -= Math.cos(angle) * 150 * scale;
    me.vy -= Math.sin(angle) * 150 * scale;
    spawnRing(me.x, me.y, me.r * 0.5, me.r * 6.2, 0.62, CANG_PALETTE.rgb, 2.8);
    spawnRing(me.x, me.y, me.r * 0.2, me.r * 3.2, 0.45, "255, 255, 255", 1.8);
    spawnBurst(me.x, me.y, CANG_PALETTE, 30, 300);
    for (let i = 0; i < 7; i += 1) {
      spawnLightning(
        me.x + rand(-30, 30) * scale,
        me.y + rand(-30, 30) * scale,
        me.x + Math.cos(angle) * rand(80, 190) * scale + rand(-40, 40) * scale,
        me.y + Math.sin(angle) * rand(80, 190) * scale + rand(-40, 40) * scale,
        i % 2 === 0 ? "#dff9ff" : CANG_PALETTE.hot,
        0.24,
        7,
      );
    }
    S.screenFlash = Math.max(S.screenFlash, 0.12);
    S.screenFlashRgb = "88, 207, 255";
    S.shake = Math.max(S.shake, 7);
    bus.emit("ability:cast", { ability: "gojo.chargedCang", caster: me, target });
    showSkillToast(me.char, "强化苍 · 蓄力", "术式");
  }

  function performSlash(me, target) {
    bus.emit("combat:swing", {
      me,
      target,
      charId: me.charId,
      angle: me.attackAngle,
    });
    const angle = me.attackAngle;
    const stats = me.tune || me.char.stats;
    const reach = me.r + target.r + stats.reach * view.scale;
    const slashRadius = reach * 1.02;
    const crit = me.critReady;
    const acheron = me.charId === "umbra";
    const archerCharged = me.charId === "archer" && !!me.projectionReady;
    const enhanced = (acheron && !!me.enhancedBasic) || archerCharged;
    me.critReady = false;
    me.enhancedBasic = false;
    if (archerCharged) {
      me.projectionReady = false;
      spawnSignatureFx("archer", me.x, me.y, angle, { kind: "circuit", radius: me.r * 2.6 });
      spawnRing(me.x, me.y, me.r * 0.4, me.r * 4.4, 0.4, "159, 216, 255", 2.2);
      S.screenFlash = Math.max(S.screenFlash, 0.08);
      S.screenFlashRgb = "159, 216, 255";
    }

    if (acheron && !enhanced) {
      restoreEnergy(me, me.char.energy?.basicRestore || 11);
    }

    slashes.push({
      x: me.x,
      y: me.y,
      angle,
      radius: slashRadius,
      life: enhanced ? 0.38 : 0.3,
      maxLife: enhanced ? 0.38 : 0.3,
      rgb: enhanced ? "255, 63, 98" : me.palette.rgb,
      color: enhanced ? "#fff1fb" : me.palette.color,
      hot: enhanced ? "#ffffff" : me.palette.hot,
      style: enhanced ? "black" : undefined,
    });

    if (enhanced) {
      addEcho(me);
      if (archerCharged) {
        // Projected twin blades: a wider arc and a second crossing slash.
        spawnRing(me.x, me.y, me.r * 0.35, me.r * 4.2, 0.4, "159, 216, 255", 2);
        spawnBurst(me.x, me.y, me.palette, 16, 250);
        slashes.push({
          x: me.x,
          y: me.y,
          angle: angle - 0.55,
          radius: slashRadius * 1.12,
          life: 0.32,
          maxLife: 0.32,
          rgb: "185, 196, 214",
          color: "#e6eefc",
          hot: "#ffffff",
        });
        S.shake = Math.max(S.shake, 4.4);
      } else {
        spawnRing(me.x, me.y, me.r * 0.4, me.r * 4.8, 0.45, "255, 63, 98", 2.4);
        spawnBurst(me.x, me.y, { light: "#fff1fb", hot: "#ff6a96", color: "#c77bff", rgb: "255, 63, 98" }, 26, 300);
        // 三途枯榷 — a long katana arc instead of a soft ring.
        pushSignatureFx({
          kind: "crescent",
          x: me.x,
          y: me.y,
          angle,
          radius: (me.r + target.r + 78 * view.scale),
          width: 10 * view.scale,
          span: Math.PI * 1.1,
          rgb: "255, 106, 150",
          maxLife: 0.32,
        });
        S.screenFlash = Math.max(S.screenFlash, 0.12);
        S.screenFlashRgb = "255, 63, 98";
        S.shake = Math.max(S.shake, 5);
      }
    }

    if (me.charId === "blaze") {
      slashes.push({
        x: me.x,
        y: me.y,
        angle: angle + 0.24,
        radius: slashRadius * 1.04,
        life: 0.34,
        maxLife: 0.34,
        rgb: "255, 42, 62",
        color: "#ff253f",
        hot: "#fff5e8",
        style: "black",
      });
    }

    for (let i = 0; i < 9; i += 1) {
      const a = angle + rand(-0.9, 0.9);
      const radius = reach * rand(0.55, 1);
      const px = me.x + Math.cos(a) * radius;
      const py = me.y + Math.sin(a) * radius;
      particles.push({
        x: px,
        y: py,
        vx: Math.cos(a) * rand(20, 100) * view.scale,
        vy: Math.sin(a) * rand(20, 100) * view.scale,
        life: rand(0.16, 0.32),
        maxLife: 0.32,
        size: rand(1, 2.4) * view.scale,
        color: rng.next() < 0.4 ? "#ffffff" : me.palette.hot,
        drag: 2.8,
        gravity: 20,
        shape: "spark",
      });
    }

    const dx = target.x - me.x;
    const dy = target.y - me.y;
    const dist = Math.hypot(dx, dy);
    const targetAngle = Math.atan2(dy, dx);
    const hitRange = reach + 11 * view.scale;
    const arc = me.charId === "archer" ? 1.3 : me.charId === "cyrene" ? 1.12 : 1.08;
    const inArc = Math.abs(angleDiff(targetAngle, angle)) < arc;

    if (dist <= hitRange && inArc) {
      const damage = stats.damage * (crit ? 1.6 : 1) * (enhanced ? 1.35 : 1);
      const landed = damageFighter(target, damage, targetAngle, "melee", me);
      spawnRing(
        target.x,
        target.y,
        target.r * 0.4,
        target.r * (enhanced ? 3.8 : 2.6),
        0.28,
        enhanced ? "255, 63, 98" : me.palette.rgb,
        enhanced ? 2.8 : 2,
      );
      // Signature mark of the attacker.
      if (me.charId === "blaze") {
        spawnSignatureFx("blaze", target.x, target.y, targetAngle, {
          length: 130,
          width: 14,
        });
        // 捌 — two crossing cuts and a burnt mark left in the ground.
        pushSignatureFx({
          kind: "cross",
          x: target.x,
          y: target.y,
          angle: targetAngle,
          length: 150 * view.scale,
          width: 12 * view.scale,
          rgb: "255, 42, 62",
          maxLife: 0.24,
        });
        spawnResidue("scorch", target.x, target.y, {
          length: 54,
          width: 10,
          life: 1.6,
        });
      } else if (me.charId === "volt") {
        spawnSignatureFx("volt", me.x, me.y, angle, { radius: 82 });
      } else if (me.charId === "umbra") {
        for (let i = 0; i < 3; i += 1) {
          spawnSignatureFx("umbra", target.x, target.y, targetAngle);
        }
      } else if (me.charId === "archer") {
        // 干将·莫邪 — the twin blades cross at the impact point.
        spawnSignatureFx("archer", target.x, target.y, targetAngle + 0.5, {
          kind: "circuit",
          radius: target.r * 1.9,
        });
        pushSignatureFx({
          kind: "cross",
          x: target.x,
          y: target.y,
          angle: targetAngle,
          length: 128 * view.scale,
          width: 11 * view.scale,
          rgb: "217, 59, 59",
          maxLife: 0.24,
        });
      } else if (me.charId === "cyrene") {
        spawnSignatureFx("cyrene", target.x, target.y, targetAngle, {
          kind: "bloom",
          radius: 64,
        });
      }
      if (crit) {
        floaters.push({
          x: target.x,
          y: target.y - target.r - 26 * view.scale,
          vy: -22 * view.scale,
          text: "暴击",
          color: "#ffffff",
          accent: me.palette.rgb,
          life: 0.7,
          maxLife: 0.7,
          size: 11 * view.scale,
        });
      }
      if (landed && S.phase === "battle" && !target.dead) {
        registerHit(me, target, damage);
        recordStrike(me, target, "melee");
        if (acheron && enhanced) gainMeter(me, 1);
        if (me.charId === "blaze") performBlazeBlackFlashStrike(me, target);
      }
    } else {
      S.shake = Math.max(S.shake, 2.2);
    }
  }

  function grantShield(fighter, amount, duration) {
    fighter.shield = Math.min(fighter.maxHp * 0.55, fighter.shield + amount);
    fighter.shieldTimer = Math.max(fighter.shieldTimer, duration);
    updateShieldHud(fighter);
  }

  /* ------------------------------------------------------------------
     Universal guard and dodge actions
     ------------------------------------------------------------------ */

  function castGuard(fighter) {
    if (!fighter || fighter.dead || S.phase !== "battle") return false;
    // Cyrene has no defensive stance — her guard slot is a close-range blast.
    if (fighter.charId === "cyrene") return castCyreneBurst(fighter);
    if ((fighter.guardCd || 0) > 0 || fighter.guardTimer > 0) return false;
    const config = fighter.char.guard;
    if (!config) return false;
    const isArcher = true;
    fighter.guardTimer = 0.95;
    fighter.guardCd = config.cooldown || 9;
    grantShield(fighter, 30, 2.4);
    const rgb = "159, 216, 255";
    spawnRing(fighter.x, fighter.y, fighter.r * 0.6, fighter.r * 3.8, 0.44, rgb, 2.4);
    spawnRing(fighter.x, fighter.y, fighter.r * 0.4, fighter.r * 2.5, 0.34, "255, 255, 255", 1.2);
    spawnBurst(fighter.x, fighter.y, fighter.palette, 12, 150);
    spawnSignatureFx("archer", fighter.x, fighter.y, 0, {
      kind: "circuit",
      radius: fighter.r * 3.2,
    });
    showSkillToast(fighter.char, config.name, "守");
    bus.emit("ability:cast", { ability: "archer.rhoaias", caster: fighter });
    return true;
  }

  /* Cyrene's 记忆冲击 — a shattering ice blast that pushes enemies away. */
  function castCyreneBurst(fighter) {
    if (!fighter || fighter.dead || S.phase !== "battle") return false;
    if ((fighter.guardCd || 0) > 0) return false;
    const config = fighter.char.guard;
    const scale = view.scale;
    const radius = 168 * scale;
    fighter.guardCd = config?.cooldown || 7;
    spawnRing(fighter.x, fighter.y, fighter.r * 0.5, radius, 0.5, "255, 179, 224", 2.8);
    spawnRing(fighter.x, fighter.y, fighter.r * 0.3, radius * 0.66, 0.4, "159, 224, 255", 1.6);
    spawnSignatureFx("cyrene", fighter.x, fighter.y, 0, { kind: "sea", radius: 190 });
    spawnBurst(fighter.x, fighter.y, fighter.palette, 18, 240);

    let hits = 0;
    for (const victim of enemyUnitsOf(fighter.team)) {
      if (!victim || victim.dead) continue;
      const dist = Math.hypot(victim.x - fighter.x, victim.y - fighter.y);
      if (dist > radius) continue;
      const angle = Math.atan2(victim.y - fighter.y, victim.x - fighter.x);
      const landed = damageFighter(victim, 24, angle, "technique", fighter);
      if (landed) {
        hits += 1;
        victim.vx += Math.cos(angle) * 240 * scale;
        victim.vy += Math.sin(angle) * 240 * scale;
      }
    }
    S.shake = Math.max(S.shake, 9);
    S.screenFlash = Math.max(S.screenFlash, 0.12);
    S.screenFlashRgb = "255, 179, 224";
    bus.emit("ability:cast", { ability: "cyrene.burst", caster: fighter });
    showSkillToast(fighter.char, config?.name || "记忆冲击", "术式");
    return hits > 0 || true;
  }

  function castDodge(fighter, dirX, dirY) {
    if (!fighter || fighter.dead || S.phase !== "battle") return false;
    if ((fighter.dodgeCd || 0) > 0) return false;
    let dx = Number(dirX) || 0;
    let dy = Number(dirY) || 0;
    let len = Math.hypot(dx, dy);
    if (len < 0.01) {
      dx = Math.cos(fighter.facing || 0);
      dy = Math.sin(fighter.facing || 0);
      len = 1;
    }
    dx /= len;
    dy /= len;
    const scale = view.scale;
    const startX = fighter.x;
    const startY = fighter.y;
    fighter.x += dx * 138 * scale;
    fighter.y += dy * 138 * scale;
    constrainFighter(fighter);
    fighter.invulnTimer = 0.3;
    fighter.dodgeCd = 1.05;
    addEchoAt(startX, startY, fighter.r, fighter);
    addEchoAt((startX + fighter.x) / 2, (startY + fighter.y) / 2, fighter.r * 0.85, fighter);
    spawnBurst(startX, startY, fighter.palette, 14, 190);
    spawnRing(fighter.x, fighter.y, fighter.r * 0.4, fighter.r * 2.8, 0.28, fighter.palette.rgb, 1.6);
    bus.emit("ability:cast", { ability: "dodge", caster: fighter, angle: Math.atan2(dy, dx) });
    return true;
  }

  function healFighter(fighter, amount) {
    if (!fighter || fighter.dead) return;
    fighter.hp = fighter.infiniteHp ? Infinity : Math.min(fighter.maxHp, fighter.hp + amount);
    updateFighterHud(fighter);
    floaters.push({
      x: fighter.x,
      y: fighter.y - fighter.r - 16 * view.scale,
      vy: -28 * view.scale,
      text: `+${amount}`,
      color: "#d8ffe8",
      accent: "101, 231, 170",
      life: 0.9,
      maxLife: 0.9,
      size: 13 * view.scale,
    });
  }

  function spawnLightning(x1, y1, x2, y2, color, life = 0.3, segments = 8) {
    const points = [{ x: x1, y: y1 }];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.hypot(dx, dy) || 1;
    const nx = -dy / length;
    const ny = dx / length;
    const maxJitter = Math.min(38 * view.scale, length * 0.16);
    for (let i = 1; i < segments; i += 1) {
      const t = i / segments;
      const jitter = rand(-maxJitter, maxJitter) * Math.sin(t * Math.PI);
      points.push({
        x: x1 + dx * t + nx * jitter,
        y: y1 + dy * t + ny * jitter,
      });
    }
    points.push({ x: x2, y: y2 });
    bolts.push({ points, life, maxLife: life, color, width: rand(1.2, 2.4) * FX_SCALE });
    if (vfx && vfx.enabled) {
      const samples = Math.min(24, points.length * 2);
      for (let i = 0; i < samples; i += 1) {
        const point = points[Math.floor((i / samples) * points.length)];
        vfx.spawn(point.x + rand(-4, 4) * view.scale, point.y + rand(-4, 4) * view.scale, {
          vx: rand(-45, 45) * view.scale,
          vy: rand(-65, 20) * view.scale,
          life: rand(0.12, 0.28),
          size: rand(1.2, 2.8) * view.scale,
          color,
          shape: "star",
        });
      }
    }
  }

  function gainMeter(fighter, amount) {
    if (!fighter || fighter.dead || S.phase !== "battle" || fighter.meterReady) return;
    const before = fighter.meter;
    fighter.meter = Math.min(fighter.meterMax, fighter.meter + amount);
    const isCursedEnergy = !!fighter.char.meter.isCursedEnergy;
    if (fighter.meter >= fighter.meterMax) {
      if (S.mode === "training") {
        updateMeterHud(fighter);
        return;
      }
      fighter.meterReady = true;
      fighter.ultDelay = isCursedEnergy ? 0.22 : 0.28;
      updateMeterHud(fighter);
      return;
    }
    const beforeDisplay = isCursedEnergy ? Math.floor(before) : Math.round(before);
    const afterDisplay = isCursedEnergy ? Math.floor(fighter.meter) : Math.round(fighter.meter);
    if (afterDisplay !== beforeDisplay) updateMeterHud(fighter);
  }

  function spendEnergy(fighter, amount) {
    if (!fighter || fighter.dead || !fighter.char.energy) return false;
    if ((fighter.energy || 0) < amount) return false;
    fighter.energy = Math.max(0, fighter.energy - amount);
    updateEnergyHud(fighter);
    return true;
  }

  function restoreEnergy(fighter, amount) {
    if (!fighter || fighter.dead || !fighter.char.energy) return;
    fighter.energy = Math.min(fighter.energyMax, (fighter.energy || 0) + amount);
    updateEnergyHud(fighter);
  }

  function spendMeter(fighter, amount) {
    if (!fighter || fighter.dead || fighter.meterReady || fighter.meter < amount) return false;
    fighter.meter = Math.max(0, fighter.meter - amount);
    fighter.meterReady = false;
    updateMeterHud(fighter);
    return true;
  }

  function registerHit(attacker, target, damage) {
    if (!attacker || !target || attacker.dead || target.dead || S.phase !== "battle") return;
    // C1: whoever gets hit becomes the team's mark.
    if (attacker.team && target.team && attacker.team !== target.team) {
      setTeamFocus(attacker.team, target);
    }
    const character = attacker.char;

    if (character.id === "volt") {
      attacker.shotCount += 1;
      if (attacker.shotCount % 3 === 0) {
        const angle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
        for (let i = 0; i < 3; i += 1) {
          slashes.push({
            x: target.x,
            y: target.y,
            angle: angle + (i - 1) * 0.42,
            radius: target.r * (2.8 + i * 0.7),
            life: 0.26 + i * 0.03,
            maxLife: 0.32,
            rgb: i % 2 === 0 ? "255, 224, 138" : "111, 155, 255",
            color: i % 2 === 0 ? "#fff6d1" : "#dbe8ff",
            hot: "#ffffff",
          });
        }
        spawnRing(target.x, target.y, target.r * 0.3, target.r * 4.2, 0.34, "255, 224, 138", 2);
        spawnBurst(
          target.x,
          target.y,
          { light: "#fffdf3", hot: "#ffe08a", color: "#6f9bff", rgb: "111, 155, 255" },
          16,
          220,
        );
        bus.emit("ability:cast", { ability: "saber.wind", target, angle });
        // The wind blade leaves an arcing trail behind it.
        for (let i = 0; i < 2; i += 1) {
          spawnSignatureFx("volt", target.x, target.y, angle + (i - 0.5) * 0.4, {
            radius: 74 + i * 16,
            span: 1.9,
          });
        }
        // A crescent sweep reads the swing direction far better than a ring.
        pushSignatureFx({
          kind: "crescent",
          x: target.x,
          y: target.y,
          angle,
          radius: 92 * view.scale,
          width: 10 * view.scale,
          span: Math.PI * 1.05,
          rgb: "255, 224, 138",
          maxLife: 0.3,
        });
        damageFighter(target, 8, angle, "technique", attacker);
        if (target.dead || S.phase !== "battle") return;
        S.shake = Math.max(S.shake, 4);
      }
    }

    gainMeter(attacker, character.meter.gain == null ? 1 : character.meter.gain);
  }

  /* ------------------------------------------------------------------
     Ultimate clash — both sides committing an ultimate within a heartbeat
     becomes a short standoff instead of two separate flashes.
     ------------------------------------------------------------------ */

  function noteUltimateCast(fighter) {
    if (!fighter) return;
    const now = S.elapsed;
    const previous = S.lastUltimate;
    S.lastUltimate = { team: fighter.team, at: now, fighter };
    if (!previous || previous.team === fighter.team) return;
    if (now - previous.at > 0.55) return;
    if (S.ultClash) return;
    if (!previous.fighter || previous.fighter.dead || previous.fighter.team === fighter.team) return;
    startUltimateClash(previous.fighter, fighter);
  }

  function startUltimateClash(a, b) {
    S.ultClash = { a, b, timer: 1.6, max: 1.6, resolved: false, winner: null };
    S.slowmo = Math.max(S.slowmo, 0.55);
    S.slowmoScale = 0.34;
    S.hitStop = Math.max(S.hitStop, 0.14);
    S.hitStopPeak = Math.max(S.hitStopPeak, S.hitStop);
    S.darkPulse = Math.max(S.darkPulse, 0.5);
    triggerImpactFrame("255, 240, 220", 1);
    showCallout("终结对撞", "ULTIMATE CLASH", true);
    bus.emit("ability:cast", { ability: "ultimate.clash", caster: a, target: b });
  }

  function updateUltimateClash(dt) {
    const clash = S.ultClash;
    if (!clash) return;
    clash.timer -= dt;
    const a = clash.a;
    const b = clash.b;
    if (!a || !b || (a.dead && b.dead)) {
      S.ultClash = null;
      return;
    }
    if (!clash.resolved && clash.timer > 0 && a && b && !a.dead && !b.dead) {
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      if (rng.next() < 0.5) {
        spawnLightning(
          mx + rand(-46, 46) * view.scale,
          my + rand(-46, 46) * view.scale,
          mx + rand(-46, 46) * view.scale,
          my + rand(-46, 46) * view.scale,
          rng.next() < 0.5 ? "#ffffff" : a.palette.hot,
          0.16,
          6,
        );
        S.shake = Math.max(S.shake, 5);
      }
    }
    if (!clash.resolved && clash.timer <= 0) {
      clash.resolved = true;
      resolveUltimateClash(clash);
    }
    if (clash.timer < -1.1) S.ultClash = null;
  }

  function resolveUltimateClash(clash) {
    const a = clash.a;
    const b = clash.b;
    if (!a || !b) return;
    const score = (fighter) => {
      if (!fighter || fighter.dead) return -1;
      const hp = fighter.hp / Math.max(1, fighter.maxHp);
      const shield = (fighter.shield || 0) / Math.max(1, fighter.maxHp);
      return hp * 0.62 + shield * 0.18 + (fighter.meterReady ? 0.12 : 0) + rng.next() * 0.16;
    };
    const winner = score(a) >= score(b) ? a : b;
    const loser = winner === a ? b : a;
    clash.winner = winner;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;

    triggerImpactFrame(winner.palette.rgb, 1);
    triggerImpactLines(winner.palette.rgb, 1.6);
    S.screenFlash = Math.max(S.screenFlash, 0.5);
    S.screenFlashRgb = winner.palette.rgb;
    S.shake = Math.max(S.shake, 24);
    spawnRing(mx, my, 10 * view.scale, 420 * view.scale, 0.8, winner.palette.rgb, 3.4);
    spawnRing(mx, my, 6 * view.scale, 240 * view.scale, 0.55, "255, 255, 255", 2.4);
    pushSignatureFx({
      kind: "starburst",
      x: mx,
      y: my,
      radius: 280 * view.scale,
      width: 10 * view.scale,
      rays: 20,
      rgb: winner.palette.rgb,
      maxLife: 0.5,
    });

    if (!loser.dead) {
      const angle = Math.atan2(loser.y - my, loser.x - mx);
      loser.stunTimer = Math.max(loser.stunTimer || 0, 0.7);
      loser.stunStyle = "shock";
      damageFighter(loser, 18, angle, "chain", winner);
    }
    if (!winner.dead) grantShield(winner, 22, 4);
    showSkillToast(winner.char, "对撞胜利", "终结");
  }

  function drawUltimateClash(t) {
    const clash = S.ultClash;
    if (!clash || !clash.a || !clash.b) return;
    const a = clash.a;
    const b = clash.b;
    if (a.dead || b.dead) return;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const progress = 1 - Math.max(0, clash.timer) / clash.max;
    const power = clash.resolved ? 1.25 : 0.35 + progress * 0.75;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    for (const from of [a, b]) {
      const pal = from.palette;
      const grad = ctx.createLinearGradient(from.x, from.y, mx, my);
      grad.addColorStop(0, `rgba(${pal.rgb}, 0)`);
      grad.addColorStop(1, `rgba(${pal.rgb}, ${0.7 * Math.min(1, power)})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = (5 + 11 * Math.min(1, power)) * view.scale;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(mx, my);
      ctx.stroke();
    }
    const coreR = (36 + 62 * Math.min(1.3, power)) * view.scale;
    const core = ctx.createRadialGradient(mx, my, 0, mx, my, coreR);
    core.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    core.addColorStop(0.42, `rgba(255, 232, 200, ${0.55 * Math.min(1, power)})`);
    core.addColorStop(1, "rgba(255, 180, 120, 0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(mx, my, coreR, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawDomainTugBar() {
    const clash = S.domainClash;
    if (!clash || !S.domain || !S.domain2) return;
    const barW = Math.min(view.w * 0.44, 420);
    const barH = 7;
    const x = (view.w - barW) / 2;
    const y = view.h * 0.09;
    const mid = x + barW / 2;
    const push = clamp(clash.push || 0, -1, 1);
    ctx.save();
    ctx.fillStyle = "rgba(6, 10, 20, 0.74)";
    roundRectPath(ctx, x - 3, y - 3, barW + 6, barH + 6, 6);
    ctx.fill();
    ctx.fillStyle = `rgba(${S.domain2.palette.rgb}, 0.62)`;
    ctx.fillRect(x, y, barW / 2, barH);
    ctx.fillStyle = `rgba(${S.domain.palette.rgb}, 0.62)`;
    ctx.fillRect(mid, y, barW / 2, barH);
    const markerX = mid + (barW / 2) * push;
    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    ctx.fillRect(markerX - 1.5, y - 4, 3, barH + 8);
    ctx.restore();
  }

  /* ------------------------------------------------------------------
     Domain tug of war — overlapping domains fight for ground instead of
     simply coexisting. The losing domain shatters.
     ------------------------------------------------------------------ */

  function bumpDomainClash(domain, amount) {
    const clash = S.domainClash;
    const primary = S.domain;
    if (!clash || !primary || !domain) return;
    if (domain !== S.domain && domain !== S.domain2) return;
    const sign = primary.owner === domain.owner ? 1 : -1;
    clash.push = clamp((clash.push || 0) + sign * amount, -1.3, 1.3);
  }

  function resolveDomainClash() {
    const clash = S.domainClash;
    if (!clash || !S.domain || !S.domain2) return;
    const push = clash.push || 0;
    if (Math.abs(push) < 1) return;
    const winner = push > 0 ? S.domain : S.domain2;
    const loser = push > 0 ? S.domain2 : S.domain;
    const owner = loser.owner === "red" ? red : blue;
    const winnerOwner = winner.owner === "red" ? red : blue;
    const cx = camera.x;
    const cy = camera.y;

    if (S.domain === loser) S.domain = null;
    else S.domain2 = null;
    if (!S.domain && S.domain2) {
      S.domain = S.domain2;
      S.domain2 = null;
    }
    S.domainClash = null;

    triggerImpactFrame(winner.palette.rgb, 1);
    triggerImpactLines(winner.palette.rgb, 1.5);
    S.screenFlash = Math.max(S.screenFlash, 0.42);
    S.screenFlashRgb = winner.palette.rgb;
    S.shake = Math.max(S.shake, 22);
    S.hitStop = Math.max(S.hitStop, 0.1);
    S.hitStopPeak = Math.max(S.hitStopPeak, S.hitStop);
    spawnRing(cx, cy, 20, Math.max(view.w, view.h) * 0.55, 0.9, winner.palette.rgb, 3.2);
    pushSignatureFx({
      kind: "starburst",
      x: cx,
      y: cy,
      radius: Math.max(view.w, view.h) * 0.32,
      width: 9 * view.scale,
      rays: 18,
      rgb: winner.palette.rgb,
      maxLife: 0.55,
    });
    if (owner && !owner.dead) {
      damageFighter(owner, 26, 0, "domain", winnerOwner);
      owner.stunTimer = Math.max(owner.stunTimer || 0, 0.5);
    }
    if (winnerOwner) showSkillToast(winnerOwner.char, "领域压制", "领域");
    refreshStatus();
  }

  function castUltimate(attacker, target, mode) {
    if (!attacker || !target || attacker.dead || target.dead || S.phase !== "battle") return;
    if (S.hollow.active || isVoidLocked(attacker)) return;
    if (!attacker.meterReady) return;
    const character = attacker.char;
    noteUltimateCast(attacker);
    markTeamUltimate(attacker.team);
    // "ultimate" forces the damaging ultimate even when the character also owns
    // a domain; "domain" forces the domain. Undefined keeps the AI behaviour.
    const wantsDomain = !!character.domain && mode !== "ultimate";
    if (wantsDomain && teamHasDomain(attacker.team)) return;

    if (wantsDomain) {
      if (attacker.cast || S.incantation) return;
      S.pendingDomainClash =
        target &&
        !target.dead &&
        target.char.domain &&
        target.domainCd <= 0 &&
        !target.cast &&
        !teamHasDomain(target.team) &&
        (target.meterReady || target.meter >= target.meterMax)
          ? target
          : null;
      const started = startIncantation(
        attacker,
        character.domain.chant || ["领域展开", character.domain.name],
        character.domain.castTime || 1.05,
        "领域咏唱",
        () => {
          // The domain is camera-centred, so a dead target must not cancel it —
          // in 3v3 the chant target is routinely focused down mid-cast.
          if (S.phase !== "battle" || attacker.dead) return;
          if (teamHasDomain(attacker.team)) return;
          const live = target && !target.dead ? target : aiPickTarget(attacker) || nearestEnemy(attacker);
          showSkillToast(character, character.domain.name, "领域");
          castDomain(attacker, live || attacker, character.domain);
        },
      );
      if (!started) {
        S.pendingDomainClash = null;
        return;
      }
      attacker.meter = 0;
      attacker.meterReady = false;
      attacker.ultDelay = 0;
      updateMeterHud(attacker);
      return;
    }

    // Archer and Cyrene have a spoken ultimate, so their cast is choreographed
    // like a domain instead of firing instantly.
    const ultChant = character.ultimate.chant;
    const ultCastTime = character.ultimate.castTime || 0;
    const needsUltChant =
      !!ultChant &&
      ultCastTime > 0 &&
      (character.id === "archer" || character.id === "cyrene");

    if (needsUltChant) {
      if (attacker.cast || S.incantation) return;
      const started = startIncantation(
        attacker,
        ultChant,
        ultCastTime,
        "终结咏唱",
        () => {
          if (S.phase !== "battle" || attacker.dead) return;
          finishUltimateCast(attacker, target, character);
        },
      );
      if (!started) return;
      attacker.meter = 0;
      attacker.meterReady = false;
      attacker.ultDelay = 0;
      updateMeterHud(attacker);
      return;
    }

    attacker.meter = 0;
    attacker.meterReady = false;
    attacker.ultDelay = 0;
    updateMeterHud(attacker);
    finishUltimateCast(attacker, target, character);
  }

  function finishUltimateCast(attacker, target, character) {
    S.hitStop = Math.max(S.hitStop, 0.05);
    // Re-acquire if the chant target died while the ultimate was being spoken.
    const live = target && !target.dead ? target : aiPickTarget(attacker) || nearestEnemy(attacker) || attacker;
    if (character.id !== "umbra") {
      showSkillToast(character, character.ultimate.name, "终结");
    }
    triggerImpactLines(attacker.palette.rgb, 0.85);
    if (character.id === "archer") castCaladbolg(attacker, live);
    else if (character.id === "volt") castExcalibur(attacker, live);
    else if (character.id === "umbra") castAcheronUltimate(attacker, live);
    else if (character.id === "cyrene") castCyreneUltimate(attacker, live);
    // 宿傩 / 五条悟 share the "signature" projectile path (竈·開 / 茈). Missing
    // these branches spent the meter for a silent no-op.
    else if (character.id === "blaze") fireTechniqueProjectile(attacker, live, "fire");
    else if (character.id === "frost") fireTechniqueProjectile(attacker, live, "purple");
  }

  function activeDomains() {
    return [S.domain, S.domain2].filter(Boolean);
  }

  function teamHasDomain(team) {
    return activeDomains().some((d) => d.owner === team);
  }

  function clearDomains() {
    S.domain = null;
    S.domain2 = null;
    S.domainClash = null;
    S.pendingDomainClash = null;
  }

  function castDomain(attacker, target, domain) {
    if (!domain) return;
    bus.emit("ability:cast", {
      ability: "domain.open",
      caster: attacker,
      target,
      scale: view.scale,
    });
    const voiceDuration = domain.type === "shrine" ? 5.85 : domain.type === "void" ? 5 : 0;    const duration = Math.max(domain.duration || 4.8, voiceDuration);
    const type = domain.type || "void";
    const domainBehavior = attacker.char.domain || {};
    const intensity = domainBehavior.intensity || (type === "shrine" ? 1.45 : 1);
    const palette = attacker.palette;
    const cx = camera.x;
    const cy = camera.y;
    const horde = S.mode === "horde";

    const d = {
      owner: attacker.team,
      type,
      name: domain.name,
      palette,
      timer: duration,
      maxTimer: duration,
      tickTimer: 0.35,
      interval: type === "shrine" ? domainBehavior.interval || 0.3 : domainBehavior.interval || 0.65,
      intensity,
      tickCount: 0,
      horde,
      clash: false,
    };

    // Domain clash: allow the opposing fighter to expand their own domain on top.
    const opposing = S.domain && S.domain.owner !== attacker.team ? S.domain : null;
    const isClash = !horde && !!opposing && !S.domain2;
    if (isClash) {
      d.clash = true;
      S.domain.clash = true;
    }

    if (!S.domain) {
      S.domain = d;
    } else if (horde && S.domain.owner === attacker.team) {
      S.domain = d;
    } else if (!S.domain2 && S.domain.owner !== attacker.team) {
      S.domain2 = d;
      S.domainClash = { timer: 2.4, max: 2.4, push: 0 };
    } else {
      S.pendingDomainClash = null;
      return;
    }

    attacker.domainUsed = true;
    attacker.techniqueCount = 0;
    attacker.forceDomain = false;
    attacker.domainCd = 14;
    S.shake = Math.max(S.shake, isClash ? 30 : type === "shrine" || type === "ubw" ? 20 : 14);
    S.screenFlash = Math.max(S.screenFlash, isClash ? 0.34 : type === "shrine" || type === "ubw" ? 0.26 : 0.16);
    S.screenFlashRgb = type === "ubw" ? "255, 176, 96" : palette.rgb;
    S.darkPulse = Math.max(S.darkPulse, isClash ? 0.6 : type === "shrine" ? 0.54 : type === "ubw" ? 0.4 : 0.24);
    triggerImpactLines(type === "ubw" ? "255, 190, 120" : palette.rgb, isClash ? 1.6 : type === "shrine" ? 1.35 : 0.9);
    triggerImpactFrame(type === "ubw" ? "255, 200, 140" : palette.rgb, isClash ? 0.85 : 0.7);

    if (type === "void" && !horde && target) {
      target.stunTimer = Math.max(target.stunTimer, 1.5);
      target.stunStyle = "void";
      target.slowTimer = 2.6;
      target.slowFactor = 0.55;
    }

    spawnRing(cx, cy, 20, Math.max(view.w, view.h) * 0.4, 0.9, palette.rgb, 2.2);
    spawnRing(attacker.x, attacker.y, attacker.r * 0.5, attacker.r * 4.5, 0.65, "255, 255, 255", 1.4);
    spawnBurst(attacker.x, attacker.y, palette, 30, 260);

    if (type === "shrine") {
      for (let i = 0; i < 12; i += 1) {
        spawnLightning(
          cx + rand(-view.w * 0.5, view.w * 0.5),
          cy + rand(-view.h * 0.36, view.h * 0.36),
          (target ? target.x : cx) + rand(-50, 50) * view.scale,
          target ? target.y : cy,
          i % 3 === 0 ? "#fff3e1" : "#ff435d",
          0.42,
          10,
        );
      }
    } else if (type === "ubw") {
      // The sword hill answers: a ring of projected blades erupts around the caster.
      const scale = view.scale;
      for (let i = 0; i < 14; i += 1) {
        const a = (i / 14) * TAU + rand(-0.12, 0.12);
        const dist = rand(90, 300) * scale;
        spawnSignatureFx("archer", attacker.x + Math.cos(a) * dist, attacker.y + Math.sin(a) * dist, a, {
          kind: "blade",
          radius: rand(30, 54),
        });
      }
      for (let i = 0; i < 22; i += 1) {
        const a = rand(0, TAU);
        const dist = rand(60, 280) * scale;
        particles.push({
          x: cx + Math.cos(a) * dist,
          y: cy + Math.sin(a) * dist,
          vx: Math.cos(a) * rand(10, 46) * scale,
          vy: rand(-70, -20) * scale,
          life: rand(0.5, 1.1),
          maxLife: 1.1,
          size: rand(0.9, 2.2) * scale,
          color: rng.next() < 0.5 ? "#ffd9a8" : "#ff8a5a",
          drag: 1.1,
          gravity: 18,
          shape: "spark",
        });
      }
    } else {
      for (let i = 0; i < 18; i += 1) {
        const angle = rand(0, TAU);
        const distance = rand(60, 170) * view.scale;
        particles.push({
          x: cx + Math.cos(angle) * distance,
          y: cy + Math.sin(angle) * distance,
          vx: Math.cos(angle) * rand(8, 40) * view.scale,
          vy: Math.sin(angle) * rand(8, 40) * view.scale,
          life: rand(0.5, 0.9),
          maxLife: 0.9,
          size: rand(0.8, 2) * view.scale,
          color: rng.next() < 0.5 ? "#ffffff" : palette.light,
          drag: 1.2,
          gravity: 0,
          shape: "dot",
        });
      }
    }

    if (isClash) {
      showCallout("领域对抗", "DOMAIN CLASH", true);
      showSkillToast(attacker.char, `${attacker.char.domain.name} · 领域对抗`, "领域");
      S.hitStop = Math.max(S.hitStop, 0.07);
    } else {
      showSkillToast(attacker.char, domain.name, "领域");
    }

    // If the opponent also had a domain ready when this chant began, they slam
    // their own domain down at the same instant, producing a clash.
    const pending = S.pendingDomainClash;
    S.pendingDomainClash = null;
    if (
      pending &&
      pending === target &&
      pending !== attacker &&
      !pending.dead &&
      pending.char.domain &&
      !S.domain2 &&
      pending.domainCd <= 0 &&
      !teamHasDomain(pending.team)
    ) {
      pending.meter = 0;
      pending.meterReady = false;
      updateMeterHud(pending);
      castDomain(pending, attacker, pending.char.domain);
    }

    refreshStatus();
  }

  function updateDomain(dt) {
    // Backwards-compatible wrapper; real logic below.
    updateDomains(dt);
  }

  function updateDomains(dt) {
    if (S.domainClash) {
      S.domainClash.timer = Math.max(0, S.domainClash.timer - dt);
    }
    if (S.domain) updateOneDomain(S.domain, "domain", dt);
    if (S.domain2) updateOneDomain(S.domain2, "domain2", dt);
    // If the primary expired but the secondary is still going, promote it.
    if (!S.domain && S.domain2) {
      S.domain = S.domain2;
      S.domain2 = null;
    }
    if (!S.domain && !S.domain2) S.domainClash = null;
    else if (S.domainClash) resolveDomainClash();
  }

  function getVoidLockedFighter() {
    if (!S.domain || S.domain.type !== "void" || S.domain2 || S.domain.horde || S.domain.clash) return null;
    if (S.domain.maxTimer - S.domain.timer < 1) return null;
    return S.domain.owner === "red" ? blue : red;
  }

  function isVoidLocked(fighter) {
    return !!fighter && fighter === getVoidLockedFighter();
  }

  function tryVoidMahoragaCut(domain, owner, target) {
    if (!target || target.dead || target.charId !== "blaze") return false;
    if (S.sukunaSummoned || S.voidMahoragaAttempted) return false;
    S.voidMahoragaAttempted = true;
    if (rng.next() >= 0.2) return false;

    const summon = summonMahoraga(target);
    if (!summon) return false;

    const scale = view.scale;
    showCallout("魔虚罗", "适应 · 斩裂无量空处", true);
    showSkillToast(summon.char, "世界斩 · 斩裂领域", "式神");
    triggerImpactLines("255, 214, 128", 1.5);
    S.screenFlash = Math.max(S.screenFlash, 0.4);
    S.screenFlashRgb = "255, 220, 145";
    S.darkPulse = Math.max(S.darkPulse, 0.55);
    S.shake = Math.max(S.shake, 30);
    S.hitStop = Math.max(S.hitStop, 0.12);
    for (let i = 0; i < 7; i += 1) {
      slashes.push({
        x: camera.x + rand(-view.w * 0.3, view.w * 0.3),
        y: camera.y + rand(-view.h * 0.28, view.h * 0.28),
        angle: rand(0, TAU),
        radius: rand(260, 560) * scale,
        life: 0.32 + i * 0.03,
        maxLife: 0.42,
        rgb: "255, 214, 128",
        color: i % 2 === 0 ? "#fff3da" : "#ffbf5c",
        hot: "#ffffff",
        style: "black",
      });
    }
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * TAU;
      spawnLightning(
        camera.x,
        camera.y,
        camera.x + Math.cos(a) * rand(220, 620) * scale,
        camera.y + Math.sin(a) * rand(220, 620) * scale,
        i % 2 === 0 ? "#fff8e8" : "#ffd27a",
        0.36,
        12,
      );
    }
    endDomain();
    refreshStatus();
    return true;
  }

  function updateOneDomain(domain, slot, dt) {
    if (S.phase !== "battle") return;
    const owner = domain.owner === "red" ? red : blue;
    if (!owner || owner.dead) {
      endDomainSlot(slot);
      return;
    }

    if (!domain.horde) {
      const enemies = owner ? enemyUnitsOf(owner.team) : [];
      if (!owner || !enemies.length) {
        endDomainSlot(slot);
        return;
      }
    } else if (!owner) {
      endDomainSlot(slot);
      return;
    }

    domain.timer -= dt;

    if (
      domain === S.domain &&
      domain.type === "void" &&
      !domain.horde &&
      !S.domain2 &&
      !domain.clash &&
      domain.maxTimer - domain.timer >= 1 &&
      !domain.lockAnnounced
    ) {
      domain.lockAnnounced = true;
      const locked = domain.owner === "red" ? blue : red;
      // A domain evocation that has already started is not interruptible by
      // Infinite Void; let it finish and resolve as a domain clash.
      const castingDomain =
        S.incantation &&
        S.incantation.fighter === locked &&
        S.incantation.tag === "领域咏唱";
      if (S.incantation && S.incantation.fighter === locked && !castingDomain) {
        cancelIncantation();
      }
      refreshStatus();
    }

    if (
      domain === S.domain &&
      domain.type === "void" &&
      !domain.horde &&
      !S.domain2 &&
      !domain.clash &&
      domain.maxTimer - domain.timer >= 1 &&
      !domain.mahoragaRolled
    ) {
      domain.mahoragaRolled = true;
      const opponent = domain.owner === "red" ? blue : red;
      tryVoidMahoragaCut(domain, owner, opponent);
      if (!S.domain) return;
    }

    domain.tickTimer -= dt;
    if (domain.tickTimer <= 0) {
      domain.tickTimer += domain.interval;
      domain.tickCount += 1;
      if (domain.horde) {
        castHordeDomainTick(domain, owner);
      } else {
        const enemies = owner ? enemyUnitsOf(owner.team) : [];
        for (const target of enemies) {
          if (S.phase !== "battle" || !target || target.dead) continue;
          castDomainTick(domain, owner, target);
        }
      }
    }
    if (domain.timer <= 0) endDomainSlot(slot);
  }

  function endDomainSlot(slot) {
    if (slot === "domain") {
      S.domain = S.domain2;
      S.domain2 = null;
    } else {
      S.domain2 = null;
    }
    if (!S.domain && !S.domain2) S.domainClash = null;
    if (S.phase === "battle") refreshStatus();
  }

  function castHordeDomainTick(domain, owner) {
    const scale = view.scale;
    const cx = owner ? owner.x : camera.x;
    const cy = owner ? owner.y : camera.y;
    const radius = 230 * scale;
    const targets = [];
    for (const mob of S.horde.mobs) {
      if (mob.dead) continue;
      if (Math.hypot(mob.x - cx, mob.y - cy) <= radius + mob.r) targets.push(mob);
    }

    if (domain.type === "shrine") {
      for (const mob of targets) {
        const angle = Math.atan2(mob.y - cy, mob.x - cx);
        damageHordeMob(mob, 6, angle, "domain", owner);
        slashes.push({
          x: mob.x + rand(-24, 24) * scale,
          y: mob.y + rand(-20, 20) * scale,
          angle: rand(0, TAU),
          radius: rand(56, 120) * scale * (domain.intensity || 1.45),
          life: 0.26,
          maxLife: 0.32,
          rgb: domain.palette.rgb,
          color: "#ff3153",
          hot: "#fff0dd",
          style: "black",
        });
      }
      S.shake = Math.max(S.shake, 7);
      S.screenFlash = Math.max(S.screenFlash, 0.05);
      S.screenFlashRgb = "255, 51, 76";
    } else {
      for (const mob of targets) {
        mob.slowTimer = Math.max(mob.slowTimer, 1.8);
        mob.slowFactor = 0.55;
        mob.stunStyle = "void";
        damageHordeMob(mob, 4, Math.atan2(mob.y - cy, mob.x - cx), "domain", owner);
        spawnRing(mob.x, mob.y, mob.r * 0.3, mob.r * 4.2, 0.42, domain.palette.rgb, 1.3);
      }
    }
  }

  function maybeStartHollow() {
    if ((S.mode !== "battle" && S.mode !== "pve") || S.phase !== "battle") return;
    if (!red || !blue || red.dead || blue.dead) return;
    if (S.hollow.active || S.hollow.done) return;
    const gojo = red.charId === "frost" ? red : blue.charId === "frost" ? blue : null;
    if (!gojo) return;
    if (gojo.hp / Math.max(1, gojo.maxHp) >= 0.5) return;
    const foe = gojo === red ? blue : red;
    startHollowSequence(gojo, foe);
  }

  function startHollowSequence(gojo, sukuna) {
    S.hollow.active = true;
    S.hollow.done = false;
    S.hollow.phase = "chant";
    S.hollow.timer = 0;
    S.hollow.gojo = gojo;
    S.hollow.foe = sukuna;
    const scale = view.scale;
    const angle = Math.atan2(sukuna.y - gojo.y, sukuna.x - gojo.x);
    S.hollow.cang = {
      x: gojo.x + Math.cos(angle) * (gojo.r + 38 * scale),
      y: gojo.y + Math.sin(angle) * (gojo.r + 38 * scale),
      vx: Math.cos(angle) * 145 * scale,
      vy: Math.sin(angle) * 145 * scale,
      r: 34 * scale,
      life: 7,
      age: 0,
      trail: [],
      dir: angle,
    };
    S.hollow.cangTrail = [];
    S.hollow.blueX = S.hollow.cang.x;
    S.hollow.blueY = S.hollow.cang.y;
    S.hollow.blueR = S.hollow.cang.r;
    S.hollow.redOrb = null;
    S.hollow.pierce = null;
    S.hollow.pierceCd = 0.55;
    S.hollow.pullStrength = 0;
    gojo.hp = Math.max(gojo.hp, 1);
    gojo.facing = angle;
    cancelIncantation();

    triggerImpactLines("88, 207, 255", 1.25);
    S.screenFlash = Math.max(S.screenFlash, 0.16);
    S.screenFlashRgb = "88, 207, 255";
    S.shake = Math.max(S.shake, 14);
    S.darkPulse = Math.max(S.darkPulse, 0.16);
    spawnRing(S.hollow.cang.x, S.hollow.cang.y, 10 * scale, 220 * scale, 0.9, "88, 207, 255", 3.2);
    spawnBurst(S.hollow.cang.x, S.hollow.cang.y, CANG_PALETTE, 28, 300);

    startIncantation(gojo, ["位相", "黄昏", "智慧之瞳"], 1.35, "虚式", () => {
      if (S.hollow.active && S.hollow.phase === "chant") beginHollowPillarChant();
    });
  }

  function beginHollowPillarChant() {
    const gojo = S.hollow.gojo;
    if (!S.hollow.active || S.hollow.phase !== "chant" || !gojo) return;
    S.hollow.phase = "pillarChant";
    S.hollow.timer = 0;
    startIncantation(gojo, ["位相", "菠萝蜜", "光之柱"], 0.9, "虚式", () => {
      if (S.hollow.active && S.hollow.phase === "pillarChant") beginHollowPillar();
    });
  }

  function beginHollowPillar() {
    const gojo = S.hollow.gojo;
    if (!S.hollow.active || S.hollow.phase !== "pillarChant" || !gojo) return;
    S.hollow.phase = "pillar";
    S.hollow.timer = 0;
    const cang = S.hollow.cang;
    const angle = Math.atan2((cang ? cang.y : S.hollow.blueY) - gojo.y, (cang ? cang.x : S.hollow.blueX) - gojo.x);
    const fromX = gojo.x + Math.cos(angle) * (gojo.r + 32 * view.scale);
    const fromY = gojo.y + Math.sin(angle) * (gojo.r + 32 * view.scale);
    S.hollow.redOrb = {
      fromX,
      fromY,
      x: fromX,
      y: fromY,
      progress: 0,
      duration: 1.05,
    };
    S.screenFlash = Math.max(S.screenFlash, 0.16);
    S.screenFlashRgb = "255, 70, 90";
    S.shake = Math.max(S.shake, 12);
    triggerImpactLines("255, 70, 90", 1.05);
    spawnRing(gojo.x, gojo.y, gojo.r * 0.4, gojo.r * 6.5, 0.8, "255, 60, 80", 2.8);
    spawnBurst(gojo.x, gojo.y, HE_PALETTE, 24, 280);
  }

  function detonateHollow() {
    const gojo = S.hollow.gojo;
    const foe = S.hollow.foe;
    if (!S.hollow.active || !gojo) return;
    S.hollow.phase = "detonate";
    S.hollow.timer = 0;
    S.hollow.redOrb = null;
    S.hollow.pierce = null;
    hideCallout();
    S.calloutLife = 0;
    const cang = S.hollow.cang;
    const x = cang ? cang.x : S.hollow.blueX;
    const y = cang ? cang.y : S.hollow.blueY;
    S.hollow.blueX = x;
    S.hollow.blueY = y;
    S.hollow.cang = null;
    const scale = view.scale;

    showSkillToast(gojo.char, "无限制·茈", "虚式");
    S.screenFlash = 1;
    S.screenFlashRgb = "226, 185, 255";
    S.darkPulse = 0.96;
    S.shake = 46;
    S.hitStop = 0.24;
    triggerImpactLines("220, 160, 255", 1.8);

    spawnRing(x, y, 20 * scale, Math.max(view.w, view.h) * 0.7, 1.2, "214, 170, 255", 5);
    spawnRing(x, y, 14 * scale, Math.max(view.w, view.h) * 0.42, 0.9, "255, 255, 255", 3.4);
    spawnRing(x, y, 10 * scale, 360 * scale, 0.8, "142, 52, 255", 3.4);
    spawnBurst(x, y, PURPLE_PALETTE, 70, 520);
    for (let i = 0; i < 22; i += 1) {
      const a = (i / 22) * TAU + rand(-0.12, 0.12);
      spawnLightning(
        x,
        y,
        x + Math.cos(a) * rand(260, 620) * scale,
        y + Math.sin(a) * rand(260, 620) * scale,
        i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#d8a6ff" : "#9b3dff",
        0.45,
        11,
      );
    }

    if (foe && !foe.dead) {
      // Indiscriminate, but leave the opponent at least 1 HP so the full detonation can play.
      const foeDamage = Math.max(0, Math.min(78, foe.hp - 1));
      if (foeDamage > 0) {
        damageFighter(foe, foeDamage, Math.atan2(foe.y - y, foe.x - x), "ultimate", gojo);
      }
    }
    for (const unit of summons) {
      if (unit && !unit.dead) {
        damageFighter(unit, 58, Math.atan2(unit.y - y, unit.x - x), "ultimate", gojo);
      }
    }
    if (!gojo.dead) {
      // Gojo's own recoil is heavily reduced by Infinity, and never finishes him off
      // before the full-screen detonation can play out.
      const selfDamage = Math.max(0, Math.min(18, gojo.hp - 1));
      if (selfDamage > 0) {
        damageFighter(gojo, selfDamage, Math.atan2(gojo.y - y, gojo.x - x), "ultimate", gojo);
      }
      floaters.push({
        x: gojo.x,
        y: gojo.y - gojo.r - 26 * scale,
        vy: -22 * scale,
        text: "无下限 · 大幅衰减",
        color: "#eafcff",
        accent: "88, 207, 255",
        life: 1.2,
        maxLife: 1.2,
        size: 13 * scale,
      });
    }
    showSkillToast(gojo.char, "自身伤害 · 大幅衰减", "无下限");
  }

  function cancelHollowSequence(reason = "pierce") {
    if (!S.hollow.active) return;
    S.hollow.active = false;
    S.hollow.done = true;
    S.hollow.phase = "done";
    S.hollow.redOrb = null;
    S.hollow.pierce = null;
    S.hollow.pullStrength = 0;
    cancelIncantation();
    if (reason === "pierce") {
      const foe = S.hollow.foe;
      showCallout("穿血", "赫 · 被贯穿", true);
      showSkillToast(foe ? foe.char : S.hollow.gojo?.char, "穿血 · 破解", "术式");
      S.screenFlash = Math.max(S.screenFlash, 0.24);
      S.screenFlashRgb = "255, 60, 74";
      S.shake = Math.max(S.shake, 20);
      S.hitStop = Math.max(S.hitStop, 0.08);
      triggerImpactLines("255, 60, 74", 1.2);
      spawnRing(S.hollow.blueX, S.hollow.blueY, 12 * view.scale, 260 * view.scale, 0.7, "255, 60, 74", 3);
      spawnBurst(S.hollow.blueX, S.hollow.blueY, HE_PALETTE, 36, 360);
    } else if (S.hollow.gojo) {
      S.hollow.gojo.stunTimer = Math.max(S.hollow.gojo.stunTimer, 0.6);
    }
    refreshStatus();
  }

  function finishHollowSequence() {
    if (!S.hollow.active) return;
    S.hollow.active = false;
    S.hollow.done = true;
    S.hollow.phase = "done";
    S.hollow.redOrb = null;
    S.hollow.pierce = null;
    S.hollow.pullStrength = 0;
    refreshStatus();
  }

  function applyHollowPull(fighter, dt, strength) {
    if (!fighter || fighter.dead) return;
    const dx = S.hollow.blueX - fighter.x;
    const dy = S.hollow.blueY - fighter.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 18 * view.scale) return;
    const falloff = clamp(1 - dist / (900 * view.scale), 0.2, 1);
    const speed = strength * falloff;
    fighter.x += (dx / dist) * speed * dt;
    fighter.y += (dy / dist) * speed * dt;
    constrainFighter(fighter);
  }

  function spawnHollowPierce() {
    const foe = S.hollow.foe;
    if (!foe || foe.dead || foe.charId !== "blaze") return;
    const orb = S.hollow.redOrb;
    const absorb = rng.next() < 0.78;
    const targetX = absorb ? S.hollow.blueX : orb ? orb.x : S.hollow.blueX;
    const targetY = absorb ? S.hollow.blueY : orb ? orb.y : S.hollow.blueY;
    const dist = Math.hypot(targetX - foe.x, targetY - foe.y);
    S.hollow.pierce = {
      startX: foe.x,
      startY: foe.y,
      x: foe.x,
      y: foe.y,
      targetX,
      targetY,
      absorb,
      t: 0,
      duration: clamp(dist / (820 * view.scale), 0.34, 0.72),
      trail: [],
    };
    showSkillToast(foe.char, "穿血", "术式");
    bus.emit("ability:cast", { ability: "sukuna.pierce", caster: foe, target });
    spawnRing(foe.x, foe.y, foe.r * 0.3, foe.r * 3.6, 0.35, "255, 70, 86", 2);
    spawnBurst(foe.x, foe.y, HE_PALETTE, 12, 220);
    S.shake = Math.max(S.shake, 3);
  }

  function updateHollowPierce(dt) {
    if (S.hollow.pierceCd > 0) S.hollow.pierceCd -= dt;
    if (!S.hollow.pierce && S.hollow.pierceCd <= 0 && S.hollow.phase === "pillar") {
      S.hollow.pierceCd = 0.75;
      spawnHollowPierce();
    }
    const p = S.hollow.pierce;
    if (!p) return;
    p.t = Math.min(1, p.t + dt / p.duration);
    const u = 1 - p.t;
    const midX = (p.startX + p.targetX) / 2;
    const midY = (p.startY + p.targetY) / 2;
    const dx = p.targetX - p.startX;
    const dy = p.targetY - p.startY;
    const len = Math.hypot(dx, dy) || 1;
    const bend = (p.absorb ? 90 : 34) * view.scale;
    const controlX = midX - (dy / len) * bend;
    const controlY = midY + (dx / len) * bend;
    p.x = u * u * p.startX + 2 * u * p.t * controlX + p.t * p.t * p.targetX;
    p.y = u * u * p.startY + 2 * u * p.t * controlY + p.t * p.t * p.targetY;
    p.trail.unshift({ x: p.x, y: p.y });
    if (p.trail.length > 12) p.trail.pop();
    if (p.t >= 1) {
      if (p.absorb) {
        showSkillToast(S.hollow.foe?.char || S.hollow.gojo?.char, "穿血 · 被苍吸收", "术式");
        spawnRing(S.hollow.blueX, S.hollow.blueY, 8 * view.scale, 150 * view.scale, 0.55, "88, 207, 255", 2.4);
        spawnBurst(S.hollow.blueX, S.hollow.blueY, CANG_PALETTE, 26, 260);
        floaters.push({
          x: S.hollow.blueX,
          y: S.hollow.blueY - 30 * view.scale,
          vy: -24 * view.scale,
          text: "吸收",
          color: "#c9f7ff",
          accent: "88, 207, 255",
          life: 0.9,
          maxLife: 0.9,
          size: 18 * view.scale,
        });
        S.screenFlash = Math.max(S.screenFlash, 0.1);
        S.screenFlashRgb = "88, 207, 255";
      } else {
        cancelHollowSequence("pierce");
      }
      S.hollow.pierce = null;
    }
  }

  function updateHollow(dt) {
    if (!S.hollow.active || (S.mode !== "battle" && S.mode !== "pve") || S.phase !== "battle") return;
    S.hollow.timer += dt;
    const phase = S.hollow.phase;
    const scale = view.scale;
    const gojo = S.hollow.gojo;

    if (!gojo || gojo.dead) {
      cancelHollowSequence("down");
      return;
    }

    const cang = S.hollow.cang;
    if (cang && phase !== "detonate") {
      cang.age += dt;
      cang.x += cang.vx * dt;
      cang.y += cang.vy * dt;
      cang.trail.unshift({ x: cang.x, y: cang.y });
      if (cang.trail.length > 14) cang.trail.pop();
      S.hollow.blueX = cang.x;
      S.hollow.blueY = cang.y;
      S.hollow.blueR = cang.r;

      if (rng.next() < 0.35) {
        particles.push({
          x: cang.x + rand(-cang.r, cang.r),
          y: cang.y + rand(-cang.r, cang.r),
          vx: -Math.cos(cang.dir) * rand(20, 60) * scale,
          vy: -Math.sin(cang.dir) * rand(20, 60) * scale,
          life: rand(0.2, 0.45),
          maxLife: 0.45,
          size: rand(0.8, 2) * scale,
          color: rng.next() < 0.5 ? "#ffffff" : CANG_PALETTE.hot,
          drag: 1.6,
          gravity: 0,
          shape: "dot",
        });
      }
    }

    // Mild binding pull: only the two fighters are affected, not Mahoraga/Chimera.
    const strength = phase === "chant" ? 38 * scale : phase === "pillarChant" ? 52 * scale : phase === "pillar" ? 60 * scale : 0;
    S.hollow.pullStrength = strength;
    if (strength > 0 && cang) {
      for (const fighter of [red, blue]) {
        if (!fighter || fighter.dead) continue;
        applyHollowPull(fighter, dt, strength);
        const distToCang = Math.hypot(fighter.x - cang.x, fighter.y - cang.y);
        if (distToCang < 520 * scale) {
          fighter.slowTimer = Math.max(fighter.slowTimer, 0.16);
          fighter.slowFactor = Math.min(fighter.slowFactor, 0.9);
        }
      }

      if (rng.next() < 0.5) {
        const a = rand(0, TAU);
        const dist = rand(160, 340) * scale;
        particles.push({
          x: cang.x + Math.cos(a) * dist,
          y: cang.y + Math.sin(a) * dist,
          vx: -Math.cos(a) * rand(120, 200) * scale,
          vy: -Math.sin(a) * rand(120, 200) * scale,
          life: rand(0.35, 0.6),
          maxLife: 0.6,
          size: rand(0.8, 2) * scale,
          color: rng.next() < 0.4 ? "#ffffff" : CANG_PALETTE.hot,
          drag: 0.8,
          gravity: 0,
          shape: "dot",
        });
      }
    }

    if (phase === "chant") {
      if (S.hollow.timer >= 1.35) beginHollowPillarChant();
    } else if (phase === "pillarChant") {
      if (S.hollow.timer >= 0.9) beginHollowPillar();
    } else if (phase === "pillar") {
      const orb = S.hollow.redOrb;
      if (orb && cang) {
        orb.progress += dt / orb.duration;
        const follow = 1 - Math.exp(-7.2 * dt);
        orb.x += (cang.x - orb.x) * follow;
        orb.y += (cang.y - orb.y) * follow;
        if (rng.next() < 0.8) {
          particles.push({
            x: orb.x + rand(-12, 12) * scale,
            y: orb.y + rand(-12, 12) * scale,
            vx: rand(-60, 60) * scale,
            vy: rand(-60, 60) * scale,
            life: rand(0.2, 0.5),
            maxLife: 0.5,
            size: rand(1.2, 3) * scale,
            color: rng.next() < 0.5 ? "#fff4e8" : HE_PALETTE.hot,
            drag: 2.2,
            gravity: 0,
            shape: "dot",
          });
        }
        const reach = cang.r * 0.8 + 10 * scale;
        if (Math.hypot(cang.x - orb.x, cang.y - orb.y) <= reach || orb.progress >= 1.3) {
          detonateHollow();
        }
      } else if (!cang) {
        detonateHollow();
      }
      updateHollowPierce(dt);
    } else if (phase === "detonate") {
      if (S.hollow.timer >= 0.9) finishHollowSequence();
    }
  }

  function drawHollowOrb(x, y, r, kind, t) {
    const scale = view.scale;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const palette = kind === "blue" ? CANG_PALETTE : kind === "purple" ? PURPLE_PALETTE : HE_PALETTE;
    const aura = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
    aura.addColorStop(0, "rgba(255,255,255,0.92)");
    aura.addColorStop(0.18, `rgba(${palette.rgb}, 0.7)`);
    aura.addColorStop(0.5, `rgba(${palette.rgb}, 0.28)`);
    aura.addColorStop(1, `rgba(${palette.rgb}, 0)`);
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y, r * 5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.95, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.55, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `rgba(${palette.rgb}, 0.9)`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(x, y, r * (1.2 + i * 0.55), t * (1.4 + i * 0.5) + i, t * (1.4 + i * 0.5) + i + Math.PI * 1.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHollow(t) {
    if (!S.hollow.active || !red || !blue) return;
    const scale = view.scale;
    const phase = S.hollow.phase;

    const cang = S.hollow.cang;
    if (cang) {
      // Pull beams only from the two fighters; Mahoraga/Chimera are unaffected.
      if (phase === "chant" || phase === "pillarChant" || phase === "pillar") {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (const unit of [red, blue]) {
          if (!unit || unit.dead) continue;
          const dx = cang.x - unit.x;
          const dy = cang.y - unit.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 20 * scale) continue;
          ctx.strokeStyle = `rgba(120, 220, 255, ${0.18 + 0.2 * (1 - Math.min(1, dist / (700 * scale)))})`;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 7]);
          ctx.lineDashOffset = -t * 50;
          ctx.beginPath();
          ctx.moveTo(unit.x, unit.y);
          ctx.lineTo(cang.x, cang.y);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Forward-moving enhanced ?barrage: huge blue orb with a long trail and attraction rings.
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = cang.trail.length - 1; i >= 0; i -= 1) {
        const point = cang.trail[i];
        const progress = 1 - i / Math.max(1, cang.trail.length);
        ctx.fillStyle = `rgba(88, 207, 255, ${progress * 0.26})`;
        ctx.beginPath();
        ctx.arc(point.x, point.y, cang.r * (0.35 + progress * 0.55), 0, TAU);
        ctx.fill();
      }
      for (let i = 0; i < 3; i += 1) {
        ctx.strokeStyle = `rgba(180, 242, 255, ${0.35 - i * 0.08})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cang.x, cang.y, cang.r * (2.1 + i * 0.72), t * (0.6 + i * 0.22), t * (0.6 + i * 0.22) + Math.PI * 1.35);
        ctx.stroke();
      }
      ctx.restore();

      drawHollowOrb(cang.x, cang.y, cang.r, "blue", t);

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `700 ${Math.round(11 * view.scale)}px "Microsoft YaHei", sans-serif`;
      ctx.fillStyle = "rgba(220, 250, 255, 0.82)";
      ctx.fillText("苍 · 强化吸引", cang.x, cang.y - cang.r * 2.6);
      ctx.restore();
    }

    const orb = S.hollow.redOrb;
    if (orb) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const beam = ctx.createLinearGradient(orb.fromX, orb.fromY, orb.x, orb.y);
      beam.addColorStop(0, "rgba(255, 50, 70, 0)");
      beam.addColorStop(0.6, "rgba(255, 72, 88, 0.24)");
      beam.addColorStop(1, "rgba(255, 200, 170, 0.55)");
      ctx.strokeStyle = beam;
      ctx.lineWidth = 18 * scale;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(orb.fromX, orb.fromY);
      ctx.lineTo(orb.x, orb.y);
      ctx.stroke();
      ctx.lineWidth = 3 * scale;
      ctx.strokeStyle = "rgba(255, 248, 236, 0.9)";
      ctx.beginPath();
      ctx.moveTo(orb.fromX, orb.fromY);
      ctx.lineTo(orb.x, orb.y);
      ctx.stroke();
      ctx.restore();
      drawHollowOrb(orb.x, orb.y, S.hollow.blueR * 0.75, "red", t);
    }

    const p = S.hollow.pierce;
    if (p) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < p.trail.length; i += 1) {
        const point = p.trail[i];
        ctx.fillStyle = `rgba(255, 70, 86, ${0.3 * (1 - i / p.trail.length)})`;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 3 * scale * (1 - i / p.trail.length), 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = "#ff5268";
      ctx.lineWidth = 5 * scale;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.startX, p.startY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.strokeStyle = "#fff4ec";
      ctx.lineWidth = 1.4 * scale;
      ctx.beginPath();
      ctx.moveTo(p.startX, p.startY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.restore();
      drawHollowOrb(p.x, p.y, 5 * scale, "red", t);
    }
  }

  function drawAcheronCinematic(t) {
    const a = S.acheron;
    if (!a || !a.active) return;
    const scale = view.scale;
    const cx = view.w / 2;
    const cy = view.h / 2;
    const target = a.target;
    const owner = a.owner;
    if (!target || !owner) return;
    const elapsed = a.elapsed;
    const targetR = target.r;
    const maxR = Math.hypot(view.w, view.h) * 0.58;

    // Crimson dreamscape.
    const backdrop = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(view.w, view.h) * 0.82);
    backdrop.addColorStop(0, "rgba(30, 4, 32, 0.12)");
    backdrop.addColorStop(0.45, "rgba(13, 1, 19, 0.42)");
    backdrop.addColorStop(0.8, "rgba(43, 3, 28, 0.68)");
    backdrop.addColorStop(1, "rgba(2, 0, 5, 0.9)");
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, view.w, view.h);

    const screenShakeX = S.shake > 0.3 ? rand(-S.shake, S.shake) * 0.62 : 0;
    const screenShakeY = S.shake > 0.3 ? rand(-S.shake, S.shake) * 0.46 : 0;
    ctx.save();
    ctx.translate(screenShakeX, screenShakeY);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 34; i += 1) {
      const seed = i * 41.7;
      const x = ((seed * 13.1 + t * (28 + (i % 5) * 9)) % view.w);
      const y = ((seed * 7.7 + t * 54) % view.h);
      const len = 18 + (i % 7) * 16;
      ctx.globalAlpha = 0.08 + (i % 4) * 0.035;
      ctx.strokeStyle = i % 3 === 0 ? "#ff3f62" : "#c77bff";
      ctx.lineWidth = 1 + (i % 3) * 0.45;
      ctx.beginPath();
      ctx.moveTo(x - len, y + len * 0.4);
      ctx.lineTo(x + len, y - len * 0.4);
      ctx.stroke();
    }
    ctx.restore();

    // Nine slashed dreams circle the target before the cuts land.
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const dreamPull = clamp((elapsed - 0.32) / 1.8, 0, 1);
    for (let i = 0; i < 9; i += 1) {
      const ang = elapsed * 0.24 + (i / 9) * TAU + (i % 2 === 0 ? 0.08 : -0.06);
      const orbit = targetR * (2.65 + (i % 3) * 0.42) * (1 - dreamPull * 0.28);
      const px = cx + Math.cos(ang) * orbit;
      const py = cy + Math.sin(ang) * orbit * 0.72;
      const size = targetR * (0.3 + (i % 2) * 0.1);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang + 0.7 + Math.sin(t * 1.2 + i) * 0.12);
      ctx.globalAlpha = 0.42 + (i % 3) * 0.14;
      ctx.fillStyle = i % 3 === 0 ? "#fff1fb" : i % 2 === 0 ? "#ff3f62" : "#c77bff";
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(size * 0.8, -size * 0.12, 0, size);
      ctx.quadraticCurveTo(-size * 0.8, -size * 0.12, 0, -size);
      ctx.fill();
      ctx.restore();

      if (i % 3 === 0) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang + Math.PI * 0.5);
        ctx.globalAlpha = 0.12;
        ctx.strokeStyle = "#ff6a96";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-size * 4.5, 0);
        ctx.lineTo(size * 4.5, 0);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();

    // The target is pinned at the centre of the camera.
    ctx.save();
    ctx.globalCompositeOperation = "source-over";

    // Binding seal.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 3; i += 1) {
      const radius = targetR * (1.7 + i * 0.72);
      ctx.strokeStyle = i % 2 === 0 ? "rgba(255, 63, 98, 0.54)" : "rgba(199, 123, 255, 0.5)";
      ctx.lineWidth = i === 0 ? 2.2 : 1.2;
      ctx.setLineDash(i === 0 ? [7, 8] : [3, 12]);
      ctx.lineDashOffset = -t * (i % 2 === 0 ? 22 : -16);
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, TAU);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i += 1) {
      const ang = (i / 8) * TAU + t * 0.16;
      ctx.strokeStyle = i % 2 === 0 ? "rgba(255, 241, 251, 0.35)" : "rgba(255, 63, 98, 0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * targetR * 1.2, Math.sin(ang) * targetR * 1.2);
      ctx.lineTo(Math.cos(ang) * targetR * (2.6 + (i % 3) * 0.5), Math.sin(ang) * targetR * (2.6 + (i % 3) * 0.5));
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();

    if (target.flash > 0) {
      const hitPower = clamp(target.flash / 0.2, 0, 1);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.translate(cx, cy);
      ctx.strokeStyle = `rgba(255, 244, 250, ${hitPower * 0.9})`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 12; i += 1) {
        const ang = (i / 12) * TAU + 0.12;
        const inner = targetR * 1.05;
        const outer = targetR * (1.45 + hitPower * 1.25);
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
        ctx.lineTo(Math.cos(ang + 0.025) * outer, Math.sin(ang + 0.025) * outer);
        ctx.stroke();
      }
      ctx.strokeStyle = `rgba(255, 63, 98, ${hitPower * 0.8})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, targetR * (1.12 + (1 - hitPower) * 0.65), 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    // Red-purple crossing slashes from different screen edges. Each cut is a
    // tapered blade that pierces through the target, leaving a fractured layer.
    for (const slash of a.slashAngles) {
      const local = elapsed - slash.delay;
      if (local < 0) continue;
      const angle = slash.angle;
      const perpX = -Math.sin(angle);
      const perpY = Math.cos(angle);
      const startX = cx + Math.cos(angle) * maxR;
      const startY = cy + Math.sin(angle) * maxR * 0.78;
      const endX = cx - Math.cos(angle) * maxR * 0.78;
      const endY = cy - Math.sin(angle) * maxR * 0.56;

      if (local > 0.28 && local <= 1.15) {
        const scar = 1 - (local - 0.28) / 0.87;
        ctx.save();
        ctx.globalAlpha = clamp(scar, 0, 1) * 0.55;
        ctx.lineCap = "butt";
        // Broken, dark-edged fractures instead of a continuous light beam.
        ctx.setLineDash([13 * scale, 9 * scale, 31 * scale, 14 * scale]);
        ctx.lineDashOffset = local * 28;
        ctx.strokeStyle = "rgba(18, 0, 22, 0.76)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.strokeStyle = slash.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        continue;
      }
      if (local > 0.28) continue;

      const p = clamp(local / 0.28, 0, 1);
      const hx = startX + (endX - startX) * p;
      const hy = startY + (endY - startY) * p;
      const width = (2.2 + Math.sin(p * Math.PI) * 21) * scale;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // Dark backing + two offset blade layers give the cut depth.
      for (let layer = 2; layer >= 0; layer -= 1) {
        const off = (layer - 1) * 4.5 * scale;
        const bx = startX + perpX * off;
        const by = startY + perpY * off;
        const tx = hx + perpX * off;
        const ty = hy + perpY * off;
        ctx.fillStyle =
          layer === 2
            ? "rgba(15, 0, 22, 0.72)"
            : layer === 1
              ? slash.color === "#ff3f62"
                ? "rgba(255, 63, 98, 0.4)"
                : "rgba(199, 123, 255, 0.38)"
              : "rgba(255, 245, 252, 0.32)";
        ctx.beginPath();
        ctx.moveTo(bx + perpX * 0.8, by + perpY * 0.8);
        ctx.lineTo(bx - perpX * 0.8, by - perpY * 0.8);
        ctx.lineTo(tx - perpX * width * (layer === 1 ? 0.55 : 1), ty - perpY * width * (layer === 1 ? 0.55 : 1));
        ctx.lineTo(tx + perpX * width * (layer === 1 ? 0.55 : 1), ty + perpY * width * (layer === 1 ? 0.55 : 1));
        ctx.closePath();
        ctx.fill();
      }

      const midX = (startX + hx) / 2;
      const midY = (startY + hy) / 2;
      const blade = ctx.createLinearGradient(startX, startY, hx, hy);
      blade.addColorStop(0, slash.color === "#ff3f62" ? "rgba(255, 63, 98, 0.9)" : "rgba(177, 77, 255, 0.88)");
      blade.addColorStop(0.58, slash.color === "#ff3f62" ? "rgba(255, 106, 150, 0.92)" : "rgba(218, 142, 255, 0.92)");
      blade.addColorStop(1, "rgba(255, 213, 236, 0.96)");
      ctx.fillStyle = blade;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(midX + perpX * width, midY + perpY * width, hx, hy);
      ctx.quadraticCurveTo(midX - perpX * width * 0.32, midY - perpY * width * 0.32, startX, startY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(18, 0, 22, 0.58)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(midX, midY, hx, hy);
      ctx.stroke();

      if (p > 0.55) {
        // Fracture planes and glass-like shards at the impact point.
        ctx.strokeStyle = "rgba(255, 240, 248, 0.55)";
        ctx.lineWidth = 1;
        for (let i = 0; i < 4; i += 1) {
          const ca = angle + Math.PI + (i - 1.5) * 0.36;
          const inner = targetR * (0.35 + i * 0.1);
          const outer = targetR * (1.1 + (i % 3) * 0.55);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ca) * inner, cy + Math.sin(ca) * inner);
          ctx.lineTo(cx + Math.cos(ca + 0.12) * outer, cy + Math.sin(ca + 0.12) * outer);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(255, 228, 244, 0.22)";
        for (let i = 0; i < 3; i += 1) {
          const sa = angle + (i - 1) * 0.45;
          const sr = targetR * (1.0 + p * 0.9);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(sa) * sr, cy + Math.sin(sa) * sr);
          ctx.lineTo(cx + Math.cos(sa + 0.2) * (sr + 16 * scale), cy + Math.sin(sa + 0.2) * (sr + 16 * scale));
          ctx.lineTo(cx + Math.cos(sa - 0.12) * (sr + 11 * scale), cy + Math.sin(sa - 0.12) * (sr + 11 * scale));
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Acheron is a plain red-white ball with a tachi. No aura or glow on the body.
    let ax = cx + Math.min(view.w * 0.34, 290 * scale);
    let ay = cy + 34 * scale;
    let dashAngle = -0.58;
    let dashing = false;
    for (const slash of a.slashAngles) {
      const local = elapsed - slash.delay;
      if (local < -0.06 || local > 0.36) continue;
      const dashP = clamp((local + 0.06) / 0.36, 0, 1);
      const fromR = maxR * 0.82;
      const toR = -maxR * 0.55;
      const dashR = fromR + (toR - fromR) * dashP;
      ax = cx + Math.cos(slash.angle) * dashR;
      ay = cy + Math.sin(slash.angle) * dashR * 0.74;
      dashAngle = slash.angle;
      dashing = true;
      break;
    }
    if (!dashing) {
      const next = a.slashAngles.find((slash) => elapsed < slash.delay);
      const angle = next ? next.angle : 0.7 + t * 0.22;
      const idleR = maxR * (0.64 + Math.sin(t * 2.1) * 0.035);
      ax = cx + Math.cos(angle) * idleR;
      ay = cy + Math.sin(angle) * idleR * 0.74;
      dashAngle = angle;
    }

    // The last hit is a committed rush: she crosses the target with the tachi.
    if (elapsed >= 2.3 && elapsed <= 3.02) {
      const rushP = clamp((elapsed - 2.3) / 0.58, 0, 1);
      const fromX = cx + maxR * 0.74;
      const fromY = cy + maxR * 0.16;
      const toX = cx - maxR * 0.12;
      const toY = cy - targetR * 0.05;
      ax = fromX + (toX - fromX) * rushP;
      ay = fromY + (toY - fromY) * rushP;
      dashAngle = Math.atan2(toY - fromY, toX - fromX);
      dashing = true;
    }

    const ownerR = owner.r * 1.04;
    ctx.save();
    // Simple no-glow motion echoes.
    if (dashing) {
      for (let i = 2; i >= 1; i -= 1) {
        ctx.globalAlpha = 0.1 * i;
        ctx.fillStyle = i % 2 === 0 ? "rgba(255, 63, 98, 0.65)" : "rgba(255, 247, 251, 0.6)";
        ctx.beginPath();
        ctx.arc(ax - Math.cos(dashAngle) * i * 15 * scale, ay - Math.sin(dashAngle) * i * 15 * scale, ownerR * (1 - i * 0.08), 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Body and tachi share one local transform so the blade stays in her hand.
    ctx.translate(ax, ay);

    // White body with a red lower half and red rim.
    ctx.fillStyle = "#fff8fc";
    ctx.beginPath();
    ctx.arc(0, 0, ownerR, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, ownerR, 0, TAU);
    ctx.clip();
    ctx.fillStyle = "rgba(255, 63, 98, 0.62)";
    ctx.fillRect(-ownerR, ownerR * 0.08, ownerR * 2, ownerR);
    ctx.restore();
    ctx.strokeStyle = "#ff3f62";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, ownerR, 0, TAU);
    ctx.stroke();

    // Long tachi, also flat white/red without glow.
    ctx.save();
    ctx.rotate(dashAngle + Math.PI * 0.18);
    ctx.fillStyle = "#fff8fc";
    ctx.strokeStyle = "#680018";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-ownerR * 0.42, ownerR * 0.08);
    ctx.quadraticCurveTo(ownerR * 1.18, -ownerR * 0.5, ownerR * 3.05, -ownerR * 0.2);
    ctx.lineTo(ownerR * 2.98, -ownerR * 0.06);
    ctx.quadraticCurveTo(ownerR * 1.12, -ownerR * 0.24, -ownerR * 0.42, ownerR * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#ff3f62";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-ownerR * 0.2, ownerR * 0.08);
    ctx.quadraticCurveTo(ownerR * 1.15, -ownerR * 0.31, ownerR * 2.88, -ownerR * 0.15);
    ctx.stroke();
    ctx.strokeStyle = "#ff3f62";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-ownerR * 0.82, ownerR * 0.22);
    ctx.lineTo(-ownerR * 0.34, ownerR * 0.04);
    ctx.stroke();
    ctx.fillStyle = "#fff8fc";
    ctx.beginPath();
    ctx.arc(-ownerR * 0.5, ownerR * 0.14, 2.4 * scale, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.restore();

    // The final rush leaves a pair of heavy crossing cuts through the target.
    if (elapsed >= 2.35 && elapsed <= 3.0) {
      const reveal = clamp((elapsed - 2.35) / 0.22, 0, 1);
      const fade = clamp((3.0 - elapsed) / 0.32, 0, 1);
      const cuts = [
        { angle: -0.62, color: "255, 63, 98", light: "#fff7fb" },
        { angle: Math.PI * 0.55, color: "199, 123, 255", light: "#ffe9f7" },
      ];
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const cut of cuts) {
        const ca = cut.angle;
        const sx = cx + Math.cos(ca) * maxR * 0.72;
        const sy = cy + Math.sin(ca) * maxR * 0.58;
        const ex = cx - Math.cos(ca) * maxR * 0.68;
        const ey = cy - Math.sin(ca) * maxR * 0.54;
        const hx = sx + (ex - sx) * reveal;
        const hy = sy + (ey - sy) * reveal;
        const px = -Math.sin(ca);
        const py = Math.cos(ca);
        const width = (8 + reveal * 17) * scale;
        const grad = ctx.createLinearGradient(sx, sy, hx, hy);
        grad.addColorStop(0, `rgba(${cut.color}, ${0.22 * fade})`);
        grad.addColorStop(0.55, `rgba(${cut.color}, ${0.92 * fade})`);
        grad.addColorStop(1, `rgba(255, 246, 252, ${0.98 * fade})`);
        ctx.fillStyle = grad;
        ctx.strokeStyle = `rgba(18, 0, 22, ${0.72 * fade})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(hx - px * width, hy - py * width);
        ctx.lineTo(hx + px * width, hy + py * width);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.9 * fade})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        ctx.strokeStyle = `rgba(${cut.color}, ${0.7 * fade})`;
        ctx.lineWidth = 1;
        for (let i = 0; i < 4; i += 1) {
          const fa = ca + Math.PI + (i - 1.5) * 0.32;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(fa) * targetR * 0.6, cy + Math.sin(fa) * targetR * 0.6);
          ctx.lineTo(cx + Math.cos(fa) * targetR * (1.6 + i * 0.25), cy + Math.sin(fa) * targetR * (1.6 + i * 0.25));
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Final red orb: it rises during the slash sequence, swells, cracks, then shatters.
    if (elapsed >= 0.55) {
      const p = clamp((elapsed - 0.55) / 2.0, 0, 1);
      const orbR = owner.r * (0.28 + p * 3.1);
      const orbY = cy - targetR * 0.42 - p * 148 * scale;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const orb = ctx.createRadialGradient(cx, orbY, orbR * 0.08, cx, orbY, orbR * 1.18);
      orb.addColorStop(0, "rgba(255, 255, 255, 1)");
      orb.addColorStop(0.28, "rgba(255, 209, 226, 0.98)");
      orb.addColorStop(0.62, "rgba(255, 63, 98, 0.87)");
      orb.addColorStop(1, "rgba(199, 26, 56, 0)");
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(cx, orbY, orbR * 1.18, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 233, 244, 0.7)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, orbY, orbR * 0.92, t * 0.7, t * 0.7 + Math.PI * 1.55);
      ctx.stroke();
      if (p > 0.62) {
        ctx.strokeStyle = "rgba(80, 0, 18, 0.8)";
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i += 1) {
          const ang = i * 1.37 + 0.4;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * orbR * 0.15, orbY + Math.sin(ang) * orbR * 0.15);
          ctx.lineTo(cx + Math.cos(ang + 0.18) * orbR * (0.65 + p * 0.3), orbY + Math.sin(ang + 0.18) * orbR * (0.65 + p * 0.3));
          ctx.stroke();
        }
      }
      ctx.restore();

      if (elapsed >= 2.45) {
        const q = clamp((elapsed - 2.45) / 0.95, 0, 1);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 4; i += 1) {
          const rr = orbR * (1 + q * (2.2 + i * 1.1));
          ctx.strokeStyle = i % 2 === 0 ? `rgba(255, 232, 244, ${(1 - q) * 0.72})` : `rgba(255, 63, 98, ${(1 - q) * 0.55})`;
          ctx.lineWidth = 3 - i * 0.5;
          ctx.beginPath();
          ctx.arc(cx, orbY, rr, 0, TAU);
          ctx.stroke();
        }
        for (let i = 0; i < 32; i += 1) {
          const ang = (i / 32) * TAU + rand(-0.08, 0.08);
          const dist = orbR * (0.5 + q * 4.2);
          const sx = cx + Math.cos(ang) * dist;
          const sy = orbY + Math.sin(ang) * dist;
          ctx.fillStyle = i % 3 === 0 ? "#fff7fb" : i % 2 === 0 ? "#ff3f62" : "#c77bff";
          ctx.globalAlpha = (1 - q) * 0.9;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + Math.cos(ang + 0.22) * 12 * scale, sy + Math.sin(ang + 0.22) * 12 * scale);
          ctx.lineTo(sx + Math.cos(ang - 0.22) * 8 * scale, sy + Math.sin(ang - 0.22) * 8 * scale);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Full-screen implosion bloom, radial cracks and lingering embers.
        ctx.save();
        const bloom = ctx.createRadialGradient(cx, orbY, 8, cx, orbY, Math.max(view.w, view.h) * 0.72);
        bloom.addColorStop(0, `rgba(255, 250, 253, ${(1 - q) * 0.55})`);
        bloom.addColorStop(0.24, `rgba(255, 112, 150, ${(1 - q) * 0.42})`);
        bloom.addColorStop(0.62, `rgba(167, 35, 88, ${(1 - q) * 0.2})`);
        bloom.addColorStop(1, "rgba(18, 0, 12, 0)");
        ctx.fillStyle = bloom;
        ctx.fillRect(0, 0, view.w, view.h);
        ctx.strokeStyle = `rgba(255, 233, 244, ${(1 - q) * 0.5})`;
        ctx.lineWidth = 1.1;
        for (let i = 0; i < 14; i += 1) {
          const ang = (i / 14) * TAU + 0.08;
          let px = cx;
          let py = orbY;
          ctx.beginPath();
          ctx.moveTo(px, py);
          for (let step = 1; step <= 5; step += 1) {
            px += Math.cos(ang) * (view.w * 0.05 + step * 9 * scale) + rand(-12, 12);
            py += Math.sin(ang) * (view.w * 0.045 + step * 8 * scale) + rand(-12, 12);
            ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Cinematic title.
    const titleAlpha = clamp(elapsed / 0.28, 0, 1) * clamp((3.55 - elapsed) / 0.3, 0, 1);
    ctx.save();
    ctx.globalAlpha = titleAlpha;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${Math.round(54 * scale)}px "Microsoft YaHei", sans-serif`;
    ctx.fillStyle = "rgba(255, 244, 250, 0.9)";
    ctx.shadowColor = "rgba(255, 63, 98, 0.8)";
    ctx.shadowBlur = 18;
    ctx.fillText("残梦尽染", cx, cy - view.h * 0.33);
    ctx.font = `700 ${Math.round(18 * scale)}px "Bahnschrift", "Microsoft YaHei", sans-serif`;
    ctx.fillStyle = "rgba(255, 190, 213, 0.82)";
    ctx.shadowBlur = 8;
    ctx.fillText("一刀缭断 · ACHERON", cx, cy + view.h * 0.34);
    ctx.restore();
    ctx.restore();
  }

  function drawHollowOverlay(t) {
    if (!S.hollow.active || (S.mode !== "battle" && S.mode !== "pve")) return;
    const phase = S.hollow.phase;
    const pf = { x: 0, y: 0, w: view.w, h: view.h };
    const cx = pf.w / 2;
    const cy = pf.h / 2;
    const scale = view.scale;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (phase === "detonate") {
      const p = clamp(S.hollow.timer / 0.9, 0, 1);
      const alpha = 1 - p * 0.35;
      const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(pf.w, pf.h) * 0.8);
      bg.addColorStop(0, `rgba(255, 255, 255, ${0.85 * alpha})`);
      bg.addColorStop(0.2, `rgba(226, 185, 255, ${0.7 * alpha})`);
      bg.addColorStop(0.55, `rgba(142, 52, 255, ${0.5 * alpha})`);
      bg.addColorStop(1, `rgba(20, 2, 40, ${0.85 * alpha})`);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, pf.w, pf.h);

      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 30; i += 1) {
        const a = (i / 30) * TAU + t * 0.2;
        ctx.strokeStyle = i % 3 === 0 ? "rgba(255,255,255,0.5)" : `rgba(${i % 2 === 0 ? "214,170,255" : "142,52,255"}, 0.4)`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 70 * scale, cy + Math.sin(a) * 70 * scale);
        ctx.lineTo(cx + Math.cos(a) * Math.max(pf.w, pf.h) * 0.75, cy + Math.sin(a) * Math.max(pf.w, pf.h) * 0.75);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.font = `900 ${Math.round(96 * view.scale)}px "Microsoft YaHei", sans-serif`;
      ctx.lineWidth = 10 * view.scale;
      ctx.strokeStyle = `rgba(48, 8, 84, ${0.78 * alpha})`;
      ctx.strokeText("无限制·茈", cx, cy - 10 * scale);
      ctx.fillStyle = `rgba(255, 255, 255, ${0.98 * alpha})`;
      ctx.fillText("无限制·茈", cx, cy - 10 * scale);
      ctx.font = `700 ${Math.round(12 * view.scale)}px "Bahnschrift", sans-serif`;
      ctx.fillStyle = `rgba(248, 236, 255, ${0.9 * alpha})`;
      ctx.fillText("HOLLOW PURPLE · INDISCRIMINATE", cx, cy + 62 * scale);
      ctx.font = `600 ${Math.round(10 * view.scale)}px "Microsoft YaHei", sans-serif`;
      ctx.fillStyle = `rgba(255, 236, 250, ${0.75 * alpha})`;
      ctx.fillText("无差别伤害 · 自身伤害大幅衰减", cx, cy + 82 * scale);
    } else if (phase === "chant" || phase === "pillarChant" || phase === "pillar") {
      const bg = ctx.createRadialGradient(cx, cy, pf.w * 0.2, cx, cy, Math.max(pf.w, pf.h) * 0.7);
      bg.addColorStop(0, "rgba(88, 207, 255, 0.04)");
      bg.addColorStop(0.6, "rgba(20, 50, 120, 0.16)");
      bg.addColorStop(1, "rgba(1, 3, 12, 0.55)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, pf.w, pf.h);
    }
    ctx.restore();
  }

  function castDomainTick(domain, owner, target) {
    const angle = Math.atan2(target.y - owner.y, target.x - owner.x);
    if (S.domainClash) {
      // Faster domains push harder per second, so the tug tracks real pressure.
      bumpDomainClash(domain, (domain.interval || 0.3) < 0.25 ? 0.022 : 0.045);
    }
    if (domain.type === "ubw") {
      // 无限剑制 — a projected sword drops out of the burning sky onto the target.
      const scale = view.scale;
      const intensity = domain.intensity || 1.3;
      const dropX = target.x + rand(-46, 46) * scale;
      const dropY = target.y + rand(-34, 34) * scale;
      spawnSignatureFx("archer", dropX, dropY, rand(0, TAU), {
        kind: "blade",
        radius: rand(30, 46) * intensity,
      });
      damageFighter(target, 5, angle, "domain", owner);
      if (target.dead || S.phase !== "battle") return;
      spawnRing(dropX, dropY, target.r * 0.2, target.r * 4.4, 0.36, "255, 196, 140", 1.8);
      spawnBurst(dropX, dropY, { light: "#fff2dc", hot: "#ffb072", color: "#e0612f", rgb: "224, 97, 47" }, 10, 190);
      S.shake = Math.max(S.shake, 5);
      return;
    }
    if (domain.type === "acheron") {
      target.voidMark = Math.max(target.voidMark || 0, 2.2);
      damageFighter(target, 6, angle, "domain", owner);
      if (target.dead || S.phase !== "battle") return;
      const scale = view.scale;
      const intensity = domain.intensity || 1.25;
      for (let i = 0; i < 5; i += 1) {
        slashes.push({
          x: target.x + rand(-54, 54) * scale,
          y: target.y + rand(-44, 44) * scale,
          angle: rand(0, TAU),
          radius: rand(56, 128) * scale * intensity,
          life: 0.22 + i * 0.03,
          maxLife: 0.34,
          rgb: i % 2 === 0 ? domain.palette.rgb : "255, 75, 118",
          color: i % 2 === 0 ? "#d8a6ff" : "#ff6a96",
          hot: "#fff1fb",
          style: "black",
        });
      }
      for (let i = 0; i < 4; i += 1) {
        spawnLightning(
          target.x + rand(-150, 150) * scale,
          target.y - rand(100, 230) * scale,
          target.x + rand(-30, 30) * scale,
          target.y + rand(-16, 24) * scale,
          i % 2 === 0 ? "#fff1fb" : "#ff5c88",
          0.22,
          8,
        );
      }
      spawnBurst(target.x, target.y, domain.palette, 18, 250);
      spawnRing(target.x, target.y, target.r * 0.2, target.r * 5.2, 0.4, domain.palette.rgb, 1.8);
      S.shake = Math.max(S.shake, 7);
      S.screenFlash = Math.max(S.screenFlash, 0.06);
      S.screenFlashRgb = "185, 96, 255";
      return;
    }
    if (domain.type === "shrine") {
      damageFighter(target, 3, angle, "domain", owner);
      if (target.dead || S.phase !== "battle") return;
      const scale = view.scale;
      const intensity = domain.intensity || 1.45;
      for (let i = 0; i < 6; i += 1) {
        slashes.push({
          x: target.x + rand(-46, 46) * scale,
          y: target.y + rand(-34, 34) * scale,
          angle: rand(0, TAU),
          radius: rand(62, 138) * scale * intensity,
          life: 0.24 + i * 0.03,
          maxLife: 0.34,
          rgb: domain.palette.rgb,
          color: i % 3 === 0 ? "#ff8a78" : "#ff3153",
          hot: "#fff0dd",
          style: "black",
        });
      }
      spawnBurst(target.x, target.y, domain.palette, 16, 240);
      spawnRing(target.x, target.y, target.r * 0.2, target.r * 4.6, 0.34, domain.palette.rgb, 1.8);
      spawnRing(target.x, target.y, target.r * 0.12, target.r * 2.8, 0.26, "255, 238, 219", 1.2);
      triggerImpactLines(domain.palette.rgb, 0.42);
      for (let i = 0; i < 3; i += 1) {
        spawnLightning(
          target.x + rand(-110, 110) * scale,
          target.y - rand(80, 190) * scale,
          target.x + rand(-24, 24) * scale,
          target.y,
          i % 2 === 0 ? "#fff0dc" : "#ff405b",
          0.2,
          6,
        );
      }
      S.shake = Math.max(S.shake, 8);
      S.hitStop = Math.max(S.hitStop, 0.02);
      S.screenFlash = Math.max(S.screenFlash, 0.055);
      S.screenFlashRgb = "255, 51, 76";
    } else {
      target.slowTimer = Math.max(target.slowTimer, 1.8);
      target.slowFactor = 0.55;
      target.stunStyle = "void";
      damageFighter(target, 7, angle, "domain", owner);
      if (target.dead || S.phase !== "battle") return;
      spawnRing(target.x, target.y, target.r * 0.3, target.r * 4.6, 0.45, domain.palette.rgb, 1.3);
      for (let i = 0; i < 5; i += 1) {
        const a = rand(0, TAU);
        particles.push({
          x: target.x + Math.cos(a) * target.r * 1.2,
          y: target.y + Math.sin(a) * target.r * 1.2,
          vx: Math.cos(a) * rand(18, 55) * view.scale,
          vy: Math.sin(a) * rand(18, 55) * view.scale - 20 * view.scale,
          life: rand(0.3, 0.6),
          maxLife: 0.6,
          size: rand(0.8, 1.8) * view.scale,
          color: rng.next() < 0.5 ? "#ffffff" : domain.palette.light,
          drag: 1.5,
          gravity: 0,
          shape: rng.next() < 0.5 ? "dot" : "shard",
        });
      }
    }
  }

  function endDomain() {
    if (!S.domain && !S.domain2) return;
    clearDomains();
    if (S.phase === "battle") refreshStatus();
  }

  /* ------------------------------------------------------------------
     Archer — 投影 / 赤原猎犬 / 无限剑制
     ------------------------------------------------------------------ */

  function fireHoundArrow(me, target) {
    const scale = view.scale;
    const angle = Math.atan2(target.y - me.y, target.x - me.x);
    const speed = 640 * scale;
    const startDist = me.r + 12 * scale;
    projectiles.push({
      x: me.x + Math.cos(angle) * startDist,
      y: me.y + Math.sin(angle) * startDist,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 7 * scale,
      angle,
      damage: 18,
      life: 3.2,
      age: 0,
      trail: [],
      trailTimer: 0,
      palette: me.palette,
      charId: me.charId,
      type: "hound",
      pierce: false,
      buildMeter: false,
      homing: target,
      owner: me,
    });
    spawnRing(me.x, me.y, me.r * 0.3, me.r * 3.4, 0.32, "159, 216, 255", 1.8);
    spawnSignatureFx("archer", me.x, me.y, angle, { kind: "hound", radius: 46 });
    bus.emit("ability:cast", { ability: "archer.hound", caster: me, target, angle });
    S.shake = Math.max(S.shake, 4);
    S.screenFlash = Math.max(S.screenFlash, 0.06);
    S.screenFlashRgb = "159, 216, 255";
  }

  /* ------------------------------------------------------------------
     Archer — 伪·螺旋剑 (Caladbolg II)
     A spiral arrow that drills through everything and detonates into a
     radial shock of twisted space. No sky beams: the arrow is the attack.
     ------------------------------------------------------------------ */

  function castCaladbolg(attacker, target) {
    if (!attacker || !target) return;
    const scale = view.scale;
    const angle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
    const speed = 760 * scale;
    const startDist = attacker.r + 18 * scale;

    projectiles.push({
      x: attacker.x + Math.cos(angle) * startDist,
      y: attacker.y + Math.sin(angle) * startDist,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 16 * scale,
      angle,
      damage: 34,
      life: 2.2,
      age: 0,
      trail: [],
      trailTimer: 0,
      palette: { light: "#f4e6ff", hot: "#d59bff", color: "#9a5cff", deep: "#2a0b52", rgb: "154, 92, 255" },
      charId: attacker.charId,
      type: "caladbolg",
      pierce: true,
      buildMeter: false,
      spin: 0,
      owner: attacker,
    });

    attacker.vx -= Math.cos(angle) * 180 * scale;
    attacker.vy -= Math.sin(angle) * 180 * scale;
    spawnRing(attacker.x, attacker.y, attacker.r * 0.4, attacker.r * 4.2, 0.42, "154, 92, 255", 2.6);
    spawnSignatureFx("archer", attacker.x, attacker.y, angle, { kind: "circuit", radius: attacker.r * 3 });
    bus.emit("ability:cast", { ability: "archer.caladbolg", caster: attacker, target, angle });
    S.shake = Math.max(S.shake, 9);
    S.screenFlash = Math.max(S.screenFlash, 0.12);
    S.screenFlashRgb = "186, 130, 255";
  }

  // The detonation: a violet spiral shock that throws light blades outward.
  function caladbolgImpact(x, y, owner) {
    const scale = view.scale;
    const palette = { light: "#f4e6ff", hot: "#d59bff", color: "#9a5cff", rgb: "154, 92, 255" };
    const intensity = 1.15;

    S.screenFlash = Math.max(S.screenFlash, 0.3);
    S.screenFlashRgb = "198, 146, 255";
    S.darkPulse = Math.max(S.darkPulse, 0.32);
    S.shake = Math.max(S.shake, 22);
    S.hitStop = Math.max(S.hitStop, 0.11);
    S.hitStopPeak = Math.max(S.hitStopPeak, S.hitStop);
    triggerImpactLines("176, 116, 255", 1.5);

    spawnRing(x, y, 8 * scale, 238 * scale, 0.6, "212, 168, 255", 3.2);
    spawnRing(x, y, 6 * scale, 150 * scale, 0.46, "255, 255, 255", 1.8);
    spawnRing(x, y, 4 * scale, 96 * scale, 0.36, "120, 62, 220", 2.4);
    spawnBurst(x, y, palette, 52, 460);

    // Radial light blades thrown out along the shock.
    for (let i = 0; i < 26; i += 1) {
      const a = (i / 26) * TAU + rand(-0.08, 0.08);
      const len = rand(140, 300) * scale * intensity;
      slashes.push({
        x,
        y,
        angle: a,
        radius: len,
        life: 0.42 + rand(0, 0.18),
        maxLife: 0.6,
        rgb: i % 3 === 0 ? "255, 255, 255" : "176, 116, 255",
        color: i % 3 === 0 ? "#ffffff" : "#d8b4ff",
        hot: "#f6ecff",
      });
    }

    // Spiral arms of the drill, unwinding outward.
    spawnSignatureFx("archer", x, y, 0, { kind: "ubw", radius: 240 });
    spawnSignatureFx("cyrene", x, y, 0, { kind: "sea", radius: 220 });
    // The spiral detonation throws hard violet rays as well as soft rings.
    pushSignatureFx({
      kind: "starburst",
      x,
      y,
      radius: 230 * scale,
      width: 9 * scale,
      rays: 16,
      rgb: "154, 92, 255",
      maxLife: 0.44,
    });
    triggerImpactFrame("198, 146, 255", 0.95);

    // Everything nearby takes the blast.
    for (const victim of enemyUnitsOf(owner ? owner.team : "red")) {
      if (!victim || victim.dead) continue;
      const dist = Math.hypot(victim.x - x, victim.y - y);
      if (dist > 210 * scale) continue;
      const falloff = 1 - clamp(dist / (210 * scale), 0, 1) * 0.45;
      const angle = Math.atan2(victim.y - y, victim.x - x);
      damageFighter(victim, Math.round(26 * falloff), angle, "ultimate", owner);
      if (victim.dead) continue;
      victim.vx += Math.cos(angle) * 300 * scale;
      victim.vy += Math.sin(angle) * 300 * scale;
    }
  }

  /* ------------------------------------------------------------------
     Cyrene — 追忆 / 乐土结界 / 忆灵
     ------------------------------------------------------------------ */

  /* 霜花绽放 — Cyrene plants a bloom ON the target and it detonates at once,
     so it cannot simply be walked out of like a ground field. */
  function castCyreneBloom(me, target) {
    if (!me || !target || target.dead) return;
    const scale = view.scale;
    const x = target.x;
    const y = target.y;
    const radius = 150 * scale;

    spawnRing(x, y, 6 * scale, radius, 0.42, "199, 155, 255", 2.6);
    spawnRing(x, y, 4 * scale, radius * 0.6, 0.3, "255, 179, 224", 1.6);
    spawnSignatureFx("cyrene", x, y, 0, { kind: "bloom", radius });
    // Implode then explode: the gather reads as the skill charging in place.
    pushSignatureFx({
      kind: "converge",
      x,
      y,
      radius: radius * 0.92,
      rgb: "255, 179, 224",
      maxLife: 0.26,
    });
    triggerImpactFrame("255, 196, 236", 0.85);
    spawnResidue("frost", x, y, { length: radius * 0.82, width: 10, life: 1.5 });

    // Ice spikes bursting out of the ground around the bloom.
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * TAU + rand(-0.12, 0.12);
      pushSignatureFx({
        kind: "pierce",
        x: x + Math.cos(a) * radius * 0.46,
        y: y + Math.sin(a) * radius * 0.46,
        angle: a,
        length: rand(48, 108) * scale,
        width: rand(5, 9) * scale,
        rgb: i % 2 === 0 ? "199, 155, 255" : "159, 224, 255",
        life: 0.34,
        maxLife: 0.34,
      });
    }
    spawnBurst(x, y, me.palette, 22, 260);

    let hits = 0;
    for (const victim of enemyUnitsOf(me.team)) {
      if (!victim || victim.dead) continue;
      if (Math.hypot(victim.x - x, victim.y - y) > radius) continue;
      const angle = Math.atan2(victim.y - y, victim.x - x);
      if (!damageFighter(victim, 26, angle, "technique", me)) continue;
      hits += 1;
      if (victim.dead) continue;
      victim.slowTimer = Math.max(victim.slowTimer || 0, 0.9);
      victim.slowFactor = 0.55;
    }

    S.screenFlash = Math.max(S.screenFlash, 0.12);
    S.screenFlashRgb = "199, 155, 255";
    S.shake = Math.max(S.shake, hits ? 8 : 3.4);
    bus.emit("ability:cast", { ability: "cyrene.field", caster: me, x, y });
  }

  function castCyreneUltimate(attacker, target) {
    if (!attacker) return;
    const scale = view.scale;
    S.memoSprite = {
      owner: attacker,
      team: attacker.team,
      angle: -Math.PI / 2,
      life: 9,
      maxLife: 9,
      cd: 0.7,
      r: 10 * scale,
      x: attacker.x,
      y: attacker.y,
    };

    // 星矢齐射 — a volley of memory arrows falls diagonally out of the stars.
    S.cyreneCosmos = { owner: attacker, time: 0, duration: 3.8 };
    const enemies = enemyUnitsOf(attacker.team);
    const pools = enemies.length ? enemies : [target || attacker];
    S.starArrows = [];
    const total = 28;
    for (let i = 0; i < total; i += 1) {
      const pick = pools[i % pools.length];
      if (!pick) continue;
      const fromLeft = i % 2 === 0;
      const startX = pick.x + (fromLeft ? -1 : 1) * rand(320, 760) * scale;
      const startY = pick.y - rand(320, 640) * scale;
      const angle = Math.atan2(pick.y - startY, pick.x - startX);
      const speed = rand(1100, 1600) * scale;
      S.starArrows.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        angle,
        speed,
        r: rand(5, 9) * scale,
        trail: [],
        life: 1.6,
        maxLife: 1.6,
        delay: 0.12 + i * 0.055,
        team: attacker.team,
        target: pick,
        owner: attacker,
        damage: 8,
        done: false,
      });
    }

    bus.emit("ability:cast", { ability: "cyrene.ultimate", caster: attacker, target });
    S.screenFlash = Math.max(S.screenFlash, 0.26);
    S.screenFlashRgb = "198, 168, 255";
    S.darkPulse = Math.max(S.darkPulse, 0.34);
    S.shake = Math.max(S.shake, 14);
    S.hitStop = Math.max(S.hitStop, 0.09);
    S.hitStopPeak = Math.max(S.hitStopPeak, S.hitStop);
    spawnRing(attacker.x, attacker.y, attacker.r * 0.4, 420 * scale, 0.9, "198, 168, 255", 2.6);
    spawnSignatureFx("cyrene", attacker.x, attacker.y, 0, { kind: "sea", radius: 240 });
  }

  function updateStarArrows(dt) {
    // Advance the cosmic backdrop even after the volley is spent.
    if (S.cyreneCosmos) {
      S.cyreneCosmos.time += dt;
      if (S.cyreneCosmos.time >= S.cyreneCosmos.duration) S.cyreneCosmos = null;
    }
    if (!S.starArrows || !S.starArrows.length) return;
    const scale = view.scale;
    for (const arrow of S.starArrows) {
      if (arrow.done) continue;
      if (arrow.delay > 0) {
        arrow.delay -= dt;
        continue;
      }
      arrow.life -= dt;
      arrow.x += arrow.vx * dt;
      arrow.y += arrow.vy * dt;
      arrow.trail.unshift({ x: arrow.x, y: arrow.y });
      if (arrow.trail.length > 14) arrow.trail.pop();

      const target = arrow.target;
      // Memory arrows curve after their mark: a static aim point misses every
      // moving target in a team fight. If the mark dies, pick a new one.
      let live = target && !target.dead ? target : null;
      if (!live) {
        const candidates = enemyUnitsOf(arrow.team || "red");
        let bestDist = Infinity;
        for (const unit of candidates) {
          const d = Math.hypot(unit.x - arrow.x, unit.y - arrow.y);
          if (d < bestDist) {
            bestDist = d;
            live = unit;
          }
        }
        arrow.target = live;
      }
      if (live) {
        const desired = Math.atan2(live.y - arrow.y, live.x - arrow.x);
        let delta = desired - arrow.angle;
        while (delta > Math.PI) delta -= TAU;
        while (delta < -Math.PI) delta += TAU;
        const turn = clamp(delta, -17 * dt, 17 * dt);
        arrow.angle += turn;
        arrow.vx = Math.cos(arrow.angle) * arrow.speed;
        arrow.vy = Math.sin(arrow.angle) * arrow.speed;
      }
      arrow.life -= dt;
      arrow.x += arrow.vx * dt;
      arrow.y += arrow.vy * dt;
      arrow.trail.unshift({ x: arrow.x, y: arrow.y });
      if (arrow.trail.length > 14) arrow.trail.pop();

      const hitTarget =
        live &&
        Math.hypot(live.x - arrow.x, live.y - arrow.y) < live.r + arrow.r + 6 * scale;

      if (hitTarget || arrow.life <= 0) {
        arrow.done = true;
        const ix = hitTarget ? live.x : arrow.x;
        const iy = hitTarget ? live.y : arrow.y;
        const dir = arrow.angle;

        // An arrow makes a hole, not a shockwave: a tiny puncture flare plus a
        // streak that carries on through the target.
        spawnRing(ix, iy, 1.5 * scale, 24 * scale, 0.13, "255, 255, 255", 2.2);
        pushSignatureFx({
          kind: "pierce",
          x: ix,
          y: iy,
          angle: dir,
          length: rand(90, 150) * scale,
          width: rand(6, 10) * scale,
          rgb: "214, 190, 255",
          life: 0.2,
          maxLife: 0.2,
        });

        // Fletching shards kicked backwards in a narrow cone.
        for (let i = 0; i < 9; i += 1) {
          const a = dir + Math.PI + rand(-0.4, 0.4);
          const speed = rand(130, 330) * scale;
          particles.push({
            x: ix + rand(-3, 3) * scale,
            y: iy + rand(-3, 3) * scale,
            vx: Math.cos(a) * speed,
            vy: Math.sin(a) * speed,
            life: rand(0.16, 0.34),
            maxLife: 0.34,
            size: rand(0.7, 1.9) * scale,
            color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#c9a8ff" : "#9fd8ff",
            drag: 3.4,
            gravity: 40,
            shape: "shard",
          });
        }
        // A few motes where the head punched through.
        for (let i = 0; i < 4; i += 1) {
          const a = dir + rand(-0.2, 0.2);
          const speed = rand(150, 320) * scale;
          particles.push({
            x: ix,
            y: iy,
            vx: Math.cos(a) * speed,
            vy: Math.sin(a) * speed,
            life: rand(0.12, 0.26),
            maxLife: 0.26,
            size: rand(0.6, 1.4) * scale,
            color: "#f2ecff",
            drag: 3.8,
            gravity: 24,
            shape: "spark",
          });
        }

        if (hitTarget) {
          const hitAngle = Math.atan2(live.y - arrow.y, live.x - arrow.x);
          // A 28-arrow volley must not stack full ultimate-class feedback.
          damageFighter(live, arrow.damage, hitAngle, "ultimate", arrow.owner, { light: true });
        }
      }
    }
    S.starArrows = S.starArrows.filter((arrow) => !arrow.done && arrow.life > 0);

    // Final collapse once the volley has landed.
    if (!S.starArrows.length && S.cyreneCosmos) {
      if (!S.cyreneCosmos.burst) {
        S.cyreneCosmos.burst = true;
        triggerImpactFrame("198, 168, 255", 0.9);
      }
      S.cyreneCosmos.duration = Math.min(S.cyreneCosmos.duration, S.cyreneCosmos.time + 0.9);
    }
  }

  function drawStarArrows() {
    if (!S.starArrows || !S.starArrows.length) return;
    const scale = view.scale;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const arrow of S.starArrows) {
      if (arrow.done || arrow.delay > 0) continue;
      // Long tapering trail.
      const trail = arrow.trail;
      if (trail.length > 1) {
        for (let i = trail.length - 1; i > 0; i -= 1) {
          const a = trail[i];
          const b = trail[i - 1];
          const k = 1 - i / trail.length;
          ctx.strokeStyle = `rgba(196, 160, 255, ${0.62 * k})`;
          ctx.lineWidth = (1.2 + k * 5.2) * scale;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
        ctx.lineWidth = 1.1 * scale;
        ctx.beginPath();
        ctx.moveTo(trail[trail.length - 1].x, trail[trail.length - 1].y);
        ctx.lineTo(arrow.x, arrow.y);
        ctx.stroke();
      }
      // Arrowhead.
      ctx.save();
      ctx.translate(arrow.x, arrow.y);
      ctx.rotate(arrow.angle);
      const grad = ctx.createLinearGradient(-arrow.r * 4, 0, arrow.r * 1.4, 0);
      grad.addColorStop(0, "rgba(138, 92, 255, 0)");
      grad.addColorStop(0.6, "rgba(198, 168, 255, 0.8)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0.98)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(arrow.r * 1.6, 0);
      ctx.lineTo(-arrow.r * 0.6, -arrow.r * 0.85);
      ctx.lineTo(-arrow.r * 2.4, 0);
      ctx.lineTo(-arrow.r * 0.6, arrow.r * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawCyreneCosmos(t) {
    const cosmos = S.cyreneCosmos;
    if (!cosmos) return;
    const fade = clamp(Math.min(cosmos.time / 0.22, (cosmos.duration - cosmos.time) / 0.7), 0, 1);
    if (fade > 0) {
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      // Deep space backdrop.
      const space = ctx.createRadialGradient(
        view.w * 0.5,
        view.h * 0.38,
        20,
        view.w * 0.5,
        view.h * 0.5,
        Math.max(view.w, view.h) * 0.78,
      );
      space.addColorStop(0, `rgba(86, 52, 176, ${0.78 * fade})`);
      space.addColorStop(0.42, `rgba(28, 16, 82, ${0.74 * fade})`);
      space.addColorStop(1, `rgba(5, 2, 20, ${0.66 * fade})`);
      ctx.fillStyle = space;
      ctx.fillRect(0, 0, view.w, view.h);

      // Starfield.
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 160; i += 1) {
        const seed = i * 37.13;
        const sx = (seed * 23.7) % view.w;
        const sy = (seed * 11.9) % view.h;
        const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i));
        ctx.globalAlpha = fade * twinkle * (0.45 + (i % 5) * 0.14);
        ctx.fillStyle = i % 7 === 0 ? "#c9b6ff" : i % 3 === 0 ? "#9fd8ff" : "#ffffff";
        ctx.beginPath();
        ctx.arc(sx, sy, (0.8 + (i % 4) * 0.7) * view.scale, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Two memory ribbons sweeping out of the centre, like the reference.
      const cxr = view.w / 2;
      const cyr = view.h * 0.5;
      for (let side = -1; side <= 1; side += 2) {
        const grad = ctx.createLinearGradient(cxr, cyr, cxr + side * view.w * 0.5, cyr - view.h * 0.2);
        grad.addColorStop(0, `rgba(255, 255, 255, ${0.5 * fade})`);
        grad.addColorStop(0.45, `rgba(198, 168, 255, ${0.3 * fade})`);
        grad.addColorStop(1, "rgba(120, 90, 220, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = (10 + Math.sin(t * 2) * 2) * view.scale;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cxr, cyr);
        ctx.bezierCurveTo(
          cxr + side * view.w * 0.14,
          cyr - view.h * 0.32,
          cxr + side * view.w * 0.34,
          cyr + view.h * 0.26,
          cxr + side * view.w * 0.56,
          cyr - view.h * 0.04,
        );
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.28 * fade})`;
        ctx.lineWidth = 2.4 * view.scale;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Closing burst when the volley is spent.
    if (cosmos.time > cosmos.duration - 0.55) {
      const k = clamp((cosmos.time - (cosmos.duration - 0.55)) / 0.55, 0, 1);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const cx = view.w / 2;
      const cy = view.h / 2;
      const rays = 26;
      for (let i = 0; i < rays; i += 1) {
        const a = (i / rays) * TAU + t * 0.15;
        const len = Math.max(view.w, view.h) * 0.62 * k;
        ctx.strokeStyle = `rgba(214, 190, 255, ${0.5 * (1 - k)})`;
        ctx.lineWidth = (i % 4 === 0 ? 2.6 : 1.1) * (1 - k * 0.4);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * len * 0.12, cy + Math.sin(a) * len * 0.12);
        ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function updateMemoSprite(dt) {
    const sprite = S.memoSprite;
    if (!sprite) return;
    sprite.life -= dt;
    if (sprite.life <= 0) {
      S.memoSprite = null;
      return;
    }
    const owner = sprite.owner;
    if (!owner || owner.dead) {
      S.memoSprite = null;
      return;
    }
    sprite.angle += dt * 1.9;
    sprite.x = owner.x + Math.cos(sprite.angle) * (owner.r + 26 * view.scale);
    sprite.y = owner.y + Math.sin(sprite.angle) * (owner.r + 20 * view.scale);
    sprite.cd -= dt;
    if (sprite.cd <= 0) {
      const targets = enemyUnitsOf(sprite.team);
      if (targets.length) {
        const nearest = targets.reduce((best, unit) =>
          Math.hypot(unit.x - sprite.x, unit.y - sprite.y) <
          Math.hypot(best.x - sprite.x, best.y - sprite.y)
            ? unit
            : best,
        );
        const angle = Math.atan2(nearest.y - sprite.y, nearest.x - sprite.x);
        beams.push({
          x1: sprite.x,
          y1: sprite.y,
          x2: nearest.x,
          y2: nearest.y,
          life: 0.2,
          maxLife: 0.2,
          color: "#ffc4ec",
          rgb: "255, 196, 236",
          width: 2.4,
        });
        damageFighter(nearest, 6, angle, "technique", owner);
      }
      sprite.cd = 1.15;
    }
  }

  function drawMemoSprite(t) {
    const sprite = S.memoSprite;
    if (!sprite) return;
    const fade = clamp(sprite.life / 0.6, 0, 1);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const pulse = 0.6 + 0.4 * Math.sin(t * 6 + sprite.angle);
    const glow = ctx.createRadialGradient(sprite.x, sprite.y, 0, sprite.x, sprite.y, sprite.r * 3.4);
    glow.addColorStop(0, `rgba(255, 236, 250, ${0.9 * fade})`);
    glow.addColorStop(0.4, `rgba(255, 179, 224, ${0.5 * fade})`);
    glow.addColorStop(1, "rgba(199, 155, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sprite.x, sprite.y, sprite.r * 3.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * fade})`;
    ctx.beginPath();
    ctx.arc(sprite.x, sprite.y, sprite.r * (0.8 + pulse * 0.15), 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `rgba(199, 155, 255, ${0.7 * fade})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(sprite.x, sprite.y, sprite.r * 2.1, sprite.angle, sprite.angle + 2.2);
    ctx.stroke();
    ctx.restore();
  }

  function castExcalibur(attacker, target) {
    if (!attacker || !target || S.saberCast) return;
    S.saberCast = {
      attacker,
      target,
      phase: "stop",
      elapsed: 0,
      stopDuration: 0.35,
      chargeDuration: 0.85,
      releaseDuration: 2.8,
      chargeTick: 0,
    };
    S.darkPulse = Math.max(S.darkPulse, 0.28);
    S.screenFlash = Math.max(S.screenFlash, 0.08);
    S.screenFlashRgb = "255, 241, 196";
    S.shake = Math.max(S.shake, 3);
    showCallout("时停", "TIME STOP", true);
    showSkillToast(attacker.char, "时停", "宝具");
  }

  function updateSaberCinematic(dt) {
    const cast = S.saberCast;
    if (!cast) return;
    if (S.hitStop > 0) S.hitStop = Math.max(0, S.hitStop - dt);
    cast.elapsed += dt;
    if (cast.phase === "stop") {
      if (cast.elapsed >= cast.stopDuration) {
        cast.phase = "charge";
        cast.elapsed = 0;
        cast.chargeTick = 0;
        bus.emit("ability:cast", {
          ability: "saber.charge",
          caster: cast.attacker,
          target: cast.target,
          scale: view.scale,
        });
      }
      return;
    }
    if (cast.phase === "charge") {
      cast.chargeTick -= dt;
      if (cast.chargeTick <= 0) {
        cast.chargeTick = 0.13;
        spawnChargeSparks(cast.attacker, 7, "255, 224, 138");
        spawnRing(
          cast.attacker.x,
          cast.attacker.y,
          cast.attacker.r * (1.8 + rng.next() * 1.4),
          cast.attacker.r * 0.7,
          0.28,
          "255, 224, 138",
          1.6,
        );
        S.shake = Math.max(S.shake, 2.4);
      }
      if (cast.elapsed >= cast.chargeDuration) {
        cast.phase = "release";
        cast.elapsed = 0;
        castExcaliburRelease(cast.attacker, cast.target);
      }
      return;
    }
    if (cast.phase === "release" && cast.elapsed >= cast.releaseDuration) {
      S.saberCast = null;
    }
  }

  function castExcaliburRelease(attacker, target) {
    if (!attacker || !target) return;
    const angle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
    const dist = Math.hypot(target.x - attacker.x, target.y - attacker.y);
    const scale = view.scale;
    const length = dist + 650 * scale;
    const width = 92 * scale;
    beams.push({
      x: attacker.x,
      y: attacker.y,
      angle,
      length,
      width,
      life: 2.7,
      maxLife: 2.7,
    });
    bus.emit("ability:cast", {
      ability: "saber.excalibur",
      caster: attacker,
      target,
      scale: view.scale,
    });

    spawnRing(attacker.x, attacker.y, attacker.r * 0.5, attacker.r * 5.4, 0.55, "255, 236, 176", 3.4);
    spawnRing(attacker.x, attacker.y, attacker.r * 0.35, attacker.r * 3.2, 0.42, "111, 155, 255", 2.2);
    for (let i = 0; i < 34; i += 1) {
      const t = rand(0, length);
      const offset = rand(-width * 0.55, width * 0.55);
      const x = attacker.x + Math.cos(angle) * t - Math.sin(angle) * offset;
      const y = attacker.y + Math.sin(angle) * t + Math.cos(angle) * offset;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * rand(80, 260) * scale + rand(-30, 30) * scale,
        vy: Math.sin(angle) * rand(80, 260) * scale + rand(-30, 30) * scale,
        life: rand(0.25, 0.6),
        maxLife: 0.6,
        size: rand(1, 3) * scale,
        color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#ffe08a" : "#9fbcff",
        drag: 1.6,
        gravity: 20,
        shape: i % 4 === 0 ? "shard" : "spark",
      });
    }
    const enemies = enemyUnitsOf(attacker.team);
    let hitCount = 0;
    for (const unit of enemies) {
      if (!unit || unit.dead) continue;
      const dx = unit.x - attacker.x;
      const dy = unit.y - attacker.y;
      const along = dx * Math.cos(angle) + dy * Math.sin(angle);
      const lateral = Math.abs(-dx * Math.sin(angle) + dy * Math.cos(angle));
      if (along < -10 || along > length || lateral > width * 0.92 + unit.r) continue;
      hitCount += 1;
      damageFighter(unit, 46, angle, "ultimate", attacker);
      if (!unit.dead) {
        unit.stunTimer = Math.max(unit.stunTimer || 0, 0.82);
        unit.stunStyle = "shock";
        spawnRing(unit.x, unit.y, unit.r * 0.3, unit.r * 5.6, 0.5, "255, 236, 176", 2.4);
        spawnBurst(unit.x, unit.y, { light: "#fffdf3", hot: "#ffe08a", color: "#6f9bff", rgb: "111, 155, 255" }, 24, 310);
      }
    }
    if (!hitCount && target && !target.dead) {
      damageFighter(target, 42, angle, "ultimate", attacker);
    }
    S.screenFlash = Math.max(S.screenFlash, 0.48);
    S.screenFlashRgb = "255, 241, 196";
    S.darkPulse = Math.max(S.darkPulse, 0.38);
    S.shake = Math.max(S.shake, 28);
    S.hitStop = Math.max(S.hitStop, 0.12);
    triggerImpactLines("255, 232, 161", 1.8);

    // Saber's own light: a column dropping on the impact, a cross-burst, and a
    // glowing scar left along the beam's path.
    const ix = target && !target.dead ? target.x : attacker.x + Math.cos(angle) * dist;
    const iy = target && !target.dead ? target.y : attacker.y + Math.sin(angle) * dist;
    pushSignatureFx({
      kind: "pillar",
      x: ix,
      y: iy,
      angle,
      length: 340 * scale,
      width: 26 * scale,
      rgb: "255, 236, 176",
      maxLife: 0.9,
    });
    pushSignatureFx({
      kind: "cross",
      x: ix,
      y: iy,
      angle,
      length: 240 * scale,
      width: 20 * scale,
      rgb: "255, 246, 208",
      maxLife: 0.34,
    });
    spawnResidue("beamLine", attacker.x + Math.cos(angle) * length * 0.42, attacker.y + Math.sin(angle) * length * 0.42, {
      angle,
      length: length * 0.92,
      width: 46,
      life: 1.7,
    });
    triggerImpactFrame("255, 241, 196", 1);

    showCallout("誓约胜利之剑", "EXCALIBUR", true);
    showSkillToast(attacker.char, "誓约胜利之剑", "宝具");
  }

  function castThunderfall(attacker, target) {
    const palette = attacker.palette;
    const angle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
    target.stunTimer = Math.max(target.stunTimer, 0.55);
    target.stunStyle = "shock";
    damageFighter(target, 24, angle, "ultimate", attacker);
    S.screenFlash = Math.max(S.screenFlash, 0.18);
    S.screenFlashRgb = "255, 228, 127";
    S.shake = Math.max(S.shake, 14);

    for (let i = 0; i < 3; i += 1) {
      const offsetX = rand(-40, 40) * view.scale;
      const offsetY = rand(-24, 24) * view.scale;
      spawnLightning(
        target.x + offsetX,
        camera.y - view.h / 2 - 10,
        target.x + offsetX * 0.3,
        target.y + offsetY,
        i === 0 ? "#fffbe1" : palette.hot,
        0.42,
        12,
      );
      spawnRing(target.x + offsetX, target.y + offsetY, 2, 55 * view.scale, 0.35, palette.rgb, 1.6);
    }
    spawnBurst(target.x, target.y, palette, 20, 250);
  }

  function castAcheronUltimate(attacker, target) {
    if (!attacker || !target || attacker.dead || target.dead || S.phase !== "battle") return;
    if (S.acheron && S.acheron.active) return;
    bus.emit("ability:cast", {
      ability: "acheron.ultimate",
      caster: attacker,
      target,
    });

    const slashAngles = Array.from({ length: 9 }, (_, i) => ({
      delay: 0.42 + i * 0.115,
      angle: i * 2.399 + rand(-0.28, 0.28),
      color: i % 2 === 0 ? "#ff3f62" : "#c77bff",
      impacted: false,
    }));

    S.acheron = {
      active: true,
      owner: attacker,
      target,
      elapsed: 0,
      cameraX: target.x,
      cameraY: target.y,
      slashAngles,
      didDamage: false,
      prevTargetStun: target.stunTimer || 0,
      prevTargetStunStyle: target.stunStyle || "",
      prevOwnerStun: attacker.stunTimer || 0,
    };

    attacker.meter = 0;
    attacker.meterReady = false;
    attacker.forceDomain = false;
    attacker.techniqueCount = 0;
    attacker.ultDelay = 0;
    attacker.vx = 0;
    attacker.vy = 0;
    attacker.action = "idle";
    attacker.actionTimer = 0;
    updateMeterHud(attacker);

    target.stunTimer = Math.max(target.stunTimer || 0, 4.2);
    target.stunStyle = "bind";
    target.vx = 0;
    target.vy = 0;

    camera.x = target.x;
    camera.y = target.y;
    camera.initialized = true;
    S.darkPulse = Math.max(S.darkPulse, 0.45);
    S.shake = Math.max(S.shake, 8);
    S.hitStop = Math.max(S.hitStop, 0.06);
    refreshStatus();
  }

  function updateAcheron(dt) {
    const a = S.acheron;
    if (!a || !a.active) return;
    if (
      S.phase !== "battle" ||
      !a.owner ||
      !a.target ||
      a.owner.dead ||
      (a.target.dead && !a.didDamage)
    ) {
      endAcheronCinematic();
      return;
    }

    a.elapsed += dt;
    a.target.stunTimer = Math.max(a.target.stunTimer, 0.8);
    a.target.flash = Math.max(0, (a.target.flash || 0) - dt * 1.6);
    a.target.vx = 0;
    a.target.vy = 0;
    a.owner.vx = 0;
    a.owner.vy = 0;

    for (const slash of a.slashAngles) {
      if (slash.impacted || a.elapsed < slash.delay + 0.16) continue;
      slash.impacted = true;
      a.target.flash = Math.max(a.target.flash || 0, 0.2);
      S.hitStop = Math.max(S.hitStop, 0.045);
      S.shake = Math.max(S.shake, 8);
      S.screenFlash = Math.max(S.screenFlash, 0.08);
      S.screenFlashRgb = "255, 63, 98";
      spawnRing(a.target.x, a.target.y, a.target.r * 0.22, a.target.r * 4.2, 0.28, "255, 63, 98", 2.6);
      spawnRing(a.target.x, a.target.y, a.target.r * 0.12, a.target.r * 2.6, 0.22, "255, 244, 250", 1.4);
      spawnBurst(a.target.x, a.target.y, { light: "#fff1fb", hot: "#ff6a96", color: "#c77bff", rgb: "255, 63, 98" }, 18, 290);
      floaters.push({
        x: a.target.x + rand(-18, 18) * view.scale,
        y: a.target.y - a.target.r - rand(2, 18) * view.scale,
        vy: -28 * view.scale,
        text: "斩",
        color: slash.color === "#ff3f62" ? "#fff1fb" : "#e5c6ff",
        accent: slash.color === "#ff3f62" ? "255, 63, 98" : "199, 123, 255",
        life: 0.55,
        maxLife: 0.55,
        size: rand(9, 13) * view.scale,
      });
      if (a.slashAngles.filter((s) => s.impacted).length % 3 === 0) {
        triggerImpactLines("255, 70, 108", 0.55);
      }
    }

    if (!a.didDamage && a.elapsed >= 2.55) {
      a.didDamage = true;
      const hadVoid = (a.target.voidMark || 0) > 0;
      const angle = Math.atan2(a.target.y - a.owner.y, a.target.x - a.owner.x);
      const damage = hadVoid ? 62 : 46;
      a.target.voidMark = 0;
      damageFighter(a.target, damage, angle, "ultimate", a.owner);
      if (hadVoid && a.target && !a.target.dead) {
        floaters.push({
          x: a.target.x,
          y: a.target.y - a.target.r - 24 * view.scale,
          vy: -26 * view.scale,
          text: "虚无·引爆 +16",
          color: "#ffd9e8",
          accent: "255, 63, 98",
          life: 1.2,
          maxLife: 1.2,
          size: 12 * view.scale,
        });
      }
      S.screenFlash = Math.max(S.screenFlash, 0.4);
      S.screenFlashRgb = "255, 76, 112";
      S.shake = Math.max(S.shake, 22);
      S.hitStop = Math.max(S.hitStop, 0.12);
      triggerImpactLines("255, 70, 108", 1.35);
    }

    if (S.acheron && a.elapsed >= 3.55) endAcheronCinematic();
  }

  function endAcheronCinematic() {
    const a = S.acheron;
    if (!a) return;
    const pendingWinner = a.pendingWinner || null;
    if (a.target) {
      a.target.stunTimer = a.prevTargetStun || 0;
      a.target.stunStyle = a.prevTargetStunStyle || "";
      a.target.vx = 0;
      a.target.vy = 0;
    }
    if (a.owner) {
      a.owner.stunTimer = a.prevOwnerStun || 0;
      a.owner.vx = 0;
      a.owner.vy = 0;
    }
    S.acheron = null;
    if (pendingWinner) finishRound(pendingWinner);
  }

  function castAcheronFourPhases(attacker, target) {
    if (!attacker || !target || target.dead) return;
    const palette = attacker.palette;
    const angle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
    target.voidMark = Math.max(target.voidMark || 0, 4);
    for (let i = 0; i < 3; i += 1) {
      if (target.dead) break;
      damageFighter(target, 9, angle + rand(-0.18, 0.18), "ultimate", attacker);
      slashes.push({
        x: target.x + rand(-24, 24) * view.scale,
        y: target.y + rand(-20, 20) * view.scale,
        angle: angle + (i - 1) * 0.36 + rand(-0.12, 0.12),
        radius: target.r * (4.2 + i * 0.8),
        life: 0.24 + i * 0.03,
        maxLife: 0.3,
        rgb: i % 2 === 0 ? palette.rgb : "255, 81, 122",
        color: i % 2 === 0 ? "#d7a8ff" : "#ff6a96",
        hot: "#fff0fb",
        style: "black",
      });
    }
    for (let i = 0; i < 6; i += 1) {
      spawnLightning(
        attacker.x + rand(-30, 30) * view.scale,
        attacker.y + rand(-30, 30) * view.scale,
        target.x + rand(-56, 56) * view.scale,
        target.y + rand(-46, 46) * view.scale,
        i % 2 === 0 ? "#fff1fb" : "#ff6a96",
        0.24,
        8,
      );
    }
    spawnBurst(target.x, target.y, palette, 30, 330);
    spawnRing(target.x, target.y, target.r * 0.25, target.r * 6.4, 0.55, palette.rgb, 2.8);
    S.screenFlash = Math.max(S.screenFlash, 0.2);
    S.screenFlashRgb = "210, 128, 255";
    S.shake = Math.max(S.shake, 14);
    S.hitStop = Math.max(S.hitStop, 0.05);
  }

  function castThousandBlades(attacker, target) {
    const palette = attacker.palette;
    const angle = Math.atan2(target.y - attacker.y, target.x - attacker.x);
    damageFighter(target, 30, angle, "ultimate", attacker);
    S.screenFlash = Math.max(S.screenFlash, 0.11);
    S.screenFlashRgb = "185, 132, 255";
    S.shake = Math.max(S.shake, 12);

    // 一刀缭断 — three sweeping katana arcs stacked into a seal.
    for (let i = 0; i < 3; i += 1) {
      pushSignatureFx({
        kind: "crescent",
        x: target.x,
        y: target.y,
        angle: angle + (i - 1) * 0.9,
        radius: (86 + i * 18) * view.scale,
        width: 9 * view.scale,
        span: Math.PI * 0.95,
        rgb: "255, 106, 150",
        maxLife: 0.34 + i * 0.03,
      });
    }
    triggerImpactFrame("255, 140, 180", 0.8);

    for (let i = 0; i < 5; i += 1) {
      slashes.push({
        x: target.x + rand(-15, 15) * view.scale,
        y: target.y + rand(-15, 15) * view.scale,
        angle: angle + Math.PI * 0.6 + i * (TAU / 5) + rand(-0.3, 0.3),
        radius: (46 + i * 7) * view.scale,
        life: 0.3 + i * 0.035,
        maxLife: 0.3 + i * 0.035,
        rgb: palette.rgb,
        color: palette.color,
        hot: palette.hot,
      });
    }
    for (let i = 0; i < 4; i += 1) {
      addEchoAt(
        target.x + rand(-22, 22) * view.scale,
        target.y + rand(-22, 22) * view.scale,
        attacker.r,
        attacker,
      );
    }
    spawnBurst(target.x, target.y, palette, 24, 280);
    spawnRing(target.x, target.y, target.r * 0.3, target.r * 5.2, 0.5, palette.rgb, 2);
  }

  function updateProjectiles(dt) {
    const keep = [];

    for (const shot of projectiles) {
      shot.age += dt;
      shot.life -= dt;
      shot.trailTimer -= dt;
      if (shot.trailTimer <= 0) {
        shot.trailTimer = 0.025;
        shot.trail.unshift({ x: shot.x, y: shot.y });
        if (shot.trail.length > 11) shot.trail.pop();
      }

      const prevX = shot.x;
      const prevY = shot.y;
      let alive = shot.life > 0;

      if (shot.fusionPart) {
        const fusionTarget = shot.fusionTarget;
        if (!fusionTarget || fusionTarget.dead) {
          shot.life = 0;
          alive = false;
        } else {
          shot.fusionT = Math.min(shot.fusionDuration, shot.fusionT + dt);
          const t = clamp(shot.fusionT / Math.max(0.001, shot.fusionDuration), 0, 1);
          const u = 1 - t;
          const endX = fusionTarget.x;
          const endY = fusionTarget.y;
          shot.x = u * u * shot.fusionStartX + 2 * u * t * shot.fusionControlX + t * t * endX;
          shot.y = u * u * shot.fusionStartY + 2 * u * t * shot.fusionControlY + t * t * endY;
          shot.vx = (shot.x - prevX) / Math.max(0.001, dt);
          shot.vy = (shot.y - prevY) / Math.max(0.001, dt);
          shot.angle = Math.atan2(shot.vy, shot.vx);
          if (t >= 1) {
            shot.fusionArrived = true;
            shot.x = endX;
            shot.y = endY;
            shot.vx = 0;
            shot.vy = 0;
          }
        }
      } else {
        // Homing shots steer toward their locked target.
        if (shot.homing && !shot.homing.dead) {
          const desired = Math.atan2(shot.homing.y - shot.y, shot.homing.x - shot.x);
          const current = Math.atan2(shot.vy, shot.vx);
          const turn = clamp(angleDiff(desired, current), -7.5 * dt, 7.5 * dt);
          const speed = Math.hypot(shot.vx, shot.vy) || 1;
          const next = current + turn;
          shot.vx = Math.cos(next) * speed;
          shot.vy = Math.sin(next) * speed;
          shot.angle = next;
        }
        shot.x += shot.vx * dt;
        shot.y += shot.vy * dt;
      }

      if (alive && shot.pierce && !shot.fusionPart) {
        const margin = 180 * view.scale;
        if (
          shot.x < camera.x - view.w / 2 - margin ||
          shot.x > camera.x + view.w / 2 + margin ||
          shot.y < camera.y - view.h / 2 - margin ||
          shot.y > camera.y + view.h / 2 + margin
        ) {
          shot.life = 0;
          alive = false;
        }
      }

      if (alive && shot.type === "reversal" && shot.bounces > 0) {
        let bounced = false;
        for (const panel of MIRROR_PANELS) {
          if (panel.axis === "x") {
            const crossed = (prevX - panel.x) * (shot.x - panel.x) <= 0 && Math.abs(shot.x - prevX) > 0.001;
            if (!crossed) continue;
            const t = (panel.x - prevX) / (shot.x - prevX);
            const hitY = prevY + (shot.y - prevY) * t;
            if (hitY < panel.y - shot.r || hitY > panel.y + panel.h + shot.r) continue;
            shot.vx *= -1;
            shot.x = panel.x + Math.sign(prevX - panel.x || 1) * (panel.w / 2 + shot.r + 1);
            bounced = true;
            break;
          }
          const crossed = (prevY - panel.y) * (shot.y - panel.y) <= 0 && Math.abs(shot.y - prevY) > 0.001;
          if (!crossed) continue;
          const t = (panel.y - prevY) / (shot.y - prevY);
          const hitX = prevX + (shot.x - prevX) * t;
          if (hitX < panel.x - shot.r || hitX > panel.x + panel.w + shot.r) continue;
          shot.vy *= -1;
          shot.y = panel.y + Math.sign(prevY - panel.y || 1) * (panel.h / 2 + shot.r + 1);
          bounced = true;
          break;
        }

        if (bounced) {
          shot.bounces -= 1;
          shot.angle = Math.atan2(shot.vy, shot.vx);
          spawnRing(shot.x, shot.y, 4 * view.scale, 46 * view.scale, 0.45, "255, 108, 104", 2.2);
          spawnRing(shot.x, shot.y, 2 * view.scale, 28 * view.scale, 0.36, "255, 246, 230", 1.3);
          spawnBurst(shot.x, shot.y, shot.palette, 15, 200);
          S.shake = Math.max(S.shake, 5);
          S.screenFlash = Math.max(S.screenFlash, 0.07);
          S.screenFlashRgb = "255, 102, 102";
        }
      }

      const candidates = S.mode === "horde"
        ? (shot.owner && shot.owner.team === "red" ? S.horde.mobs : [])
        : shot.owner
          ? enemyUnitsOf(shot.owner.team)
          : [red, blue].filter(Boolean);
      let target = null;
      for (const candidate of candidates) {
        if (!candidate || candidate.dead) continue;
        if (shot.hitTargets && shot.hitTargets.has(candidate)) continue;
        if (Math.hypot(candidate.x - shot.x, candidate.y - shot.y) < candidate.r + shot.r) {
          target = candidate;
          break;
        }
      }
      if (alive && target && !target.dead && S.phase === "battle" && !shot.fusionPart) {
        const hitDist = Math.hypot(target.x - shot.x, target.y - shot.y);
        if (hitDist < target.r + shot.r) {
          const isTechnique =
            shot.type === "blue" ||
            shot.type === "purple" ||
            shot.type === "unlimited" ||
            shot.type === "fire" ||
            shot.type === "dismantle" ||
            shot.type === "reversal";
          const projectileKind =
            shot.type === "purple" || shot.type === "unlimited" || shot.type === "caladbolg"
              ? "ultimate"
              : isTechnique
                ? "technique"
                : "ranged";
          const landed = damageFighter(target, shot.damage, shot.angle, projectileKind, shot.owner);
          if (shot.type === "caladbolg" && !shot.exploded) {
            shot.exploded = true;
            caladbolgImpact(target.x, target.y, shot.owner);
          }
          // Cyrene's basic bolt punches in and leaves frost behind.
          if (shot.charId === "cyrene" && shot.type !== "caladbolg") {
            pushSignatureFx({
              kind: "cross",
              x: target.x,
              y: target.y,
              angle: shot.angle,
              length: 74 * view.scale,
              width: 9 * view.scale,
              rgb: "199, 155, 255",
              maxLife: 0.22,
            });
            spawnResidue("frost", target.x, target.y, {
              length: 48,
              width: 8,
              life: 0.9,
            });
          }
          spawnBurst(shot.x, shot.y, shot.palette, 12, 140);
          spawnRing(shot.x, shot.y, shot.r, shot.r * 5.5, 0.35, shot.palette.rgb, 1.5);

          if (landed && S.phase === "battle" && shot.owner) {
            if (shot.type === "blue") {
              const charged = !!shot.charged;
              const pullAngle = charged
                ? Math.atan2(shot.y - target.y, shot.x - target.x)
                : Math.atan2(shot.owner.y - target.y, shot.owner.x - target.x);
              const pullForce = (charged ? 170 : 310) * view.scale;
              target.vx += Math.cos(pullAngle) * pullForce;
              target.vy += Math.sin(pullAngle) * pullForce;
              target.slowTimer = Math.max(target.slowTimer, charged ? 0.95 : 1.4);
              target.slowFactor = 0.78;
              spawnRing(target.x, target.y, target.r * 0.5, target.r * 3.4, 0.4, shot.palette.rgb, 1.5);
              // 苍 collapses space inward instead of just popping.
              pushSignatureFx({
                kind: "converge",
                x: target.x,
                y: target.y,
                radius: target.r * 5.4,
                rgb: "88, 207, 255",
                maxLife: 0.3,
              });
              for (let i = 0; i < 5; i += 1) {
                const a = rand(0, TAU);
                particles.push({
                  x: target.x + Math.cos(a) * target.r,
                  y: target.y + Math.sin(a) * target.r,
                  vx: -Math.cos(a) * rand(20, 70) * view.scale,
                  vy: -Math.sin(a) * rand(20, 70) * view.scale,
                  life: rand(0.2, 0.4),
                  maxLife: 0.4,
                  size: rand(0.8, 1.7) * view.scale,
                  color: shot.palette.light,
                  drag: 1.8,
                  gravity: 0,
                  shape: "dot",
                });
              }
            } else if (shot.type === "fire") {
              target.slowTimer = Math.max(target.slowTimer, 1);
              target.slowFactor = 0.86;
              spawnRing(target.x, target.y, target.r * 0.3, target.r * 3.6, 0.45, "255, 104, 69", 2);
              spawnBurst(target.x, target.y, { light: "#ffe5b3", hot: "#ff9552", color: "#ff4b36", rgb: "255, 75, 54" }, 16, 220);
              // 竈·開 — the fire collapses inward, then scorches the ground.
              pushSignatureFx({
                kind: "converge",
                x: target.x,
                y: target.y,
                radius: target.r * 5.2,
                rgb: "255, 120, 60",
                maxLife: 0.3,
              });
              pushSignatureFx({
                kind: "starburst",
                x: target.x,
                y: target.y,
                radius: target.r * 6,
                width: 7 * view.scale,
                rays: 11,
                rgb: "255, 138, 72",
                maxLife: 0.34,
              });
              spawnResidue("scorch", target.x, target.y, { length: 78, width: 14, life: 2.2 });
              triggerImpactFrame("255, 150, 90", 0.55);
            } else if (shot.type === "hound") {
              // 赤原猎犬 — a narrow penetrating streak along the arrow. The bite
              // slows the mark so the melee archer can actually close the gap.
              pushSignatureFx({
                kind: "pierce",
                x: target.x,
                y: target.y,
                angle: shot.angle,
                length: 150 * view.scale,
                width: 8 * view.scale,
                rgb: "159, 216, 255",
                maxLife: 0.24,
              });
              if (!target.dead) {
                target.slowTimer = Math.max(target.slowTimer || 0, 0.9);
                target.slowFactor = 0.55;
              }
            } else if (shot.type === "reversal") {
              const push = 480 * view.scale;
              target.vx += Math.cos(shot.angle) * push;
              target.vy += Math.sin(shot.angle) * push;
              spawnRing(target.x, target.y, target.r * 0.3, target.r * 8.5, 0.55, "255, 47, 70", 3.2);
              spawnRing(target.x, target.y, target.r * 0.2, target.r * 5.2, 0.4, "255, 247, 237", 1.8);
              spawnRing(target.x, target.y, target.r * 0.12, target.r * 3.2, 0.3, "40, 2, 10", 2);
              // 赫 — repulsion erupts outward as hard spikes.
              pushSignatureFx({
                kind: "starburst",
                x: target.x,
                y: target.y,
                radius: target.r * 7,
                width: 8 * view.scale,
                rays: 14,
                rgb: "255, 62, 103",
                maxLife: 0.36,
              });
              spawnBurst(
                target.x,
                target.y,
                { light: "#fff4e8", hot: "#ffb177", color: "#ff2f46", rgb: "255, 47, 70" },
                34,
                360,
              );
              for (let i = 0; i < 6; i += 1) {
                spawnLightning(
                  target.x + rand(-90, 90) * view.scale,
                  target.y + rand(-90, 90) * view.scale,
                  target.x,
                  target.y,
                  i % 3 === 0 ? "#fff7ee" : i % 2 === 0 ? "#ff3048" : "#ff9a7a",
                  0.2 + rand(0, 0.08),
                  6,
                );
              }
              S.screenFlash = Math.max(S.screenFlash, 0.18);
              S.screenFlashRgb = "255, 65, 86";
              S.shake = Math.max(S.shake, 12);
              S.hitStop = Math.max(S.hitStop, 0.045);
              S.darkPulse = Math.max(S.darkPulse, 0.08);
            } else if (shot.type === "purple" || shot.type === "unlimited") {
              const unlimited = shot.type === "unlimited";
              spawnRing(target.x, target.y, target.r * 0.3, target.r * (unlimited ? 10 : 8.6), 0.75, "194, 128, 255", 3.6);
              spawnRing(target.x, target.y, target.r * 0.2, target.r * 5.6, 0.52, "255, 255, 255", 2);
              spawnRing(target.x, target.y, target.r * 0.16, target.r * 3.8, 0.42, "79, 18, 139", 2.4);
              // 茈 — virtual mass tears outward in hard rays.
              pushSignatureFx({
                kind: "starburst",
                x: target.x,
                y: target.y,
                radius: target.r * (unlimited ? 10 : 8.4),
                width: (unlimited ? 9 : 7) * view.scale,
                rays: unlimited ? 18 : 14,
                rgb: "163, 77, 255",
                maxLife: 0.42,
              });
              triggerImpactFrame("186, 130, 255", unlimited ? 0.9 : 0.7);
              spawnBurst(
                target.x,
                target.y,
                unlimited
                  ? { light: "#fff6ff", hot: "#e2b5ff", color: "#a34dff", rgb: "163, 77, 255" }
                  : { light: "#fff4ff", hot: "#d8a6ff", color: "#9b3dff", rgb: "155, 61, 255" },
                unlimited ? 58 : 46,
                unlimited ? 440 : 380,
              );
              for (let i = 0; i < (unlimited ? 8 : 6); i += 1) {
                spawnLightning(
                  target.x + rand(-120, 120) * view.scale,
                  target.y + rand(-120, 120) * view.scale,
                  target.x,
                  target.y,
                  i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#d8a6ff" : "#9b3dff",
                  0.3,
                  8,
                );
              }
              floaters.push({
                x: target.x,
                y: target.y - target.r - 30 * view.scale,
                vy: -20 * view.scale,
                text: unlimited ? "无限制·茈" : "茈",
                color: "#fff6ff",
                accent: "173, 107, 255",
                life: 1,
                maxLife: 1,
                size: (unlimited ? 22 : 30) * view.scale,
              });
              S.screenFlash = Math.max(S.screenFlash, unlimited ? 0.34 : 0.26);
              S.screenFlashRgb = "213, 164, 255";
              S.darkPulse = Math.max(S.darkPulse, unlimited ? 0.48 : 0.38);
              S.shake = Math.max(S.shake, unlimited ? 22 : 18);
              S.hitStop = Math.max(S.hitStop, unlimited ? 0.095 : 0.085);
            } else if (shot.type === "dismantle") {
              slashes.push({
                x: target.x,
                y: target.y,
                angle: rand(0, TAU),
                radius: target.r * 2.6,
                life: 0.28,
                maxLife: 0.28,
                rgb: shot.palette.rgb,
                color: "#ff3c51",
                hot: "#ffe4d5",
                style: "black",
              });
            }

            if (isTechnique) {
              recordStrike(shot.owner, target, "technique");
            }
          }

          if (landed && S.phase === "battle" && !target.dead && shot.owner && shot.buildMeter !== false) {
            registerHit(shot.owner, target, shot.damage);
          }
          if (shot.pierce) {
            if (!shot.hitTargets) shot.hitTargets = new Set();
            shot.hitTargets.add(target);
          } else {
            alive = false;
          }
        }
      }

      if (alive) keep.push(shot);
      else if (shot.type === "caladbolg" && !shot.exploded) {
        // A miss still detonates where the arrow ran out.
        shot.exploded = true;
        caladbolgImpact(shot.x, shot.y, shot.owner);
      }
    }

    projectiles = keep;
    resolveCangHeFusion();
  }

  function spawnSukunaImpact(x, y, power = 1, angle = 0, target = null) {
    const scale = view.scale;
    const p = clamp(power, 0.65, 2);
    const radius = target ? target.r : 20 * scale;

    spawnRing(x, y, radius * 0.18, radius * (3.4 + p * 1.6), 0.34 + p * 0.05, "255, 42, 62", 2.4 + p);
    spawnRing(x, y, radius * 0.12, radius * (2.2 + p), 0.26, "255, 248, 235", 1.6);
    spawnRing(x, y, radius * 0.3, radius * (1.5 + p * 0.5), 0.42, "20, 2, 8", 2.6);
    triggerImpactLines("255, 45, 65", 0.45 * p);

    slashes.push({
      x,
      y,
      angle: angle + rand(-0.35, 0.35),
      radius: radius * (2.9 + p * 0.7),
      life: 0.3,
      maxLife: 0.3,
      rgb: "255, 48, 70",
      color: "#ff304f",
      hot: "#fff2e3",
      style: "black",
    });
    if (!reduceMotion) {
      slashes.push({
        x,
        y,
        angle: angle + Math.PI / 2 + rand(-0.45, 0.45),
        radius: radius * (2.2 + p * 0.55),
        life: 0.24,
        maxLife: 0.24,
        rgb: "255, 238, 220",
        color: "#fff8ef",
        hot: "#ffab8d",
        style: "black",
      });
    }

    for (let i = 0; i < (reduceMotion ? 3 : 6); i += 1) {
      const a = angle + rand(-1.25, 1.25);
      spawnLightning(
        x + rand(-radius, radius) * 0.5,
        y + rand(-radius, radius) * 0.5,
        x + Math.cos(a) * radius * rand(1.8, 3.8),
        y + Math.sin(a) * radius * rand(1.8, 3.8),
        i % 3 === 0 ? "#fff7ee" : i % 2 === 0 ? "#ff2746" : "#ff9a7a",
        0.16 + rand(0, 0.1),
        5,
      );
    }

    spawnBurst(
      x,
      y,
      { light: "#fff4e8", hot: "#ff9a78", color: "#ff2949", rgb: "255, 41, 73" },
      reduceMotion ? 10 : 18 + Math.round(p * 8),
      210 + p * 90,
    );
    for (let i = 0; i < (reduceMotion ? 2 : 5); i += 1) {
      const a = rand(0, TAU);
      particles.push({
        x: x + Math.cos(a) * rand(2, radius) * scale,
        y: y + Math.sin(a) * rand(2, radius) * scale,
        vx: Math.cos(a) * rand(35, 145) * scale,
        vy: Math.sin(a) * rand(35, 145) * scale,
        life: rand(0.24, 0.48),
        maxLife: 0.48,
        size: rand(1.3, 3.2) * scale,
        color: rng.next() < 0.45 ? "#0d0207" : "#ff3450",
        drag: 3.2,
        gravity: 22,
        shape: "spark",
      });
    }

    if (p > 1.2 || rng.next() < 0.34) {
      floaters.push({
        x: x + rand(-8, 8) * scale,
        y: y - radius - 20 * scale,
        vy: -27 * scale,
        text: p > 1.55 ? "斩！" : "斩",
        color: "#fff6ed",
        accent: "255, 38, 64",
        life: 0.72,
        maxLife: 0.72,
        size: (16 + p * 5) * scale,
      });
    }

    S.shake = Math.min(28, S.shake + 6 + p * 4);
    S.hitStop = Math.max(S.hitStop, 0.035 + p * 0.028);
    if (p > 1.25) {
      S.screenFlash = Math.max(S.screenFlash, 0.1 + p * 0.035);
      S.screenFlashRgb = "255, 42, 64";
      S.darkPulse = Math.max(S.darkPulse, 0.12 + p * 0.06);
    }
  }

  function damageFighter(target, baseDamage, angle, kind, source = null, options = null) {
    if (!target || target.dead || S.phase !== "battle") return false;
    // Dodge i-frames: a well-timed dash cancels the hit entirely.
    if ((target.invulnTimer || 0) > 0 && kind !== "domain") {
      target.evadeFlash = Math.max(target.evadeFlash || 0, 0.18);
      spawnRing(target.x, target.y, target.r * 0.5, target.r * 2.2, 0.24, "220, 240, 255", 1.4);
      return false;
    }
    bus.emit("combat:hit", {
      target,
      source,
      kind,
      amount: Number(baseDamage) || 0,
    });
    if (target.isMob) return damageHordeMob(target, baseDamage, angle, kind, source);
    if (
      S.hollow.active &&
      (S.hollow.phase === "chant" || S.hollow.phase === "pillarChant" || S.hollow.phase === "pillar") &&
      (target === red || target === blue)
    ) {
      // The sequence's setup is protected so the full 苍→赫→?chain can play out.
      target.flash = Math.max(target.flash, 0.06);
      return false;
    }

    const enrage =
      S.mode === "training"
        ? 1
        : S.elapsed > 25
          ? 1 + Math.min((S.elapsed - 25) * 0.065, 1.1)
          : 1;
    const variance =
      S.mode === "battle" || S.mode === "pve"
        ? rand(kind === "domain" ? 0.94 : 0.9, kind === "domain" ? 1.06 : 1.1)
        : 1;
    let damageValue = baseDamage * enrage * variance;
    if (target.charId === "archer") damageValue *= 0.94;
    if (target.charId === "cyrene") damageValue *= 0.9;
    if (target.isSummon && target.charId === "mahoraga") {
      target.adaptStacks = Math.min(6, (target.adaptStacks || 0) + 1);
      damageValue *= 1 - target.adaptStacks * 0.035;
    }
    if (target.voidMark > 0) damageValue *= 1.1;
    if (target.charId === "umbra") damageValue *= 0.9;

    let absorbed = 0;
    // Guard stance: a raised shield soaks most of the incoming hit.
    if (target.guardTimer > 0) {
      damageValue *= 0.28;
      if (source) {
        spawnRing(
          target.x,
          target.y,
          target.r * 0.9,
          target.r * 2.4,
          0.22,
          target.charId === "archer" ? "159, 216, 255" : "255, 196, 236",
          2,
        );
      }
    }
    if (target.shield > 0) {
      absorbed = Math.min(target.shield, damageValue);
      target.shield -= absorbed;
      damageValue -= absorbed;
      if (target.shield <= 0) target.shieldTimer = 0;
      if (!target.isSummon) updateShieldHud(target);
    }

    const damage = Math.max(0, Math.round(damageValue));
    if (damage > 0) {
      if (!target.infiniteHp) {
        target.hp = Math.max(0, target.hp - damage);
      }
      target.flash = 0.18;
      if (S.mode === "training" && target.isDummy) {
        S.training.damageDealt += damage;
        updateTrainingDamage();
      }
    } else if (absorbed > 0) {
      target.flash = 0.1;
    }
    target.hitsTaken += 1;

    const push =
      kind === "domain"
        ? 0
        : (kind === "melee"
            ? 230
            : kind === "ultimate"
              ? 280
              : kind === "blackFlash"
                ? 360
                : 130) *
          view.scale *
          enrage;
    if (damage > 0 && push > 0) {
      target.vx += Math.cos(angle) * push;
      target.vy += Math.sin(angle) * push;
    }

    const hitX = target.x + rand(-5, 5) * view.scale;
    const hitY = target.y + rand(-5, 5) * view.scale;
    const burstCount =
      kind === "ultimate" || kind === "blackFlash"
        ? 22
        : kind === "melee"
          ? 18
          : kind === "domain"
            ? 8
            : 11;
    spawnBurst(hitX, hitY, target.palette, burstCount, kind === "ultimate" || kind === "blackFlash" ? 270 : kind === "melee" ? 210 : 150);
    spawnRing(hitX, hitY, target.r * 0.25, target.r * 3.2, 0.34, "255, 255, 255", 1.4);

    if (absorbed > 0 && damage === 0) {
      floaters.push({
        x: target.x + rand(-6, 6) * view.scale,
        y: target.y - target.r - 8 * view.scale,
        vy: -28 * view.scale,
        text: `吸收-${Math.round(absorbed)}`,
        color: "#e8f5ff",
        accent: target.palette.rgb,
        life: 0.72,
        maxLife: 0.72,
        size: 12 * view.scale,
      });
    } else if (damage > 0) {
      const heavy = kind === "melee" || kind === "ultimate" || kind === "blackFlash";
      const side = rand(-1, 1) * (heavy ? 34 : 20) * view.scale;
      floaters.push({
        x: target.x + rand(-8, 8) * view.scale,
        y: target.y - target.r - 8 * view.scale,
        vy: (heavy ? -78 : -52) * view.scale,
        vx: side,
        gravity: (heavy ? 210 : 150) * view.scale,
        text: `-${damage}`,
        color: kind === "blackFlash" ? "#fff4c9" : "#ffffff",
        accent: target.palette.rgb,
        life: heavy ? 0.92 : 0.78,
        maxLife: heavy ? 0.92 : 0.78,
        size: (kind === "melee" || kind === "ultimate" ? 18 : kind === "domain" ? 12 : 15) * view.scale,
      });
    }

    const light = !!(options && options.light);
    const shakeBase = light
      ? 1.1
      : kind === "ultimate"
        ? 10
        : kind === "melee"
          ? 8.2
          : kind === "chain"
            ? 3.2
            : kind === "domain"
              ? 2.2
              : 4.4;
    S.shake = Math.min(light ? 5 : 19, S.shake + shakeBase);

    // Hitstop scales with the weight of the blow, so light taps stay snappy.
    // Rapid multi-hit sources opt out entirely, otherwise the stop is refreshed
    // every hit and the whole sequence turns into a stutter.
    const stopBase = light
      ? 0
      : kind === "blackFlash"
        ? 0.13
        : kind === "ultimate"
          ? 0.095
          : kind === "melee"
            ? 0.062
            : kind === "domain"
              ? 0.012
              : kind === "chain"
                ? 0.018
                : 0.028;
    const stop = stopBase * (1 + Math.min(0.75, damage / 95));
    if (stop > S.hitStop) {
      S.hitStop = stop;
      S.hitStopPeak = stop;
    }

    // Directional camera kick along the hit vector.
    const kick = light
      ? 0
      : (kind === "blackFlash" ? 9.5 : kind === "ultimate" ? 7.4 : kind === "melee" ? 5 : 3) *
        view.scale *
        enrage;
    if (kick > 0) {
      S.shakeDirX = Math.cos(angle);
      S.shakeDirY = Math.sin(angle);
      S.shakeDirStrength = Math.max(S.shakeDirStrength, kick);
    }

    // Squash the victim along the hit axis.
    target.squash = light
      ? Math.min(0.12, (target.squash || 0) + 0.05)
      : Math.min(0.4, (target.squash || 0) + 0.2 + damage * 0.0015);
    target.squashAngle = angle;

    // Heavy blows drop into a short slow-motion beat.
    if (!light && (kind === "blackFlash" || kind === "ultimate")) {
      if (S.slowmo < 0.16) {
        S.slowmo = 0.2;
        S.slowmoScale = 0.32;
      }
    }

    if (!target.isSummon) {
      updateFighterHud(target);
      flashPanel(target.team);
    }

    if (
      target === red &&
      target.charId === "blaze" &&
      !target.dead &&
      !S.sukunaSummoned &&
      (S.mode === "battle" || S.mode === "pve") &&
      target.hp / Math.max(1, target.maxHp) < 0.5
    ) {
      summonMahoraga(target);
    }

    if (
      source &&
      source.charId === "blaze" &&
      kind !== "domain" &&
      kind !== "reflect" &&
      (damage > 0 || absorbed > 0)
    ) {
      const power =
        kind === "blackFlash"
          ? 1.8
          : kind === "ultimate"
            ? 1.35
            : kind === "melee"
              ? 1.12
              : 0.9;
      spawnSukunaImpact(target.x, target.y, power, angle, target);
    }

    if (target.hp <= 0) {
      if (target.isDummy) {
        target.hp = 1;
      } else if (target.isSummon) {
        target.dead = true;
        spawnBurst(target.x, target.y, target.palette, reduceMotion ? 18 : 40, 290);
        spawnRing(target.x, target.y, target.r * 0.4, target.r * 6, 0.62, target.palette.rgb, 2.2);
        return true;
      } else {
        target.dead = true;
        spawnBurst(target.x, target.y, target.palette, reduceMotion ? 22 : 52, 320);
        spawnRing(target.x, target.y, target.r * 0.4, target.r * 6, 0.65, target.palette.rgb, 2);
        const ownedSummons = summons.filter(
          (unit) => unit && !unit.dead && unit.summonOwner === target,
        );
        if (ownedSummons.length > 0) {
          // Sukuna's death immediately dissolves his summons; allies still fight on.
          for (const unit of ownedSummons) {
            unit.dead = true;
            spawnBurst(unit.x, unit.y, unit.palette, reduceMotion ? 16 : 34, 260);
            spawnRing(unit.x, unit.y, unit.r * 0.3, unit.r * 5.5, 0.55, unit.palette.rgb, 2);
          }
          showSkillToast(target.char, "式神消散", "败北");
        }
        return true;
      }
    }

    if (target.charId === "blaze" && kind !== "domain" && kind !== "reflect" && damage > 0) {
      gainMeter(target, 4);
    }

    // Archer's projection builds up on every landed hit.
    if (source && source.charId === "archer" && damage > 0) {
      if (!source.projectionReady) {
        source.projectionStacks = (source.projectionStacks || 0) + 1;
        if (source.projectionStacks >= 3) {
          source.projectionStacks = 0;
          source.projectionReady = true;
          spawnRing(
            source.x,
            source.y,
            source.r * 0.4,
            source.r * 3.6,
            0.34,
            "159, 216, 255",
            1.8,
          );
        }
      }
    }

    return true;
  }

  function updateHpGhostHud(fighter) {
    if (!fighter || fighter.isSummon || fighter.isAlly) return;
    const isRed = fighter.team === "red";
    const ghost = isRed ? UI.redHpGhost : UI.blueHpGhost;
    const shell = isRed ? UI.redHpShell : UI.blueHpShell;
    if (!ghost || !shell) return;
    const max = fighter.maxHp || 1;
    const pct = clamp((fighter.hpGhost / max) * 100, 0, 100);
    ghost.style.width = `${pct}%`;
    const hurt = fighter.hpGhost > (fighter.infiniteHp ? fighter.maxHp : fighter.hp) + 0.5;
    shell.classList.toggle("is-hurt", hurt);
  }

  /* In team fights the top card follows the surviving fighter of that team, so
     it never sits at 0 / 255 while the round carries on. */
  function displayedFighter(team) {
    const primary = team === "red" ? red : blue;
    if (primary && !primary.dead) return primary;
    const allies = team === "red" ? redAllies : blueAllies;
    for (const ally of allies) {
      if (ally && !ally.dead) return ally;
    }
    return primary;
  }

  function updateFighterHud(fighter, force = false) {
    if (!fighter || fighter.isSummon) return;
    if (fighter.isAlly) {
      // Ally damage/death must still refresh their team's card.
      const primary = fighter.team === "red" ? red : blue;
      if (primary && primary !== fighter) updateFighterHud(primary, force);
      return;
    }
    const isRed = fighter.team === "red";
    const fill = isRed ? UI.redHpFill : UI.blueHpFill;
    const text = isRed ? UI.redHpText : UI.blueHpText;
    const nameEl = isRed ? UI.redName : UI.blueName;
    const ghost = isRed ? UI.redHpGhost : UI.blueHpGhost;
    const shown = displayedFighter(fighter.team) || fighter;
    const maxHp = shown.maxHp || 1;
    const pct = shown.infiniteHp ? 100 : clamp((shown.hp / maxHp) * 100, 0, 100);
    fill.style.width = `${pct}%`;
    text.textContent = shown.infiniteHp ? "∞ / ∞" : `${Math.ceil(shown.hp)} / ${maxHp}`;
    if (nameEl) {
      nameEl.textContent = shown.char ? shown.char.name : fighter.char.name;
      nameEl.classList.toggle("is-relay", shown !== fighter);
    }
    if (ghost) {
      const ghostPct = clamp(((shown.hpGhost ?? shown.hp) / maxHp) * 100, 0, 100);
      ghost.style.width = `${ghostPct}%`;
    }
    updateMeterHud(fighter);
    updateEnergyHud(fighter);
    updateShieldHud(fighter);
    if (force) {
      fill.style.transition = "none";
      void fill.offsetWidth;
      fill.style.transition = "";
    }
  }

  function updateMeterHud(fighter) {
    if (!fighter || fighter.isAlly) return;
    const isRed = fighter.team === "red";
    const row = isRed ? UI.redUltRow : UI.blueUltRow;
    const fill = isRed ? UI.redUltFill : UI.blueUltFill;
    const value = isRed ? UI.redUltValue : UI.blueUltValue;
    const label = isRed ? UI.redUltLabel : UI.blueUltLabel;
    if (!row || !fill || !value || !label) return;
    const isCursedEnergy = !!fighter.char.meter.isCursedEnergy;
    const pct = clamp((fighter.meter / fighter.meterMax) * 100, 0, 100);
    label.textContent = fighter.char.meter.label;
    fill.style.width = `${pct}%`;
    row.classList.toggle("is-ready", fighter.meterReady);
    if (fighter.meterReady) {
      const domainReady =
        !!fighter.char.domain && (fighter.domainCd || 0) <= 0 && !teamHasDomain(fighter.team);
      value.textContent = isCursedEnergy && domainReady ? "领域" : "READY";
    } else if (isCursedEnergy) {
      value.textContent = `${Math.floor(fighter.meter)} / ${fighter.meterMax}`;
    } else {
      value.textContent = `${Math.floor(fighter.meter)} / ${fighter.meterMax}`;
    }
  }

  function updateEnergyHud(fighter) {
    if (!fighter || fighter.isSummon || fighter.isAlly) return;
    const isRed = fighter.team === "red";
    const row = isRed ? UI.redEnergyRow : UI.blueEnergyRow;
    const fill = isRed ? UI.redEnergyFill : UI.blueEnergyFill;
    const value = isRed ? UI.redEnergyValue : UI.blueEnergyValue;
    if (!row || !fill || !value) return;
    const config = fighter.char.energy;
    if (!config) {
      row.hidden = true;
      return;
    }
    row.hidden = false;
    const max = fighter.energyMax || config.max || 1;
    const pct = clamp(((fighter.energy || 0) / max) * 100, 0, 100);
    fill.style.width = `${pct}%`;
    value.textContent = `${Math.floor(fighter.energy || 0)} / ${max}`;
  }

  function updateShieldHud(fighter) {
    if (!fighter || fighter.isSummon || fighter.isAlly) return;
    const isRed = fighter.team === "red";
    const chip = isRed ? UI.redShieldChip : UI.blueShieldChip;
    if (!chip) return;
    if (fighter.shield > 0) {
      chip.hidden = false;
      chip.textContent = `盾 ${Math.ceil(fighter.shield)}`;
    } else {
      chip.hidden = true;
    }
  }

  function flashPanel(team) {
    const panel = team === "red" ? UI.redPanel : UI.bluePanel;
    panel.classList.remove("is-hit");
    void panel.offsetWidth;
    panel.classList.add("is-hit");
    window.clearTimeout(panelTimers[team]);
    panelTimers[team] = window.setTimeout(() => panel.classList.remove("is-hit"), 260);
  }

  function syncScoreUI() {
    UI.redScore.textContent = String(S.scores.red);
    UI.blueScore.textContent = String(S.scores.blue);
  }

  function syncPauseUI() {
    UI.pauseBtn.classList.toggle("is-paused", S.paused);
    UI.pauseBtn.setAttribute("aria-pressed", String(S.paused));
    UI.pauseBtn.setAttribute("aria-label", S.paused ? "继续战斗" : "暂停");
    UI.pauseLabel.textContent = S.paused ? "继续" : "暂停";
    UI.pauseOverlay.hidden = !S.paused;
  }

  function setStatus(text, mode) {
    UI.statusText.textContent = text;
    UI.statusDot.className = "status-dot";
    if (mode === "live") UI.statusDot.classList.add("is-live");
    if (mode === "end") UI.statusDot.classList.add("is-end");
  }

  function refreshStatus() {
    if (S.paused) {
      setStatus("已暂停", "idle");
      return;
    }
    if (S.mode === "training") {
      if (S.domain) {
        setStatus(`领域展开 · ${S.domain.name}`, "live");
      } else if (red?.cast) {
        setStatus("术式咏唱 · 训练场", "live");
      } else {
        setStatus("训练场 · 自由操控", "live");
      }
      return;
    }
    if (S.mode === "horde") {
      setStatus(
        S.horde.over
          ? "打杂失败 · 点击重开"
          : S.domain
            ? `领域展开 · ${S.domain.name} · WAVE ${String(S.horde.wave).padStart(2, "0")}`
            : `无尽打杂 · WAVE ${String(S.horde.wave).padStart(2, "0")} · 击杀 ${S.horde.kills}`,
        S.horde.over ? "end" : "live",
      );
      return;
    }
    if (S.phase === "countdown") {
      setStatus("准备战斗", "idle");
    } else if (S.phase === "battle") {
      if (S.domain && S.domain2) {
        setStatus(`领域对抗 · ${S.domain.name} × ${S.domain2.name}`, "live");
      } else if (S.domain) {
        const voidActive =
          S.domain.type === "void" &&
          !S.domain.clash &&
          S.domain.maxTimer - S.domain.timer >= 1;
        setStatus(voidActive ? "无量空处 · 对手行动停止" : `领域展开 · ${S.domain.name}`, "live");
      } else {
        setStatus(S.overtime ? "决胜阶段 · 伤害递增" : "AI 正在交战", "live");
      }
    } else if (S.phase === "result") {
      const winnerName = teamRepresentative(S.winner)?.name;
      setStatus(winnerName ? `${winnerName} 获胜` : "回合结束", "end");
    }
  }

  function togglePause() {
    if (S.phase === "result") return;
    S.paused = !S.paused;
    syncPauseUI();
    refreshStatus();
    if (S.horde.active) updateHordeHud();
    syncBgm();
  }

  function setSpeed(value) {
    S.speed = value;
    for (const button of UI.speedButtons) {
      const active = Number(button.dataset.speed) === value;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    }
  }

  /* ------------------------------------------------------------------------
     Training field
     ------------------------------------------------------------------------ */

  function trainingDefaultHint() {
    const me = red;
    if (!me) return "";
    let hint = "WASD 移动 · 鼠标瞄准 · J 普攻 / F 近战 / K 战术 / L 术式";
    if (me.char.domain) hint += " / U 领域";
    if (me.charId === "frost") {
      hint += " · J 近战积攒咒力 · F 苍（2 咒力） · G 演示苍赫融合 · 苍命中后接 J 触发黑闪";
    } else if (me.charId === "blaze") {
      hint += " · 解或竈命中后接普攻可触发黑闪";
    }
    return hint;
  }

  function setTrainingHint(text, duration = 2.2) {
    if (!S.training.active) return;
    S.training.hint = text;
    S.training.hintTimer = duration;
    if (UI.trainingHint) UI.trainingHint.textContent = text;
  }

  function updateTrainingDamage() {
    if (UI.trainingDamage) {
      UI.trainingDamage.textContent = String(Math.round(S.training.damageDealt));
    }
  }

  function getTrainingAim() {
    let x;
    let y;
    if (S.training.mouse.set) {
      x = S.training.mouse.x;
      y = S.training.mouse.y;
    } else if (blue) {
      x = blue.x;
      y = blue.y;
    } else {
      x = camera.x;
      y = camera.y;
    }
    return {
      x: clamp(x, -1e6, 1e6),
      y: clamp(y, -1e6, 1e6),
    };
  }

  function makeTrainingAimTarget(aim) {
    return { x: aim.x, y: aim.y, vx: 0, vy: 0, r: 0, dead: false, team: "blue" };
  }

  /* ------------------------------------------------------------------
     Cinematic camera and skill showcase
     ------------------------------------------------------------------ */

  function updateCine(dt) {
    const cine = S.cine;
    if (!cine) return;
    const target = Number.isFinite(cine.targetZoom) ? cine.targetZoom : 1;
    const speed = 1 - Math.exp(-4.2 * dt);
    cine.zoom += (target - cine.zoom) * speed;
    if (Math.abs(cine.zoom - target) < 0.002) cine.zoom = target;
    if (cine.punch > 0) {
      cine.punch = Math.max(0, cine.punch - dt * 2.4);
      cine.zoom += Math.sin(cine.punch * 26) * cine.punch * 0.012;
    }
  }

  function setCine(options = {}) {
    if (!S.cine) S.cine = { zoom: 1, targetZoom: 1, focus: null, punch: 0 };
    if (options.reset) {
      S.cine = options.keep ? S.cine : { zoom: 1, targetZoom: 1, focus: null, punch: 0 };
      return;
    }
    if (Number.isFinite(options.zoom)) S.cine.targetZoom = options.zoom;
    if (options.focus) S.cine.focus = { x: options.focus.x, y: options.focus.y };
    if (options.clearFocus) S.cine.focus = null;
    if (options.punch) S.cine.punch = Math.max(S.cine.punch || 0, options.punch);
  }

  function showcaseSteps(character) {
    const steps = [
      { key: "attack", label: character.attack.name, sub: "普通攻击" },
      { key: "tactical", label: character.tactical.name, sub: "战术" },
      { key: "ultimate", label: character.ultimate.name, sub: "终结技" },
    ];
    if (character.guard) {
      steps.splice(2, 0, { key: "guard", label: character.guard.name, sub: "格挡" });
    }
    if (character.domain) {
      steps.push({ key: "domain", label: character.domain.name, sub: "领域展开" });
    }
    return steps;
  }

  function enterShowcase(characterId) {
    const character = getCharacter(characterId);
    if (!character) return;
    if (S.mode !== "training") enterTraining();
    setupTrainingArena(character.id);
    S.showcase = {
      active: true,
      characterId: character.id,
      steps: showcaseSteps(character),
      index: -1,
      timer: 1.4,
      transition: true,
    };
    setCine({ reset: true });
    setCine({ zoom: 1.12 });
    refreshStatus();
    showShowcaseCard(character.name, `${character.en} · 技能演示`);
  }

  function exitShowcase() {
    S.showcase = null;
    setCine({ reset: true });
    hideShowcaseCard();
  }

  function updateShowcase(dt) {
    const sc = S.showcase;
    if (!sc || !sc.active) return;
    if (S.paused || modalOpen) return;
    sc.timer -= dt;
    if (sc.timer > 0) return;

    sc.index += 1;
    if (sc.index >= sc.steps.length) {
      sc.index = -1;
      sc.timer = 1.8;
      showShowcaseCard("演示结束", "SHOWCASE COMPLETE");
      setCine({ zoom: 1.06 });
      return;
    }

    const step = sc.steps[sc.index];
    showShowcaseCard(step.label, step.sub);
    if (red) {
      red.meter = red.meterMax;
      red.meterReady = true;
      updateMeterHud(red);
    }
    if (step.key === "attack") trainingBasicAttack();
    else if (step.key === "tactical") trainingTactical();
    else if (step.key === "guard") castGuard(red);
    else if (step.key === "ultimate") trainingUltimate();
    else if (step.key === "domain") trainingDomain();

    const heavy = step.key === "ultimate" || step.key === "domain";
    sc.timer = heavy ? 3.6 : 2.1;
    setCine({ zoom: heavy ? 1.32 : 1.16, punch: 0.6 });
    if (red) S.cine.focus = { x: red.x, y: red.y };
  }

  function showShowcaseCard(title, subtitle) {
    if (!UI.showcaseCard) return;
    UI.showcaseCard.hidden = false;
    if (UI.showcaseTitle) UI.showcaseTitle.textContent = title;
    if (UI.showcaseSub) UI.showcaseSub.textContent = subtitle;
    UI.showcaseCard.classList.remove("is-in");
    void UI.showcaseCard.offsetWidth;
    UI.showcaseCard.classList.add("is-in");
  }

  function hideShowcaseCard() {
    if (!UI.showcaseCard) return;
    UI.showcaseCard.hidden = true;
    UI.showcaseCard.classList.remove("is-in");
  }

  function enterTraining() {
    if (S.mode === "pve") exitPve();
    if (S.mode === "training") {
      exitTraining();
      return;
    }
    if (S.horde.active) exitHorde();
    resetHollowState();
    if (modalOpen) closeActiveModal();

    S.training.savedLineup = { ...S.lineup };
    S.training.savedScores = { ...S.scores };
    S.training.savedRound = S.round;
    S.training.savedCameraMode = camera.mode;
    S.training.active = true;
    S.mode = "training";
    S.training.freeCast = UI.trainingFreeCast ? UI.trainingFreeCast.checked : true;
    S.training.keys.clear();
    S.training.touchMove = { up: false, down: false, left: false, right: false };
    S.training.mouse = { x: 0, y: 0, set: false };
    camera.mode = "auto";

    document.body.classList.add("is-training");
    UI.trainingDock.hidden = false;
    UI.trainingBtn.classList.add("is-active");
    UI.trainingBtnLabel.textContent = "返回对战";
    UI.trainingBtn.setAttribute("aria-label", "返回自动对战");
    UI.modeBadgeText.textContent = "TRAINING · FREE CONTROL";
    UI.roundLabel.textContent = "TRAINING";
    UI.shortcutHint.innerHTML = "<span><kbd>WASD</kbd> 移动</span><span><kbd>鼠标</kbd> 瞄准</span>";

    resize();
    setupTrainingArena(S.lineup.red === "dummy" ? "blaze" : S.lineup.red);
    syncBgm();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }

  function exitTraining() {
    if (!S.training.active) return;

    cancelIncantation();
    S.training.active = false;
    S.mode = "battle";
    S.domain = null;
    S.domain2 = null;
    S.domainClash = null;
    S.training.keys.clear();
    S.training.touchMove = { up: false, down: false, left: false, right: false };
    S.training.mouse.set = false;

    if (UI.blackFlash) {
      window.clearTimeout(blackFlashTimer);
      UI.blackFlash.hidden = true;
      UI.blackFlash.classList.remove("is-visible");
    }
    if (UI.incantation) UI.incantation.classList.remove("is-suppressed");

    document.body.classList.remove("is-training");
    UI.trainingDock.hidden = true;
    UI.trainingBtn.classList.remove("is-active");
    UI.trainingBtnLabel.textContent = "训练场";
    UI.trainingBtn.setAttribute("aria-label", "进入训练场");
    UI.modeBadgeText.textContent = "6 FIGHTERS + 2 SUMMONS";
    UI.roundLabel.textContent = "ROUND";
    UI.shortcutHint.innerHTML = "<span><kbd>SPACE</kbd> 暂停</span><span><kbd>C</kbd> 镜头</span><span><kbd>E</kbd> 放大</span>";

    if (S.training.savedLineup) S.lineup = { ...S.training.savedLineup };
    if (S.training.savedScores) S.scores = { ...S.training.savedScores };
    camera.mode = S.training.savedCameraMode || "auto";
    const round = S.training.savedRound || 1;

    resize();
    syncLineupPresentation();
    syncScoreUI();
    renderCodexRoster();
    beginRound(round);
  }

  function populateHordeCharacters() {
    if (!UI.hordeCharacter) return;
    UI.hordeCharacter.innerHTML = CHARACTER_ORDER.map((id) => {
      const character = getCharacter(id);
      return `<option value="${character.id}">${escapeHtml(character.name)} · ${character.en}</option>`;
    }).join("");
  }

  function clearHordeEffects() {
    S.horde.mobs = [];
    S.horde.shots = [];
    projectiles = [];
    particles = [];
    rings = [];
    slashes = [];
    beams = [];
    floaters = [];
    echoes = [];
    bolts = [];
   S.memoSprite = null;
    S.cyreneCosmos = null;
    S.starArrows = [];
    S.sigFx = [];
    S.residues = [];
    S.ultClash = null;
    S.lastUltimate = null;
    // Round-local memory: a fresh round starts at elapsed 0, so the previous
    // round's timestamps would read as "just cast" and mute both teams.
    S.lastUltimateByTeam = { red: -99, blue: -99 };
  }

  function clearHordeOverlays() {
    hideCallout();
    S.calloutLife = 0;
    if (UI.skillToast) {
      window.clearTimeout(toastTimer);
      window.clearTimeout(toastHideTimer);
      UI.skillToast.classList.remove("is-visible");
      UI.skillToast.hidden = true;
    }
    if (UI.blackFlash) {
      window.clearTimeout(blackFlashTimer);
      UI.blackFlash.hidden = true;
      UI.blackFlash.classList.remove("is-visible");
    }
    if (UI.incantation) {
      UI.incantation.classList.remove("is-visible", "is-suppressed");
    }
  }

  function setupHordePlayer() {
    const characterId = CHARACTERS[S.horde.characterId] ? S.horde.characterId : "blaze";
    S.lineup.red = characterId;
    red = createFighter("red");
    blue = null;
    summons = [];
    red.x = 0;
    red.y = 0;
    red.vx = 0;
    red.vy = 0;
    red.hp = red.maxHp;
    red.dead = false;
    red.flash = 0;
    red.meter = 0;
    red.meterReady = false;
    red.cooldown = 0;
    red.tacticCd = 0;
    red.specialCd = 0;
    red.domainCd = 0;
    red.meleeCd = 0;
    red.shield = 0;
    red.slowTimer = 0;
    red.stunTimer = 0;
    red.trail = [];
    constrainFighter(red);
    updateFighterHud(red, true);
  }

  function resetHordeRun() {
    S.horde.kills = 0;
    S.horde.wave = 1;
    S.horde.spawnTimer = 0.2;
    S.horde.spawnSide = 0;
    S.horde.hudTimer = 0;
    S.horde.over = false;
    S.horde.domainTimer = 0;
    S.horde.domainTick = 0;
    clearDomains();
    for (const key of Object.keys(S.horde.cooldowns)) S.horde.cooldowns[key] = 0;
    S.horde.keys.clear();
    S.horde.mouse.set = false;
    S.paused = false;
    S.phase = "battle";
    syncPauseUI();
    clearHordeEffects();
    clearHordeOverlays();
    S.elapsed = 0;
    S.lastTimerSec = -1;
    S.shake = 0;
    S.hitStop = 0;
    S.screenFlash = 0;
    S.impactLines = 0;
    S.darkPulse = 0;
    setupHordePlayer();
    camera.mode = "auto";
    camera.initialized = false;
    resize();
    snapCamera();
    for (let i = 0; i < 6; i += 1) spawnHordeMob(true);
    updateHordeHud();
    refreshStatus();
  }

  function enterHorde() {
    if (S.mode === "pve") exitPve();
    if (S.horde.active) {
      exitHorde();
      return;
    }
    if (S.mode === "training") exitTraining();
    if (modalOpen) closeActiveModal();

    S.horde.savedLineup = { ...S.lineup };
    S.horde.savedScores = { ...S.scores };
    S.horde.savedRound = S.round;
    S.horde.savedCameraMode = camera.mode;
    const preferred = UI.hordeCharacter?.value || S.lineup.red;
    S.horde.characterId = CHARACTERS[preferred] ? preferred : "blaze";
    S.horde.active = true;
    S.mode = "horde";
    S.phase = "battle";
    S.paused = false;
    S.domain = null;
    S.domain2 = null;
    S.domainClash = null;
    S.incantation = null;
    resetHollowState();
    document.body.classList.add("is-horde");
    UI.trainingDock.hidden = true;
    UI.hordeHud.hidden = false;
    UI.hordeBtn.classList.add("is-active");
    UI.hordeBtnLabel.textContent = "退出打杂";
    UI.hordeBtn.setAttribute("aria-label", "退出无尽打杂");
    UI.modeBadgeText.textContent = "HORDE · ENDLESS";
    UI.roundLabel.textContent = "HORDE";
    UI.roundNumber.textContent = "∞";
    UI.timer.textContent = "00:00";
    UI.redFaction.textContent = "P1 · 打杂";
    UI.blueFaction.textContent = "HORDE";
    UI.shortcutHint.innerHTML = "<span><kbd>WASD</kbd> 移动</span><span><kbd>J</kbd> 普攻</span><span><kbd>ESC</kbd> 退出</span>";
    if (UI.hordeCharacter) UI.hordeCharacter.value = S.horde.characterId;
    resize();
    resetHordeRun();
    syncLineupPresentation();
    UI.redFaction.textContent = "P1 · 打杂";
    UI.blueFaction.textContent = "HORDE";
    updateFighterHud(red, true);
    syncBgm();
  }

  function exitHorde() {
    if (!S.horde.active) return;
    S.horde.active = false;
    S.horde.over = false;
    S.horde.keys.clear();
    clearHordeEffects();
    S.horde.domainTimer = 0;
    document.body.classList.remove("is-horde");
    UI.hordeHud.hidden = true;
    UI.hordeBtn.classList.remove("is-active");
    UI.hordeBtnLabel.textContent = "无尽打杂";
    UI.hordeBtn.setAttribute("aria-label", "进入无尽打杂");
    UI.modeBadgeText.textContent = "6 FIGHTERS + 2 SUMMONS";
    UI.roundLabel.textContent = "ROUND";
    UI.roundNumber.textContent = "01";
    UI.shortcutHint.innerHTML = "<span><kbd>SPACE</kbd> 暂停</span><span><kbd>C</kbd> 镜头</span><span><kbd>E</kbd> 放大</span>";
    if (S.horde.savedLineup) S.lineup = { ...S.horde.savedLineup };
    if (S.horde.savedScores) S.scores = { ...S.horde.savedScores };
    camera.mode = S.horde.savedCameraMode || "auto";
    const round = S.horde.savedRound || 1;
    S.mode = "battle";
    resize();
    syncLineupPresentation();
    syncScoreUI();
    renderCodexRoster();
    beginRound(round);
  }

  function restartHorde() {
    if (!S.horde.active) {
      enterHorde();
      return;
    }
    resetHordeRun();
  }

  function updateHordeHud() {
    if (!UI.hordeHud) return;
    UI.hordeWave.textContent = String(S.horde.wave).padStart(2, "0");
    UI.hordeKills.textContent = String(S.horde.kills);
    UI.hordeState.textContent = S.horde.over ? "倒下 · 重开" : S.paused ? "暂停" : "生存";
  }

  function hordeGameOver() {
    if (S.horde.over) return;
    S.horde.over = true;
    if (red) {
      red.hp = 0;
      red.dead = true;
      updateFighterHud(red, true);
      spawnBurst(red.x, red.y, red.palette, 40, 320);
      spawnRing(red.x, red.y, red.r * 0.4, red.r * 7, 0.7, red.palette.rgb, 2.4);
    }
    S.shake = Math.max(S.shake, 18);
    S.screenFlash = Math.max(S.screenFlash, 0.22);
    S.screenFlashRgb = "255, 80, 85";
    showCallout("HORDE", "倒下了", true);
    updateHordeHud();
    refreshStatus();
  }


  function spawnHordeMob(initial = false) {
    if (!red || S.horde.mobs.length >= 72) return;
    const scale = view.scale;
    const wave = S.horde.wave;
    const side = initial ? Math.floor(rand(0, 4)) : S.horde.spawnSide++ % 4;
    const angle = side * (TAU / 4) + rand(-0.42, 0.42);
    const distance = Math.min(view.w, view.h) * 0.46 + rand(30, 100) * scale;
    const hp = 12 + wave * 6 + Math.round(rand(0, 6));
    S.horde.mobs.push({
      x: red.x + Math.cos(angle) * distance,
      y: red.y + Math.sin(angle) * distance,
      r: (11 + Math.min(10, wave) * 0.6) * scale,
      hp,
      maxHp: hp,
      speed: (58 + wave * 5.5) * scale,
      damage: 3 + wave * 0.45,
      hitCd: rand(0.2, 0.8),
      flash: 0,
      dead: false,
      age: 0,
      phase: rand(0, TAU),
      color: rng.next() < 0.3 ? "#ff9a6c" : "#ff405b",
      rgb: rng.next() < 0.3 ? "255, 154, 108" : "255, 64, 91",
      isMob: true,
      team: "blue",
      charId: "mob",
      char: MOB_CHAR,
      palette: MOB_PALETTE,
      vx: 0,
      vy: 0,
      slowTimer: 0,
      slowFactor: 1,
      stunTimer: 0,
      stunStyle: null,
      shield: 0,
      hitsTaken: 0,
      infiniteHp: false,
    });
    spawnRing(
      red.x + Math.cos(angle) * distance,
      red.y + Math.sin(angle) * distance,
      2,
      26 * scale,
      0.35,
      "255, 64, 91",
      1.2,
    );
  }

  function hordeAimPoint() {
    if (!red) return { x: 0, y: 0 };
    if (S.horde.mouse.set) {
      return { x: S.horde.mouse.x, y: S.horde.mouse.y };
    }
    let best = null;
    let bestDist = Infinity;
    for (const mob of S.horde.mobs) {
      if (mob.dead) continue;
      const dist = Math.hypot(mob.x - red.x, mob.y - red.y);
      if (dist < bestDist) {
        best = mob;
        bestDist = dist;
      }
    }
    if (best) return { x: best.x, y: best.y };
    return {
      x: red.x + Math.cos(red.facing) * 220 * view.scale,
      y: red.y + Math.sin(red.facing) * 220 * view.scale,
    };
  }

  function setHordeAimFromPointer(event) {
    if (!S.horde.active || !UI.gameCanvas) return;
    const rect = UI.gameCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const screenX = ((event.clientX - rect.left) / rect.width) * view.w;
    const screenY = ((event.clientY - rect.top) / rect.height) * view.h;
    S.horde.mouse.x = camera.x + (screenX - view.w / 2);
    S.horde.mouse.y = camera.y + (screenY - view.h / 2);
    S.horde.mouse.set = true;
  }

  function hordeMoveFromCode(code) {
    const map = {
      KeyW: "up",
      KeyA: "left",
      KeyS: "down",
      KeyD: "right",
      ArrowUp: "up",
      ArrowLeft: "left",
      ArrowDown: "down",
      ArrowRight: "right",
    };
    return map[code] || null;
  }

  function handleHordeKey(event) {
    if (!S.horde.active) return false;
    const target = event.target;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "SELECT" ||
        target.tagName === "TEXTAREA")
    ) {
      return false;
    }
    if (S.horde.over) {
      if (event.code === "KeyR") {
        event.preventDefault();
        restartHorde();
        return true;
      }
      return false;
    }
    if (S.paused) return false;
    const move = hordeMoveFromCode(event.code);
    if (move) {
      S.horde.keys.add(move);
      event.preventDefault();
      return true;
    }
    if (event.code === "KeyJ") {
      event.preventDefault();
      hordeBasic();
      return true;
    }
    if (event.code === "KeyF") {
      event.preventDefault();
      hordeMelee();
      return true;
    }
    if (event.code === "KeyK") {
      event.preventDefault();
      hordeTactical();
      return true;
    }
    if (event.code === "KeyL") {
      event.preventDefault();
      hordeUltimate();
      return true;
    }
    if (event.code === "KeyU") {
      event.preventDefault();
      hordeDomain();
      return true;
    }
    if (event.code === "KeyG") {
      event.preventDefault();
      hordeCombo();
      return true;
    }
    if (event.code === "KeyH") {
      event.preventDefault();
      hordeTeleport();
      return true;
    }
    if (event.code === "KeyR") {
      event.preventDefault();
      restartHorde();
      return true;
    }
    return false;
  }

  function releaseHordeMove(event) {
    if (!S.horde.active) return;
    const move = hordeMoveFromCode(event.code);
    if (move) S.horde.keys.delete(move);
  }

  function clearHordeMovement() {
    S.horde.keys.clear();
  }

  function damageHordeMob(mob, baseDamage, angle = 0, kind = "ranged", source = null) {
    if (!mob || mob.dead || S.phase !== "battle") return false;
    const scale = view.scale;
    const damage = Math.max(1, Math.round(baseDamage));
    mob.hp -= damage;
    mob.flash = 0.18;
    mob.hitsTaken = (mob.hitsTaken || 0) + 1;

    const push =
      (kind === "melee" ? 230 : kind === "ultimate" ? 280 : kind === "blackFlash" ? 360 : kind === "domain" ? 0 : 130) *
      scale;
    if (push > 0) {
      mob.vx += Math.cos(angle) * push;
      mob.vy += Math.sin(angle) * push;
    }

    const burstCount =
      kind === "ultimate" || kind === "blackFlash" ? 22 : kind === "melee" ? 18 : kind === "domain" ? 8 : 11;
    spawnBurst(
      mob.x,
      mob.y,
      MOB_PALETTE,
      burstCount,
      kind === "ultimate" || kind === "blackFlash" ? 270 : kind === "melee" ? 210 : 150,
    );
    spawnRing(mob.x, mob.y, mob.r * 0.25, mob.r * 3.2, 0.34, "255, 255, 255", 1.4);

    if (kind !== "domain") {
      floaters.push({
        x: mob.x + rand(-6, 6) * scale,
        y: mob.y - mob.r - 8 * scale,
        vy: -31 * scale,
        text: `-${damage}`,
        color: "#ffffff",
        accent: MOB_PALETTE.rgb,
        life: 0.82,
        maxLife: 0.82,
        size: (kind === "melee" || kind === "ultimate" ? 17 : 13) * scale,
      });
    }

    const shakeBase =
      kind === "ultimate" ? 10 : kind === "melee" ? 8.2 : kind === "blackFlash" ? 13 : kind === "domain" ? 2.2 : 4.4;
    S.shake = Math.min(19, S.shake + shakeBase);
    S.hitStop = Math.max(
      S.hitStop,
      kind === "ultimate" ? 0.055 : kind === "melee" ? 0.045 : kind === "blackFlash" ? 0.09 : kind === "domain" ? 0.012 : 0.022,
    );

    if (source && source.charId === "blaze" && kind !== "domain") {
      const power = kind === "blackFlash" ? 1.8 : kind === "ultimate" ? 1.35 : kind === "melee" ? 1.12 : 0.9;
      spawnSukunaImpact(mob.x, mob.y, power, angle, mob);
    }

    if (mob.hp <= 0) {
      mob.dead = true;
      S.horde.kills += 1;
      spawnBurst(mob.x, mob.y, MOB_PALETTE, 24, 300);
      spawnRing(mob.x, mob.y, 3, mob.r * 4.6, 0.42, "255, 80, 96", 2);
      floaters.push({
        x: mob.x,
        y: mob.y - mob.r - 20 * scale,
        vy: -26 * scale,
        text: "击破",
        color: "#ffe4d4",
        accent: "255, 96, 92",
        life: 0.7,
        maxLife: 0.7,
        size: 11 * scale,
      });
      const nextWave = 1 + Math.floor(S.horde.kills / 12);
      if (nextWave > S.horde.wave) {
        S.horde.wave = nextWave;
        showCallout("HORDE", `WAVE ${String(nextWave).padStart(2, "0")}`, true);
        S.screenFlash = Math.max(S.screenFlash, 0.12);
        S.screenFlashRgb = "255, 130, 104";
      }
      updateHordeHud();
    }
    return true;
  }

  function hordeDamageArea(x, y, radius, damage, rgb, color) {
    const hit = [];
    for (const mob of S.horde.mobs) {
      if (mob.dead) continue;
      if (Math.hypot(mob.x - x, mob.y - y) <= radius + mob.r) hit.push(mob);
    }
    for (const mob of hit) damageHordeMob(mob, damage, Math.atan2(mob.y - y, mob.x - x), "ultimate", red);
    spawnRing(x, y, 8 * view.scale, radius * FX_SCALE, 0.42, rgb, 2.2);
    spawnRing(x, y, 4 * view.scale, radius * 0.62, 0.3, color, 1.2);
    spawnBurst(x, y, { light: "#fff4e2", hot: color, color, rgb }, 26, 300);
    S.shake = Math.max(S.shake, 6);
    S.screenFlash = Math.max(S.screenFlash, 0.06);
    S.screenFlashRgb = rgb;
  }

  function hordeSlash(angle, range, arc, damage) {
    if (!red) return;
    const scale = view.scale;
    slashes.push({
      x: red.x,
      y: red.y,
      angle,
      radius: range,
      life: 0.3,
      maxLife: 0.3,
      rgb: red.palette.rgb,
      color: red.palette.color,
      hot: red.palette.hot,
      style: red.charId === "blaze" ? "black" : undefined,
    });
    for (const mob of S.horde.mobs) {
      if (mob.dead) continue;
      const dx = mob.x - red.x;
      const dy = mob.y - red.y;
      const dist = Math.hypot(dx, dy);
      if (dist > range + mob.r) continue;
      if (Math.abs(angleDiff(Math.atan2(dy, dx), angle)) > arc) continue;
      damageHordeMob(mob, damage, Math.atan2(dy, dx), "melee", red);
    }
    spawnBurst(red.x, red.y, red.palette, 12, 190);
    S.shake = Math.max(S.shake, 3.5);
  }

  function spawnHordeShot(angle, damage) {
    if (!red) return;
    const scale = view.scale;
    const start = red.r + 10 * scale;
    S.horde.shots.push({
      x: red.x + Math.cos(angle) * start,
      y: red.y + Math.sin(angle) * start,
      vx: Math.cos(angle) * 720 * scale,
      vy: Math.sin(angle) * 720 * scale,
      r: 8 * scale,
      damage,
      life: 1.8,
      age: 0,
      trail: [],
      palette: red.palette,
    });
    spawnRing(
      red.x + Math.cos(angle) * start,
      red.y + Math.sin(angle) * start,
      2,
      24 * scale,
      0.22,
      red.palette.rgb,
      1.2,
    );
  }

  function hordeNearestMob(maxDist = Infinity, from = red) {
    if (!from) return null;
    let best = null;
    let bestD = maxDist;
    for (const mob of S.horde.mobs) {
      if (!mob || mob.dead) continue;
      const d = Math.hypot(mob.x - from.x, mob.y - from.y);
      if (d < bestD) {
        best = mob;
        bestD = d;
      }
    }
    return best;
  }

  function makeHordeAimTarget(aim) {
    return {
      x: aim.x,
      y: aim.y,
      vx: 0,
      vy: 0,
      r: 0,
      dead: false,
      team: "blue",
      isMob: true,
      charId: "mob",
      char: MOB_CHAR,
      palette: MOB_PALETTE,
      maxHp: 1,
      hp: 1,
      shield: 0,
      hitsTaken: 0,
      flash: 0,
      slowTimer: 0,
      slowFactor: 1,
      stunTimer: 0,
      stunStyle: null,
      infiniteHp: false,
    };
  }

  function hordeMissSlash(angle, color = null) {
    const palette = color || red.palette;
    slashes.push({
      x: red.x,
      y: red.y,
      angle,
      radius: red.r + 130 * view.scale,
      life: 0.3,
      maxLife: 0.3,
      rgb: palette.rgb,
      color: palette.color,
      hot: palette.hot,
      style: red.charId === "blaze" ? "black" : undefined,
    });
    spawnBurst(red.x, red.y, palette, 10, 170);
    S.shake = Math.max(S.shake, 2.2);
  }

  function hordeBasic() {
    if (!S.horde.active || S.horde.over || !red || S.paused) return;
    if (S.horde.cooldowns.basic > 0) return;
    const aim = hordeAimPoint();
    S.horde.cooldowns.basic = 0.28;
    if (red.char.style === "melee" || red.charId === "frost") {
      const stats = red.tune || red.char.stats;
      const reach = red.r + (stats.reach || 26) * view.scale + 95 * view.scale;
      const mob = hordeNearestMob(reach, red);
      const angle = mob
        ? Math.atan2(mob.y - red.y, mob.x - red.x)
        : Math.atan2(aim.y - red.y, aim.x - red.x);
      red.facing = angle;
      red.attackAngle = angle;
      if (mob) {
        const distToMob = Math.hypot(mob.x - red.x, mob.y - red.y);
        const desired = red.r + mob.r + stats.reach * view.scale;
        if (distToMob > desired) {
          const step = Math.min(distToMob - desired, 80 * view.scale);
          red.x += Math.cos(angle) * step;
          red.y += Math.sin(angle) * step;
          constrainFighter(red);
        }
        performSlash(red, mob);
      } else {
        hordeMissSlash(angle);
      }
    } else {
      const angle = Math.atan2(aim.y - red.y, aim.x - red.x);
      red.facing = angle;
      fireProjectile(red, makeHordeAimTarget(aim));
    }
  }

  function hordeMelee() {
    if (!S.horde.active || S.horde.over || !red || S.paused) return;
    if (S.horde.cooldowns.melee > 0) return;
    const aim = hordeAimPoint();
    const mob = hordeNearestMob(520 * view.scale, red);
    const dest = mob || aim;
    const angle = Math.atan2(dest.y - red.y, dest.x - red.x);
    const startX = red.x;
    const startY = red.y;
    const dashDist = Math.min(160 * view.scale, Math.hypot(dest.x - red.x, dest.y - red.y));
    red.x += Math.cos(angle) * dashDist;
    red.y += Math.sin(angle) * dashDist;
    constrainFighter(red);
    addEchoAt(startX, startY, red.r, red);
    spawnLightning(startX, startY, red.x, red.y, red.palette.light, 0.2, 6);
    red.facing = angle;
    red.attackAngle = angle;

    if (red.charId === "frost") {
      red.meleeCd = 0;
      const punchTarget = hordeNearestMob(240 * view.scale, red);
      const punched = punchTarget && tryGojoMelee(red, punchTarget, Math.hypot(punchTarget.x - red.x, punchTarget.y - red.y));
      if (!punched) hordeMissSlash(angle, CANG_PALETTE);
    } else {
      const slashTarget = hordeNearestMob(red.r + 210 * view.scale, red);
      if (slashTarget) {
        red.attackAngle = Math.atan2(slashTarget.y - red.y, slashTarget.x - red.x);
        performSlash(red, slashTarget);
      } else {
        hordeMissSlash(angle);
      }
    }
    S.horde.cooldowns.melee = 0.8;
    showSkillToast(red.char, "近战", "打杂");
  }

  function hordeTactical() {
    if (!S.horde.active || S.horde.over || !red || S.paused) return;
    if (S.horde.cooldowns.tactical > 0) return;
    const aim = hordeAimPoint();
    const angle = Math.atan2(aim.y - red.y, aim.x - red.x);
    const aimTarget = makeHordeAimTarget(aim);
    const scale = view.scale;

    if (red.charId === "blaze") {
      fireTechniqueProjectile(red, aimTarget, "dismantle");
    } else if (red.charId === "frost") {
      fireReversal(red, aimTarget, { aimPoint: aim, bounces: 0 });
    } else if (red.charId === "volt") {
      const mob = hordeNearestMob(220 * scale, red);
      const dir = mob ? Math.atan2(red.y - mob.y, red.x - mob.x) : angle;
      const startX = red.x;
      const startY = red.y;
      red.x += Math.cos(dir) * 165 * scale;
      red.y += Math.sin(dir) * 165 * scale;
      constrainFighter(red);
      addEchoAt(startX, startY, red.r, red);
      addEchoAt((startX + red.x) / 2, (startY + red.y) / 2, red.r * 0.8, red);
      spawnLightning(startX, startY, red.x, red.y, red.palette.hot, 0.28, 8);
      spawnRing(red.x, red.y, red.r * 0.4, red.r * 2.4, 0.3, red.palette.rgb, 1.3);
      S.screenFlash = Math.max(S.screenFlash, 0.08);
      S.screenFlashRgb = red.palette.rgb;
    } else if (red.charId === "umbra") {
      const startX = red.x;
      const startY = red.y;
      red.x = aim.x;
      red.y = aim.y;
      constrainFighter(red);
      red.critReady = true;
      addEchoAt(startX, startY, red.r, red);
      addEchoAt(red.x, red.y, red.r, red);
      spawnBurst(red.x, red.y, red.palette, 15, 175);
      spawnRing(red.x, red.y, red.r * 0.3, red.r * 2.5, 0.32, red.palette.rgb, 1.5);
    } else if (red.charId === "archer") {
      fireHoundArrow(red, aimTarget);
    } else if (red.charId === "cyrene") {
      const mob = hordeNearestMob(420 * scale, red) || aimTarget;
      castCyreneBloom(red, mob);
    }
    S.horde.cooldowns.tactical = 1.6;
    showSkillToast(red.char, red.char.tactical.name, "战术");
  }

  function hordeUltimate() {
    if (!S.horde.active || S.horde.over || !red || S.paused) return;
    if (S.horde.cooldowns.ultimate > 0) return;
    const aim = hordeAimPoint();
    const aimTarget = makeHordeAimTarget(aim);
    const scale = view.scale;

    if (red.charId === "blaze") {
      fireTechniqueProjectile(red, aimTarget, "fire");
    } else if (red.charId === "frost") {
      fireTechniqueProjectile(red, aimTarget, "purple");
    } else {
      const mob = hordeNearestMob(560 * scale, red);
      if (mob && red.charId === "archer") castCaladbolg(red, mob);
      else if (mob && red.charId === "volt") castExcalibur(red, mob);
      else if (mob && red.charId === "umbra") castAcheronFourPhases(red, mob);
      else if (mob && red.charId === "cyrene") castCyreneUltimate(red, mob);
      else {
        hordeDamageArea(aim.x, aim.y, 230 * scale, 34, red.palette.rgb, red.palette.color);
        triggerImpactLines(red.palette.rgb, 1.1);
        S.screenFlash = Math.max(S.screenFlash, 0.2);
        S.screenFlashRgb = red.palette.rgb;
        S.shake = Math.max(S.shake, 16);
        showSkillToast(red.char, red.char.ultimate.name, "终结");
      }
    }
    S.horde.cooldowns.ultimate = 4;
  }

  function hordeDomain() {
    if (!S.horde.active || S.horde.over || !red || S.paused) return;
    if (S.horde.cooldowns.domain > 0) return;
    const domain = red.char.domain;
    if (!domain) {
      showSkillToast(red.char, "该角色没有领域", "提示");
      return;
    }
    const aim = hordeAimPoint();
    if (S.domain || S.domain2) clearDomains();
    castDomain(red, makeHordeAimTarget(aim), domain);
    S.horde.cooldowns.domain = 9;
  }

  function hordeCombo() {
    if (!S.horde.active || S.horde.over || !red || S.paused) return;
    if (red.charId !== "frost") {
      showSkillToast(red.char, "五条悟专属组合", "提示");
      return;
    }
    if (S.horde.cooldowns.combo > 0) return;
    const aim = hordeAimPoint();
    const mob = hordeNearestMob(680 * view.scale, red);
    if (mob) {
      fireFusionPair(red, mob);
    } else {
      fireTechniqueProjectile(red, makeHordeAimTarget(aim), "unlimited");
    }
    S.horde.cooldowns.combo = 5;
  }

  function hordeTeleport() {
    if (!S.horde.active || S.horde.over || !red || S.paused) return;
    if (red.charId !== "frost") {
      showSkillToast(red.char, "瞬移是五条悟专属", "提示");
      return;
    }
    if (S.horde.cooldowns.teleport > 0) return;
    const scale = view.scale;
    const nearest = hordeNearestMob(Infinity, red);
    let angle;
    if (nearest) {
      angle = Math.atan2(red.y - nearest.y, red.x - nearest.x) + rand(-0.5, 0.5);
    } else {
      const aim = hordeAimPoint();
      angle = Math.atan2(aim.y - red.y, aim.x - red.x);
    }
    const startX = red.x;
    const startY = red.y;
    const distance = (250 + rand(0, 40)) * scale;
    red.x += Math.cos(angle) * distance;
    red.y += Math.sin(angle) * distance;
    constrainFighter(red);
    S.horde.cooldowns.teleport = 4;
    addEchoAt(startX, startY, red.r, red);
    addEchoAt((startX + red.x) / 2, (startY + red.y) / 2, red.r * 0.7, red);
    addEchoAt(red.x, red.y, red.r, red);
    spawnRing(startX, startY, red.r * 0.3, red.r * 4.4, 0.42, CANG_PALETTE.rgb, 2.4);
    spawnRing(red.x, red.y, red.r * 0.24, red.r * 3.4, 0.34, "255,255,255", 1.7);
    spawnBurst(startX, startY, CANG_PALETTE, 16, 220);
    for (let i = 0; i < 4; i += 1) {
      spawnLightning(
        startX + rand(-16, 16) * scale,
        startY + rand(-16, 16) * scale,
        red.x,
        red.y,
        i % 2 === 0 ? "#dff9ff" : CANG_PALETTE.hot,
        0.22,
        7,
      );
    }
    S.screenFlash = Math.max(S.screenFlash, 0.08);
    S.screenFlashRgb = "88, 207, 255";
    showSkillToast(red.char, "瞬移", "术式");
  }

  function damageHordePlayer(amount, angle) {
    if (!S.horde.active || S.horde.over || !red) return;
    red.hp = Math.max(0, red.hp - amount);
    red.flash = 0.2;
    red.vx += Math.cos(angle) * 90 * view.scale;
    red.vy += Math.sin(angle) * 90 * view.scale;
    floaters.push({
      x: red.x + rand(-6, 6) * view.scale,
      y: red.y - red.r - 10 * view.scale,
      vy: -26 * view.scale,
      text: `-${Math.round(amount)}`,
      color: "#ffb6b1",
      accent: "255, 70, 82",
      life: 0.7,
      maxLife: 0.7,
      size: 13 * view.scale,
    });
    S.shake = Math.max(S.shake, 5);
    S.screenFlash = Math.max(S.screenFlash, 0.06);
    S.screenFlashRgb = "255, 72, 85";
    updateFighterHud(red);
    if (red.hp <= 0) hordeGameOver();
  }

  function updateHorde(dt) {
    if (!S.horde.active) return;
    updateCamera(dt);
    if (S.calloutLife > 0) {
      S.calloutLife -= dt;
      if (S.calloutLife <= 0) hideCallout();
    }
    if (S.horde.over) {
      updateHordeHud();
      return;
    }
    S.elapsed += dt;
    const sec = Math.floor(S.elapsed);
    if (sec !== S.lastTimerSec) {
      S.lastTimerSec = sec;
      UI.timer.textContent = formatTime(S.elapsed);
    }
    for (const key of Object.keys(S.horde.cooldowns)) {
      S.horde.cooldowns[key] = Math.max(0, S.horde.cooldowns[key] - dt);
    }
    S.horde.hudTimer -= dt;
    if (S.horde.hudTimer <= 0) {
      S.horde.hudTimer = 0.12;
      updateHordeHud();
    }

    let dirX = 0;
    let dirY = 0;
    if (S.horde.keys.has("up")) dirY -= 1;
    if (S.horde.keys.has("down")) dirY += 1;
    if (S.horde.keys.has("left")) dirX -= 1;
    if (S.horde.keys.has("right")) dirX += 1;
    moveFighter(red, dirX, dirY, dt, 1.15, 9.5);
    const aim = hordeAimPoint();
    red.facing = Math.atan2(aim.y - red.y, aim.x - red.x);

    updateDomains(dt);

    for (const mob of S.horde.mobs) {
      if (mob.dead) continue;
      mob.age += dt;
      mob.flash = Math.max(0, mob.flash - dt);
      mob.hitCd -= dt;
      mob.slowTimer = Math.max(0, mob.slowTimer - dt);
      mob.stunTimer = Math.max(0, mob.stunTimer - dt);

      const damp = Math.exp(-5.2 * dt);
      mob.vx *= damp;
      mob.vy *= damp;
      mob.x += mob.vx * dt;
      mob.y += mob.vy * dt;

      const dx = red.x - mob.x;
      const dy = red.y - mob.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      const nx = dx / dist;
      const ny = dy / dist;
      const speedScale = mob.slowTimer > 0 ? mob.slowFactor : 1;
      if (mob.stunTimer <= 0 && dist > red.r + mob.r + 2) {
        mob.x += nx * mob.speed * speedScale * dt;
        mob.y += ny * mob.speed * speedScale * dt;
      } else if (mob.stunTimer <= 0 && mob.hitCd <= 0) {
        mob.hitCd = 0.85;
        damageHordePlayer(mob.damage, Math.atan2(-dy, -dx));
      }
    }

    updateProjectiles(dt);
    S.horde.mobs = S.horde.mobs.filter((mob) => !mob.dead);

    const interval = Math.max(0.26, 0.92 - S.horde.wave * 0.035);
    S.horde.spawnTimer -= dt;
    if (S.horde.spawnTimer <= 0) {
      S.horde.spawnTimer = interval;
      const count = Math.min(4, 1 + Math.floor(S.horde.wave / 3));
      for (let i = 0; i < count; i += 1) spawnHordeMob(true);
    }
    if (red.hp < red.maxHp && red.hp > 0) {
      red.hp = Math.min(red.maxHp, red.hp + 1.2 * dt);
      updateFighterHud(red);
    }
    updateHordeHud();
  }

  function drawHordeMobs() {
    if (!S.horde.mobs.length) return;
    const scale = view.scale;
    ctx.save();
    for (const mob of S.horde.mobs) {
      if (mob.dead) continue;
      const r = mob.r;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const aura = ctx.createRadialGradient(mob.x, mob.y, 0, mob.x, mob.y, r * 3.4);
      aura.addColorStop(0, mob.flash > 0 ? "rgba(255,255,255,0.9)" : "rgba(255, 90, 100, 0.35)");
      aura.addColorStop(0.45, `rgba(${mob.rgb}, 0.18)`);
      aura.addColorStop(1, `rgba(${mob.rgb}, 0)`);
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(mob.x, mob.y, r * 3.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = mob.flash > 0 ? "#fff8ed" : "#250812";
      ctx.beginPath();
      ctx.arc(mob.x, mob.y, r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = mob.color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(mob.x, mob.y, r * 0.92, mob.phase + mob.age * 1.5, mob.phase + mob.age * 1.5 + Math.PI * 1.2);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 74, 92, 0.9)";
      ctx.beginPath();
      ctx.arc(mob.x - r * 0.35, mob.y - r * 0.15, 1.4 * scale, 0, TAU);
      ctx.arc(mob.x + r * 0.35, mob.y - r * 0.15, 1.4 * scale, 0, TAU);
      ctx.fill();
      ctx.restore();

      const width = Math.max(26 * scale, r * 2.2);
      ctx.fillStyle = "rgba(4, 7, 12, 0.75)";
      ctx.fillRect(mob.x - width / 2, mob.y - r - 10 * scale, width, 3 * scale);
      ctx.fillStyle = "#ff5967";
      ctx.fillRect(mob.x - width / 2, mob.y - r - 10 * scale, width * clamp(mob.hp / mob.maxHp, 0, 1), 3 * scale);
    }
    ctx.restore();
  }

  function drawHordeShots() {
    if (!S.horde.shots.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const shot of S.horde.shots) {
      for (const point of shot.trail) {
        ctx.fillStyle = `rgba(${shot.palette.rgb}, 0.16)`;
        ctx.beginPath();
        ctx.arc(point.x, point.y, shot.r * 0.7, 0, TAU);
        ctx.fill();
      }
      const aura = ctx.createRadialGradient(shot.x, shot.y, 0, shot.x, shot.y, shot.r * 4 * FX_SCALE);
      aura.addColorStop(0, "rgba(255,255,255,0.8)");
      aura.addColorStop(0.22, `rgba(${shot.palette.rgb}, 0.45)`);
      aura.addColorStop(1, `rgba(${shot.palette.rgb}, 0)`);
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, shot.r * 4 * FX_SCALE, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#fff9f0";
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, shot.r * 0.62, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHordeAura(t) {
    if (S.horde.domainTimer <= 0 || !red) return;
    const scale = view.scale;
    ctx.save();
    ctx.translate(red.x, red.y);
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `rgba(${red.palette.rgb}, 0.42)`;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.lineDashOffset = -t * 24;
    ctx.beginPath();
    ctx.arc(0, 0, 230 * scale, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(${red.palette.rgb}, 0.2)`;
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * TAU + t * 0.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 40 * scale, Math.sin(a) * 40 * scale);
      ctx.lineTo(Math.cos(a) * 230 * scale, Math.sin(a) * 230 * scale);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHordeAim(t) {
    if (!red || S.horde.over) return;
    const aim = hordeAimPoint();
    const angle = Math.atan2(aim.y - red.y, aim.x - red.x);
    const scale = view.scale;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `rgba(${red.palette.rgb}, 0.35)`;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 8]);
    ctx.beginPath();
    ctx.moveTo(red.x, red.y);
    ctx.lineTo(aim.x, aim.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(${red.palette.light}, 0.75)`;
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, 14 * scale, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(aim.x - 24 * scale, aim.y);
    ctx.lineTo(aim.x - 18 * scale, aim.y);
    ctx.moveTo(aim.x + 18 * scale, aim.y);
    ctx.lineTo(aim.x + 24 * scale, aim.y);
    ctx.moveTo(aim.x, aim.y - 24 * scale);
    ctx.lineTo(aim.x, aim.y - 18 * scale);
    ctx.moveTo(aim.x, aim.y + 18 * scale);
    ctx.lineTo(aim.x, aim.y + 24 * scale);
    ctx.stroke();
    ctx.restore();
  }

  function setupTrainingArena(characterId) {
    if (!CHARACTERS[characterId] || characterId === "dummy") characterId = "blaze";
    if (!S.training.savedLineup) {
      S.training.savedLineup = { ...S.lineup };
      S.training.savedScores = { ...S.scores };
      S.training.savedRound = S.round;
    }
    S.training.active = true;
    S.training.characterId = characterId;
    S.lineup = { red: characterId, blue: "dummy" };
    S.acheron = null;

    cancelIncantation();
    S.phase = "battle";
    S.paused = false;
    S.elapsed = 0;
    S.lastTimerSec = -1;
    S.overtime = false;
    S.domain = null;
    S.domain2 = null;
    S.domainClash = null;
    S.winner = null;
    S.resultDelay = 0;
    S.resultAuto = 0;
    S.endShown = false;
    S.shake = 0;
    S.hitStop = 0;
    S.screenFlash = 0;
    S.darkPulse = 0;
    S.calloutLife = 0;
    S.training.damageDealt = 0;
    S.training.hintTimer = 0;
    S.training.uiTimer = 0;
    S.training.mouse.set = false;

    projectiles = [];
    particles = [];
    rings = [];
    slashes = [];
    beams = [];
    floaters = [];
    echoes = [];
    bolts = [];
   S.memoSprite = null;
    S.cyreneCosmos = null;
    S.starArrows = [];
    S.sigFx = [];
    S.residues = [];
    S.ultClash = null;
    S.lastUltimate = null;
    // Round-local memory: a fresh round starts at elapsed 0, so the previous
    // round's timestamps would read as "just cast" and mute both teams.
    S.lastUltimateByTeam = { red: -99, blue: -99 };

    if (UI.blackFlash) {
      window.clearTimeout(blackFlashTimer);
      UI.blackFlash.hidden = true;
      UI.blackFlash.classList.remove("is-visible");
    }
    if (UI.skillToast) {
      window.clearTimeout(toastTimer);
      window.clearTimeout(toastHideTimer);
      UI.skillToast.classList.remove("is-visible");
      UI.skillToast.hidden = true;
    }

    resetFighters();
    const pf = view.pf;
    red.x = pf.x + pf.w * 0.28;
    red.y = pf.y + pf.h * 0.54;
    blue.x = pf.x + pf.w * 0.72;
    blue.y = pf.y + pf.h * 0.54;
    red.cooldown = 0;
    blue.cooldown = 999;
    blue.isDummy = true;
    blue.maxHp = 9999;
    blue.hp = 9999;
    blue.speed = 0;
    blue.vx = 0;
    blue.vy = 0;
    blue.meter = 0;
    blue.meterMax = 1;
    blue.dead = false;
    S.training.dummyAnchor = { x: blue.x, y: blue.y };
    constrainFighter(red);
    constrainFighter(blue);
    snapCamera();
    updateCameraUi();

    syncLineupPresentation();
    UI.redFaction.textContent = "P1 · 玩家";
    UI.blueFaction.textContent = "TARGET · 木桩";
    UI.roundNumber.textContent = "TR";
    UI.timer.textContent = "00:00";
    UI.endOverlay.hidden = true;
    UI.endCard.className = "end-card";
    UI.pauseBtn.disabled = false;
    UI.trainingFreeCast.checked = !!S.training.freeCast;
    UI.trainingCharacter.value = characterId;

    updateFighterHud(red, true);
    updateFighterHud(blue, true);
    updateTrainingDamage();
    updateTrainingSkillPanel();
    syncPauseUI();
    refreshStatus();
    hideCallout();
    setTrainingHint(trainingDefaultHint(), 3.2);
  }

  function updateTrainingBattle(dt) {
    updateCamera(dt);

    if (S.acheron && S.acheron.active) {
      updateAcheron(dt);
      return;
    }

    if (S.calloutLife > 0) {
      S.calloutLife -= dt;
      if (S.calloutLife <= 0) hideCallout();
    }

    S.elapsed += dt;
    const sec = Math.floor(S.elapsed);
    if (sec !== S.lastTimerSec) {
      S.lastTimerSec = sec;
      UI.timer.textContent = formatTime(S.elapsed);
    }

    if (red && blue) {
      updateFighterState(red, dt);
      updateFighterState(blue, dt);
    }
    if (S.incantation) updateIncantation(dt);
    updateTrainingInput(dt);

    if (blue) {
      blue.x = S.training.dummyAnchor.x;
      blue.y = S.training.dummyAnchor.y;
      blue.vx = 0;
      blue.vy = 0;
      blue.dead = false;
    }

    if (S.phase === "battle") updateProjectiles(dt);
    if (S.phase === "battle") updateDomain(dt);

    S.training.uiTimer -= dt;
    if (S.training.uiTimer <= 0) {
      S.training.uiTimer = 0.12;
      updateTrainingSkillPanel();
    }

    if (S.training.hintTimer > 0) {
      S.training.hintTimer -= dt;
      if (S.training.hintTimer <= 0 && UI.trainingHint) {
        UI.trainingHint.textContent = trainingDefaultHint();
      }
    }
  }

  function updateTrainingInput(dt) {
    if (!S.training.active || !red || !blue || S.phase !== "battle") return;
    const me = red;
    let dirX = 0;
    let dirY = 0;
    const keys = S.training.keys;
    const touch = S.training.touchMove;

    if (keys.has("up") || touch.up) dirY -= 1;
    if (keys.has("down") || touch.down) dirY += 1;
    if (keys.has("left") || touch.left) dirX -= 1;
    if (keys.has("right") || touch.right) dirX += 1;

    if (me.cast) {
      moveFighter(me, 0, 0, dt, 1, 10);
      return;
    }
    moveFighter(me, dirX, dirY, dt, 1.05, 10);
    const aim = getTrainingAim();
    me.facing = Math.atan2(aim.y - me.y, aim.x - me.x);
  }

  function resetTrainingDummy() {
    if (!S.training.active || !blue) return;
    blue.hp = blue.maxHp;
    blue.dead = false;
    blue.shield = 0;
    blue.slowTimer = 0;
    blue.stunTimer = 0;
    blue.vx = 0;
    blue.vy = 0;
    blue.x = S.training.dummyAnchor.x;
    blue.y = S.training.dummyAnchor.y;
    if (S.domain || S.domain2) {
      clearDomains();
      refreshStatus();
    }
    projectiles = [];
    S.training.damageDealt = 0;
    updateTrainingDamage();
    updateFighterHud(blue, true);
    updateShieldHud(blue);
    setTrainingHint("木桩耐久与累计伤害已重置", 1.8);
  }

  function beginTrainingCast(me, words, duration, tag, callback) {
    if (me.cast || S.incantation) {
      setTrainingHint("正在咏唱或施法，请稍候", 1.1);
      return false;
    }
    return startIncantation(me, words, duration, tag, () => {
      if (S.mode !== "training" || !S.training.active || S.phase !== "battle" || me.dead) return;
      callback();
    });
  }

  function trainingBasicAttack() {
    if (!S.training.active || !red || !blue || S.paused) return;
    const me = red;
    const free = S.training.freeCast;
    if (!free && me.cooldown > 0) {
      setTrainingHint(`普攻冷却中：${me.cooldown.toFixed(1)}s`, 1.1);
      return;
    }
    if (me.cast || S.incantation) {
      setTrainingHint("咏唱中无法普攻", 1.1);
      return;
    }

    const aim = getTrainingAim();
    const aimAngle = Math.atan2(aim.y - me.y, aim.x - me.x);
    me.facing = aimAngle;

    if (me.char.style === "melee" || me.charId === "frost") {
      const scale = view.scale;
      const targetAngle = Math.atan2(blue.y - me.y, blue.x - me.x);
      const dist = Math.hypot(blue.x - me.x, blue.y - me.y);
      const reach = me.r + blue.r + ((me.tune || me.char.stats).reach || 26) * scale;
      me.attackAngle = targetAngle;
      if (dist > reach) {
        if (dist > 520 * scale) {
          setTrainingHint("木桩距离太远，先靠近再普攻", 1.4);
          return;
        }
        const offset = Math.max(1, reach * 0.9);
        const startX = me.x;
        const startY = me.y;
        me.x = blue.x - Math.cos(targetAngle) * offset;
        me.y = blue.y - Math.sin(targetAngle) * offset;
        constrainFighter(me);
        addEchoAt(startX, startY, me.r, me);
        spawnLightning(startX, startY, me.x, me.y, me.palette.light, 0.18, 5);
      }
      const enhancedCost = me.char.energy?.enhancedCost || 22;
      const enhanced =
        me.charId === "umbra" &&
        me.energy >= enhancedCost &&
        spendEnergy(me, enhancedCost);
      me.enhancedBasic = !!enhanced;
      const before = S.training.damageDealt;
      performSlash(me, blue);
      if (enhanced) {
        setTrainingHint("强化普攻：消耗 22 能量，命中叠 1 层残梦", 1.2);
      } else if (S.training.damageDealt === before) {
        setTrainingHint("斩击未命中：调整位置后再试", 1.2);
      }
      me.cooldown = free ? 0 : (me.tune || me.char.stats).attackCooldown;
    } else {
      fireProjectile(me, makeTrainingAimTarget(aim));
      me.cooldown = free ? 0 : (me.tune || me.char.stats).attackCooldown;
    }
    updateTrainingSkillPanel();
  }

  function trainingCang() {
    const me = red;
    const free = S.training.freeCast;
    if (!free && me.rangedCd > 0) {
      setTrainingHint(`苍冷却中：${me.rangedCd.toFixed(1)}s`, 1.1);
      return;
    }
    if (me.cast || S.incantation) {
      setTrainingHint("咏唱中无法释放苍", 1.1);
      return;
    }
    const cangCost = me.char.ranged?.cost || 2;
    if (!free && me.meter < cangCost) {
      setTrainingHint(`苍需要 ${cangCost} 咒力；先用近战积攒。`, 1.4);
      return;
    }
    const aim = getTrainingAim();
    const angle = Math.atan2(aim.y - me.y, aim.x - me.x);
    me.facing = angle;
    spawnRing(me.x, me.y, me.r * 0.3, me.r * 3.2, 0.35, CANG_PALETTE.rgb, 1.8);
    if (fireProjectile(me, makeTrainingAimTarget(aim))) {
      setTrainingHint(`苍 · 消耗 ${cangCost} 咒力`, 1.2);
      me.rangedCd = free ? 0 : me.char.ranged?.cooldown || 0.5;
      me.cooldown = free ? 0 : 0.5;
    }
    updateTrainingSkillPanel();
  }

  function trainingMelee() {
    if (!S.training.active || !red || !blue || S.paused) return;
    const me = red;
    if (me.charId === "frost") {
      trainingCang();
      return;
    }
    const free = S.training.freeCast;
    if (!free && me.meleeCd > 0) {
      setTrainingHint(`近战冷却中：${me.meleeCd.toFixed(1)}s`, 1.1);
      return;
    }
    if (me.cast || S.incantation) {
      setTrainingHint("咏唱中无法近战", 1.1);
      return;
    }

    const scale = view.scale;
    const dist = Math.hypot(blue.x - me.x, blue.y - me.y);
    const angle = Math.atan2(blue.y - me.y, blue.x - me.x);

    if (me.charId === "frost") {
      const punchRange = me.r + blue.r + 44 * scale;
      if (dist > 620 * scale) {
        setTrainingHint("距离太远：先用苍把木桩拉近，或靠近后再按 F", 1.6);
        return;
      }
      if (dist > punchRange) {
        const startX = me.x;
        const startY = me.y;
        const offset = blue.r + me.r + 26 * scale;
        me.x = blue.x - Math.cos(angle) * offset;
        me.y = blue.y - Math.sin(angle) * offset;
        constrainFighter(me);
        addEchoAt(startX, startY, me.r, me);
        addEchoAt((startX + me.x) / 2, (startY + me.y) / 2, me.r * 0.82, me);
        spawnLightning(startX, startY, me.x, me.y, me.palette.light, 0.2, 6);
      }
      me.meleeCd = free ? 0 : 1.15;
      me.cooldown = Math.max(me.cooldown, 0.25);
      const punchX = blue.x - Math.cos(angle) * blue.r;
      const punchY = blue.y - Math.sin(angle) * blue.r;
      spawnRing(punchX, punchY, blue.r * 0.2, blue.r * 3.4, 0.32, me.palette.rgb, 1.9);
      spawnRing(punchX, punchY, blue.r * 0.12, blue.r * 2.2, 0.24, "255, 255, 255", 1.2);
      spawnBurst(punchX, punchY, me.palette, 14, 190);
      S.shake = Math.max(S.shake, 3.4);
      const landed = damageFighter(blue, 9, angle, "melee", me);
      if (landed && !blue.dead) {
        recordStrike(me, blue, "melee");
        if (!me.meterReady) gainMeter(me, 4);
      }
      updateTrainingSkillPanel();
      return;
    }

    if (me.char.style === "melee") {
      const reach = me.r + blue.r + (me.tune || me.char.stats).reach * scale;
      if (dist > reach + 18 * scale) {
        if (dist > 520 * scale) {
          setTrainingHint("木桩距离太远，先靠近再按 F", 1.4);
          return;
        }
        const startX = me.x;
        const startY = me.y;
        const offset = Math.max(1, reach * 0.9);
        me.x = blue.x - Math.cos(angle) * offset;
        me.y = blue.y - Math.sin(angle) * offset;
        constrainFighter(me);
        addEchoAt(startX, startY, me.r, me);
        spawnLightning(startX, startY, me.x, me.y, me.palette.light, 0.18, 5);
      }
      me.attackAngle = angle;
      performSlash(me, blue);
      me.meleeCd = free ? 0 : 1.1;
      me.cooldown = Math.max(me.cooldown, 0.2);
    } else {
      if (dist > me.r + blue.r + 70 * scale) {
        setTrainingHint("距离太远，贴近木桩后再按 F", 1.4);
        return;
      }
      me.meleeCd = free ? 0 : 1.1;
      spawnRing(blue.x, blue.y, blue.r * 0.2, blue.r * 3, 0.3, me.palette.rgb, 1.6);
      spawnBurst(blue.x, blue.y, me.palette, 12, 160);
      const landed = damageFighter(blue, 7, angle, "melee", me);
      if (landed && !blue.dead) recordStrike(me, blue, "melee");
    }
    updateTrainingSkillPanel();
  }

  function trainingTeleport() {
    if (!S.training.active || !red || !blue || S.paused) return;
    const me = red;
    if (me.charId !== "frost") {
      setTrainingHint("瞬移是五条悟专属咒力移动", 1.2);
      return;
    }
    if (me.cast || S.incantation) {
      setTrainingHint("正在咏唱或施法，请稍候", 1.1);
      return;
    }
    const free = S.training.freeCast;
    if (!free && me.teleportCd > 0) {
      setTrainingHint(`瞬移冷却中：${me.teleportCd.toFixed(1)}s`, 1.1);
      return;
    }
    if (!free && me.meter < 18) {
      setTrainingHint("咒力不足：瞬移需要 18 点。", 1.3);
      return;
    }
    const aim = getTrainingAim();
    const angle = Math.atan2(aim.y - me.y, aim.x - me.x);
    const distance = Math.min(270 * view.scale, Math.hypot(aim.x - me.x, aim.y - me.y));
    const startX = me.x;
    const startY = me.y;
    me.x += Math.cos(angle) * distance;
    me.y += Math.sin(angle) * distance;
    constrainFighter(me);
    if (!free) {
      spendMeter(me, 18);
      me.teleportCd = 6;
    }
    addEchoAt(startX, startY, me.r, me);
    addEchoAt((startX + me.x) / 2, (startY + me.y) / 2, me.r * 0.7, me);
    addEchoAt(me.x, me.y, me.r, me);
    spawnRing(startX, startY, me.r * 0.3, me.r * 4.4, 0.4, CANG_PALETTE.rgb, 2.4);
    spawnRing(me.x, me.y, me.r * 0.25, me.r * 3.4, 0.34, "255,255,255", 1.7);
    spawnBurst(startX, startY, CANG_PALETTE, 16, 220);
    for (let i = 0; i < 4; i += 1) {
      spawnLightning(
        startX + rand(-16, 16) * view.scale,
        startY + rand(-16, 16) * view.scale,
        me.x,
        me.y,
        i % 2 === 0 ? "#dff9ff" : CANG_PALETTE.hot,
        0.22,
        7,
      );
    }
    setTrainingHint("瞬移 · 消耗咒力拉开距离", 1.1);
    updateMeterHud(me);
    updateTrainingSkillPanel();
  }

  function trainingTactical() {
    if (!S.training.active || !red || !blue || S.paused) return;
    const me = red;
    const char = me.char;
    const tactic = char.tactical;
    const free = S.training.freeCast;
    if (me.cast || S.incantation) {
      setTrainingHint("正在咏唱或施法，请稍候", 1.1);
      return;
    }
    if (!free) {
      if (me.tacticCd > 0) {
        setTrainingHint(`战术冷却中：${me.tacticCd.toFixed(1)}s`, 1.1);
        return;
      }
      if (char.meter.isCursedEnergy && me.meter < (tactic.cost || 0)) {
        setTrainingHint(`咒力不足：需要 ${tactic.cost} 点。`, 1.3);
        return;
      }
    }

    if (char.id === "blaze") {
      const started = beginTrainingCast(
        me,
        tactic.chant || [tactic.name],
        tactic.castTime || 0.3,
        "术式咏唱",
        () => {
          fireTechniqueProjectile(me, makeTrainingAimTarget(getTrainingAim()), "dismantle");
          showSkillToast(char, tactic.name, "术式");
        },
      );
      if (!started) return;
      if (!free) {
        spendMeter(me, tactic.cost);
        me.tacticCd = tactic.cooldown;
      }
      return;
    }

    if (char.id === "frost") {
      const started = beginTrainingCast(
        me,
        tactic.chant || [tactic.name],
        tactic.castTime || 0.55,
        "术式咏唱",
        () => {
          fireReversal(me, blue, { aimPoint: getTrainingAim() });
          showSkillToast(char, tactic.name, "术式");
        },
      );
      if (!started) return;
      if (!free) {
        spendMeter(me, tactic.cost);
        me.tacticCd = tactic.cooldown;
      }
      return;
    }

    const scale = view.scale;
    if (char.id === "mahoraga") {
      grantShield(me, 48, 5);
      me.adaptStacks = Math.min(6, (me.adaptStacks || 0) + 1);
      spawnRing(me.x, me.y, me.r * 0.5, me.r * 4.2, 0.6, "255, 214, 128", 2.8);
      spawnBurst(me.x, me.y, me.palette, 30, 260);
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * TAU;
        spawnLightning(me.x, me.y, me.x + Math.cos(a) * 150 * scale, me.y + Math.sin(a) * 150 * scale, i % 2 === 0 ? "#fff2d5" : "#ffbe5a", 0.25, 7);
      }
      S.shake = Math.max(S.shake, 9);
      if (!free) me.tacticCd = tactic.cooldown;
      showSkillToast(char, tactic.name, "战术");
      updateTrainingSkillPanel();
      return;
    }

    if (char.id === "chimera") {
      const angle = Math.atan2(blue.y - me.y, blue.x - me.x);
      const startX = me.x;
      const startY = me.y;
      const offset = blue.r + me.r + 10 * scale;
      me.x = blue.x - Math.cos(angle) * offset;
      me.y = blue.y - Math.sin(angle) * offset;
      constrainFighter(me);
      addEchoAt(startX, startY, me.r, me);
      addEchoAt((startX + me.x) / 2, (startY + me.y) / 2, me.r * 0.8, me);
      spawnLightning(startX, startY, me.x, me.y, "#baff7a", 0.28, 7);
      spawnBurst(me.x, me.y, me.palette, 18, 220);
      damageFighter(blue, 9, angle, "melee", me);
      spawnRing(blue.x, blue.y, blue.r * 0.3, blue.r * 3.8, 0.4, me.palette.rgb, 2);
      me.critReady = true;
      if (!free) me.tacticCd = tactic.cooldown;
      showSkillToast(char, tactic.name, "战术");
      updateTrainingSkillPanel();
      return;
    }

    if (char.id === "volt") {
      const aim = getTrainingAim();
      const startX = me.x;
      const startY = me.y;
      const angle = Math.atan2(aim.y - me.y, aim.x - me.x);
      const dist = Math.min(300 * scale, Math.hypot(aim.x - me.x, aim.y - me.y));
      me.x += Math.cos(angle) * dist;
      me.y += Math.sin(angle) * dist;
      constrainFighter(me);
      addEchoAt(startX, startY, me.r, me);
      addEchoAt((startX + me.x) / 2, (startY + me.y) / 2, me.r * 0.9, me);
      spawnRing(startX, startY, me.r * 0.35, me.r * 3.2, 0.35, "255, 224, 138", 2);
      for (let i = 0; i < 4; i += 1) {
        slashes.push({
          x: me.x,
          y: me.y,
          angle: angle + (i - 1.5) * 0.28,
          radius: me.r * (3 + i * 0.55),
          life: 0.24 + i * 0.025,
          maxLife: 0.3,
          rgb: i % 2 === 0 ? "255, 224, 138" : "111, 155, 255",
          color: i % 2 === 0 ? "#fff7d2" : "#dbe8ff",
          hot: "#ffffff",
        });
      }
      if (Math.hypot(blue.x - me.x, blue.y - me.y) < blue.r + me.r + 150 * scale) {
        damageFighter(blue, 18, angle, "technique", me);
        blue.slowTimer = Math.max(blue.slowTimer || 0, 0.85);
        blue.slowFactor = 0.75;
      }
    } else if (char.id === "umbra") {
      const skillCost = char.energy?.skillCost || 38;
      if (!free && !spendEnergy(me, skillCost)) {
        setTrainingHint(`八雷飞渡需要 ${skillCost} 能量`, 1.3);
        return;
      }
      const aim = getTrainingAim();
      const startX = me.x;
      const startY = me.y;
      const angle = Math.atan2(aim.y - me.y, aim.x - me.x);
      me.x = aim.x;
      me.y = aim.y;
      constrainFighter(me);
      addEchoAt(startX, startY, me.r, me);
      addEchoAt(me.x, me.y, me.r, me);
      spawnBurst(startX, startY, me.palette, 18, 220);
      spawnBurst(me.x, me.y, me.palette, 22, 260);
      spawnRing(me.x, me.y, me.r * 0.35, me.r * 4.2, 0.4, me.palette.rgb, 2.2);
      for (let i = 0; i < 5; i += 1) {
        spawnLightning(
          startX,
          startY,
          me.x + rand(-30, 30),
          me.y + rand(-30, 30),
          i % 2 === 0 ? "#fff1fb" : "#ff6a96",
          0.22,
          7,
        );
      }
      const distToDummy = Math.hypot(blue.x - me.x, blue.y - me.y);
      if (distToDummy < blue.r + me.r + 150 * scale) {
        damageFighter(blue, 16, angle, "technique", me);
        blue.voidMark = Math.max(blue.voidMark || 0, 3);
      }
      grantShield(me, 19, 3);
      if (!me.meterReady) gainMeter(me, 3);
    } else if (char.id === "archer") {
      fireHoundArrow(me, blue);
    } else if (char.id === "cyrene") {
      castCyreneBloom(me, blue);
    }

    if (!free) me.tacticCd = tactic.cooldown;
    showSkillToast(char, tactic.name, "战术");
    updateTrainingSkillPanel();
  }

  function trainingUltimate() {
    if (!S.training.active || !red || !blue || S.paused) return;
    const me = red;
    const char = me.char;
    const ultimate = char.ultimate;
    const free = S.training.freeCast;
    const scale = view.scale;
    if (me.cast || S.incantation) {
      setTrainingHint("正在咏唱或施法，请稍候", 1.1);
      return;
    }

    if (char.id === "mahoraga") {
      if (!free && me.specialCd > 0) {
        setTrainingHint(`世界斩冷却中 ${me.specialCd.toFixed(1)}s`, 1.1);
        return;
      }
      const angle = Math.atan2(blue.y - me.y, blue.x - me.x);
      damageFighter(blue, 18, angle, "ultimate", me);
      for (let i = 0; i < 4; i += 1) {
        slashes.push({
          x: blue.x + rand(-26, 26) * scale,
          y: blue.y + rand(-20, 20) * scale,
          angle: angle + rand(-0.8, 0.8),
          radius: blue.r * (6 + i * 0.75),
          life: 0.32 + i * 0.02,
          maxLife: 0.38,
          rgb: "255, 214, 128",
          color: i % 2 === 0 ? "#ffd27a" : "#ffb04e",
          hot: "#fff8e8",
          style: "black",
        });
      }
      spawnRing(blue.x, blue.y, 12 * scale, 240 * scale, 0.65, "255, 214, 128", 3.2);
      spawnBurst(blue.x, blue.y, me.palette, 36, 360);
      S.screenFlash = Math.max(S.screenFlash, 0.18);
      S.screenFlashRgb = "255, 220, 145";
      S.shake = Math.max(S.shake, 16);
      if (!free) me.specialCd = ultimate.cooldown || 10;
      showSkillToast(char, ultimate.name, "终结");
      updateTrainingSkillPanel();
      return;
    }

    if (char.id === "chimera") {
      if (!free && me.specialCd > 0) {
        setTrainingHint(`多重撕咬冷却中：${me.specialCd.toFixed(1)}s`, 1.1);
        return;
      }
      const angle = Math.atan2(blue.y - me.y, blue.x - me.x);
      for (let i = 0; i < 4; i += 1) {
        damageFighter(blue, 4, angle + rand(-0.35, 0.35), "melee", me);
        slashes.push({
          x: blue.x,
          y: blue.y,
          angle: angle + i * 0.7 + rand(-0.2, 0.2),
          radius: blue.r * (3.2 + i * 0.45),
          life: 0.24,
          maxLife: 0.28,
          rgb: "130, 235, 105",
          color: i % 2 === 0 ? "#8bff6a" : "#d9ff9a",
          hot: "#f4ffe8",
          style: "black",
        });
      }
      spawnBurst(blue.x, blue.y, me.palette, 30, 300);
      spawnRing(blue.x, blue.y, 8 * scale, 130 * scale, 0.55, "130, 235, 105", 2.6);
      S.shake = Math.max(S.shake, 12);
      if (!free) me.specialCd = ultimate.cooldown || 8;
      showSkillToast(char, ultimate.name, "终结");
      updateTrainingSkillPanel();
      return;
    }

    if (char.id === "blaze" || char.id === "frost") {
      if (!free) {
        if (me.specialCd > 0) {
          setTrainingHint(`术式冷却中：${me.specialCd.toFixed(1)}s`, 1.1);
          return;
        }
        if (me.meter < ultimate.threshold) {
          setTrainingHint(`咒力未达到 ${ultimate.threshold}。`, 1.3);
          return;
        }
      }
      const started = beginTrainingCast(
        me,
        ultimate.chant || [ultimate.name],
        ultimate.castTime || 0.9,
        "术式咏唱",
        () => {
          fireTechniqueProjectile(
            me,
            makeTrainingAimTarget(getTrainingAim()),
            char.id === "blaze" ? "fire" : "purple",
          );
          showSkillToast(char, ultimate.name, "术式");
        },
      );
      if (!started) return;
      if (!free) {
        spendMeter(me, ultimate.cost);
        me.specialCd = ultimate.cooldown || 8;
      }
      return;
    }

    if (!free && me.meter < me.meterMax) {
      setTrainingHint(`充能未满 ${Math.floor(me.meter)} / ${me.meterMax}`, 1.2);
      return;
    }
    if (char.id !== "umbra") showSkillToast(char, ultimate.name, "终结");
    triggerImpactLines(me.palette.rgb, 0.85);
    if (char.id === "archer") castCaladbolg(me, blue);
    else if (char.id === "volt") castExcalibur(me, blue);
    else if (char.id === "umbra") castAcheronUltimate(me, blue);
    else if (char.id === "cyrene") castCyreneUltimate(me, blue);
    me.meter = 0;
    me.meterReady = false;
    S.hitStop = Math.max(S.hitStop, 0.05);
    updateMeterHud(me);
    updateTrainingSkillPanel();
  }

  function trainingDomain() {
    if (!S.training.active || !red || !blue || S.paused) return;
    const me = red;
    const domain = me.char.domain;
    if (!domain) {
      setTrainingHint("这个训练球没有领域", 1.2);
      return;
    }
    const free = S.training.freeCast;
    if (me.cast || S.incantation) {
      setTrainingHint("正在咏唱或施法，请稍候", 1.1);
      return;
    }
    if (!free) {
      if (me.domainCd > 0) {
        setTrainingHint(`领域冷却中：${me.domainCd.toFixed(1)}s`, 1.1);
        return;
      }
      if (me.meter < me.meterMax) {
        setTrainingHint("咒力未满，无法展开领域", 1.3);
        return;
      }
    }

    const started = beginTrainingCast(
      me,
      domain.chant || ["领域展开", domain.name],
      domain.castTime || 1.05,
      "领域咏唱",
      () => {
        showSkillToast(me.char, domain.name, "领域");
        castDomain(me, blue, domain);
      },
    );
    if (!started) return;
    me.meter = 0;
    me.meterReady = false;
    if (!free) me.domainCd = 14;
    updateMeterHud(me);
    refreshStatus();
  }

  function trainingCombo() {
    if (!S.training.active || !red || !blue || S.paused) return;
    const me = red;
    if (me.charId !== "frost") {
      setTrainingHint("苍赫同时命中是五条悟专属组合", 1.3);
      return;
    }
    const free = S.training.freeCast;
    if (me.cast || S.incantation) {
      setTrainingHint("正在咏唱或施法，请稍候", 1.1);
      return;
    }
    if (!free) {
      if (me.fusionCd > 0) {
        setTrainingHint(`苍赫组合冷却中：${me.fusionCd.toFixed(1)}s`, 1.1);
        return;
      }
      if (me.meter < 20) {
        setTrainingHint("咒力不足：苍赫同时命中需要 20 点。", 1.3);
        return;
      }
    }

    const started = beginTrainingCast(
      me,
      ["术式顺转", "苍", "术式反转", "赫"],
      0.9,
      "术式咏唱",
      () => {
        fireFusionPair(me, blue);
        setTrainingHint("苍与赫同时命中目标，爆发无限制茈", 1.8);
      },
    );
    if (!started) return;
    if (!free) {
      spendMeter(me, 20);
      me.fusionCd = 12;
    }
  }

  function castTrainingSkill(type) {
    if (!S.training.active || S.paused) {
      if (S.training.active) setTrainingHint("暂停中：按空格继续", 1.2);
      return;
    }
    if (type === "basic") trainingBasicAttack();
    else if (type === "melee") trainingMelee();
    else if (type === "tactical") trainingTactical();
    else if (type === "ultimate") trainingUltimate();
    else if (type === "domain") trainingDomain();
    else if (type === "combo") trainingCombo();
    else if (type === "teleport") trainingTeleport();
    else if (type === "dodge") {
      const dir = trainingMoveDirection();
      if (castDodge(red, dir.x, dir.y)) setTrainingHint("闪避", 0.45);
    } else if (type === "guard") {
      if (castGuard(red)) setTrainingHint("格挡", 0.45);
    } else if (type === "lock" || type === "lockOn") {
      cycleLockTarget();
      setTrainingHint(lockTarget ? `锁定 ${lockTarget.name}` : "取消锁定", 0.9);
    }
  }

  function changeTrainingCharacter(characterId) {
    if (!S.training.active || !CHARACTERS[characterId] || characterId === "dummy") return;
    S.codexId = characterId;
    setupTrainingArena(characterId);
    renderCodexRoster();
    renderCodexDetail();
    setTrainingHint(`已切换训练球：${getCharacter(characterId).name}`, 1.8);
  }

  function applyPveLabels() {
    if (!S.pve.active) return;
    UI.redFaction.textContent = "P1 · 玩家";
    UI.blueFaction.textContent = "AI · 对手";
    UI.roundLabel.textContent = "PVE";
    UI.modeBadgeText.textContent = "PLAYER VS AI · PVE";
  }

  function populatePveCharacterSelects() {
    if (!UI.pvePlayerSelect || !UI.pveOpponentSelect) return;
    const options = CHARACTER_ORDER.filter((id) => CHARACTERS[id] && !CHARACTERS[id].summonOnly)
      .map((id) => {
        const character = getCharacter(id);
        return `<option value="${character.id}">${escapeHtml(character.name)} · ${character.en}</option>`;
      })
      .join("");
    UI.pvePlayerSelect.innerHTML = options;
    UI.pveOpponentSelect.innerHTML = options;
    const redId = S.lineups?.red?.[0] && S.lineups.red[0] !== "dummy" ? S.lineups.red[0] : S.lineup.red;
    const blueId =
      S.lineups?.blue?.[0] && S.lineups.blue[0] !== "dummy" ? S.lineups.blue[0] : S.lineup.blue;
    if (CHARACTERS[redId]) UI.pvePlayerSelect.value = redId;
    if (CHARACTERS[blueId]) UI.pveOpponentSelect.value = blueId;
  }

  function changePveCharacter(side, characterId) {
    if (!S.pve.active || !CHARACTERS[characterId] || characterId === "dummy") return;
    const otherSide = side === "red" ? "blue" : "red";
    const otherId = S.lineups?.[otherSide]?.[0] || S.lineup[otherSide];
    if (otherId === characterId) {
      setPveHint("双方不能选择同一个角色", 1.4);
      populatePveCharacterSelects();
      return;
    }
    if (!S.lineups) fillTeamLineups();
    if (!S.lineups[side] || !S.lineups[side].length) {
      S.lineups[side] = [characterId];
    } else {
      S.lineups[side][0] = characterId;
    }
    S.lineup[side] = characterId;
    S.codexId = characterId;
    beginRound(S.round || 1);
    applyPveLabels();
    populatePveCharacterSelects();
    updatePvePanel();
    setPveHint(`已切换${side === "red" ? "玩家" : "AI 对手"}：${getCharacter(characterId).name}`, 1.4);
  }

  function enterPve() {
    if (S.mode === "pve") {
      exitPve();
      return;
    }
    if (S.mode === "training") exitTraining();
    if (S.horde.active) exitHorde();
    if (modalOpen) closeActiveModal();
    resetHollowState();

    S.pve.savedLineup = { ...S.lineup };
    S.pve.savedLineups = {
      red: [...(S.lineups?.red || [S.lineup.red])],
      blue: [...(S.lineups?.blue || [S.lineup.blue])],
    };
    S.pve.savedScores = { ...S.scores };
    S.pve.savedRound = S.round;
    S.pve.savedCameraMode = camera.mode;
    S.pve.active = true;
    S.mode = "pve";
    S.pve.keys.clear();
    S.pve.touchMove = { up: false, down: false, left: false, right: false };
    S.pve.mouse = { x: 0, y: 0, set: false };
    S.pve.hint = "";
    S.pve.hintTimer = 0;
    S.scores = { red: 0, blue: 0 };
    camera.mode = "auto";

    if (!S.lineups) fillTeamLineups();
    if (S.lineups?.red?.length && CHARACTERS[S.lineups.red[0]]) {
      S.lineup.red = S.lineups.red[0] === "dummy" ? "blaze" : S.lineups.red[0];
    }
    populatePveCharacterSelects();

    document.body.classList.add("is-pve");
    UI.pveDock.hidden = false;
    UI.pveBtn.classList.add("is-active");
    UI.pveBtnLabel.textContent = "返回对战";
    UI.pveBtn.setAttribute("aria-label", "返回自动对战");
    UI.roundLabel.textContent = "PVE";
    UI.shortcutHint.innerHTML =
      "<span><kbd>WASD</kbd> 移动</span><span><kbd>鼠标</kbd> 瞄准</span><span><kbd>J</kbd> 普攻</span><span><kbd>K</kbd> 战术</span>";
    UI.pveHint.textContent = S.pve.defaultHint;
    UI.pveState.textContent = "准备";

    resize();
    beginRound(1);
    applyPveLabels();
    updatePvePanel();
    syncBgm();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }

  function exitPve() {
    if (!S.pve.active) return;
    cancelIncantation();
    S.pve.active = false;
    S.mode = "battle";
    if (UI.pveSkillHud) UI.pveSkillHud.hidden = true;
    S.pve.keys.clear();
    S.pve.touchMove = { up: false, down: false, left: false, right: false };
    S.pve.mouse.set = false;

    document.body.classList.remove("is-pve");
    UI.pveDock.hidden = true;
    UI.pveBtn.classList.remove("is-active");
    UI.pveBtnLabel.textContent = "人机";
    UI.pveBtn.setAttribute("aria-label", "进入人机对战");
    UI.modeBadgeText.textContent = "6 FIGHTERS + 2 SUMMONS";
    UI.roundLabel.textContent = "ROUND";
    UI.shortcutHint.innerHTML =
      "<span><kbd>SPACE</kbd> 暂停</span><span><kbd>C</kbd> 镜头</span><span><kbd>E</kbd> 放大</span>";

    if (S.pve.savedLineup) S.lineup = { ...S.pve.savedLineup };
    if (S.pve.savedLineups) {
      S.lineups = {
        red: [...S.pve.savedLineups.red],
        blue: [...S.pve.savedLineups.blue],
      };
    }
    if (S.pve.savedScores) S.scores = { ...S.pve.savedScores };
    camera.mode = S.pve.savedCameraMode || "auto";
    const round = S.pve.savedRound || 1;
    resize();
    syncLineupPresentation();
    syncScoreUI();
    beginRound(round);
  }

  function restartPve() {
    if (!S.pve.active) return;
    S.scores = { red: 0, blue: 0 };
    beginRound(1);
    applyPveLabels();
    setPveHint("人机对战已重开", 1.4);
    updatePvePanel();
  }

  function setPveHint(text, seconds = 1.5) {
    S.pve.hint = text;
    S.pve.hintTimer = seconds;
    if (UI.pveHint) UI.pveHint.textContent = text;
  }

  function getPveAim() {
    if (lockTarget && !lockTarget.dead) {
      return { x: lockTarget.x, y: lockTarget.y };
    }
    if (playerInput) {
      const stickAim = playerInput.aim();
      if (stickAim && Math.hypot(stickAim.x, stickAim.y) > 0.15) {
        const reach = Math.max(view.w, view.h) * 0.75;
        return { x: red.x + stickAim.x * reach, y: red.y + stickAim.y * reach };
      }
    }
    if (S.pve.mouse.set) {
      return {
        x: clamp(S.pve.mouse.x, -1e6, 1e6),
        y: clamp(S.pve.mouse.y, -1e6, 1e6),
      };
    }
    const target = nearestEnemy(red) || blue;
    if (target) return { x: target.x, y: target.y };
    return { x: camera.x, y: camera.y };
  }

  function setPveAimFromPointer(event) {
    if (!S.pve.active || !UI.gameCanvas) return;
    const rect = UI.gameCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const screenX = ((event.clientX - rect.left) / rect.width) * view.w;
    const screenY = ((event.clientY - rect.top) / rect.height) * view.h;
    const zoom = S.cine ? S.cine.zoom || 1 : 1;
    S.pve.mouse.x = camera.x + (screenX - view.w / 2) / zoom;
    S.pve.mouse.y = camera.y + (screenY - view.h / 2) / zoom;
    S.pve.mouse.set = true;
    if (
      document.activeElement &&
      document.activeElement !== document.body &&
      document.activeElement.blur
    ) {
      document.activeElement.blur();
    }
  }

  function updatePveInput(dt) {
    if (!S.pve.active || !red || S.phase !== "battle") return;
    const me = red;
    if (me.dead) return;

    if (me.cast) {
      moveFighter(me, 0, 0, dt, 1, 10);
    } else {
      let dirX = 0;
      let dirY = 0;
      const keys = S.pve.keys;
      const touch = S.pve.touchMove;
      if (keys.has("up") || touch.up) dirY -= 1;
      if (keys.has("down") || touch.down) dirY += 1;
      if (keys.has("left") || touch.left) dirX -= 1;
      if (keys.has("right") || touch.right) dirX += 1;
      if (playerInput) {
        const stick = playerInput.axis();
        dirX += stick.x;
        dirY += stick.y;
      }
      moveFighter(me, dirX, dirY, dt, 1.06, 10);
    }

    if (me.pveDashCd > 0) me.pveDashCd = Math.max(0, me.pveDashCd - dt);
    const aim = getPveAim();
    me.facing = Math.atan2(aim.y - me.y, aim.x - me.x);

    S.pve.uiTimer -= dt;
    if (S.pve.uiTimer <= 0) {
      S.pve.uiTimer = 0.12;
      updatePvePanel();
    }
    if (S.pve.hintTimer > 0) {
      S.pve.hintTimer -= dt;
      if (S.pve.hintTimer <= 0) setPveHint(S.pve.defaultHint, 0);
    }
  }

  function updatePvePanel() {
    if (!S.pve.active || !red || !UI.pveDock) return;
    const me = red;
    const char = me.char;
    const tactical = char.tactical;
    const ultimate = char.ultimate;
    const domain = char.domain;
    const meterLabel = char.meter?.label || "充能";
    const meterMax = me.meterMax || char.meter?.max || 100;
    const meterNow = Math.floor(me.meter || 0);
    const energyNow = Math.floor(me.energy || 0);
    const basicName =
      char.id === "umbra"
        ? "三途枯榷"
        : char.id === "frost"
          ? "咒力拳"
          : char.style === "ranged"
            ? "术式弹"
            : "普攻";
    const meleeName = char.id === "frost" ? "苍" : "近战";
    const phaseText = S.phase === "battle" ? "战斗中" : S.phase === "countdown" ? "准备" : "回合结束";
    UI.pveState.textContent = `${char.name} · ${phaseText}`;
    UI.pveBasicName.textContent = basicName;
    UI.pveBasicMeta.textContent =
      (me.cooldown > 0 ? `冷却 ${me.cooldown.toFixed(1)}s` : "就绪") +
      (char.energy ? ` · 能量 ${energyNow}` : "");
    UI.pveMeleeName.textContent = meleeName;
    UI.pveMeleeMeta.textContent =
      char.id === "frost"
        ? me.rangedCd > 0
          ? `冷却 ${me.rangedCd.toFixed(1)}s`
          : "术式弹"
        : me.meleeCd > 0
          ? `冷却 ${me.meleeCd.toFixed(1)}s`
          : char.energy && energyNow >= (char.energy.enhancedCost || 22)
            ? "强化斩可用"
            : "近身";
    UI.pveTacticalName.textContent = tactical?.name || "战术";
    UI.pveTacticalMeta.textContent = tactical
      ? char.id === "umbra"
        ? `${char.energy?.skillCost || 38} 能量 · ${Math.max(0, me.tacticCd || 0).toFixed(1)}s`
        : (tactical.cost || 0) > 0
          ? `${tactical.cost} ${meterLabel} · ${Math.max(0, me.tacticCd || 0).toFixed(1)}s`
          : `冷却 ${Math.max(0, me.tacticCd || 0).toFixed(1)}s`
      : "无";
    UI.pveUltimateName.textContent = ultimate?.name || "终结";
    UI.pveUltimateMeta.textContent = ultimate
      ? char.id === "umbra"
        ? `残梦 ${meterNow}/${meterMax}`
        : char.id === "volt"
          ? `圣剑 ${meterNow}/${meterMax}`
          : ultimate.threshold
            ? `${meterLabel} ${meterNow}/${ultimate.threshold}`
            : `${meterLabel} ${meterNow}/${meterMax}`
      : "无";
    UI.pveDomainName.textContent = domain?.name || "领域";
    UI.pveDomainMeta.textContent = domain
      ? me.meterReady
        ? "可展开"
        : `需满咒力 ${meterNow}/${meterMax}`
      : "无领域";
    if (S.pve.hintTimer <= 0) UI.pveHint.textContent = S.pve.defaultHint;

    const setUnavailable = (type, unavailable) => {
      const button = UI.pveSkillButtons.find((entry) => entry.dataset.pveSkill === type);
      if (button) button.classList.toggle("is-unavailable", !!unavailable);
    };
    for (const button of UI.pveSkillButtons) {
      const type = button.dataset.pveSkill;
      if (type === "guard") {
        // Only characters that own a guard skill get the button.
        button.hidden = !char.guard;
        const label = button.querySelector("strong");
        if (label) label.textContent = char.guard?.name || "格挡";
        const meta = button.querySelector("em");
        if (meta) meta.textContent = (me.guardCd || 0) > 0 ? `冷却 ${me.guardCd.toFixed(1)}s` : "减伤";
      }
      if (type === "dodge") {
        const meta = button.querySelector("em");
        if (meta) meta.textContent = (me.dodgeCd || 0) > 0 ? `冷却 ${me.dodgeCd.toFixed(1)}s` : "无敌帧";
      }
    }
    const threshold = ultimate?.threshold || 0;
    const ultimateCharged =
      me.meterReady ||
      (!!threshold && me.meter >= threshold && (char.id === "frost" || char.id === "blaze"));
    const tacticalAffordable =
      char.id === "umbra"
        ? energyNow >= (char.energy?.skillCost || 38)
        : (tactical?.cost || 0) <= 0 || me.meter >= tactical.cost;
    setUnavailable("basic", me.cooldown > 0 || me.cast || !!S.incantation);
    setUnavailable(
      "melee",
      (char.id === "frost" ? me.rangedCd > 0 : me.meleeCd > 0) || me.cast || !!S.incantation,
    );
    const tacticalLocked =
      me.meterReady && (char.id === "frost" || char.id === "blaze" || char.id === "umbra");
    setUnavailable(
      "tactical",
      (me.tacticCd || 0) > 0 ||
        !tacticalAffordable ||
        tacticalLocked ||
        me.cast ||
        !!S.incantation,
    );
    setUnavailable(
      "ultimate",
      !ultimateCharged || (me.specialCd || 0) > 0 || me.cast || !!S.incantation,
    );
    setUnavailable(
      "domain",
      !domain || !me.meterReady || (me.domainCd || 0) > 0 || !!S.incantation,
    );
    renderPveSkillHud(me, char);
  }

  /* In-arena readiness panel for the player's kit (top-right of the stage). */
  function renderPveSkillHud(me, char) {
    const hud = UI.pveSkillHud;
    if (!hud) return;
    if (!S.pve.active || !me || !char) {
      hud.hidden = true;
      return;
    }
    hud.hidden = false;

    const meter = Math.floor(me.meter || 0);
    const meterMax = me.meterMax || char.meter?.max || 100;
    const rows = [];
    const push = (key, name, state, kind) => rows.push({ key, name, state, kind });
    const cdRow = (key, name, cd) =>
      push(
        key,
        name,
        cd > 0 ? `${cd.toFixed(1)}s` : "就绪",
        cd > 0 ? "cooling" : "ready",
      );

    cdRow("J", char.attack?.name || "普攻", me.cooldown || 0);

    if (char.id === "frost") cdRow("F", "苍", me.rangedCd || 0);
    else cdRow("F", "近战", me.meleeCd || 0);

    const tactic = char.tactical;
    if (tactic) {
      const cd = me.tacticCd || 0;
      const cost = tactic.cost || 0;
      if (cd > 0) push("K", tactic.name, `${cd.toFixed(1)}s`, "cooling");
      else if (cost > 0 && meter < cost) push("K", tactic.name, `${meter}/${cost}`, "locked");
      else push("K", tactic.name, "就绪", "ready");
    }

    const ultimate = char.ultimate;
    if (ultimate) {
      const threshold = ultimate.threshold || meterMax;
      const charged = me.meterReady || meter >= threshold;
      push(
        "L",
        ultimate.name,
        charged ? "可用" : `${meter}/${threshold}`,
        charged ? "ready" : "locked",
      );
    }

    if (char.domain) {
      const cd = me.domainCd || 0;
      const charged = me.meterReady || meter >= meterMax;
      if (cd > 0) push("U", char.domain.name, `${cd.toFixed(1)}s`, "cooling");
      else push("U", char.domain.name, charged ? "可用" : "咒力未满", charged ? "ready" : "locked");
    }

    if (char.guard) cdRow("Q", char.guard.name, me.guardCd || 0);

    cdRow("Shift", "闪避", me.dodgeCd || 0);

    if (char.id === "frost") cdRow("H", "瞬移", me.teleportCd || 0);
    else cdRow("H", "冲刺", me.pveDashCd || 0);

    const locked = lockTarget && !lockTarget.dead;
    push(
      "Tab",
      "锁定",
      locked ? lockTarget.name : "未锁定",
      locked ? "ready" : "cooling",
    );

    // Rebuild the skeleton only when the character changes, then patch state.
    if (hud.dataset.sig !== char.id) {
      hud.dataset.sig = char.id;
      hud.innerHTML =
        `<div class="pve-skill-hud-head"><span>SKILLS</span><strong>${escapeHtml(char.name)}</strong></div>` +
        rows
          .map(
            (row) =>
              `<div class="pve-skill-row"><kbd>${escapeHtml(row.key)}</kbd><span class="pve-skill-name">${escapeHtml(row.name)}</span><span class="pve-skill-state"></span></div>`,
          )
          .join("");
    }

    const nodes = hud.querySelectorAll(".pve-skill-row");
    for (let i = 0; i < nodes.length; i += 1) {
      const row = rows[i];
      const node = nodes[i];
      if (!row || !node) continue;
      const className = `pve-skill-row is-${row.kind}`;
      if (node.className !== className) node.className = className;
      const stateEl = node.querySelector(".pve-skill-state");
      if (stateEl && stateEl.textContent !== row.state) stateEl.textContent = row.state;
    }
  }

  function pveTarget() {
    if (lockTarget && !lockTarget.dead) return lockTarget;
    // Never hand back a corpse: allies keep the round going in team fights.
    return nearestEnemy(red) || (blue && !blue.dead ? blue : null);
  }

  function pveAbilityReady() {
    if (!S.pve.active || S.paused || S.phase !== "battle" || !red || red.dead) return false;
    if (red.cast) {
      setPveHint("正在咏唱或施法，请稍候", 1.1);
      return false;
    }
    return true;
  }

  function pveApproachTarget(me, target, reach) {
    const scale = view.scale;
    const dist = Math.hypot(target.x - me.x, target.y - me.y);
    if (dist <= reach + 12 * scale) return true;
    if (dist > 520 * scale) {
      setPveHint("目标距离太远，先靠近再普攻", 1.2);
      return false;
    }
    const angle = Math.atan2(target.y - me.y, target.x - me.x);
    const offset = Math.max(1, reach * 0.9);
    const startX = me.x;
    const startY = me.y;
    me.x = target.x - Math.cos(angle) * offset;
    me.y = target.y - Math.sin(angle) * offset;
    constrainFighter(me);
    addEchoAt(startX, startY, me.r, me);
    spawnLightning(startX, startY, me.x, me.y, me.palette.light, 0.18, 5);
    return true;
  }

  function pveBasicAttack() {
    if (!pveAbilityReady()) return;
    const me = red;
    const target = pveTarget();
    if (!target || target.dead) return;
    if (me.cooldown > 0) {
      setPveHint(`普攻冷却中：${me.cooldown.toFixed(1)}s`, 1.1);
      return;
    }
    const aim = getPveAim();
    const angle = Math.atan2(aim.y - me.y, aim.x - me.x);
    me.facing = angle;
    const stats = me.tune || me.char.stats;
    let enhanced = false;
    if (me.char.style === "melee" || me.charId === "frost") {
      const reach = me.r + target.r + (stats.reach || 26) * view.scale;
      if (!pveApproachTarget(me, target, reach)) return;
      const targetAngle = Math.atan2(target.y - me.y, target.x - me.x);
      me.attackAngle = targetAngle;
      if (me.charId === "umbra") {
        const enhancedCost = me.char.energy?.enhancedCost || 22;
        enhanced = me.energy >= enhancedCost && spendEnergy(me, enhancedCost);
        me.enhancedBasic = enhanced;
      }
      performSlash(me, target);
    } else {
      if (!fireProjectile(me, makeTrainingAimTarget(aim))) return;
    }
    me.cooldown = stats.attackCooldown || 0.5;
    setPveHint(enhanced ? "强化普攻" : "普攻", 0.4);
    updatePvePanel();
  }

  function pveCang() {
    if (!pveAbilityReady()) return;
    const me = red;
    if (me.charId !== "frost") return;
    const cost = me.char.ranged?.cost || 2;
    if (me.rangedCd > 0) {
      setPveHint(`苍冷却中：${me.rangedCd.toFixed(1)}s`, 1.1);
      return;
    }
    if (me.meter < cost) {
      setPveHint(`苍需要 ${cost} 咒力；先用普攻积攒。`, 1.3);
      return;
    }
    const aim = getPveAim();
    me.facing = Math.atan2(aim.y - me.y, aim.x - me.x);
    if (!fireProjectile(me, makeTrainingAimTarget(aim))) return;
    me.rangedCd = me.char.ranged?.cooldown || 0.5;
    me.cooldown = Math.max(me.cooldown, 0.5);
    setPveHint("苍", 0.5);
    updatePvePanel();
  }

  function pveMelee() {
    if (!pveAbilityReady()) return;
    const me = red;
    const target = pveTarget();
    if (!target || target.dead) return;
    if (me.charId === "frost") {
      pveCang();
      return;
    }
    if (me.meleeCd > 0) {
      setPveHint(`近战冷却中：${me.meleeCd.toFixed(1)}s`, 1.1);
      return;
    }
    const stats = me.tune || me.char.stats;
    const dist = Math.hypot(target.x - me.x, target.y - me.y);
    const angle = Math.atan2(target.y - me.y, target.x - me.x);
    me.facing = Math.atan2(getPveAim().y - me.y, getPveAim().x - me.x);
    if (me.char.style === "melee") {
      const reach = me.r + target.r + (stats.reach || 28) * view.scale;
      if (!pveApproachTarget(me, target, reach)) return;
      me.attackAngle = Math.atan2(target.y - me.y, target.x - me.x);
      if (me.charId === "umbra") {
        const enhancedCost = me.char.energy?.enhancedCost || 22;
        me.enhancedBasic = me.energy >= enhancedCost && spendEnergy(me, enhancedCost);
      }
      performSlash(me, target);
    } else {
      if (dist > me.r + target.r + 72 * view.scale) {
        setPveHint("距离太远，贴近目标后再近战", 1.2);
        return;
      }
      spawnRing(target.x, target.y, target.r * 0.2, target.r * 3, 0.3, me.palette.rgb, 1.6);
      spawnBurst(target.x, target.y, me.palette, 12, 160);
      const landed = damageFighter(target, 7, angle, "melee", me);
      if (landed && !target.dead) recordStrike(me, target, "melee");
    }
    me.meleeCd = 1.1;
    me.cooldown = Math.max(me.cooldown, 0.2);
    setPveHint("近战命中", 0.4);
    updatePvePanel();
  }

  function pveAdjustTacticalRange(me, target, minDist, maxDist) {
    const scale = view.scale;
    let dist = Math.hypot(target.x - me.x, target.y - me.y);
    const angle = Math.atan2(target.y - me.y, target.x - me.x);
    let wanted = null;
    if (dist > maxDist) wanted = maxDist * 0.82;
    else if (dist < minDist) wanted = minDist * 1.25;
    if (wanted == null) return;
    const startX = me.x;
    const startY = me.y;
    me.x = target.x - Math.cos(angle) * wanted;
    me.y = target.y - Math.sin(angle) * wanted;
    constrainFighter(me);
    addEchoAt(startX, startY, me.r, me);
    addEchoAt((startX + me.x) / 2, (startY + me.y) / 2, me.r * 0.75, me);
    spawnRing(startX, startY, me.r * 0.3, me.r * 3.2, 0.28, me.palette.rgb, 1.8);
    S.shake = Math.max(S.shake, 2.5);
  }

  function pveTactical() {
    if (!pveAbilityReady()) return;
    const me = red;
    const target = pveTarget();
    if (!target || target.dead) return;
    if ((me.tacticCd || 0) > 0) {
      setPveHint(`战术冷却中：${me.tacticCd.toFixed(1)}s`, 1.1);
      return;
    }
    if (me.charId === "umbra" && me.energy < (me.char.energy?.skillCost || 38)) {
      setPveHint(`八雷飞渡需要 ${me.char.energy?.skillCost || 38} 能量`, 1.2);
      return;
    }
    if (
      (me.charId === "blaze" || me.charId === "frost") &&
      me.meter < (me.char.tactical?.cost || 0)
    ) {
      setPveHint(`战术需要 ${me.char.tactical?.cost || 0} 咒力`, 1.2);
      return;
    }
    const scale = view.scale;
    let attackRange = me.r + target.r + (me.tune || me.char.stats).reach * scale;
    if (me.charId === "blaze") {
      pveAdjustTacticalRange(me, target, attackRange * 1.2, 900 * scale);
    } else if (me.charId === "frost") {
      pveAdjustTacticalRange(me, target, 0, 600 * scale);
    } else if (me.charId === "volt") {
      pveAdjustTacticalRange(me, target, 40 * scale, 400 * scale);
    } else if (me.charId === "umbra") {
      pveAdjustTacticalRange(me, target, 55 * scale, 400 * scale);
    }
    attackRange = me.r + target.r + (me.tune || me.char.stats).reach * scale;
    const dist = Math.hypot(target.x - me.x, target.y - me.y);
    if (tryTactical(me, target, dist, attackRange)) {
      setPveHint(me.char.tactical?.name || "战术", 0.7);
    } else if ((me.tacticCd || 0) > 0) {
      setPveHint(`战术冷却中：${me.tacticCd.toFixed(1)}s`, 1.1);
    } else {
      setPveHint(`${me.char.tactical?.name || "战术"}当前不可用`, 1.1);
    }
    updatePvePanel();
  }

  function pveUltimate() {
    if (!pveAbilityReady()) return;
    const me = red;
    const target = pveTarget();
    if (!target || target.dead) return;
    const char = me.char;
    // Only steer the player to the domain while it is actually available; when
    // it is on cooldown the same meter should fire the damaging ultimate.
    if (
      char.domain &&
      me.meterReady &&
      (me.domainCd || 0) <= 0 &&
      !teamHasDomain(me.team)
    ) {
      setPveHint("咒力已满：按 U 展开领域，或先用普通术式", 1.4);
      return;
    }
    if (char.id === "frost" || char.id === "blaze") {
      if ((me.specialCd || 0) > 0) {
        setPveHint(`术式冷却中：${me.specialCd.toFixed(1)}s`, 1.1);
        return;
      }
      const threshold = char.ultimate?.threshold || char.ultimate?.cost || 0;
      if (me.meter < threshold) {
        setPveHint(`咒力未达到 ${threshold}（当前 ${Math.floor(me.meter)}）`, 1.2);
        return;
      }
      const dist = Math.hypot(target.x - me.x, target.y - me.y);
      if (trySignature(me, target, dist)) {
        setPveHint(char.ultimate?.name || "术式", 0.8);
      } else {
        setPveHint("当前无法释放终结技", 1.1);
      }
      updatePvePanel();
      return;
    }
    if (!me.meterReady) {
      setPveHint(`充能未满：${Math.floor(me.meter)} / ${me.meterMax}`, 1.2);
      return;
    }
    castUltimate(me, target, "ultimate");
    setPveHint(char.ultimate?.name || "终结技", 0.8);
    updatePvePanel();
  }

  function pveDomain() {
    if (!pveAbilityReady()) return;
    const me = red;
    const domain = me.char.domain;
    if (!domain) {
      setPveHint("这个角色没有领域", 1.2);
      return;
    }
    if ((me.domainCd || 0) > 0) {
      setPveHint(`领域冷却中：${me.domainCd.toFixed(1)}s`, 1.1);
      return;
    }
    if (!me.meterReady) {
      setPveHint(`咒力未满：${Math.floor(me.meter)} / ${me.meterMax}`, 1.2);
      return;
    }
    if (teamHasDomain(me.team)) {
      setPveHint("领域已经展开", 1.1);
      return;
    }
    if (S.incantation) {
      setPveHint("场上正在咏唱，等咏唱结束后再展开领域", 1.2);
      return;
    }
    const target = pveTarget();
    if (!target || target.dead) return;
    castUltimate(me, target);
    setPveHint(`领域展开 · ${domain.name}`, 1);
    updatePvePanel();
  }

  function pveTeleport() {
    if (!pveAbilityReady()) return;
    const me = red;
    if (me.charId === "frost") {
      const target = pveTarget();
      if (!target) return;
      if (!gojoTeleport(me, target)) setPveHint("瞬移当前不可用（冷却或咒力不足）", 1.2);
      else setPveHint("瞬移", 0.5);
      updatePvePanel();
      return;
    }
    if ((me.pveDashCd || 0) > 0) {
      setPveHint(`冲刺冷却中：${me.pveDashCd.toFixed(1)}s`, 1.1);
      return;
    }
    const aim = getPveAim();
    let angle = Math.atan2(aim.y - me.y, aim.x - me.x);
    if (!S.pve.mouse.set) {
      const target = pveTarget();
      if (target) angle += Math.PI;
    }
    const startX = me.x;
    const startY = me.y;
    const distance = Math.min(210 * view.scale, Math.hypot(aim.x - me.x, aim.y - me.y) || 210 * view.scale);
    me.x += Math.cos(angle) * distance;
    me.y += Math.sin(angle) * distance;
    constrainFighter(me);
    addEchoAt(startX, startY, me.r, me);
    addEchoAt((startX + me.x) / 2, (startY + me.y) / 2, me.r * 0.78, me);
    addEchoAt(me.x, me.y, me.r, me);
    spawnRing(startX, startY, me.r * 0.3, me.r * 3.6, 0.35, me.palette.rgb, 2);
    spawnBurst(startX, startY, me.palette, 16, 210);
    me.pveDashCd = 2.4;
    setPveHint("冲刺", 0.5);
  }

  function castPveSkill(type) {
    if (!S.pve.active || S.paused) return;
    if (type === "basic") pveBasicAttack();
    else if (type === "melee") pveMelee();
    else if (type === "tactical") pveTactical();
    else if (type === "ultimate") pveUltimate();
    else if (type === "domain") pveDomain();
    else if (type === "teleport") pveTeleport();
    else if (type === "dodge") pveDodge();
    else if (type === "guard") pveGuard();
    else if (type === "lockOn") pveLockOn();
  }

  /* ------------------------------------------------------------------
     Input layer wiring: bindings, gamepad, dodge / guard / lock-on
     ------------------------------------------------------------------ */

  function initInput() {
    if (typeof window.BallArenaInput !== "function") return;
    playerInput = new window.BallArenaInput({
      onAction: handleGamepadAction,
      isBlocked: () => S.paused || modalOpen,
    });
  }

  function handleGamepadAction(action) {
    if (S.paused || modalOpen) return;
    if (S.mode === "pve" && S.pve.active) {
      castPveSkill(action);
    } else if (S.mode === "training" && S.training.active) {
      castTrainingSkill(action === "lockOn" ? "lock" : action);
    }
  }

  function pveEnemies() {
    return enemyUnitsOf("red");
  }

  function cycleLockTarget() {
    const candidates = pveEnemies();
    if (!candidates.length) {
      lockTarget = null;
      return;
    }
    const index = candidates.indexOf(lockTarget);
    lockTarget = candidates[(index + 1) % candidates.length];
  }

  function pveMoveDirection() {
    let x = 0;
    let y = 0;
    const keys = S.pve.keys;
    const touch = S.pve.touchMove;
    if (keys.has("up") || touch.up) y -= 1;
    if (keys.has("down") || touch.down) y += 1;
    if (keys.has("left") || touch.left) x -= 1;
    if (keys.has("right") || touch.right) x += 1;
    if (playerInput) {
      const stick = playerInput.axis();
      x += stick.x;
      y += stick.y;
    }
    const len = Math.hypot(x, y);
    if (len < 0.01) return { x: 0, y: 0 };
    return { x: x / len, y: y / len };
  }

  function pveDodge() {
    if (!pveAbilityReady()) return;
    const dir = pveMoveDirection();
    if (castDodge(red, dir.x, dir.y)) {
      setPveHint("闪避", 0.45);
      updatePvePanel();
    } else {
      setPveHint(`闪避冷却 ${(red.dodgeCd || 0).toFixed(1)}s`, 0.9);
    }
  }

  function pveGuard() {
    if (!pveAbilityReady()) return;
    if (castGuard(red)) {
      setPveHint("格挡", 0.45);
      updatePvePanel();
    } else {
      setPveHint(`格挡冷却 ${(red.guardCd || 0).toFixed(1)}s`, 0.9);
    }
  }

  function pveLockOn() {
    cycleLockTarget();
    setPveHint(lockTarget ? `锁定 ${lockTarget.name}` : "取消锁定", 0.9);
  }

  function handlePveKey(event) {
    if (!S.pve.active || S.paused) return false;
    const target = event.target;
    const isFormControl =
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "SELECT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable);
    const key = String(event.key || "").toLowerCase();
    const move = trainingMoveFromCode(event.code) || trainingMoveFromKey(key);
    const action = trainingActionFromEvent(event);
    const actions = [
      "attack",
      "skill",
      "tactical",
      "ultimate",
      "domain",
      "teleport",
      "dodge",
      "guard",
      "lockOn",
    ];
    if (isFormControl) {
      if (!move && !actions.includes(action)) return false;
      if (target.blur) target.blur();
    }
    if (move) {
      S.pve.keys.add(move);
      event.preventDefault();
      return true;
    }
    if (actions.includes(action)) {
      event.preventDefault();
      if (playerInput) playerInput.buffer(action);
      castPveSkill(
        action === "attack"
          ? "basic"
          : action === "skill"
            ? "melee"
            : action === "tactical"
              ? "tactical"
              : action === "ultimate"
                ? "ultimate"
                : action === "domain"
                  ? "domain"
                  : action === "teleport"
                    ? "teleport"
                    : action === "dodge"
                      ? "dodge"
                      : action === "guard"
                        ? "guard"
                        : "lockOn",
      );
      return true;
    }
    return false;
  }

  function releasePveMove(event) {
    if (!S.pve.active) return;
    const move =
      trainingMoveFromCode(event.code) ||
      trainingMoveFromKey(String(event.key || "").toLowerCase());
    if (move) S.pve.keys.delete(move);
  }

  function clearPveMovement() {
    S.pve.keys.clear();
    S.pve.touchMove = { up: false, down: false, left: false, right: false };
    for (const button of UI.pveMoveKeys) button.classList.remove("is-held");
  }

  function setTrainingAimFromPointer(event) {
    if (!S.training.active || !UI.gameCanvas) return;
    const rect = UI.gameCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const screenX = ((event.clientX - rect.left) / rect.width) * view.w;
    const screenY = ((event.clientY - rect.top) / rect.height) * view.h;
    const zoom = S.cine ? S.cine.zoom || 1 : 1;
    S.training.mouse.x = camera.x + (screenX - view.w / 2) / zoom;
    S.training.mouse.y = camera.y + (screenY - view.h / 2) / zoom;
    S.training.mouse.set = true;
    if (
      document.activeElement &&
      document.activeElement !== document.body &&
      document.activeElement.blur
    ) {
      document.activeElement.blur();
    }
  }

  function trainingMoveFromKey(key) {
    const map = {
      w: "up",
      a: "left",
      s: "down",
      d: "right",
      arrowup: "up",
      arrowleft: "left",
      arrowdown: "down",
      arrowright: "right",
    };
    return map[key] || null;
  }

  function trainingMoveFromCode(code) {
    const map = {
      KeyW: "up",
      KeyA: "left",
      KeyS: "down",
      KeyD: "right",
      ArrowUp: "up",
      ArrowLeft: "left",
      ArrowDown: "down",
      ArrowRight: "right",
    };
    return map[code] || null;
  }

  function trainingActionFromEvent(event) {
    if (playerInput) {
      const mapped = playerInput.actionForCode(event.code);
      if (mapped) return mapped;
    }
    const byCode = {
      KeyJ: "attack",
      KeyF: "skill",
      KeyK: "tactical",
      KeyL: "ultimate",
      KeyU: "domain",
      KeyG: "combo",
      KeyH: "teleport",
      KeyR: "reset",
      ShiftLeft: "dodge",
      ShiftRight: "dodge",
      KeyQ: "guard",
      Tab: "lockOn",
    };
    return byCode[event.code] || null;
  }

  function handleTrainingKey(event) {
    if (!S.training.active || S.paused) return false;
    const target = event.target;
    const isFormControl =
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "SELECT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable);
    const key = String(event.key || "").toLowerCase();
    const move = trainingMoveFromCode(event.code) || trainingMoveFromKey(key);
    const action = trainingActionFromEvent(event);
    const isTrainingAction =
      !!move ||
      [
        "attack",
        "skill",
        "tactical",
        "ultimate",
        "domain",
        "combo",
        "teleport",
        "reset",
        "dodge",
        "guard",
        "lockOn",
      ].includes(action);

    if (isFormControl) {
      // After choosing a character or toggling free-cast, the select/checkbox can
      // keep focus and silently swallow WASD/attack keys. Reclaim focus for
      // training input instead of treating the whole keyboard as disabled.
      if (!isTrainingAction) return false;
      if (target.blur) target.blur();
    }

    if (move) {
      S.training.keys.add(move);
      event.preventDefault();
      return true;
    }

    if (action === "attack") {
      event.preventDefault();
      if (playerInput) playerInput.buffer(action);
      trainingBasicAttack();
      return true;
    }
    if (action === "skill") {
      event.preventDefault();
      trainingMelee();
      return true;
    }
    if (action === "tactical") {
      event.preventDefault();
      trainingTactical();
      return true;
    }
    if (action === "ultimate") {
      event.preventDefault();
      trainingUltimate();
      return true;
    }
    if (action === "dodge") {
      event.preventDefault();
      if (castDodge(red, trainingMoveDirection().x, trainingMoveDirection().y)) {
        setTrainingHint("闪避", 0.45);
      } else {
        setTrainingHint(`闪避冷却 ${(red.dodgeCd || 0).toFixed(1)}s`, 0.9);
      }
      return true;
    }
    if (action === "guard") {
      event.preventDefault();
      if (castGuard(red)) setTrainingHint("格挡", 0.45);
      else setTrainingHint(`格挡冷却 ${(red.guardCd || 0).toFixed(1)}s`, 0.9);
      return true;
    }
    if (action === "lockOn") {
      event.preventDefault();
      cycleLockTarget();
      setTrainingHint(lockTarget ? `锁定 ${lockTarget.name}` : "取消锁定", 0.9);
      return true;
    }
    if (action === "domain") {
      event.preventDefault();
      trainingDomain();
      return true;
    }
    if (action === "teleport") {
      event.preventDefault();
      trainingTeleport();
      return true;
    }
    if (action === "combo") {
      event.preventDefault();
      trainingCombo();
      return true;
    }
    if (action === "reset") {
      event.preventDefault();
      resetTrainingDummy();
      return true;
    }
    return false;
  }

  function trainingMoveDirection() {
    let x = 0;
    let y = 0;
    const keys = S.training.keys;
    const touch = S.training.touchMove;
    if (keys.has("up") || touch.up) y -= 1;
    if (keys.has("down") || touch.down) y += 1;
    if (keys.has("left") || touch.left) x -= 1;
    if (keys.has("right") || touch.right) x += 1;
    if (playerInput) {
      const stick = playerInput.axis();
      x += stick.x;
      y += stick.y;
    }
    const len = Math.hypot(x, y);
    if (len < 0.01) return { x: 0, y: 0 };
    return { x: x / len, y: y / len };
  }

  function releaseTrainingMove(event) {
    if (!S.training.active) return;
    const move = trainingMoveFromCode(event.code) || trainingMoveFromKey(String(event.key || "").toLowerCase());
    if (move) S.training.keys.delete(move);
  }

  function clearTrainingMovement() {
    S.training.keys.clear();
    S.training.touchMove = { up: false, down: false, left: false, right: false };
    for (const button of UI.trainingMoveKeys) button.classList.remove("is-held");
  }

  function updateTrainingSkillPanel() {
    if (!S.training.active || !red) return;
    const me = red;
    const char = me.char;
    const free = S.training.freeCast;
    const castLocked = !!me.cast || !!S.incantation;
    const findButton = (type) =>
      UI.trainingSkillButtons.find((button) => button.dataset.trainingSkill === type);

    const cooldownText = (value) => {
      if (free) return "∞";
      return value > 0 ? `${value.toFixed(1)}s` : "就绪";
    };
    const setCopy = (nameEl, metaEl, name, meta) => {
      if (nameEl) nameEl.textContent = name;
      if (metaEl) metaEl.textContent = meta;
    };

    setCopy(
      UI.trainingBasicName,
      UI.trainingBasicMeta,
      char.attack.name,
      `普攻 · ${cooldownText(me.cooldown)}`,
    );
    const meleeName = char.id === "frost" ? "苍" : "近战";
    setCopy(
      UI.trainingMeleeName,
      UI.trainingMeleeMeta,
      meleeName,
      char.id === "frost"
        ? free
          ? `${me.char.ranged?.cost || 2} 咒力 · ∞`
          : `${me.char.ranged?.cost || 2} 咒力 · ${cooldownText(me.rangedCd)}`
        : `近身 · ${cooldownText(me.meleeCd)}`,
    );
    setCopy(
      UI.trainingTacticalName,
      UI.trainingTacticalMeta,
      char.tactical.name,
      free
        ? "战术 · ∞"
        : char.meter.isCursedEnergy
          ? `${char.tactical.cost || 0} 咒力 · ${cooldownText(me.tacticCd)}`
          : `战术 · ${cooldownText(me.tacticCd)}`,
    );
    setCopy(
      UI.trainingUltimateName,
      UI.trainingUltimateMeta,
      char.ultimate.name,
      free
        ? "术式 · ∞"
        : char.meter.isCursedEnergy
          ? `${char.ultimate.threshold || 0} 咒力 · ${cooldownText(me.specialCd)}`
          : `充能 ${Math.floor(me.meter)} / ${me.meterMax}`,
    );

    const domainButton = findButton("domain");
    if (domainButton) {
      domainButton.hidden = !char.domain;
      if (char.domain) {
        setCopy(
          UI.trainingDomainName,
          UI.trainingDomainMeta,
          char.domain.name,
          free
            ? "领域 · ∞"
            : char.meter.isCursedEnergy
              ? `领域 · ${Math.floor(me.meter)} / ${me.meterMax}`
              : "领域",
        );
      }
    }
    const comboButton = findButton("combo");
    if (comboButton) comboButton.hidden = char.id !== "frost";

    const unavailable = (type) => {
      if (free || castLocked) return false;
      if (type === "basic") return me.cooldown > 0;
      if (type === "melee") return me.meleeCd > 0;
      if (type === "tactical") {
        return (
          me.tacticCd > 0 ||
          (char.meter.isCursedEnergy && me.meter < (char.tactical.cost || 0))
        );
      }
      if (type === "ultimate") {
        return char.meter.isCursedEnergy
          ? me.specialCd > 0 || me.meter < (char.ultimate.threshold || 0)
          : me.meter < me.meterMax;
      }
      if (type === "domain") {
        return (
          char.meter.isCursedEnergy &&
          (me.domainCd > 0 || me.meter < me.meterMax)
        );
      }
      if (type === "combo") return me.fusionCd > 0 || me.meter < 20;
      return false;
    };

    for (const button of UI.trainingSkillButtons) {
      const type = button.dataset.trainingSkill;
      button.classList.toggle("is-casting", castLocked);
      button.classList.toggle("is-unavailable", unavailable(type));
      if (type === "guard") {
        button.hidden = !char.guard;
        const label = button.querySelector("strong");
        if (label) label.textContent = char.guard?.name || "格挡";
        const meta = button.querySelector("em");
        if (meta) meta.textContent = (me.guardCd || 0) > 0 ? `冷却 ${me.guardCd.toFixed(1)}s` : "减伤";
      }
      if (type === "dodge") {
        const meta = button.querySelector("em");
        if (meta) meta.textContent = (me.dodgeCd || 0) > 0 ? `冷却 ${me.dodgeCd.toFixed(1)}s` : "无敌帧";
      }
    }

    updateTrainingDamage();
    if (S.training.hintTimer <= 0 && UI.trainingHint) {
      UI.trainingHint.textContent = trainingDefaultHint();
    }
  }

  /* ------------------------------------------------------------------------
     Effects
     ------------------------------------------------------------------------ */

  function addEcho(fighter) {
    addEchoAt(fighter.x, fighter.y, fighter.r, fighter);
  }

  function addEchoAt(x, y, radius, fighter) {
    echoes.push({
      x,
      y,
      r: radius,
      palette: fighter.palette,
      life: 0.28,
      maxLife: 0.28,
    });
    if (echoes.length > 34) echoes.shift();
  }

  function spawnBurst(x, y, paletteOrTeam, count, speed) {
    if (reduceMotion) count = Math.ceil(count * 0.4);
    let palette = paletteOrTeam;
    if (typeof paletteOrTeam === "string") {
      const fighter = paletteOrTeam === "red" ? red : blue;
      palette = fighter ? fighter.palette : CHARACTERS.blaze.palette;
    }
    const colors = [palette.light, palette.color, palette.hot];
    for (let i = 0; i < count; i += 1) {
      const angle = rand(0, TAU);
      const velocity = rand(0.18, 1) * speed * view.scale;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - rand(10, 45) * view.scale,
        life: rand(0.25, 0.62),
        maxLife: 0.62,
        size: rand(0.8, 2.7) * view.scale * FX_SCALE,
        color: colors[Math.floor(rng.next() * colors.length)],
        drag: rand(1.8, 3.5),
        gravity: rand(25, 95) * view.scale,
        shape: rng.next() < 0.38 ? "spark" : rng.next() < 0.65 ? "dot" : "shard",
      });
    }
    if (vfx && vfx.enabled) {
      vfx.burst(x, y, colors, Math.min(52, count), speed, {
        radius: 4 * view.scale,
        size: 1.05,
        gravity: 32 * view.scale,
      });
    }
  }

  /* ------------------------------------------------------------------
     Signature effects
     Every fighter leaves its own mark on the battlefield instead of
     sharing one generic burst: Sukuna cuts scars, Gojo bends space,
     Saber arcs the wind, Acheron scatters dream petals, and so on.
     ------------------------------------------------------------------ */

  function pushSignatureFx(fx) {
    fx.maxLife = fx.maxLife || 0.8;
    fx.life = fx.maxLife;
    fx.age = 0;
    fx.seed = fx.seed == null ? rng.next() * TAU : fx.seed;
    S.sigFx.push(fx);
    if (S.sigFx.length > 110) S.sigFx.splice(0, S.sigFx.length - 110);
  }

  function spawnSignatureFx(charId, x, y, angle, opts = {}) {
    const scale = view.scale;
    switch (charId) {
      case "blaze":
        // 斩击裂痕 — a hot scar torn across the ground.
        pushSignatureFx({
          kind: "scar",
          x,
          y,
          angle,
          length: (opts.length || 170) * scale,
          width: (opts.width || 18) * scale,
          rgb: opts.rgb || "255, 42, 62",
          life: 0.95,
          maxLife: 0.95,
        });
        break;
      case "frost": {
        const mode = opts.mode || "blue";
        if (mode === "blue") {
          // 苍 — gravity vortex that drags everything inward.
          pushSignatureFx({
            kind: "vortex",
            x,
            y,
            angle,
            radius: (opts.radius || 95) * scale,
            rgb: "88, 207, 255",
            life: 0.75,
            maxLife: 0.75,
          });
        } else if (mode === "red") {
          // 赫 — repulsion wave that shoves outward.
          pushSignatureFx({
            kind: "repel",
            x,
            y,
            angle,
            radius: (opts.radius || 72) * scale,
            rgb: "255, 62, 103",
            life: 0.6,
            maxLife: 0.6,
          });
        } else {
          // 虚式·茈 — space folding in on itself.
          pushSignatureFx({
            kind: "warp",
            x,
            y,
            angle,
            radius: (opts.radius || 130) * scale,
            rgb: "176, 92, 255",
            life: 1.15,
            maxLife: 1.15,
          });
        }
        break;
      }
      case "volt":
        // 风王结界 — an arcing wind blade that trails the swing.
        pushSignatureFx({
          kind: "arc",
          x,
          y,
          angle,
          radius: (opts.radius || 92) * scale,
          span: opts.span || 1.5,
          life: 0.42,
          maxLife: 0.42,
        });
        break;
      case "umbra":
        // 残梦 — a petal of the lingering dream drifting down.
        pushSignatureFx({
          kind: "petal",
          x: x + rand(-14, 14) * scale,
          y: y + rand(-14, 14) * scale,
          vx: rand(-26, 26) * scale,
          vy: rand(-42, -14) * scale,
          gravity: rand(14, 26) * scale,
          spinRate: rand(-3.4, 3.4),
          size: rand(3.4, 6.4) * scale,
          life: rand(1.1, 1.8),
          maxLife: 1.8,
        });
        break;
      case "archer": {
        // 投影 — a circuit of blue-white lines, a projected blade, or the
        // reality marble tearing open.
        const variant = opts.kind || "circuit";
        if (variant === "blade") {
          pushSignatureFx({
            kind: "blade",
            x,
            y,
            angle,
            radius: (opts.radius || 42) * scale,
            life: 0.62,
            maxLife: 0.62,
          });
        } else if (variant === "ubw") {
          pushSignatureFx({
            kind: "ubwRift",
            x,
            y,
            angle,
            radius: (opts.radius || 220) * scale,
            life: 1.2,
            maxLife: 1.2,
          });
        } else {
          pushSignatureFx({
            kind: "circuit",
            x,
            y,
            angle,
            radius: (opts.radius || 46) * scale,
            life: 0.5,
            maxLife: 0.5,
          });
        }
        break;
      }
      case "cyrene": {
        // 涟漪 — a bloom of memory petals, or the full flower sea.
        if ((opts.kind || "bloom") === "sea") {
          pushSignatureFx({
            kind: "sea",
            x,
            y,
            angle,
            radius: (opts.radius || 260) * scale,
            life: 1.4,
            maxLife: 1.4,
          });
        } else {
          pushSignatureFx({
            kind: "bloom",
            x,
            y,
            angle,
            radius: (opts.radius || 152) * scale,
            life: 1.05,
            maxLife: 1.05,
          });
        }
        break;
      }
      case "mahoraga":
        // 魔虚罗 — the ground takes the weight of the summon.
        pushSignatureFx({
          kind: "quake",
          x,
          y,
          angle,
          radius: (opts.radius || 150) * scale,
          life: 0.8,
          maxLife: 0.8,
        });
        for (let i = 0; i < 9; i += 1) {
          const a = rand(0, TAU);
          const d = rand(24, 120) * scale;
          pushSignatureFx({
            kind: "debris",
            x: x + Math.cos(a) * d,
            y: y + Math.sin(a) * d,
            vx: Math.cos(a) * rand(30, 90) * scale,
            vy: rand(-110, -40) * scale,
            gravity: 320 * scale,
            spinRate: rand(-8, 8),
            size: rand(1.6, 3.6) * scale,
            life: rand(0.5, 0.9),
            maxLife: 0.9,
          });
        }
        break;
      case "chimera":
        // 嵌合兽 — afterimages left by the pounce.
        pushSignatureFx({
          kind: "afterimage",
          x,
          y,
          angle,
          radius: (opts.radius || 30) * scale,
          life: 0.4,
          maxLife: 0.4,
        });
        break;
      default:
        break;
    }
  }

  function updateSignatureFx(dt) {
    if (!S.sigFx.length) return;
    for (const fx of S.sigFx) {
      fx.life -= dt;
      fx.age += dt;
      if (fx.kind === "petal" || fx.kind === "debris") {
        fx.vy += fx.gravity * dt;
        fx.x += fx.vx * dt;
        fx.y += fx.vy * dt;
        fx.vx *= Math.exp(-1.4 * dt);
        fx.spin = (fx.spin || 0) + (fx.spinRate || 0) * dt;
      }
      if (fx.kind === "bloom") {
        fx.grow = Math.min(1, (fx.grow || 0) + dt * 3.6);
      }
    }
    S.sigFx = S.sigFx.filter((fx) => fx.life > 0);
  }

  function drawSignatureFx(t) {
    if (!S.sigFx.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const fx of S.sigFx) {
      const p = clamp(1 - fx.life / fx.maxLife, 0, 1);
      const fade = fx.kind === "scar" ? 1 - p * p : 1 - p;
      switch (fx.kind) {
        case "scar": {
          const len = fx.length * (0.72 + p * 0.28);
          ctx.save();
          ctx.translate(fx.x, fx.y);
          ctx.rotate(fx.angle);
          const grad = ctx.createLinearGradient(-len / 2, 0, len / 2, 0);
          grad.addColorStop(0, `rgba(${fx.rgb}, 0)`);
          grad.addColorStop(0.34, `rgba(${fx.rgb}, ${0.85 * fade})`);
          grad.addColorStop(0.62, `rgba(255, 255, 255, ${0.95 * fade})`);
          grad.addColorStop(1, `rgba(${fx.rgb}, 0)`);
          ctx.fillStyle = grad;
          const w = fx.width * (1 - p * 0.55);
          ctx.beginPath();
          ctx.moveTo(-len / 2, -w * 0.5);
          ctx.lineTo(len / 2, 0);
          ctx.lineTo(-len / 2, w * 0.5);
          ctx.closePath();
          ctx.fill();
          // Torn edge lines riding the scar.
          ctx.strokeStyle = `rgba(255, 236, 226, ${0.7 * fade})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(-len / 2, -w * 0.16);
          ctx.lineTo(len / 2, -w * 0.04);
          ctx.stroke();
          ctx.restore();
          break;
        }
        case "vortex": {
          const radius = fx.radius * (1 - p * 0.72);
          ctx.save();
          ctx.translate(fx.x, fx.y);
          ctx.rotate(fx.angle + fx.age * 5.2);
          ctx.strokeStyle = `rgba(${fx.rgb}, ${0.62 * fade})`;
          ctx.lineWidth = 1.6;
          for (let arm = 0; arm < 3; arm += 1) {
            ctx.beginPath();
            for (let s = 0; s <= 22; s += 1) {
              const k = s / 22;
              const rad = radius * (0.24 + k * 0.76);
              const a = arm * (TAU / 3) + k * 3.4 + fx.seed;
              const px = Math.cos(a) * rad;
              const py = Math.sin(a) * rad;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
          ctx.fillStyle = `rgba(255, 255, 255, ${0.5 * fade})`;
          ctx.beginPath();
          ctx.arc(0, 0, radius * 0.16, 0, TAU);
          ctx.fill();
          ctx.restore();
          break;
        }
        case "repel": {
          const radius = fx.radius * (0.3 + p * 1.5);
          ctx.save();
          ctx.translate(fx.x, fx.y);
          ctx.strokeStyle = `rgba(${fx.rgb}, ${0.85 * fade})`;
          ctx.lineWidth = 3.4 * (1 - p) + 0.6;
          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, TAU);
          ctx.stroke();
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.7 * fade})`;
          ctx.lineWidth = 1.4 * (1 - p) + 0.3;
          for (let i = 0; i < 14; i += 1) {
            const a = (i / 14) * TAU + fx.seed;
            const r0 = radius * 0.94;
            const r1 = radius * (1.16 + (i % 3) * 0.07);
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
            ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
            ctx.stroke();
          }
          ctx.restore();
          break;
        }
        case "warp": {
          ctx.save();
          ctx.translate(fx.x, fx.y);
          for (let i = 0; i < 4; i += 1) {
            const k = (p + i * 0.25) % 1;
            const radius = fx.radius * k;
            ctx.strokeStyle = `rgba(${fx.rgb}, ${0.55 * (1 - k) * fade})`;
            ctx.lineWidth = 2.2 * (1 - k) + 0.4;
            ctx.beginPath();
            ctx.ellipse(0, 0, radius, radius * 0.42, fx.angle, 0, TAU);
            ctx.stroke();
          }
          ctx.fillStyle = `rgba(255, 245, 255, ${0.6 * fade})`;
          ctx.beginPath();
          ctx.arc(0, 0, fx.radius * 0.14, 0, TAU);
          ctx.fill();
          ctx.restore();
          break;
        }
        case "arc": {
          ctx.save();
          ctx.translate(fx.x, fx.y);
          ctx.rotate(fx.angle);
          const span = fx.span;
          const sweep = p * span;
          const grad = ctx.createLinearGradient(-fx.radius, 0, fx.radius, 0);
          grad.addColorStop(0, "rgba(111, 155, 255, 0)");
          grad.addColorStop(0.45, `rgba(200, 224, 255, ${0.85 * fade})`);
          grad.addColorStop(0.72, `rgba(255, 224, 138, ${0.95 * fade})`);
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 7 * (1 - p) + 1;
          ctx.beginPath();
          ctx.arc(0, 0, fx.radius, -span / 2 + sweep * 0.4, -span / 2 + sweep);
          ctx.stroke();
          ctx.restore();
          break;
        }
        case "petal": {
          ctx.save();
          ctx.translate(fx.x, fx.y);
          ctx.rotate(fx.spin || 0);
          ctx.fillStyle = `rgba(255, 106, 150, ${0.8 * fade})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, fx.size, fx.size * 0.42, 0, 0, TAU);
          ctx.fill();
          ctx.fillStyle = `rgba(199, 123, 255, ${0.5 * fade})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, fx.size * 0.5, fx.size * 0.2, 0, 0, TAU);
          ctx.fill();
          ctx.restore();
          break;
        }
        case "circuit": {
          // Projection trace: a ring of snapping circuit lines.
          ctx.save();
          ctx.translate(fx.x, fx.y);
          ctx.rotate(fx.angle + fx.age * 1.6);
          ctx.strokeStyle = `rgba(159, 216, 255, ${0.85 * fade})`;
          ctx.lineWidth = 1.4;
          for (let ring = 0; ring < 2; ring += 1) {
            const rad = fx.radius * (0.6 + ring * 0.45) * (0.7 + p * 0.5);
            ctx.beginPath();
            for (let i = 0; i <= 8; i += 1) {
              const a = (i / 8) * TAU;
              const wobble = i % 2 === 0 ? 1 : 0.82;
              const px = Math.cos(a) * rad * wobble;
              const py = Math.sin(a) * rad * wobble;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
          ctx.fillStyle = `rgba(255, 241, 238, ${0.7 * fade})`;
          ctx.beginPath();
          ctx.arc(0, 0, fx.radius * 0.1, 0, TAU);
          ctx.fill();
          ctx.restore();
          break;
        }
        case "starburst": {
          // Radiating spikes — reads as a shockwave, not a soft ring.
          const rays = fx.rays || 12;
          const reach = fx.radius * (0.55 + p * 0.75);
          ctx.lineCap = "round";
          for (let i = 0; i < rays; i += 1) {
            const a = (i / rays) * TAU + fx.seed + p * 0.35;
            const inner = reach * 0.16;
            const outer = reach * (0.85 + (i % 3) * 0.12);
            const sg = ctx.createLinearGradient(
              fx.x + Math.cos(a) * inner,
              fx.y + Math.sin(a) * inner,
              fx.x + Math.cos(a) * outer,
              fx.y + Math.sin(a) * outer,
            );
            sg.addColorStop(0, `rgba(255, 255, 255, ${0.9 * fade})`);
            sg.addColorStop(0.55, `rgba(${fx.rgb}, ${0.65 * fade})`);
            sg.addColorStop(1, `rgba(${fx.rgb}, 0)`);
            ctx.strokeStyle = sg;
            ctx.lineWidth = Math.max(1, fx.width * (1 - p * 0.5));
            ctx.beginPath();
            ctx.moveTo(fx.x + Math.cos(a) * inner, fx.y + Math.sin(a) * inner);
            ctx.lineTo(fx.x + Math.cos(a) * outer, fx.y + Math.sin(a) * outer);
            ctx.stroke();
          }
          break;
        }
        case "cross": {
          // Two crossing cuts — a sharp X instead of a ring.
          const crossLen = fx.length * (0.6 + p * 0.5);
          const crossW = fx.width * (1 - p * 0.45);
          for (let k = 0; k < 2; k += 1) {
            ctx.save();
            ctx.translate(fx.x, fx.y);
            ctx.rotate(fx.angle + (k === 0 ? Math.PI * 0.25 : -Math.PI * 0.25));
            const cg = ctx.createLinearGradient(-crossLen * 0.5, 0, crossLen * 0.5, 0);
            cg.addColorStop(0, `rgba(${fx.rgb}, 0)`);
            cg.addColorStop(0.5, `rgba(${fx.rgb}, ${0.9 * fade})`);
            cg.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.moveTo(-crossLen * 0.5, -crossW * 0.5);
            ctx.lineTo(crossLen * 0.5, 0);
            ctx.lineTo(-crossLen * 0.5, crossW * 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
          break;
        }
        case "pillar": {
          // A column of light dropping onto the impact point.
          const ph = fx.length * (0.5 + p * 0.7);
          const pw = Math.max(2, fx.width * (1 - p * 0.3));
          const pg = ctx.createLinearGradient(fx.x - pw, 0, fx.x + pw, 0);
          pg.addColorStop(0, `rgba(${fx.rgb}, 0)`);
          pg.addColorStop(0.5, `rgba(255, 255, 255, ${0.9 * fade})`);
          pg.addColorStop(1, `rgba(${fx.rgb}, 0)`);
          ctx.fillStyle = pg;
          ctx.fillRect(fx.x - pw, fx.y - ph, pw * 2, ph);
          const pb = ctx.createRadialGradient(fx.x, fx.y, 0, fx.x, fx.y, pw * 2.6);
          pb.addColorStop(0, `rgba(255, 255, 255, ${0.85 * fade})`);
          pb.addColorStop(0.4, `rgba(${fx.rgb}, ${0.5 * fade})`);
          pb.addColorStop(1, `rgba(${fx.rgb}, 0)`);
          ctx.fillStyle = pb;
          ctx.beginPath();
          ctx.arc(fx.x, fx.y, pw * 2.6, 0, TAU);
          ctx.fill();
          break;
        }
        case "crescent": {
          // A thick crescent sweeping along the swing direction.
          const cr = fx.radius * (0.85 + p * 0.35);
          const spread = fx.span || Math.PI * 0.85;
          const a0 = fx.angle - spread / 2;
          const a1 = fx.angle + spread / 2;
          const cg = ctx.createLinearGradient(
            fx.x + Math.cos(a0) * cr,
            fx.y + Math.sin(a0) * cr,
            fx.x + Math.cos(a1) * cr,
            fx.y + Math.sin(a1) * cr,
          );
          cg.addColorStop(0, `rgba(${fx.rgb}, 0)`);
          cg.addColorStop(0.5, `rgba(255, 255, 255, ${0.92 * fade})`);
          cg.addColorStop(1, `rgba(${fx.rgb}, 0)`);
          ctx.strokeStyle = cg;
          ctx.lineCap = "round";
          ctx.lineWidth = Math.max(1, fx.width * (1 - p * 0.4));
          ctx.beginPath();
          ctx.arc(fx.x, fx.y, cr, a0, a1);
          ctx.stroke();
          break;
        }
        case "converge": {
          // Light collapsing inward — the gather before a burst.
          const kr = Math.max(2, fx.radius * (1 - p * 0.86));
          ctx.strokeStyle = `rgba(${fx.rgb}, ${0.85 * fade})`;
          ctx.lineWidth = 2 + p * 2.5;
          ctx.beginPath();
          ctx.arc(fx.x, fx.y, kr, 0, TAU);
          ctx.stroke();
          for (let i = 0; i < 10; i += 1) {
            const a = (i / 10) * TAU + fx.seed + p * 3;
            const r0 = kr * 1.16;
            ctx.strokeStyle = `rgba(${fx.rgb}, ${0.55 * fade})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(fx.x + Math.cos(a) * r0, fx.y + Math.sin(a) * r0);
            ctx.lineTo(fx.x + Math.cos(a) * kr * 0.82, fx.y + Math.sin(a) * kr * 0.82);
            ctx.stroke();
          }
          break;
        }
        case "pierce": {
          // A straight tapered streak: penetration, spike, or a blade trail.
          const grow = clamp(p / 0.35, 0, 1);
          const len = fx.length * (0.35 + grow * 0.9);
          ctx.save();
          ctx.translate(fx.x, fx.y);
          ctx.rotate(fx.angle);
          const grad = ctx.createLinearGradient(-len * 0.5, 0, len * 0.5, 0);
          grad.addColorStop(0, `rgba(${fx.rgb}, 0)`);
          grad.addColorStop(0.42, `rgba(${fx.rgb}, ${0.8 * fade})`);
          grad.addColorStop(0.64, `rgba(255, 255, 255, ${0.95 * fade})`);
          grad.addColorStop(1, `rgba(${fx.rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(-len * 0.5, -fx.width * 0.5);
          ctx.lineTo(len * 0.5, 0);
          ctx.lineTo(-len * 0.5, fx.width * 0.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          break;
        }
        case "blade": {
          // A projected sword falling point-first into the ground.
          const fall = clamp(p / 0.55, 0, 1);
          const drop = (1 - fall) * 150 * view.scale;
          ctx.save();
          ctx.translate(fx.x, fx.y - drop);
          ctx.rotate(fx.angle + Math.PI / 2);
          const len = fx.radius * 2.6;
          const grad = ctx.createLinearGradient(0, -len * 0.5, 0, len * 0.5);
          grad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * fade})`);
          grad.addColorStop(0.5, `rgba(255, 138, 107, ${0.85 * fade})`);
          grad.addColorStop(1, `rgba(159, 216, 255, ${0.2 * fade})`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, len * 0.5);
          ctx.lineTo(-fx.radius * 0.22, -len * 0.1);
          ctx.lineTo(0, -len * 0.5);
          ctx.lineTo(fx.radius * 0.22, -len * 0.1);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = `rgba(255, 236, 226, ${0.8 * fade})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-fx.radius * 0.55, -len * 0.06);
          ctx.lineTo(fx.radius * 0.55, -len * 0.06);
          ctx.stroke();
          ctx.restore();
          break;
        }
        case "ubwRift": {
          // The reality marble tearing open along the horizon.
          ctx.save();
          ctx.translate(fx.x, fx.y);
          const spread = fx.radius * (0.2 + p * 1.05);
          ctx.strokeStyle = `rgba(255, 138, 96, ${0.8 * (1 - p)})`;
          ctx.lineWidth = 3.2 * (1 - p) + 0.6;
          ctx.beginPath();
          ctx.ellipse(0, fx.radius * 0.32, spread, spread * 0.24, 0, 0, TAU);
          ctx.stroke();
          ctx.strokeStyle = `rgba(255, 236, 226, ${0.55 * (1 - p)})`;
          ctx.lineWidth = 1.2;
          for (let i = 0; i < 18; i += 1) {
            const a = (i / 18) * TAU + fx.seed;
            const r0 = spread * 0.94;
            const r1 = spread * (1.02 + ((i * 31) % 20) / 100);
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * r0, fx.radius * 0.32 + Math.sin(a) * r0 * 0.24);
            ctx.lineTo(Math.cos(a) * r1, fx.radius * 0.32 + Math.sin(a) * r1 * 0.24);
            ctx.stroke();
          }
          ctx.restore();
          break;
        }
        case "bloom": {
          // Memory petals blooming outward in a ring.
          ctx.save();
          ctx.translate(fx.x, fx.y);
          const spread = fx.radius * (0.45 + p * 0.7);
          for (let i = 0; i < 12; i += 1) {
            const a = (i / 12) * TAU + fx.seed + p * 1.4;
            const px = Math.cos(a) * spread;
            const py = Math.sin(a) * spread * 0.72;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(a + Math.PI / 2);
            ctx.fillStyle = `rgba(255, 179, 224, ${0.75 * fade})`;
            ctx.beginPath();
            ctx.ellipse(0, 0, 6 * view.scale, 2.6 * view.scale, 0, 0, TAU);
            ctx.fill();
            ctx.fillStyle = `rgba(199, 155, 255, ${0.5 * fade})`;
            ctx.beginPath();
            ctx.ellipse(0, 0, 3 * view.scale, 1.3 * view.scale, 0, 0, TAU);
            ctx.fill();
            ctx.restore();
          }
          ctx.strokeStyle = `rgba(255, 196, 236, ${0.6 * (1 - p)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(0, 0, spread, spread * 0.72, 0, 0, TAU);
          ctx.stroke();
          ctx.restore();
          break;
        }
        case "sea": {
          // The flower sea: nested rings of petals expanding over the field.
          ctx.save();
          ctx.translate(fx.x, fx.y);
          for (let ring = 0; ring < 3; ring += 1) {
            const k = clamp(p - ring * 0.12, 0, 1);
            if (k <= 0) continue;
            const rad = fx.radius * k;
            ctx.strokeStyle = `rgba(255, 196, 236, ${0.45 * (1 - k)})`;
            ctx.lineWidth = 2.4 * (1 - k) + 0.5;
            ctx.beginPath();
            ctx.ellipse(0, 0, rad, rad * 0.62, 0, 0, TAU);
            ctx.stroke();
            for (let i = 0; i < 14; i += 1) {
              const a = (i / 14) * TAU + fx.seed + k * 2;
              const px = Math.cos(a) * rad;
              const py = Math.sin(a) * rad * 0.62;
              ctx.fillStyle = `rgba(255, 179, 224, ${0.6 * (1 - k)})`;
              ctx.beginPath();
              ctx.ellipse(px, py, 5 * view.scale, 2.1 * view.scale, a, 0, TAU);
              ctx.fill();
            }
          }
          ctx.restore();
          break;
        }
        case "quake": {
          const radius = fx.radius * (0.2 + p * 1.2);
          ctx.save();
          ctx.translate(fx.x, fx.y);
          ctx.strokeStyle = `rgba(255, 214, 128, ${0.8 * fade})`;
          ctx.lineWidth = 4 * (1 - p) + 0.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, radius, radius * 0.34, 0, 0, TAU);
          ctx.stroke();
          ctx.restore();
          break;
        }
        case "debris": {
          ctx.save();
          ctx.translate(fx.x, fx.y);
          ctx.rotate(fx.spin || 0);
          ctx.fillStyle = `rgba(255, 226, 170, ${0.85 * fade})`;
          ctx.fillRect(-fx.size * 0.5, -fx.size * 0.5, fx.size, fx.size * 1.5);
          ctx.restore();
          break;
        }
        case "afterimage": {
          ctx.save();
          ctx.translate(fx.x, fx.y);
          ctx.rotate(fx.angle);
          const alpha = (1 - p) * 0.55;
          ctx.fillStyle = `rgba(150, 255, 102, ${alpha})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, fx.radius, fx.radius * 0.82, 0, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.8})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.restore();
          break;
        }
        default:
          break;
      }
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------
     Ground residue — scorch lines, frost patches, glowing beam scars.
     Lingering marks are what make a hit feel like it left a wound.
     ------------------------------------------------------------------ */

  function spawnResidue(kind, x, y, opts = {}) {
    const life = opts.life || 1.2;
    S.residues.push({
      kind,
      x,
      y,
      angle: Number(opts.angle) || 0,
      length: (opts.length || 120) * view.scale,
      width: (opts.width || 12) * view.scale,
      rgb: opts.rgb || "255, 255, 255",
      life,
      maxLife: life,
      seed: rng.next() * TAU,
    });
    if (S.residues.length > 36) S.residues.shift();
  }

  function updateResidues(dt) {
    if (!S.residues.length) return;
    for (const residue of S.residues) residue.life -= dt;
    S.residues = S.residues.filter((residue) => residue.life > 0);
  }

  function drawResidues(t) {
    if (!S.residues.length) return;
    ctx.save();
    for (const residue of S.residues) {
      const k = clamp(residue.life / residue.maxLife, 0, 1);
      const fade = k * k;
      ctx.save();
      ctx.translate(residue.x, residue.y);
      if (residue.kind === "frost") {
        ctx.globalCompositeOperation = "lighter";
        const lg = ctx.createRadialGradient(0, 0, 0, 0, 0, residue.length);
        lg.addColorStop(0, `rgba(196, 236, 255, ${0.3 * fade})`);
        lg.addColorStop(0.6, `rgba(150, 200, 255, ${0.13 * fade})`);
        lg.addColorStop(1, "rgba(120, 160, 255, 0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.ellipse(0, 0, residue.length, residue.length * 0.55, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = `rgba(232, 246, 255, ${0.5 * fade})`;
        ctx.lineWidth = 1.1;
        for (let i = 0; i < 7; i += 1) {
          const a = residue.seed + (i / 7) * TAU;
          const rr = 0.42 + (i % 3) * 0.2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * residue.length * rr, Math.sin(a) * residue.length * 0.55 * rr);
          ctx.stroke();
        }
      } else if (residue.kind === "scorch") {
        ctx.globalCompositeOperation = "source-over";
        const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, residue.length);
        sg.addColorStop(0, `rgba(8, 3, 4, ${0.55 * fade})`);
        sg.addColorStop(0.6, `rgba(20, 6, 6, ${0.3 * fade})`);
        sg.addColorStop(1, "rgba(10, 3, 3, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.ellipse(0, 0, residue.length, residue.length * 0.5, 0, 0, TAU);
        ctx.fill();
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 9; i += 1) {
          const a = residue.seed + (i / 9) * TAU;
          const rr = residue.length * (0.25 + (i % 4) * 0.17);
          ctx.fillStyle = `rgba(255, 120, 60, ${0.5 * fade})`;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr * 0.5, 1.4 * view.scale, 0, TAU);
          ctx.fill();
        }
      } else if (residue.kind === "beamLine") {
        ctx.rotate(residue.angle);
        ctx.globalCompositeOperation = "lighter";
        const lg = ctx.createLinearGradient(-residue.length * 0.5, 0, residue.length * 0.5, 0);
        lg.addColorStop(0, "rgba(255, 236, 176, 0)");
        lg.addColorStop(0.5, `rgba(255, 236, 176, ${0.55 * fade})`);
        lg.addColorStop(1, "rgba(255, 236, 176, 0)");
        ctx.strokeStyle = lg;
        ctx.lineCap = "round";
        ctx.lineWidth = Math.max(1, residue.width * 0.4 * fade);
        ctx.beginPath();
        ctx.moveTo(-residue.length * 0.5, 0);
        ctx.lineTo(residue.length * 0.5, 0);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function spawnCelebration(fighter) {
    const angle = rand(-Math.PI, 0);
    const radial = fighter.r + rand(4, 20) * view.scale;
    const px = fighter.x + Math.cos(angle) * radial;
    const py = fighter.y + Math.sin(angle) * radial;
    particles.push({
      x: px,
      y: py,
      vx: Math.cos(angle) * rand(12, 45) * view.scale,
      vy: rand(-65, -18) * view.scale,
      life: rand(0.45, 0.9),
      maxLife: 0.9,
      size: rand(0.8, 2) * view.scale,
      color: rng.next() < 0.5 ? fighter.palette.light : fighter.palette.hot,
      drag: 1.2,
      gravity: 30,
      shape: "dot",
    });
  }

  function spawnChargeSparks(fighter, count, rgb) {
    const color = rgb ? `rgb(${rgb})` : fighter.palette.color;
    for (let i = 0; i < count; i += 1) {
      const angle = rand(0, TAU);
      const radius = fighter.r * rand(0.8, 1.7);
      particles.push({
        x: fighter.x + Math.cos(angle) * radius,
        y: fighter.y + Math.sin(angle) * radius,
        vx: Math.cos(angle) * rand(-30, 30) * view.scale,
        vy: Math.sin(angle) * rand(-30, 30) * view.scale,
        life: rand(0.2, 0.48),
        maxLife: 0.48,
        size: rand(0.8, 2.2) * view.scale,
        color,
        drag: 2.6,
        gravity: -10,
        shape: "dot",
      });
    }
    if (vfx && vfx.enabled) {
      vfx.burst(fighter.x, fighter.y, [color], count, 90, {
        radius: fighter.r * 1.2,
        size: 0.85,
        shape: "star",
      });
    }
  }

  function spawnRing(x, y, startRadius, endRadius, life, rgb, lineWidth = 1.5) {
    rings.push({
      x,
      y,
      startRadius: startRadius * FX_SCALE,
      endRadius: endRadius * FX_SCALE,
      radius: startRadius * FX_SCALE,
      life,
      maxLife: life,
      rgb,
      lineWidth: lineWidth * 1.12,
    });
  }

  function triggerImpactLines(rgb = "255, 255, 255", power = 1) {
    S.impactLines = Math.max(S.impactLines, clamp(power, 0.2, 1.6));
    S.impactLinesRgb = rgb;
  }

  /* Impact frame — the world dims for ~3 frames so a skill's own light reads
     as the only bright thing on screen. Decays on wall-clock time so hitstop
     does not stretch it. */
  function triggerImpactFrame(rgb = "255, 255, 255", strength = 1) {
    S.impactFrame = Math.max(S.impactFrame || 0, clamp(strength, 0.15, 1));
    S.impactFrameRgb = rgb;
    // Guarantee one full-strength frame regardless of the frame rate.
    S.impactFrameHold = 1;
  }

  function updateEffects(dt) {
    for (const p of particles) {
      p.life -= dt;
      const damp = Math.exp(-p.drag * dt);
      p.vx *= damp;
      p.vy = p.vy * damp + (p.gravity || 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    particles = particles.filter((p) => p.life > 0);

    for (const f of floaters) {
      f.life -= dt;
      // Damage numbers arc out sideways and fall back, instead of floating straight up.
      if (f.gravity) {
        f.vy += f.gravity * dt;
        f.x += (f.vx || 0) * dt;
      }
      f.y += f.vy * dt;
      f.vy *= Math.exp(-1.8 * dt);
    }
    floaters = floaters.filter((f) => f.life > 0);

    for (const r of rings) {
      r.life -= dt;
      const progress = 1 - clamp(r.life / r.maxLife, 0, 1);
      r.radius = lerp(r.startRadius, r.endRadius, easeOutCubic(progress));
    }
    rings = rings.filter((r) => r.life > 0);

    for (const s of slashes) s.life -= dt;
    slashes = slashes.filter((s) => s.life > 0);

    for (const beam of beams) beam.life -= dt;
    beams = beams.filter((beam) => beam.life > 0);

    for (const bolt of bolts) bolt.life -= dt;
    bolts = bolts.filter((bolt) => bolt.life > 0);

    for (const e of echoes) e.life -= dt;
    echoes = echoes.filter((e) => e.life > 0);

    S.screenFlash = Math.max(0, S.screenFlash - dt * 2.6);
    S.impactLines = Math.max(0, S.impactLines - dt * 2.9);
    S.darkPulse = Math.max(0, S.darkPulse - dt * 1.7);

    if (S.shake > 0) {
      S.shake = Math.max(0, S.shake - dt * 33);
    }
    if (S.shakeDirStrength > 0) {
      S.shakeDirStrength = Math.max(0, S.shakeDirStrength - dt * 46);
      if (S.shakeDirStrength <= 0) {
        S.shakeDirStrength = 0;
        S.shakeDirX = 0;
        S.shakeDirY = 0;
      }
    }
    if (S.slowmo > 0) {
      S.slowmo = Math.max(0, S.slowmo - dt);
      if (S.slowmo <= 0) S.slowmoScale = 1;
    }
    updateSignatureFx(dt);
    updateResidues(dt);
    updateUltimateClash(dt);

    // Weather is purely cosmetic, and a failure here must never stop the sim.
    if (weatherFx) {
      try { weatherFx.update(dt); } catch (error) { weatherFx = null; }
    }
    updateMemoSprite(dt);
    updateStarArrows(dt);
  }

  function updateFighterTrails(dt) {
    for (const fighter of [red, blue]) {
      if (!fighter) continue;
      for (const point of fighter.trail) point.life -= dt;
      fighter.trail = fighter.trail.filter((point) => point.life > 0);

      if (fighter.dead) continue;
      fighter.trailTimer -= dt;
      const speed = Math.hypot(fighter.vx, fighter.vy);
      if (fighter.trailTimer <= 0 && speed > 22 * view.scale) {
        fighter.trailTimer = 0.035;
        fighter.trail.push({
          x: fighter.x,
          y: fighter.y,
          r: fighter.r,
          life: 0.28,
          maxLife: 0.28,
        });
        if (fighter.trail.length > 15) fighter.trail.shift();
      }
    }
  }

  /* ------------------------------------------------------------------------
     Rendering
     ------------------------------------------------------------------------ */

  function roundRectPath(context, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.lineTo(x + width - r, y);
    context.quadraticCurveTo(x + width, y, x + width, y + r);
    context.lineTo(x + width, y + height - r);
    context.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    context.lineTo(x + r, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - r);
    context.lineTo(x, y + r);
    context.quadraticCurveTo(x, y, x + r, y);
    context.closePath();
  }

  function drawArena(t) {
    const scale = view.scale;
    const leftPalette = red ? red.palette : CHARACTERS.blaze.palette;
    const rightPalette = blue ? blue.palette : CHARACTERS.frost.palette;

    const base = ctx.createLinearGradient(0, 0, 0, view.h);
    base.addColorStop(0, "#0a1120");
    base.addColorStop(0.55, "#070c17");
    base.addColorStop(1, "#050912");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, view.w, view.h);

    // Colored ambient glows follow the fighters through the endless plane.
    const glows = [
      { fighter: red, palette: leftPalette, alpha: 0.08 },
      { fighter: blue, palette: rightPalette, alpha: 0.075 },
    ];
    for (const entry of glows) {
      if (!entry.fighter) continue;
      const x = entry.fighter.x - camera.x + view.w / 2;
      const y = entry.fighter.y - camera.y + view.h / 2;
      const radius = Math.max(view.w, view.h) * 0.42;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, `rgba(${entry.palette.rgb}, ${entry.alpha})`);
      glow.addColorStop(0.55, `rgba(${entry.palette.rgb}, ${entry.alpha * 0.2})`);
      glow.addColorStop(1, `rgba(${entry.palette.rgb}, 0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, view.w, view.h);
    }

    const gap = 64 * scale;
    const offsetX = ((-camera.x % gap) + gap) % gap;
    const offsetY = ((-camera.y % gap) + gap) % gap;

    // Endless dot lattice.
    ctx.save();
    for (let x = offsetX; x < view.w; x += gap) {
      for (let y = offsetY; y < view.h; y += gap) {
        ctx.fillStyle = "rgba(136, 160, 202, 0.075)";
        ctx.beginPath();
        ctx.arc(x, y, Math.max(0.55, 0.85 * scale), 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();

    // Infinite coordinate lines.
    ctx.save();
    ctx.strokeStyle = "rgba(158, 184, 226, 0.045)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = offsetX; x < view.w; x += gap) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, view.h);
    }
    for (let y = offsetY; y < view.h; y += gap) {
      ctx.moveTo(0, y);
      ctx.lineTo(view.w, y);
    }
    ctx.stroke();
    ctx.restore();

    // The origin keeps a few landmark rings while the camera is nearby.
    const originX = view.w / 2 - camera.x;
    const originY = view.h / 2 - camera.y;
    ctx.save();
    ctx.translate(originX, originY);
    ctx.globalCompositeOperation = "lighter";
    const baseRadius = Math.min(view.w, view.h) * 0.3;
    ctx.strokeStyle = "rgba(177, 199, 234, 0.05)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = "rgba(177, 199, 234, 0.035)";
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius * 1.55, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([2, 10]);
    ctx.lineDashOffset = -t * 4;
    ctx.strokeStyle = "rgba(180, 202, 238, 0.11)";
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius * 0.7, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;

    if (Math.abs(originX - view.w / 2) < view.w * 0.8 && Math.abs(originY - view.h / 2) < view.h * 0.8) {
      ctx.fillStyle = "rgba(202, 224, 252, 0.05)";
      ctx.font = `800 ${Math.round(100 * scale)}px "Bahnschrift", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("∞", 0, 2);
    }
    ctx.restore();

    // Drifting scan band for a sense of motion.
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const scanY = ((t * 48) % (view.h + 200)) - 100;
    const scan = ctx.createLinearGradient(0, scanY - 90, 0, scanY + 90);
    scan.addColorStop(0, "rgba(143, 189, 244, 0)");
    scan.addColorStop(0.5, "rgba(143, 189, 244, 0.055)");
    scan.addColorStop(1, "rgba(143, 189, 244, 0)");
    ctx.fillStyle = scan;
    ctx.fillRect(0, scanY - 90, view.w, 180);
    ctx.restore();

    // In-world labels stay in the screen corners rather than forming a border.
    ctx.save();
    ctx.font = `600 ${Math.max(7, Math.round(8 * scale))}px "Microsoft YaHei", "Bahnschrift", sans-serif`;
    ctx.fillStyle = `rgba(${leftPalette.rgb}, 0.42)`;
    ctx.textAlign = "left";
    ctx.fillText(
      `${red ? red.name : "P1"} / ${red ? red.char.roleShort : "我方"}`,
      20 * scale,
      22 * scale,
    );
    ctx.fillStyle = `rgba(${rightPalette.rgb}, 0.4)`;
    ctx.textAlign = "right";
    ctx.fillText(
      S.mode === "horde"
        ? "HORDE / 杂兵潮"
        : `${blue ? blue.name : "P2"} / ${blue ? blue.char.roleShort : "对手"}`,
      view.w - 20 * scale,
      22 * scale,
    );
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(145, 169, 207, 0.18)";
    ctx.font = `600 ${Math.max(6, Math.round(7 * scale))}px "Bahnschrift", sans-serif`;
    ctx.fillText("∞ NO BOUNDARIES", view.w / 2, 20 * scale);
    ctx.restore();
  }

  function drawDomain(t) {
    const domains = activeDomains();
    if (!domains.length) return;
    for (const domain of domains) {
      drawSingleDomain(t, domain, domains.length === 2 ? 0.62 : 1);
    }
    if (domains.length === 2) drawDomainClash(t, domains);
  }

  function drawSingleDomain(t, domain, opacity) {
    const elapsed = domain.maxTimer - domain.timer;
    const fade = clamp(Math.min(0.25 + elapsed * 5, domain.timer * 4), 0, 1) * opacity;
    const palette = domain.palette;
    const pf = { x: 0, y: 0, w: view.w, h: view.h };
    const cx = pf.x + pf.w / 2;
    const cy = pf.y + pf.h / 2;

    ctx.save();
    ctx.globalAlpha = fade;

    if (domain.type === "shrine") {
      const background = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(view.w, view.h) * 0.78);
      background.addColorStop(0, "rgba(55, 7, 16, 0.82)");
      background.addColorStop(0.48, "rgba(18, 2, 7, 0.9)");
      background.addColorStop(1, "rgba(2, 0, 3, 0.96)");
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, view.w, view.h);

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `rgba(${palette.rgb}, 0.13)`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i += 1) {
        const radius = pf.w * (0.16 + i * 0.08);
        ctx.beginPath();
        ctx.arc(cx, pf.y + pf.h * 0.06, radius, Math.PI * 0.18, Math.PI * 0.82);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255, 111, 122, 0.12)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 16; i += 1) {
        const a = (i / 16) * TAU + t * 0.02;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * pf.w * 0.18, cy + Math.sin(a) * pf.h * 0.2);
        ctx.lineTo(cx + Math.cos(a) * pf.w * 0.52, cy + Math.sin(a) * pf.h * 0.6);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 44; i += 1) {
        const seed = i * 73.17;
        const x = pf.x + ((seed * 13.7 + t * (34 + (i % 5) * 9)) % pf.w);
        const y = pf.y + ((seed * 7.3 + t * 52) % pf.h);
        const length = 24 + (i % 7) * 18;
        ctx.globalAlpha = fade * (0.13 + (i % 4) * 0.055);
        ctx.strokeStyle = i % 4 === 0 ? "#fff0da" : i % 3 === 0 ? "#ff7980" : "#ff405b";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x - length, y + length * 0.45);
        ctx.lineTo(x + length, y - length * 0.45);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * TAU + t * 0.08;
        const radius = Math.max(view.w, view.h) * (0.18 + (i % 4) * 0.09);
        const x = cx + Math.cos(a) * radius;
        const y = cy + Math.sin(a) * radius * 0.7;
        ctx.strokeStyle = "rgba(20, 1, 6, 0.55)";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(x - 80, y + 46);
        ctx.lineTo(x + 80, y - 46);
        ctx.stroke();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = i % 3 === 0 ? "rgba(255, 241, 222, 0.72)" : "rgba(255, 58, 83, 0.6)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x - 86, y + 49);
        ctx.lineTo(x + 86, y - 49);
        ctx.stroke();
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(255, 41, 66, 0.28)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 22; i += 1) {
        const a = (i / 22) * TAU + t * 0.03;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * pf.w * 0.08, cy + Math.sin(a) * pf.h * 0.08);
        ctx.lineTo(cx + Math.cos(a) * pf.w * 0.58, cy + Math.sin(a) * pf.h * 0.48);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.font = `800 ${Math.round(64 * view.scale)}px "Microsoft YaHei", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(255, 100, 110, 0.16)";
      ctx.fillText(domain.name, cx, pf.y + pf.h * 0.4);
      ctx.font = `600 ${Math.round(10 * view.scale)}px "Bahnschrift", sans-serif`;
      ctx.fillStyle = "rgba(255, 210, 190, 0.4)";
      ctx.fillText("MALEVOLENT SHRINE", cx, pf.y + pf.h * 0.48);
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = `rgba(255, 36, 62, ${0.035 + 0.022 * Math.sin(t * 8)})`;
      ctx.fillRect(0, 0, view.w, view.h);
      ctx.restore();
    } else if (domain.type === "ubw") {
      /* 无限剑制 — a burnt dusk horizon behind a hill of planted swords. */
      const horizonY = pf.y + pf.h * 0.6;
      const scale = view.scale;

      // Sky: dark ember at the top burning down to gold at the horizon.
      const sky = ctx.createLinearGradient(0, pf.y, 0, horizonY);
      sky.addColorStop(0, "rgba(42, 9, 6, 0.95)");
      sky.addColorStop(0.34, "rgba(104, 27, 12, 0.93)");
      sky.addColorStop(0.68, "rgba(186, 72, 22, 0.9)");
      sky.addColorStop(0.88, "rgba(240, 132, 44, 0.9)");
      sky.addColorStop(1, "rgba(255, 196, 96, 0.94)");
      ctx.fillStyle = sky;
      ctx.fillRect(0, pf.y, view.w, horizonY - pf.y);

      // The enormous low sun sitting on the horizon.
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const sunR = Math.min(pf.w, pf.h) * 0.2;
      const sun = ctx.createRadialGradient(cx, horizonY, 0, cx, horizonY, sunR * 3.4);
      sun.addColorStop(0, "rgba(255, 250, 226, 0.96)");
      sun.addColorStop(0.12, "rgba(255, 226, 148, 0.86)");
      sun.addColorStop(0.36, "rgba(255, 146, 52, 0.4)");
      sun.addColorStop(0.7, "rgba(198, 62, 12, 0.14)");
      sun.addColorStop(1, "rgba(150, 32, 4, 0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, pf.y, view.w, horizonY - pf.y + pf.h * 0.1);
      ctx.fillStyle = "rgba(255, 244, 208, 0.72)";
      ctx.beginPath();
      ctx.ellipse(cx, horizonY - sunR * 0.06, sunR * 0.92, sunR * 0.3, 0, 0, TAU);
      ctx.fill();
      ctx.restore();

      // Ground: burnt earth falling away into darkness.
      const ground = ctx.createLinearGradient(0, horizonY, 0, pf.y + pf.h);
      ground.addColorStop(0, "rgba(120, 62, 26, 0.94)");
      ground.addColorStop(0.4, "rgba(62, 30, 14, 0.97)");
      ground.addColorStop(1, "rgba(14, 6, 4, 0.995)");
      ctx.fillStyle = ground;
      ctx.fillRect(0, horizonY, view.w, pf.h - (horizonY - pf.y));

      // Rolling hills silhouette against the sun.
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 6);
      for (let i = 0; i <= 18; i += 1) {
        const x = (i / 18) * pf.w;
        const y = horizonY + 4 + Math.sin(i * 0.9 + 1.4) * 13 + Math.sin(i * 2.1) * 5;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(pf.w, pf.y + pf.h);
      ctx.lineTo(0, pf.y + pf.h);
      ctx.closePath();
      ctx.fillStyle = "rgba(44, 20, 9, 0.88)";
      ctx.fill();

      // Sword field: deterministic placement, larger toward the viewer.
      ctx.save();
      for (let i = 0; i < 66; i += 1) {
        const depth = (i % 11) / 10;
        const sx = ((i * 137.7) % pf.w);
        const baseY = horizonY + 12 + depth * (pf.h - (horizonY - pf.y)) * 0.94;
        const len = (14 + depth * 68) * scale;
        const tilt = (((i * 37) % 100) - 50) / 340;
        ctx.save();
        ctx.translate(sx, baseY);
        ctx.rotate(tilt);
        ctx.globalAlpha = fade * (0.18 + depth * 0.55);
        ctx.strokeStyle = "rgba(246, 226, 202, 0.9)";
        ctx.lineWidth = 0.8 + depth * 1.7;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -len);
        ctx.stroke();
        ctx.lineWidth = 0.7 + depth;
        ctx.beginPath();
        ctx.moveTo(-len * 0.13, -len * 0.76);
        ctx.lineTo(len * 0.13, -len * 0.76);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // Hovering gears adrift in the burning sky.
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 5; i += 1) {
        const gx = cx + Math.cos(t * 0.05 + i * 1.7) * pf.w * (0.18 + i * 0.075);
        const gy = pf.y + pf.h * (0.05 + (i % 3) * 0.08);
        const gr = (15 + (i % 4) * 9) * scale;
        ctx.strokeStyle = `rgba(255, 172, 106, ${0.11 + (i % 3) * 0.05})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(gx, gy, gr, 0, TAU);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(gx, gy, gr * 0.56, 0, TAU);
        ctx.stroke();
        for (let k = 0; k < 8; k += 1) {
          const a = (k / 8) * TAU + t * 0.1 * (i % 2 ? 1 : -1);
          ctx.beginPath();
          ctx.moveTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr);
          ctx.lineTo(gx + Math.cos(a) * gr * 1.24, gy + Math.sin(a) * gr * 1.24);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Embers drifting upward off the field.
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 30; i += 1) {
        const seed = i * 53.9;
        const ex = (seed * 19.1 + Math.sin(t * 0.6 + i) * 26) % pf.w;
        const ey = pf.y + pf.h - ((seed * 11.3 + t * (26 + (i % 6) * 12)) % pf.h);
        ctx.globalAlpha = fade * (0.16 + (i % 4) * 0.06);
        ctx.fillStyle = i % 3 === 0 ? "#ffe6bc" : "#ff9a58";
        ctx.beginPath();
        ctx.arc(ex, ey, (0.7 + (i % 3) * 0.5) * scale, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      ctx.font = `800 ${Math.round(58 * scale)}px "Microsoft YaHei", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(255, 206, 152, 0.16)";
      ctx.fillText(domain.name, cx, pf.y + pf.h * 0.36);
      ctx.font = `600 ${Math.round(10 * scale)}px "Bahnschrift", sans-serif`;
      ctx.fillStyle = "rgba(255, 226, 190, 0.42)";
      ctx.fillText("UNLIMITED BLADE WORKS", cx, pf.y + pf.h * 0.44);
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = `rgba(255, 150, 74, ${0.028 + 0.018 * Math.sin(t * 6)})`;
      ctx.fillRect(0, 0, view.w, view.h);
      ctx.restore();
    } else if (domain.type === "acheron") {
      const background = ctx.createRadialGradient(cx, cy * 0.9, 20, cx, cy, Math.max(view.w, view.h) * 0.8);
      background.addColorStop(0, "rgba(92, 21, 112, 0.66)");
      background.addColorStop(0.38, "rgba(35, 5, 58, 0.91)");
      background.addColorStop(0.76, "rgba(9, 1, 20, 0.97)");
      background.addColorStop(1, "rgba(1, 0, 5, 0.995)");
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, view.w, view.h);

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const moonR = Math.min(pf.w, pf.h) * 0.17;
      ctx.strokeStyle = "rgba(255, 91, 135, 0.32)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy - pf.h * 0.04, moonR, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = "rgba(202, 138, 255, 0.2)";
      ctx.beginPath();
      ctx.arc(cx, cy - pf.h * 0.04, moonR * 1.22, t * 0.16, t * 0.16 + Math.PI * 1.45);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 240, 255, 0.12)";
      ctx.beginPath();
      ctx.arc(cx, cy - pf.h * 0.04, moonR * 0.82, -t * 0.3, -t * 0.3 + Math.PI * 1.15);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 44; i += 1) {
        const seed = i * 67.31;
        const x = pf.x + ((seed * 14.1 + t * (42 + (i % 6) * 11)) % pf.w);
        const y = pf.y + ((seed * 8.7 + t * 88) % pf.h);
        const length = 30 + (i % 8) * 20;
        ctx.globalAlpha = fade * (0.1 + (i % 5) * 0.045);
        ctx.strokeStyle = i % 4 === 0 ? "#fff1fb" : i % 3 === 0 ? "#ff6a96" : "#c98cff";
        ctx.lineWidth = i % 6 === 0 ? 2.1 : 1.1;
        ctx.beginPath();
        ctx.moveTo(x - length, y + length * 0.42);
        ctx.lineTo(x + length, y - length * 0.42);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 7; i += 1) {
        const seed = i * 17.3;
        const x = cx + Math.sin(t * 0.8 + seed) * pf.w * 0.3;
        const top = pf.y + pf.h * 0.06;
        const bottom = pf.y + pf.h * (0.42 + (i % 4) * 0.12);
        ctx.strokeStyle = i % 2 === 0 ? "rgba(255, 106, 150, 0.5)" : "rgba(197, 135, 255, 0.48)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(x, top);
        for (let j = 1; j <= 5; j += 1) {
          ctx.lineTo(x + Math.sin(t * 2.2 + i * 1.4 + j) * 18, top + ((bottom - top) * j) / 5);
        }
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = "rgba(12, 0, 22, 0.72)";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(cx - pf.w * 0.06, cy - pf.h * 0.4);
      ctx.lineTo(cx + pf.w * 0.08, cy + pf.h * 0.42);
      ctx.stroke();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(255, 231, 250, 0.74)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - pf.w * 0.066, cy - pf.h * 0.4);
      ctx.lineTo(cx + pf.w * 0.086, cy + pf.h * 0.42);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.font = `800 ${Math.round(62 * view.scale)}px "Microsoft YaHei", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(255, 126, 166, 0.16)";
      ctx.fillText(domain.name, cx, pf.y + pf.h * 0.4);
      ctx.font = `600 ${Math.round(10 * view.scale)}px "Bahnschrift", sans-serif`;
      ctx.fillStyle = "rgba(255, 222, 243, 0.5)";
      ctx.letterSpacing = `${2 * view.scale}px`;
      ctx.fillText("ACHERON · SLASHED DREAM", cx, pf.y + pf.h * 0.4 + 46 * view.scale);
      ctx.restore();
    } else {
      const background = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(view.w, view.h) * 0.74);
      background.addColorStop(0, "rgba(14, 28, 78, 0.5)");
      background.addColorStop(0.4, "rgba(4, 8, 30, 0.9)");
      background.addColorStop(0.74, "rgba(1, 3, 12, 0.97)");
      background.addColorStop(1, "rgba(0, 0, 2, 0.995)");
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, view.w, view.h);

      // Bottomless void: a black eye at the centre, ringed by cold event-horizon light.
      const voidR = Math.min(pf.w, pf.h) * (0.19 + 0.012 * Math.sin(t * 0.9));
      const hole = ctx.createRadialGradient(cx, cy, voidR * 0.1, cx, cy, voidR * 1.7);
      hole.addColorStop(0, "rgba(0, 0, 3, 0.98)");
      hole.addColorStop(0.5, "rgba(1, 2, 10, 0.9)");
      hole.addColorStop(0.82, "rgba(48, 120, 220, 0.18)");
      hole.addColorStop(1, "rgba(120, 226, 255, 0)");
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = hole;
      ctx.beginPath();
      ctx.arc(cx, cy, voidR * 1.7, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "rgba(160, 238, 255, 0.42)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, voidR, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.beginPath();
      ctx.arc(cx, cy, voidR * 1.04, t * 0.4, t * 0.4 + Math.PI * 1.2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      // Event-horizon spokes and rotating accretion rings.
      for (let i = 0; i < 26; i += 1) {
        const a = (i / 26) * TAU + t * 0.22;
        ctx.strokeStyle = i % 3 === 0 ? "rgba(220, 250, 255, 0.3)" : "rgba(88, 170, 255, 0.15)";
        ctx.lineWidth = i % 3 === 0 ? 1.4 : 0.8;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * voidR * 0.92, cy + Math.sin(a) * voidR * 0.92);
        ctx.lineTo(cx + Math.cos(a) * voidR * (1.25 + (i % 4) * 0.12), cy + Math.sin(a) * voidR * (1.25 + (i % 4) * 0.12));
        ctx.stroke();
      }
      for (let i = 0; i < 5; i += 1) {
        ctx.strokeStyle = `rgba(${i % 2 === 0 ? "142, 230, 255" : "130, 110, 255"}, ${0.16 - i * 0.02})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, voidR * (1.5 + i * 0.48), voidR * (0.55 + i * 0.2), t * (0.05 + i * 0.015), 0, TAU);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 46; i += 1) {
        const seed = i * 91.7;
        const x = pf.x + ((seed * 11.3 + Math.sin(t * 0.2 + i) * 30) % pf.w);
        const y = pf.y + ((seed * 4.9 + Math.cos(t * 0.16 + i) * 22) % pf.h);
        const alpha = 0.15 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.2 + i * 2));
        ctx.fillStyle = `rgba(220, 249, 255, ${alpha * fade})`;
        ctx.beginPath();
        ctx.arc(x, y, 0.7 + (i % 3) * 0.45, 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(142, 230, 255, 0.18)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, pf.w * (0.18 + i * 0.1), pf.h * (0.12 + i * 0.08), t * 0.03 + i * 0.4, 0, TAU);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
      for (let i = 0; i < 8; i += 1) {
        const a = t * 0.06 + (i / 8) * TAU;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * pf.w * 0.1, cy + Math.sin(a) * pf.h * 0.1);
        ctx.lineTo(cx + Math.cos(a) * pf.w * 0.65, cy + Math.sin(a) * pf.h * 0.65);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.font = `800 ${Math.round(50 * view.scale)}px "Microsoft YaHei", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(190, 248, 255, 0.14)";
      ctx.fillText(domain.name, cx, pf.y + pf.h * 0.4);
      ctx.font = `600 ${Math.round(9 * view.scale)}px "Bahnschrift", sans-serif`;
      ctx.fillStyle = "rgba(205, 248, 255, 0.36)";
      ctx.fillText("UNLIMITED VOID", cx, pf.y + pf.h * 0.48);
      ctx.restore();
    }

    ctx.strokeStyle = `rgba(${palette.rgb}, 0.26)`;
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, pf.x + 4, pf.y + 4, pf.w - 8, pf.h - 8, 18 * view.scale);
    ctx.stroke();
    ctx.restore();
  }

  function drawDomainClash(t, domains) {
    const pf = { x: 0, y: 0, w: view.w, h: view.h };
    const cx = pf.x + pf.w / 2;
    const cy = pf.y + pf.h / 2;
    const burst = S.domainClash ? S.domainClash.timer / S.domainClash.max : 0;
    const a = domains[0];
    const b = domains[1];
    const aRgb = a.palette.rgb;
    const bRgb = b.palette.rgb;

    ctx.save();

    // Vertical energy seam splitting the two domains.
    ctx.globalCompositeOperation = "lighter";
    const seamX = cx + Math.sin(t * 14) * 6;
    const seam = ctx.createLinearGradient(seamX - 60, 0, seamX + 60, 0);
    seam.addColorStop(0, `rgba(${aRgb}, 0)`);
    seam.addColorStop(0.5, "rgba(255,255,255,0.9)");
    seam.addColorStop(1, `rgba(${bRgb}, 0)`);
    ctx.fillStyle = seam;
    ctx.fillRect(seamX - 60, 0, 120, pf.h);

    // Opposing left/right colour wash.
    const left = ctx.createLinearGradient(0, 0, cx, 0);
    left.addColorStop(0, `rgba(${aRgb}, ${0.16 * burst + 0.05})`);
    left.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = left;
    ctx.fillRect(0, 0, cx, pf.h);
    const right = ctx.createLinearGradient(pf.w, 0, cx, 0);
    right.addColorStop(0, `rgba(${bRgb}, ${0.16 * burst + 0.05})`);
    right.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = right;
    ctx.fillRect(cx, 0, pf.w - cx, pf.h);

    // Crackling clash lightning across the seam.
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    for (let i = 0; i < 16; i += 1) {
      const y = pf.y + ((i * 71 + t * 180) % pf.h);
      ctx.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.85)" : i % 3 === 0 ? `rgba(${aRgb}, 0.75)` : `rgba(${bRgb}, 0.75)`;
      ctx.beginPath();
      ctx.moveTo(seamX - 70 * view.scale, y);
      let px = seamX - 70 * view.scale;
      let py = y;
      for (let s = 1; s <= 6; s += 1) {
        const nx = seamX - 70 * view.scale + (s / 6) * 140 * view.scale;
        const ny = y + (s === 6 ? 0 : rand(-18, 18) * view.scale);
        ctx.lineTo(nx, ny);
        px = nx;
        py = ny;
      }
      ctx.stroke();
    }

    ctx.restore();

    // Big central clash banner.
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${Math.round(72 * view.scale)}px "Microsoft YaHei", sans-serif`;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.18 + burst * 0.1})`;
    ctx.fillText("领域对抗", cx, cy - 16 * view.scale);
    ctx.font = `700 ${Math.round(12 * view.scale)}px "Bahnschrift", sans-serif`;
    ctx.fillStyle = `rgba(255, 214, 235, ${0.34 + burst * 0.2})`;
    ctx.fillText("DOMAIN CLASH", cx, cy + 22 * view.scale);
    ctx.restore();

    triggerImpactLines("255,255,255", 0.4 + burst * 0.6);
  }

  function drawMotes(t) {
    ctx.save();
    for (const mote of view.motes) {
      const x = mote.x + Math.sin(t * mote.drift + mote.phase) * 13 * view.scale;
      const y = mote.y + Math.cos(t * mote.drift * 0.8 + mote.phase) * 10 * view.scale;
      const alpha = 0.16 + 0.17 * (0.5 + 0.5 * Math.sin(t * 0.8 + mote.phase));
      if (x < 0 || x > view.w || y < 0 || y > view.h) continue;
      ctx.fillStyle = `rgba(${mote.color}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, mote.size * view.scale, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTrainingOverlay(t) {
    if (!S.training.active || !red || !blue) return;
    const scale = view.scale;
    const aim = getTrainingAim();

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    const line = ctx.createLinearGradient(red.x, red.y, aim.x, aim.y);
    line.addColorStop(0, `rgba(${red.palette.rgb}, 0.32)`);
    line.addColorStop(1, "rgba(222, 250, 255, 0.04)");
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 7]);
    ctx.beginPath();
    ctx.moveTo(red.x, red.y);
    ctx.lineTo(aim.x, aim.y);
    ctx.stroke();
    ctx.setLineDash([]);

    const pulse = 1 + Math.sin(t * 5.5) * 0.08;
    ctx.strokeStyle = "rgba(228, 251, 255, 0.68)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, 13 * scale * pulse, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = "rgba(119, 221, 255, 0.36)";
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, 23 * scale * pulse, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = "rgba(235, 252, 255, 0.7)";
    ctx.beginPath();
    ctx.moveTo(aim.x - 28 * scale, aim.y);
    ctx.lineTo(aim.x - 18 * scale, aim.y);
    ctx.moveTo(aim.x + 18 * scale, aim.y);
    ctx.lineTo(aim.x + 28 * scale, aim.y);
    ctx.moveTo(aim.x, aim.y - 28 * scale);
    ctx.lineTo(aim.x, aim.y - 18 * scale);
    ctx.moveTo(aim.x, aim.y + 18 * scale);
    ctx.lineTo(aim.x, aim.y + 28 * scale);
    ctx.stroke();
    ctx.fillStyle = "rgba(236, 253, 255, 0.9)";
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, 1.8 * scale, 0, TAU);
    ctx.fill();

    const dummyR = blue.r * 1.45;
    ctx.strokeStyle = "rgba(183, 209, 235, 0.4)";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(blue.x, blue.y, dummyR + Math.sin(t * 2.4) * 2 * scale, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(220, 239, 255, 0.22)";
    ctx.beginPath();
    ctx.moveTo(blue.x - dummyR - 7 * scale, blue.y);
    ctx.lineTo(blue.x - dummyR, blue.y);
    ctx.moveTo(blue.x + dummyR, blue.y);
    ctx.lineTo(blue.x + dummyR + 7 * scale, blue.y);
    ctx.stroke();

    ctx.fillStyle = "rgba(207, 227, 245, 0.6)";
    ctx.font = `600 ${9 * scale}px "Microsoft YaHei", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("训练木桩", blue.x, blue.y - dummyR - 10 * scale);
    ctx.fillStyle = "rgba(120, 144, 170, 0.55)";
    ctx.font = `600 ${7 * scale}px "Bahnschrift", sans-serif`;
    ctx.fillText("TARGET", blue.x, blue.y - dummyR - 21 * scale);
    ctx.restore();
  }

  function drawAimIndicators(t) {
    if (!red || !blue) return;
    const scale = view.scale;

    for (const fighter of [red, blue]) {
      if (!fighter || fighter.dead || fighter.action !== "windup") continue;
      const target = fighter === red ? blue : red;
      if (!target) continue;
      const progress = 1 - fighter.actionTimer / fighter.actionMax;
      const palette = fighter.palette;

      if (fighter.char.style === "melee") {
        const reach = fighter.r + target.r + (fighter.tune || fighter.char.stats).reach * scale;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.2 + progress * 0.22;
        ctx.strokeStyle = palette.color;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.arc(fighter.x, fighter.y, reach, fighter.attackAngle - 0.95, fighter.attackAngle + 0.95);
        ctx.stroke();
        ctx.restore();
      } else {
        const muzzleDist = fighter.r + 9 * scale;
        const sx = fighter.x + Math.cos(fighter.chargeAngle) * muzzleDist;
        const sy = fighter.y + Math.sin(fighter.chargeAngle) * muzzleDist;
        const tx = target.x;
        const ty = target.y;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const line = ctx.createLinearGradient(sx, sy, tx, ty);
        line.addColorStop(0, `rgba(${palette.rgb}, ${0.22 + progress * 0.2})`);
        line.addColorStop(1, `rgba(${palette.rgb}, 0)`);
        ctx.strokeStyle = line;
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 8]);
        ctx.lineDashOffset = -t * 30;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.globalAlpha = 0.4;
        ctx.strokeStyle = palette.light;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(tx, ty, 8 * scale + Math.sin(t * 7) * 1.5, 0, TAU);
        ctx.moveTo(tx - 12 * scale, ty);
        ctx.lineTo(tx + 12 * scale, ty);
        ctx.moveTo(tx, ty - 12 * scale);
        ctx.lineTo(tx, ty + 12 * scale);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawShadow(fighter) {
    const radius = fighter.r * 1.2;
    ctx.save();
    ctx.translate(fighter.x, fighter.y + fighter.r * 0.9);
    ctx.scale(1, 0.32);
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    shadow.addColorStop(0, "rgba(0, 0, 0, 0.55)");
    shadow.addColorStop(0.6, "rgba(0, 0, 0, 0.2)");
    shadow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawTrail(fighter) {
    if (!fighter.trail.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const count = fighter.trail.length;
    for (let i = 0; i < count; i += 1) {
      const point = fighter.trail[i];
      const alpha = (point.life / point.maxLife) * 0.17 * (1 - i / count);
      ctx.fillStyle = `rgba(${fighter.palette.rgb}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(point.x, point.y, point.r * (0.52 + (1 - i / count) * 0.35), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawEchoes() {
    if (!echoes.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const echo of echoes) {
      const alpha = (echo.life / echo.maxLife) * 0.3;
      ctx.fillStyle = `rgba(${echo.palette.rgb}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(echo.x, echo.y, echo.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMirrors(t) {
    const scale = view.scale;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const panel of MIRROR_PANELS) {
      const pulse = 0.55 + 0.25 * Math.sin(t * 2.3 + panel.x * 0.01 + panel.y * 0.01);
      const gradient =
        panel.axis === "x"
          ? ctx.createLinearGradient(panel.x - panel.w, 0, panel.x + panel.w, 0)
          : ctx.createLinearGradient(0, panel.y - panel.h, 0, panel.y + panel.h);
      gradient.addColorStop(0, "rgba(128, 218, 255, 0)");
      gradient.addColorStop(0.42, `rgba(128, 218, 255, ${0.07 * pulse})`);
      gradient.addColorStop(0.5, `rgba(236, 252, 255, ${0.26 * pulse})`);
      gradient.addColorStop(0.58, `rgba(255, 112, 122, ${0.1 * pulse})`);
      gradient.addColorStop(1, "rgba(255, 112, 122, 0)");

      ctx.fillStyle = gradient;
      if (panel.axis === "x") {
        ctx.fillRect(panel.x - panel.w / 2, panel.y, panel.w, panel.h);
      } else {
        ctx.fillRect(panel.x, panel.y - panel.h / 2, panel.w, panel.h);
      }

      ctx.strokeStyle = `rgba(187, 236, 255, ${0.24 + pulse * 0.18})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 7]);
      ctx.lineDashOffset = -t * 14;
      ctx.beginPath();
      if (panel.axis === "x") {
        ctx.moveTo(panel.x, panel.y + 5 * scale);
        ctx.lineTo(panel.x, panel.y + panel.h - 5 * scale);
      } else {
        ctx.moveTo(panel.x + 5 * scale, panel.y);
        ctx.lineTo(panel.x + panel.w - 5 * scale, panel.y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
    }
    ctx.restore();
  }

  function drawProjectiles() {
    if (!projectiles.length) return;
    ctx.save();
    for (const shot of projectiles) {
      // A malformed shot must never break the whole frame.
      if (!Number.isFinite(shot.x) || !Number.isFinite(shot.y)) continue;
      const palette = shot.palette || CHARACTERS.frost.palette;
      if (shot.type === "caladbolg") {
        // 伪·螺旋剑 — a spinning drill arrow trailed by twisted light.
        ctx.globalCompositeOperation = "lighter";
        // Long trail.
        for (let i = shot.trail.length - 1; i > 0; i -= 1) {
          const a = shot.trail[i];
          const b = shot.trail[i - 1];
          const k = 1 - i / shot.trail.length;
          ctx.strokeStyle = `rgba(186, 140, 255, ${0.55 * k})`;
          ctx.lineWidth = (1 + k * 4.5) * view.scale;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.save();
        ctx.translate(shot.x, shot.y);
        ctx.rotate(shot.angle);
        // Drill body.
        const grad = ctx.createLinearGradient(-shot.r * 5, 0, shot.r * 2, 0);
        grad.addColorStop(0, "rgba(120, 60, 220, 0)");
        grad.addColorStop(0.45, "rgba(154, 92, 255, 0.75)");
        grad.addColorStop(1, "rgba(255, 255, 255, 0.98)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(shot.r * 2.2, 0);
        ctx.lineTo(-shot.r * 0.8, -shot.r * 1.1);
        ctx.lineTo(-shot.r * 5, 0);
        ctx.lineTo(-shot.r * 0.8, shot.r * 1.1);
        ctx.closePath();
        ctx.fill();
        // Spiral arms winding around the head.
        const spin = shot.age * 22;
        ctx.strokeStyle = "rgba(214, 176, 255, 0.9)";
        ctx.lineWidth = 1.6 * view.scale;
        for (let arm = 0; arm < 3; arm += 1) {
          ctx.beginPath();
          for (let s = 0; s <= 16; s += 1) {
            const k = s / 16;
            const radius = shot.r * (1.9 - k * 1.15);
            const a = spin + arm * (TAU / 3) + k * 4.4;
            const px = -shot.r * 1.6 + k * shot.r * 3.4;
            const py = Math.sin(a) * radius;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.restore();
        continue;
      }
      if (shot.type === "hound") {
        // 赤原猎犬 — a projected arrow with a hot red core.
        ctx.globalCompositeOperation = "lighter";
        ctx.save();
        ctx.translate(shot.x, shot.y);
        ctx.rotate(shot.angle);
        const len = shot.r * 5.4;
        const grad = ctx.createLinearGradient(-len * 0.5, 0, len * 0.5, 0);
        grad.addColorStop(0, "rgba(159, 216, 255, 0)");
        grad.addColorStop(0.5, "rgba(159, 216, 255, 0.9)");
        grad.addColorStop(1, "rgba(255, 255, 255, 0.96)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(len * 0.5, 0);
        ctx.lineTo(-len * 0.1, -shot.r * 0.95);
        ctx.lineTo(-len * 0.5, 0);
        ctx.lineTo(-len * 0.1, shot.r * 0.95);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 138, 107, 0.65)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 2.3, 0, TAU);
        ctx.stroke();
        ctx.restore();
        continue;
      }
      ctx.globalCompositeOperation = "lighter";
      const trailLength = shot.trail.length;
      for (let i = trailLength - 1; i >= 0; i -= 1) {
        const point = shot.trail[i];
        const progress = 1 - i / Math.max(1, trailLength);
        const alpha = progress * 0.22;
        ctx.fillStyle = `rgba(${palette.rgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(point.x, point.y, shot.r * (0.35 + progress * 0.7) * 1.18, 0, TAU);
        ctx.fill();
      }

      const aura = ctx.createRadialGradient(shot.x, shot.y, 0, shot.x, shot.y, shot.r * 4 * FX_SCALE);
      aura.addColorStop(0, "rgba(255, 255, 255, 0.66)");
      aura.addColorStop(0.18, `rgba(${palette.rgb}, 0.46)`);
      aura.addColorStop(0.5, `rgba(${palette.rgb}, 0.16)`);
      aura.addColorStop(1, `rgba(${palette.rgb}, 0)`);
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, shot.r * 4 * FX_SCALE, 0, TAU);
      ctx.fill();

      ctx.fillStyle = shot.type === "purple" || shot.type === "unlimited" ? "#fff6ff" : "#f7ffff";
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, shot.r * 0.64, 0, TAU);
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, shot.r, 0, TAU);
      ctx.stroke();

      if (shot.enhanced) {
        ctx.strokeStyle = "rgba(190, 246, 255, 0.72)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(shot.x, shot.y, shot.r * 2.15, shot.age * 2.4, shot.age * 2.4 + Math.PI * 1.55);
        ctx.stroke();
        ctx.fillStyle = "rgba(225, 252, 255, 0.85)";
        ctx.font = `700 ${Math.round(10 * view.scale)}px "Microsoft YaHei", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("苍", shot.x, shot.y - shot.r * 2.5);
      }

      ctx.strokeStyle = `rgba(${palette.rgb}, 0.82)`;
      if (shot.charId === "volt") {
        const a = shot.age * 12;
        ctx.beginPath();
        ctx.moveTo(shot.x - Math.cos(a) * shot.r * 1.8, shot.y - Math.sin(a) * shot.r * 1.8);
        ctx.lineTo(shot.x + Math.cos(a + 1.2) * shot.r * 1.1, shot.y + Math.sin(a + 1.2) * shot.r * 1.1);
        ctx.lineTo(shot.x + Math.cos(a + 2.4) * shot.r * 1.9, shot.y + Math.sin(a + 2.4) * shot.r * 1.9);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(shot.x, shot.y, shot.r * 1.5, shot.age * 6, shot.age * 6 + 2.2);
        ctx.stroke();
      }

      if (shot.type === "dismantle") {
        ctx.save();
        ctx.translate(shot.x, shot.y);
        ctx.rotate(shot.angle);
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = "rgba(8, 1, 6, 0.72)";
        ctx.lineWidth = shot.r * 1.15;
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 2.05, -1.2, 1.2);
        ctx.stroke();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "#fff1e2";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 2.2, -1.15, 1.15);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 65, 88, 0.86)";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 1.8, -0.85, 0.85);
        ctx.stroke();
        ctx.rotate(Math.PI / 2);
        ctx.strokeStyle = "rgba(255, 232, 214, 0.72)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 2.65, -0.72, 0.72);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 38, 64, 0.5)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-shot.r * 4.2, 0);
        ctx.lineTo(-shot.r * 1.6, 0);
        ctx.moveTo(shot.r * 1.9, 0);
        ctx.lineTo(shot.r * 3.8, 0);
        ctx.stroke();
        ctx.restore();
      } else if (shot.type === "fire") {
        ctx.save();
        ctx.translate(shot.x, shot.y);
        ctx.rotate(shot.angle);
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "rgba(24, 3, 8, 0.28)";
        ctx.beginPath();
        ctx.ellipse(-shot.r * 1.35, 0, shot.r * 3.6, shot.r * 1.05, 0, 0, TAU);
        ctx.fill();
        ctx.globalCompositeOperation = "lighter";
        const flame = ctx.createLinearGradient(-shot.r * 3.6, 0, shot.r, 0);
        flame.addColorStop(0, "rgba(255, 74, 44, 0)");
        flame.addColorStop(0.48, "rgba(255, 86, 38, 0.58)");
        flame.addColorStop(0.82, "rgba(255, 154, 72, 0.9)");
        flame.addColorStop(1, "rgba(255, 248, 208, 1)");
        ctx.fillStyle = flame;
        ctx.beginPath();
        ctx.ellipse(-shot.r * 0.8, 0, shot.r * 3.7, shot.r * 1.05, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 71, 45, 0.72)";
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 4; i += 1) {
          const a = i * (TAU / 4) + shot.age * 5;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * shot.r * 0.5, Math.sin(a) * shot.r * 0.4);
          ctx.lineTo(Math.cos(a) * shot.r * 2.2, Math.sin(a) * shot.r * 1.2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (shot.type === "reversal") {
        ctx.save();
        ctx.translate(shot.x, shot.y);
        ctx.globalCompositeOperation = "source-over";
        const core = ctx.createRadialGradient(0, 0, 0, 0, 0, shot.r * 1.35);
        core.addColorStop(0, "rgba(255, 250, 240, 0.98)");
        core.addColorStop(0.28, "rgba(255, 190, 134, 0.92)");
        core.addColorStop(0.62, "rgba(255, 47, 70, 0.86)");
        core.addColorStop(1, "rgba(65, 2, 12, 0.92)");
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 1.35, 0, TAU);
        ctx.fill();

        ctx.globalCompositeOperation = "lighter";
        ctx.rotate(-shot.age * 6.5);
        const corona = ctx.createRadialGradient(0, 0, shot.r * 0.4, 0, 0, shot.r * 5.4);
        corona.addColorStop(0, "rgba(255, 246, 230, 0.22)");
        corona.addColorStop(0.3, "rgba(255, 63, 82, 0.28)");
        corona.addColorStop(0.7, "rgba(255, 30, 58, 0.1)");
        corona.addColorStop(1, "rgba(255, 30, 58, 0)");
        ctx.fillStyle = corona;
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 5.4, 0, TAU);
        ctx.fill();

        ctx.strokeStyle = "rgba(255, 83, 96, 0.94)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 2.55, 0.12, Math.PI * 1.3);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 244, 228, 0.9)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 1.85, Math.PI * 1.1, Math.PI * 2.25);
        ctx.stroke();

        for (let i = 0; i < 8; i += 1) {
          const a = i * (TAU / 8) + shot.age * 2.2;
          const long = i % 2 === 0;
          ctx.strokeStyle = long ? "rgba(255, 73, 87, 0.8)" : "rgba(255, 225, 203, 0.55)";
          ctx.lineWidth = long ? 1.8 : 1;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * shot.r * 1.45, Math.sin(a) * shot.r * 1.45);
          ctx.lineTo(
            Math.cos(a + 0.06) * shot.r * (long ? 5.1 : 3.7),
            Math.sin(a + 0.06) * shot.r * (long ? 5.1 : 3.7),
          );
          ctx.stroke();
        }

        ctx.rotate(shot.age * 9);
        ctx.fillStyle = "rgba(255, 228, 205, 0.86)";
        for (let i = 0; i < 5; i += 1) {
          const a = i * (TAU / 5);
          ctx.beginPath();
          ctx.arc(Math.cos(a) * shot.r * 3.6, Math.sin(a) * shot.r * 3.6, 1.6 * view.scale, 0, TAU);
          ctx.fill();
        }
        ctx.restore();

        if (!reduceMotion) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          const repulse = ctx.createRadialGradient(shot.x, shot.y, 0, shot.x, shot.y, shot.r * 6.4);
          repulse.addColorStop(0, "rgba(255, 255, 255, 0.18)");
          repulse.addColorStop(0.28, "rgba(255, 74, 86, 0.28)");
          repulse.addColorStop(0.7, "rgba(255, 35, 58, 0.08)");
          repulse.addColorStop(1, "rgba(255, 35, 58, 0)");
          ctx.fillStyle = repulse;
          ctx.beginPath();
          ctx.arc(shot.x, shot.y, shot.r * 6.4, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
      } else if (shot.type === "purple" || shot.type === "unlimited") {
        const unlimited = shot.type === "unlimited";
        ctx.save();
        ctx.translate(shot.x, shot.y);

        ctx.globalCompositeOperation = "source-over";
        const giantCore = ctx.createRadialGradient(0, 0, 0, 0, 0, shot.r * 1.18);
        giantCore.addColorStop(0, "rgba(255, 252, 255, 1)");
        giantCore.addColorStop(0.24, "rgba(245, 213, 255, 0.98)");
        giantCore.addColorStop(0.58, "rgba(193, 104, 255, 0.96)");
        giantCore.addColorStop(0.82, "rgba(112, 25, 206, 0.94)");
        giantCore.addColorStop(1, "rgba(25, 2, 48, 0.96)");
        ctx.fillStyle = giantCore;
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 1.18, 0, TAU);
        ctx.fill();

        ctx.globalCompositeOperation = "lighter";
        const oppression = ctx.createRadialGradient(0, 0, shot.r * 0.4, 0, 0, shot.r * 6.4);
        oppression.addColorStop(0, "rgba(242, 218, 255, 0.2)");
        oppression.addColorStop(0.3, "rgba(177, 91, 255, 0.3)");
        oppression.addColorStop(0.68, "rgba(130, 42, 235, 0.1)");
        oppression.addColorStop(1, "rgba(130, 42, 235, 0)");
        ctx.fillStyle = oppression;
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 6.4, 0, TAU);
        ctx.fill();

        ctx.rotate(shot.age * (unlimited ? 4.2 : 3.3));
        ctx.strokeStyle = "rgba(226, 190, 255, 0.9)";
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 9]);
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 1.72, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = "rgba(255, 245, 255, 0.78)";
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 3; i += 1) {
          const start = (i / 3) * TAU;
          ctx.beginPath();
          ctx.arc(0, 0, shot.r * (2.05 + i * 0.2), start, start + 0.9);
          ctx.stroke();
        }

        ctx.rotate(-shot.age * (unlimited ? 7 : 5.4));
        ctx.strokeStyle = "rgba(180, 104, 255, 0.55)";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 9]);
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 2.9, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);

        for (let i = 0; i < 12; i += 1) {
          const a = (i / 12) * TAU + shot.age * 0.7;
          const inner = shot.r * 1.55;
          const outer = shot.r * (2.5 + (i % 3) * 0.32);
          ctx.strokeStyle = i % 3 === 0 ? "rgba(255, 248, 255, 0.74)" : "rgba(190, 113, 255, 0.5)";
          ctx.lineWidth = i % 3 === 0 ? 1.5 : 0.9;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
          ctx.lineTo(Math.cos(a + 0.04) * outer, Math.sin(a + 0.04) * outer);
          ctx.stroke();
        }

        ctx.rotate(shot.age * 2.4);
        for (let i = 0; i < 8; i += 1) {
          const a = (i / 8) * TAU;
          const rr = shot.r * (3.15 + Math.sin(shot.age * 2.2 + i) * 0.2);
          ctx.fillStyle = i % 2 === 0 ? "rgba(255, 255, 255, 0.78)" : "rgba(201, 141, 255, 0.72)";
          ctx.beginPath();
          ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, (i % 2 === 0 ? 1.8 : 1.2) * view.scale, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      } else if (shot.type === "blue") {
        ctx.save();
        ctx.translate(shot.x, shot.y);
        ctx.globalCompositeOperation = "source-over";
        const core = ctx.createRadialGradient(0, 0, 0, 0, 0, shot.r * 1.38);
        core.addColorStop(0, "rgba(250, 255, 255, 0.98)");
        core.addColorStop(0.32, "rgba(159, 238, 255, 0.94)");
        core.addColorStop(0.72, "rgba(56, 158, 255, 0.9)");
        core.addColorStop(1, "rgba(7, 27, 91, 0.9)");
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 1.38, 0, TAU);
        ctx.fill();

        ctx.globalCompositeOperation = "lighter";
        ctx.rotate(-shot.age * 3.1);
        const pull = ctx.createRadialGradient(0, 0, shot.r * 0.4, 0, 0, shot.r * 5.6);
        pull.addColorStop(0, "rgba(224, 250, 255, 0.18)");
        pull.addColorStop(0.35, "rgba(88, 207, 255, 0.24)");
        pull.addColorStop(0.75, "rgba(44, 117, 255, 0.08)");
        pull.addColorStop(1, "rgba(44, 117, 255, 0)");
        ctx.fillStyle = pull;
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 5.6, 0, TAU);
        ctx.fill();

        ctx.strokeStyle = "rgba(180, 246, 255, 0.78)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 2.05, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "rgba(235, 253, 255, 0.72)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, shot.r * 1.65, -0.4, Math.PI * 1.25);
        ctx.stroke();

        ctx.rotate(shot.age * 4.8);
        ctx.strokeStyle = "rgba(119, 221, 255, 0.82)";
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 3; i += 1) {
          const start = (i / 3) * TAU;
          ctx.beginPath();
          ctx.arc(0, 0, shot.r * (2.35 + i * 0.16), start, start + 0.74);
          ctx.stroke();
        }

        ctx.fillStyle = "rgba(213, 249, 255, 0.82)";
        for (let i = 0; i < 5; i += 1) {
          const a = i * (TAU / 5);
          const rr = shot.r * (2.8 + Math.sin(shot.age * 3 + i) * 0.2);
          ctx.save();
          ctx.translate(Math.cos(a) * rr, Math.sin(a) * rr);
          ctx.rotate(a);
          ctx.fillRect(-1.1 * view.scale, -1.1 * view.scale, 2.2 * view.scale, 2.2 * view.scale);
          ctx.restore();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawAllyHud(fighter) {
    if (!fighter || fighter.isDummy || !fighter.isAlly) return;
    if (S.acheron && S.acheron.active) return;
    const scale = view.scale;
    const width = clamp(fighter.r * 2.5, 54 * scale, 92 * scale);
    const height = 2.4 * scale;
    const x = fighter.x - width / 2;
    const y = fighter.y - fighter.r - 18 * scale;
    const pct = clamp(fighter.hp / Math.max(1, fighter.maxHp), 0, 1);
    const rgb = fighter.team === "red" ? "255, 96, 112" : "88, 207, 255";
    ctx.save();
    ctx.font = `700 ${Math.max(7, Math.round(7.5 * scale))}px "Microsoft YaHei", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "rgba(238, 245, 255, 0.86)";
    ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
    ctx.shadowBlur = 4;
    ctx.fillText(fighter.name, fighter.x, y - 3 * scale);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(4, 8, 16, 0.82)";
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = `rgba(${rgb}, 0.88)`;
    ctx.fillRect(x, y, width * pct, height);
    ctx.strokeStyle = `rgba(${rgb}, 0.5)`;
    ctx.lineWidth = 0.7;
    ctx.strokeRect(x, y, width, height);
    ctx.restore();
  }

  function drawSummonHud(fighter) {
    if (!fighter || fighter.isDummy || !fighter.isSummon) return;
    const scale = view.scale;
    const width = clamp(fighter.r * 2.4, 58 * scale, 150 * scale);
    const x = fighter.x - width / 2;
    const y = fighter.y - fighter.r - 31 * scale;
    const pct = fighter.infiniteHp ? 1 : clamp(fighter.hp / Math.max(1, fighter.maxHp), 0, 1);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.font = `700 ${Math.round(9 * scale)}px "Microsoft YaHei", sans-serif`;
    ctx.fillStyle = "rgba(255, 248, 228, 0.9)";
    const label = fighter.adaptStacks > 0
      ? `${fighter.name} · 适应 ${fighter.adaptStacks}`
      : fighter.name;
    ctx.fillText(label, fighter.x, y - 4 * scale);
    ctx.fillStyle = "rgba(3, 8, 15, 0.78)";
    ctx.fillRect(x - 1, y, width + 2, 5 * scale);
    ctx.fillStyle = `rgba(${fighter.palette.rgb}, 0.88)`;
    ctx.fillRect(x, y + 1 * scale, width * pct, 3 * scale);
    ctx.strokeStyle = `rgba(${fighter.palette.rgb}, 0.62)`;
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 1, y, width + 2, 5 * scale);
    ctx.restore();
  }

  function drawFighter(fighter, t) {
    if (!fighter) return;
    const cinematicTarget = !!(S.acheron && S.acheron.active && fighter === S.acheron.target);
    if (fighter.dead && !cinematicTarget) return;
    if (S.acheron && S.acheron.active && fighter !== S.acheron.target) return;
    const bob = Math.sin(t * 3.1 + fighter.seed) * 1.5 * view.scale;
    const x = fighter.x;
    const y = fighter.y + bob;
    const r = fighter.r;
    const palette = fighter.palette;
    const speed = Math.hypot(fighter.vx, fighter.vy);
    const velocityAngle = Math.atan2(fighter.vy, fighter.vx);
    const stretch = clamp(speed / (fighter.speed * 3), 0, 0.14);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.8 + fighter.seed * 1.7);

    // Halo behind the orb.
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const halo = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2.35);
    halo.addColorStop(0, `rgba(${palette.rgb}, ${0.18 + pulse * 0.06})`);
    halo.addColorStop(0.5, `rgba(${palette.rgb}, 0.055)`);
    halo.addColorStop(1, `rgba(${palette.rgb}, 0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.35, 0, TAU);
    ctx.fill();
    ctx.restore();

    if (fighter.charId === "mahoraga") {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 0.42 + fighter.seed);
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(255, 213, 126, 0.42)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.15, 0, TAU);
      ctx.stroke();
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * TAU;
        ctx.strokeStyle = i % 2 === 0 ? "rgba(255, 238, 194, 0.72)" : "rgba(255, 190, 86, 0.44)";
        ctx.lineWidth = i % 2 === 0 ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25);
        ctx.lineTo(Math.cos(a) * r * 2.45, Math.sin(a) * r * 2.45);
        ctx.stroke();
      }
      ctx.rotate(-t * 0.9);
      ctx.strokeStyle = "rgba(255, 246, 218, 0.5)";
      ctx.setLineDash([3, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.55, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    } else if (fighter.charId === "chimera") {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-t * 1.1 + fighter.seed);
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(150, 255, 102, 0.5)";
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 4; i += 1) {
        const a = (i / 4) * TAU;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.6, a, a + 0.85);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255, 96, 91, 0.38)";
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.05, 0.4, 2.1);
      ctx.stroke();
      ctx.restore();
    }

    if (fighter.charId === "blaze" && !window.BallArenaRenderers?.blaze) {
      const charged = clamp(fighter.meter / 100, 0, 1);
      const aggression = fighter.action === "cast" || fighter.action === "attack" ? 0.22 : 0;
      const intensity = 0.32 + charged * 0.26 + aggression;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-t * 0.55 + fighter.seed);
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `rgba(255, 38, 64, ${0.2 + intensity * 0.28})`;
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, r * (1.72 + i * 0.22), i * 1.8 + 0.15, i * 1.8 + 1.2);
        ctx.stroke();
      }
      ctx.strokeStyle = `rgba(10, 1, 5, ${0.26 + intensity * 0.2})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.15, -0.7, 1.6);
      ctx.stroke();
      ctx.globalCompositeOperation = "source-over";
      for (let i = 0; i < 7; i += 1) {
        const a = i * (TAU / 7) + t * 0.28;
        const inner = r * (1.45 + (i % 3) * 0.18);
        const outer = inner + r * (0.35 + intensity * 0.5);
        ctx.strokeStyle = i % 2 === 0 ? "rgba(255, 46, 68, 0.35)" : "rgba(255, 218, 196, 0.2)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a + 0.08) * outer, Math.sin(a + 0.08) * outer);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (fighter.cast) {
      const cast = fighter.cast;
      const progress = clamp(cast.elapsed / Math.max(0.001, cast.duration), 0, 1);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 1.5 + fighter.seed);
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `rgba(${palette.rgb}, ${0.36 + progress * 0.36})`;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, r * (2.5 + progress * 1.2), 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.16 + progress * 0.28})`;
      ctx.beginPath();
      ctx.arc(0, 0, r * (1.8 + progress * 0.7), 0, TAU);
      ctx.stroke();
      for (let i = 0; i < 4; i += 1) {
        const a = -t * 2.2 + (i / 4) * TAU;
        const rr = r * (2.7 + progress * 1.1);
        ctx.fillStyle = `rgba(${palette.rgb}, ${0.3 + progress * 0.4})`;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1.4 * view.scale, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    // Orbiting accents.
    ctx.save();
    ctx.translate(x, y);
    ctx.globalCompositeOperation = "lighter";
    if (fighter.char.style === "melee") {
      ctx.strokeStyle = `rgba(${palette.rgb}, 0.44)`;
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 2; i += 1) {
        const start = -t * 1.7 + i * Math.PI + fighter.seed;
        ctx.beginPath();
        ctx.arc(0, 0, r + 4.5 * view.scale, start, start + 0.55);
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(${palette.rgb}, 0.32)`;
      for (let i = 0; i < 3; i += 1) {
        const a = t * 1.15 + (i / 3) * TAU + fighter.seed;
        const rr = r + 8 * view.scale + Math.sin(t * 3 + i) * 1.5;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1.2 * view.scale, 0, TAU);
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = `rgba(${palette.rgb}, 0.26)`;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]);
      ctx.lineDashOffset = -t * 8;
      ctx.beginPath();
      ctx.arc(0, 0, r + 6 * view.scale, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 3; i += 1) {
        const a = -t * 1.35 + (i / 3) * TAU + fighter.seed;
        const rr = r + 8 * view.scale;
        ctx.save();
        ctx.translate(Math.cos(a) * rr, Math.sin(a) * rr);
        ctx.rotate(a + Math.PI / 4);
        ctx.fillStyle = `rgba(${palette.rgb}, 0.62)`;
        ctx.fillRect(-1.4 * view.scale, -1.4 * view.scale, 2.8 * view.scale, 2.8 * view.scale);
        ctx.restore();
      }
    }
    ctx.restore();

    // Per-character decoration modules (loaded before game.js).
    const charRenderer = window.BallArenaRenderers?.[fighter.charId];
    if (typeof charRenderer === "function") {
      try {
        charRenderer(ctx, fighter, t, {
          x,
          y,
          r,
          scale: view.scale,
          palette,
          pulse,
          speedRatio: speed / Math.max(1, fighter.speed * 3),
          hpPct: fighter.infiniteHp
            ? 100
            : clamp((fighter.hp / Math.max(1, fighter.maxHp)) * 100, 0, 100),
          meterPct: clamp(
            ((fighter.meter || 0) / Math.max(1, fighter.meterMax || 1)) * 100,
            0,
            100,
          ),
          action: fighter.action,
          facing: fighter.facing,
          velocityAngle,
          rng: () => rng.next(),
        });
      } catch (error) {
        // A broken decoration must never take the whole render down.
      }
    }

    // Body, slightly stretched along movement.
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(velocityAngle);
    ctx.scale(1 + stretch, 1 - stretch * 0.55);
    ctx.rotate(-velocityAngle);

    // Hit squash: the orb compresses along the incoming hit and bulges across it.
    const squash = fighter.squash || 0;
    if (squash > 0.001) {
      const squashAngle = fighter.squashAngle || 0;
      ctx.rotate(squashAngle);
      ctx.scale(1 - squash * 0.5, 1 + squash * 0.36);
      ctx.rotate(-squashAngle);
    }

    const body = ctx.createRadialGradient(-r * 0.34, -r * 0.38, r * 0.04, 0, 0, r * 1.05);
    body.addColorStop(0, palette.light);
    body.addColorStop(0.15, palette.hot);
    body.addColorStop(0.45, palette.color);
    body.addColorStop(0.82, palette.deep);
    body.addColorStop(1, "#080b15");
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();

    // Soft lower rim.
    const lowerRim = ctx.createLinearGradient(0, -r, 0, r);
    lowerRim.addColorStop(0, "rgba(255, 255, 255, 0.08)");
    lowerRim.addColorStop(0.65, "rgba(255, 255, 255, 0)");
    lowerRim.addColorStop(1, "rgba(7, 4, 13, 0.35)");
    ctx.fillStyle = lowerRim;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.98, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.26)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r - 0.7, 0, TAU);
    ctx.stroke();

    // Inner ring marking.
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = palette.light;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.69, 0.15, Math.PI * 0.9);
    ctx.stroke();
    ctx.restore();

    // Face.
    drawFace(fighter, r);

    // Specular highlight.
    ctx.save();
    ctx.translate(-r * 0.31, -r * 0.38);
    ctx.rotate(-0.55);
    ctx.fillStyle = "rgba(255, 255, 255, 0.44)";
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.25, r * 0.105, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.beginPath();
    ctx.arc(-r * 0.04, -r * 0.015, r * 0.055, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Charge and hit overlays.
    if (fighter.action === "windup") {
      const progress = 1 - fighter.actionTimer / fighter.actionMax;
      ctx.save();
      ctx.globalAlpha = 0.18 + progress * 0.42;
      ctx.strokeStyle = palette.hot;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, r + 5 * view.scale, -Math.PI / 2, -Math.PI / 2 + TAU * progress);
      ctx.stroke();
      ctx.restore();

      if (fighter.char.style === "melee") {
        ctx.fillStyle = palette.hot;
        ctx.globalAlpha = progress * 0.8;
        ctx.beginPath();
        ctx.arc(
          Math.cos(fighter.attackAngle) * r * 0.74,
          Math.sin(fighter.attackAngle) * r * 0.74,
          2.2 * view.scale,
          0,
          TAU,
        );
        ctx.fill();
        ctx.globalAlpha = 1;
      } else {
        const chargeRadius = (2.4 + progress * 4.2) * view.scale;
        const cx = Math.cos(fighter.chargeAngle) * (r + 8 * view.scale);
        const cy = Math.sin(fighter.chargeAngle) * (r + 8 * view.scale);
        const chargeGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, chargeRadius * 3);
        chargeGlow.addColorStop(0, "rgba(255, 255, 255, 0.92)");
        chargeGlow.addColorStop(0.35, `rgba(${palette.rgb}, 0.62)`);
        chargeGlow.addColorStop(1, `rgba(${palette.rgb}, 0)`);
        ctx.fillStyle = chargeGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, chargeRadius * 3, 0, TAU);
        ctx.fill();
        ctx.fillStyle = palette.light;
        ctx.beginPath();
        ctx.arc(cx, cy, chargeRadius * 0.7, 0, TAU);
        ctx.fill();
      }
    }

    if (fighter.flash > 0) {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = clamp(fighter.flash * 3.4, 0, 0.56);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }

    ctx.restore();

    // Domain-ready aura.
    if (fighter.meterReady && fighter.char.domain) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.55 + Math.sin(t * 5) * 0.14;
      ctx.strokeStyle = palette.hot;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([5, 7]);
      ctx.lineDashOffset = -t * 24;
      ctx.beginPath();
      ctx.arc(x, y, r + 13 * view.scale, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 3; i += 1) {
        const angle = t * 1.6 + (i / 3) * TAU;
        ctx.fillStyle = palette.light;
        ctx.beginPath();
        ctx.arc(
          x + Math.cos(angle) * (r + 19 * view.scale),
          y + Math.sin(angle) * (r + 19 * view.scale),
          1.5 * view.scale,
          0,
          TAU,
        );
        ctx.fill();
      }
      ctx.restore();
    }

    // Shield bubble.
    if (fighter.shield > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const shieldPulse = 0.5 + 0.5 * Math.sin(t * 4 + fighter.seed);
      ctx.strokeStyle = `rgba(${palette.rgb}, ${0.2 + shieldPulse * 0.12})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x, y, r + 6 * view.scale, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = `rgba(${palette.rgb}, 0.035)`;
      ctx.beginPath();
      ctx.arc(x, y, r + 6 * view.scale, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // Frost slow crystals.
    if (fighter.slowTimer > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = clamp(fighter.slowTimer, 0, 1) * 0.62;
      ctx.strokeStyle = "#c4f4ff";
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i += 1) {
        const angle = t * 0.8 + (i / 4) * TAU;
        const orbit = r + 3 * view.scale;
        const px = x + Math.cos(angle) * orbit;
        const py = y + Math.sin(angle) * orbit;
        ctx.beginPath();
        ctx.moveTo(px - 2.4 * view.scale, py);
        ctx.lineTo(px + 2.4 * view.scale, py);
        ctx.moveTo(px, py - 2.4 * view.scale);
        ctx.lineTo(px, py + 2.4 * view.scale);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Frozen / rooted indicator.
    if (fighter.stunTimer > 0) {
      const stunColor =
        fighter.stunStyle === "root"
          ? "#b8ffc9"
          : fighter.stunStyle === "shock"
            ? "#ffe9a3"
            : "#d9fbff";
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.65;
      ctx.strokeStyle = stunColor;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 6]);
      ctx.lineDashOffset = -t * 18;
      ctx.beginPath();
      ctx.arc(x, y, r + 9 * view.scale, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 3; i += 1) {
        const angle = t * 1.3 + (i / 3) * TAU;
        ctx.fillStyle = stunColor;
        ctx.beginPath();
        ctx.arc(
          x + Math.cos(angle) * (r + 12 * view.scale),
          y + Math.sin(angle) * (r + 12 * view.scale),
          1.3 * view.scale,
          0,
          TAU,
        );
        ctx.fill();
      }
      ctx.restore();
    }

    if (fighter.evadeFlash > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = clamp(fighter.evadeFlash * 2.4, 0, 0.55);
      ctx.strokeStyle = palette.light;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x - r * 0.24, y, r * 0.94, -2.4, -0.9);
      ctx.arc(x + r * 0.2, y, r * 0.8, -0.4, 1.4);
      ctx.stroke();
      ctx.restore();
    }

    drawAcheronPetals(fighter, t);
  }

  function drawAcheronPetals(fighter, t) {
    if (!fighter || fighter.charId !== "umbra" || fighter.dead) return;
    const lit = clamp(Math.round(fighter.meter || 0), 0, 9);
    const scale = view.scale;
    const count = 9;
    ctx.save();
    ctx.translate(fighter.x, fighter.y);

    // A long red-white tachi sits behind the dream petals.
    ctx.save();
    ctx.rotate((fighter.facing || 0) - 0.62);
    ctx.strokeStyle = "rgba(255, 245, 252, 0.92)";
    ctx.lineWidth = Math.max(1.4, 2.1 * scale);
    ctx.beginPath();
    ctx.moveTo(fighter.r * 0.72, 0);
    ctx.lineTo(fighter.r * 2.55, 0);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 63, 98, 0.8)";
    ctx.lineWidth = Math.max(0.6, 0.9 * scale);
    ctx.beginPath();
    ctx.moveTo(fighter.r * 0.95, 0.9 * scale);
    ctx.lineTo(fighter.r * 2.5, 0.9 * scale);
    ctx.stroke();
    ctx.strokeStyle = "#2b1329";
    ctx.lineWidth = Math.max(1.5, 2.4 * scale);
    ctx.beginPath();
    ctx.moveTo(fighter.r * 0.36, 0);
    ctx.lineTo(fighter.r * 0.82, 0);
    ctx.stroke();
    ctx.restore();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < count; i += 1) {
      const angle = t * 0.42 + (i / count) * TAU;
      const orbit = fighter.r * (1.62 + (i % 3) * 0.12);
      const px = Math.cos(angle) * orbit;
      const py = Math.sin(angle) * orbit * 0.82;
      const active = i < lit;
      const size = fighter.r * (active ? 0.19 : 0.13);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle + Math.PI / 2 + Math.sin(t * 1.3 + i) * 0.16);
      ctx.globalAlpha = active ? 0.9 : 0.18;
      ctx.fillStyle = i % 3 === 0 ? "#fff1fb" : i % 2 === 0 ? "#ff3f62" : "#c77bff";
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(size * 0.9, -size * 0.15, 0, size);
      ctx.quadraticCurveTo(-size * 0.9, -size * 0.15, 0, -size);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 0.2 + (lit / 9) * 0.18;
    ctx.strokeStyle = "#c77bff";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, fighter.r * 1.85, t * 0.3, t * 0.3 + Math.PI * 1.35);
    ctx.stroke();
    ctx.restore();
  }

  function drawFace(fighter, r) {
    ctx.save();
    ctx.translate(0, -r * 0.04);
    if (fighter.char.style === "melee") {
      ctx.fillStyle = "rgba(18, 8, 20, 0.62)";
      ctx.save();
      ctx.translate(-r * 0.28, -r * 0.02);
      ctx.rotate(0.21);
      roundRectPath(ctx, -r * 0.11, -r * 0.035, r * 0.22, r * 0.07, r * 0.03);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(r * 0.08, -r * 0.045);
      ctx.rotate(0.21);
      roundRectPath(ctx, -r * 0.11, -r * 0.035, r * 0.22, r * 0.07, r * 0.03);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "rgba(255, 250, 236, 0.78)";
      ctx.beginPath();
      ctx.arc(-r * 0.29, 0.1 * r, r * 0.025, 0, TAU);
      ctx.arc(r * 0.15, -r * 0.04, r * 0.025, 0, TAU);
      ctx.fill();
    } else {
      ctx.fillStyle = "rgba(8, 16, 44, 0.72)";
      roundRectPath(ctx, -r * 0.34, -r * 0.08, r * 0.23, r * 0.1, r * 0.05);
      ctx.fill();
      roundRectPath(ctx, r * 0.1, -r * 0.08, r * 0.23, r * 0.1, r * 0.05);
      ctx.fill();
      ctx.fillStyle = "rgba(240, 255, 255, 0.9)";
      ctx.beginPath();
      ctx.arc(-r * 0.27, -r * 0.045, r * 0.026, 0, TAU);
      ctx.arc(r * 0.17, -r * 0.045, r * 0.026, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBeams() {
    if (!beams.length) return;
    for (const beam of beams) {
      const p = 1 - clamp(beam.life / Math.max(0.001, beam.maxLife), 0, 1);
      const alpha = Math.sin(clamp(p, 0, 1) * Math.PI) * 0.95 + 0.05;
      const len = beam.length;
      const width = beam.width;
      ctx.save();
      ctx.translate(beam.x, beam.y);
      ctx.rotate(beam.angle);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = alpha;

      const layers = [
        { color: "rgba(20, 28, 80, 0.6)", scale: 1.55, core: false },
        { color: "rgba(111, 155, 255, 0.34)", scale: 1.3, core: false },
        { color: "rgba(255, 224, 138, 0.55)", scale: 1.08, core: false },
        { color: "rgba(255, 253, 243, 0.95)", scale: 0.52, core: true },
      ];
      for (const layer of layers) {
        const w = width * layer.scale;
        ctx.fillStyle = layer.color;
        ctx.beginPath();
        ctx.moveTo(0, -w * 0.16);
        ctx.quadraticCurveTo(len * 0.45, -w * 0.55, len, -w * 0.08);
        ctx.quadraticCurveTo(len * 0.78, 0, len, w * 0.05);
        ctx.quadraticCurveTo(len * 0.45, w * 0.55, 0, w * 0.16);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len * 0.98, 0);
      ctx.stroke();

      for (let i = 0; i < 12; i += 1) {
        const t = (i / 12) * len;
        const side = i % 2 === 0 ? 1 : -1;
        const spread = width * (0.18 + (i % 4) * 0.08) * side;
        ctx.strokeStyle = i % 3 === 0 ? "rgba(255,255,255,0.7)" : "rgba(255,224,138,0.5)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(t, spread);
        ctx.lineTo(t + rand(20, 85) * view.scale, spread + rand(-14, 14) * view.scale);
        ctx.stroke();
      }

      ctx.strokeStyle = `rgba(255, 237, 178, ${0.8 * (1 - p)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, width * (0.6 + p * 2.4), 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawSlashes() {
    if (!slashes.length) return;
    ctx.save();
    for (const slash of slashes) {
      const progress = 1 - slash.life / slash.maxLife;
      const alpha = Math.pow(clamp(slash.life / slash.maxLife, 0, 1), 0.7);
      const start = slash.angle - 0.98 + progress * 0.72;
      const end = start + 1.3;
      const visualRadius = slash.radius * FX_SCALE;
      const innerRadius = visualRadius * (0.78 + progress * 0.08);
      const color = slash.color || "#ff8a5d";
      const hot = slash.hot || "#fff2d4";
      const isBlack = slash.style === "black";

      if (isBlack) {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = alpha * 0.5;
        ctx.fillStyle = "rgba(12, 2, 8, 0.9)";
        ctx.beginPath();
        ctx.arc(slash.x, slash.y, visualRadius * 1.04, start, end);
        ctx.arc(slash.x, slash.y, innerRadius * 0.93, end, start, true);
        ctx.closePath();
        ctx.fill();
      }

      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = alpha * (isBlack ? 0.36 : 0.23);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(slash.x, slash.y, visualRadius * 1.01, start, end);
      ctx.arc(slash.x, slash.y, innerRadius, end, start, true);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = alpha * 0.84;
      ctx.strokeStyle = color;
      ctx.lineWidth = ((1 - progress) * (isBlack ? 15 : 11) + 1.5) * 1.15;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(slash.x, slash.y, visualRadius, start, end);
      ctx.stroke();

      ctx.globalAlpha = alpha;
      ctx.strokeStyle = hot;
      ctx.lineWidth = ((1 - progress) * (isBlack ? 4.8 : 3.8) + 0.8) * 1.15;
      ctx.beginPath();
      ctx.arc(slash.x, slash.y, visualRadius * 0.985, start + 0.025, end - 0.025);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBolts() {
    if (!bolts.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const bolt of bolts) {
      const alpha = clamp(bolt.life / bolt.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = bolt.color;
      ctx.lineWidth = bolt.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      bolt.points.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.32;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = bolt.width * 2.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles() {
    if (!particles.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const p of particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;
      if (p.shape === "spark") {
        ctx.lineWidth = p.size * 0.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.027, p.y - p.vy * 0.027);
        ctx.stroke();
      } else if (p.shape === "shard") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.life * 9 + p.x * 0.02) % TAU);
        ctx.fillRect(-p.size * 1.3, -p.size * 0.35, p.size * 2.6, p.size * 0.7);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawRings() {
    if (!rings.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const ring of rings) {
      const alpha = clamp(ring.life / ring.maxLife, 0, 1);
      ctx.globalAlpha = alpha * 0.7;
      ctx.strokeStyle = `rgba(${ring.rgb}, 0.86)`;
      ctx.lineWidth = ring.lineWidth * (0.4 + alpha * 0.8);
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFloaters() {
    if (!floaters.length) return;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const floater of floaters) {
      const progress = 1 - floater.life / floater.maxLife;
      const alpha = Math.min(1, (1 - progress) * 2.2);
      const pop = progress < 0.18 ? 0.75 + (progress / 0.18) * 0.3 : 1;
      ctx.save();
      ctx.translate(floater.x, floater.y);
      ctx.scale(pop, pop);
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${floater.size}px "Bahnschrift", "Microsoft YaHei", sans-serif`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(3, 6, 13, 0.72)";
      ctx.strokeText(floater.text, 0, 0);
      ctx.fillStyle = floater.color;
      ctx.shadowColor = `rgba(${floater.accent}, 0.72)`;
      ctx.shadowBlur = 10;
      ctx.fillText(floater.text, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  function render(t) {
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    ctx.clearRect(0, 0, view.w, view.h);

    drawArena(t);
    drawDomain(t);
    drawMotes(t);

    ctx.save();
    // Screen shake is deliberately gentle: it should accent a hit, not blur it.
    const shakeAmount = Math.min(S.shake || 0, 20);
    const shakeX = shakeAmount > 0.1 && !S.paused ? rand(-shakeAmount, shakeAmount) * 0.32 : 0;
    const shakeY = shakeAmount > 0.1 && !S.paused ? rand(-shakeAmount, shakeAmount) * 0.24 : 0;
    // Directional kick: the camera is shoved along the hit vector, not just jittered.
    const kickX = S.shakeDirStrength * S.shakeDirX * 0.7;
    const kickY = S.shakeDirStrength * S.shakeDirY * 0.7;
    ctx.translate(view.w / 2 + shakeX + kickX, view.h / 2 + shakeY + kickY);
    const cineZoom = S.cine ? clamp(S.cine.zoom || 1, 0.55, 2.4) : 1;
    if (Math.abs(cineZoom - 1) > 0.001) ctx.scale(cineZoom, cineZoom);
    ctx.translate(-camera.x, -camera.y);

    if (S.mode === "horde") {
      if (red && !red.dead) drawShadow(red);
      if (red) drawTrail(red);
      drawHordeAura(t);
      drawProjectiles();
      drawHordeMobs();
      drawFighter(red, t);
      drawHordeAim(t);
      drawEchoes();
      drawSlashes();
      drawBolts();
      drawRings();
      drawParticles();
      drawFloaters();
    } else {
      drawMirrors(t);
      drawAimIndicators(t);
      if (red && !red.dead) drawShadow(red);
      if (blue && !blue.dead) drawShadow(blue);
      for (const ally of [...redAllies, ...blueAllies]) {
        if (ally && !ally.dead) drawShadow(ally);
      }
      for (const unit of summons) {
        if (unit && !unit.dead) drawShadow(unit);
      }
      drawResidues(t);
      drawEchoes();
      if (red) drawTrail(red);
      if (blue) drawTrail(blue);
      for (const fighter of [...redAllies, ...blueAllies]) {
        if (fighter && !fighter.dead) drawTrail(fighter);
      }
      for (const unit of summons) {
        if (unit && !unit.dead) drawTrail(unit);
      }
      drawProjectiles();
      drawBeams();
      drawFighter(red, t);
      drawFighter(blue, t);
      for (const ally of [...redAllies, ...blueAllies]) {
        if (!ally || ally.dead) continue;
        drawFighter(ally, t);
        drawAllyHud(ally);
      }
      for (const unit of summons) {
        if (!unit || unit.dead) continue;
        drawFighter(unit, t);
        drawSummonHud(unit);
      }

      // Impact frame: the world drops into shadow for a couple of frames so the
      // skill's own light is the only thing left on screen.
      if (S.impactFrame > 0) {
        const k = clamp(S.impactFrame, 0, 1);
        const pad = Math.max(view.w, view.h) * 1.4;
        ctx.save();
        ctx.fillStyle = `rgba(3, 5, 12, ${0.68 * k})`;
        ctx.fillRect(camera.x - pad, camera.y - pad, pad * 2, pad * 2);
        ctx.restore();
      }

      drawSlashes();
      drawBolts();
      drawSignatureFx(t);
      drawUltimateClash(t);
      drawRings();
      drawParticles();
      drawMemoSprite(t);
      drawStarArrows();
      drawFloaters();
      drawHollow(t);
      if (S.mode === "training") drawTrainingOverlay(t);
    }
    ctx.restore();

    // Atmosphere sits above the world but below the HUD.
    if (weatherFx) {
      const wv = { w: view.w, h: view.h };
      weatherFx.drawBack(ctx, wv, S.time);
      weatherFx.drawFront(ctx, wv, S.time);
    }

    if (S.acheron && S.acheron.active) drawAcheronCinematic(t);
    drawHollowOverlay(t);
    drawCyreneCosmos(t);

    drawDomainTugBar();

    if (S.impactLines > 0) {
      const power = Math.min(1, S.impactLines);
      const cx = view.w / 2;
      const cy = view.h / 2;
      const maxRadius = Math.hypot(view.w, view.h) * 0.56;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (let i = 0; i < 34; i += 1) {
        const angle = (i / 34) * TAU + Math.sin(t * 1.7 + i) * 0.025;
        const inner = maxRadius * (0.25 + ((i * 37) % 23) / 100);
        const outer = maxRadius * (0.78 + ((i * 53) % 18) / 100);
        const alpha = power * (i % 3 === 0 ? 0.34 : 0.16);
        ctx.strokeStyle = `rgba(${S.impactLinesRgb}, ${alpha})`;
        ctx.lineWidth = (i % 4 === 0 ? 2.4 : 1) * (1 + power);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        ctx.stroke();
      }
      const vignette = ctx.createRadialGradient(cx, cy, maxRadius * 0.16, cx, cy, maxRadius);
      vignette.addColorStop(0, `rgba(${S.impactLinesRgb}, 0)`);
      vignette.addColorStop(0.55, `rgba(${S.impactLinesRgb}, 0)`);
      vignette.addColorStop(0.88, `rgba(${S.impactLinesRgb}, ${0.12 * power})`);
      vignette.addColorStop(1, `rgba(${S.impactLinesRgb}, ${0.3 * power})`);
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, view.w, view.h);
      ctx.restore();
    }

    if (S.darkPulse > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(2, 0, 5, ${Math.min(0.52, S.darkPulse * 0.72)})`;
      ctx.fillRect(0, 0, view.w, view.h);
      ctx.restore();
    }

    if (S.screenFlash > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = `rgba(${S.screenFlashRgb}, ${Math.min(0.3, S.screenFlash * 1.1)})`;
      ctx.fillRect(0, 0, view.w, view.h);
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------------
     Loop and input
     ------------------------------------------------------------------------ */

  const FIXED_STEP = 1 / 60;
  let lastFrame = performance.now();
  let simAccumulator = 0;

  function frame(now) {
    // A single bad frame must never kill the render loop — otherwise the whole
    // match freezes with no way back. Update and render are guarded separately
    // so a simulation error still leaves a live, drawing page.
    try {
      updateFrame(now);
    } catch (error) {
      reportFrameError(error);
    }
    try {
      renderFrame(now);
    } catch (error) {
      reportFrameError(error);
    }
    requestAnimationFrame(frame);
  }

  let lastFrameError = "";
  function reportFrameError(error) {
    const message = String((error && error.stack) || error || "unknown error");
    if (message === lastFrameError) return;
    lastFrameError = message;
    try {
      console.error("[ball-arena] frame error:", message);
    } catch (_) {
      /* logging must never throw */
    }
  }

  function updateFrame(now) {
    const rawDt = clamp((now - lastFrame) / 1000, 0, 0.1);
    lastFrame = now;

    if (playerInput) playerInput.update();
    if (S.cine) updateCine(rawDt);
    if (S.showcase) updateShowcase(rawDt);
    // Presentation-only timers decay on wall-clock time so hitstop cannot
    // stretch an impact frame across the whole freeze. The per-frame step is
    // capped so a slow frame can never skip the flash entirely.
    if (S.impactFrameHold > 0) {
      S.impactFrameHold -= 1;
    } else if (S.impactFrame > 0) {
      S.impactFrame = Math.max(0, S.impactFrame - Math.min(0.45, rawDt * 16));
    }

    // Team cards hand over to a surviving fighter as soon as one falls.
    hudRefreshTimer -= rawDt;
    if (hudRefreshTimer <= 0) {
      hudRefreshTimer = 0.1;
      if (red) updateFighterHud(red);
      if (blue) updateFighterHud(blue);
    }

    if (aiDebugOn) {
      aiDebugTimer -= rawDt;
      if (aiDebugTimer <= 0) {
        aiDebugTimer = 0.12;
        renderAiDebug();
      }
    }

    if (!S.paused && !modalOpen) {
      if (S.saberCast) {
        S.time += rawDt;
        updateSaberCinematic(rawDt);
        updateEffects(rawDt);
        updateFighterTrails(rawDt);
      } else if (S.hitStop > 0) {
        // Anime-style hitstop: the frame holds, then releases in a hard snap.
        const ratio = S.hitStopPeak > 0 ? S.hitStop / S.hitStopPeak : 0;
        const rate = ratio > 0.5 ? 0.42 : 2.6;
        S.hitStop = Math.max(0, S.hitStop - rawDt * rate);
        if (S.hitStop <= 0) S.hitStopPeak = 0;
        simAccumulator = 0;
      } else if (S.phase === "result") {
        const dt = rawDt * S.speed;
        S.time += dt;
        updateResult(rawDt);
        updateEffects(dt);
        updateFighterTrails(dt);
      } else {
        const slowScale = S.slowmo > 0 ? S.slowmoScale : 1;
        simAccumulator = Math.min(
          simAccumulator + rawDt * S.speed * slowScale,
          FIXED_STEP * 8,
        );
        while (simAccumulator >= FIXED_STEP) {
          S.time += FIXED_STEP;
          if (S.phase === "countdown") {
            updateCountdown(FIXED_STEP);
          } else if (S.phase === "battle") {
            updateBattle(FIXED_STEP);
          }
          updateEffects(FIXED_STEP);
          updateFighterTrails(FIXED_STEP);
          simAccumulator -= FIXED_STEP;
        }
      }
    }
  }

  const WEATHER_KINDS = ["clear", "rain", "storm", "night", "sand"];

  /* Optional gameplay modules — every one of them is guarded so a module that
     fails to load (or throws) can never take the game down. */
  function initExtras() {
    try {
      if (!weatherFx && window.BallArenaWeather) {
        weatherFx = new window.BallArenaWeather({ seed: 20251213 });
        weatherFx.setKind("clear");
      }
    } catch (error) { weatherFx = null; }
  }

  function setRoundWeather(roundIndex) {
    if (!weatherFx) return;
    try { weatherFx.setKind(WEATHER_KINDS[Math.max(0, roundIndex - 1) % WEATHER_KINDS.length]); } catch (error) { /* cosmetic only */ }
  }

  function renderFrame(now) {
    if (vfx) vfx.setPaused(S.paused || modalOpen || (S.hitStop > 0 && !S.saberCast));
    render(S.time);
    if (vfx && vfx.enabled) {
      const impact = clamp((S.shake || 0) / 22 + (S.screenFlash || 0) * 0.7 + (S.hitStop || 0) * 1.8, 0, 1);
      // Fast movement blurs outward from the focus point; heavy impacts drain
      // the colour for a single beat and push the god rays forward.
      const blur = clamp(((S.shake || 0) - 7) / 30, 0, 1);
      const rays = clamp((S.screenFlash || 0) * 1.2 + ((S.shake || 0) - 10) / 34, 0, 1);
      const streak = clamp((S.screenFlash || 0) * 0.9, 0, 1);
      const speedLines = clamp(((S.shake || 0) - 11) / 26, 0, 1);
      const desat = clamp((S.hitStop || 0) * 3.2, 0, 0.7);
      vfx.render({
        time: S.time,
        impact,
        bloom: 0.58 + Math.min(0.3, (S.screenFlash || 0) * 1.4),
        radialBlur: blur * 0.55,
        rays,
        streak,
        speedLines,
        desat,
        camera,
        view,
        shake: S.shake || 0,
      });
    }
  }

  function openRulesModal() {
    if (modalOpen) return;
    modalOpen = true;
    lastFocus = document.activeElement;
    UI.rulesModal.hidden = false;
    document.body.classList.add("modal-open");
    window.setTimeout(() => UI.modalCloseBtn.focus(), 20);
  }

  function closeRulesModal() {
    if (UI.rulesModal.hidden) return;
    UI.rulesModal.hidden = true;
    modalOpen = false;
    document.body.classList.remove("modal-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  function closeActiveModal() {
    if (UI.teamModal && !UI.teamModal.hidden) {
      closeTeamModal();
    } else if (UI.tuneModal && !UI.tuneModal.hidden) {
      closeTuneModal();
    } else if (UI.selectModal && !UI.selectModal.hidden) {
      closeSelectModal();
    } else if (UI.rulesModal && !UI.rulesModal.hidden) {
      closeRulesModal();
    }
  }

  /* ------------------------------------------------------------------------
     Live stat tuning
     ------------------------------------------------------------------------ */

  function tuneRowMarkup(fighter, field) {
    const base = fighter.char.stats[field.key] ?? (field.key === "projectileSpeed" ? 450 : 0);
    const raw = Number.isFinite(fighter.tune?.[field.key]) ? fighter.tune[field.key] : base;
    const value = field.integer ? Math.round(raw) : Number(raw.toFixed(2));
    const display = field.integer ? String(value) : value.toFixed(2);
    return `
      <label class="tune-row">
        <span class="tune-row-label"><span>${field.label}</span><em>${field.unit}</em></span>
        <span class="tune-row-control">
          <input type="range" min="${field.min}" max="${field.max}" step="${field.step}" value="${display}" data-side="${fighter.team}" data-stat="${field.key}" aria-label="${field.label}滑杆">
          <input type="number" min="${field.min}" max="${field.max}" step="${field.step}" value="${display}" data-side="${fighter.team}" data-stat="${field.key}" aria-label="${field.label}数值">>
        </span>
      </label>
    `;
  }

  function renderTunePanel() {
    if (!UI.tuneGrid) return;
    const fighters = [red, blue].filter((fighter) => fighter && !fighter.isDummy);
    if (!fighters.length) {
      UI.tuneGrid.innerHTML = '<p class="tune-note">当前没有可调参的小球。</p>';
      return;
    }
    UI.tuneGrid.classList.toggle("tune-grid--single", fighters.length === 1);
    const cards = fighters.map((fighter) => {
      const character = fighter.char;
      const isMelee = character.style === "melee";
      const fields = TUNE_FIELDS.filter(
        (field) => (!field.meleeOnly || isMelee) && (!field.rangedOnly || !isMelee),
      );
      return `
        <section class="tune-character" style="--tune-accent:${character.palette.color};--tune-rgb:${character.palette.rgb};">
          <header class="tune-character-head">
            <span class="tune-orb" aria-hidden="true"></span>
            <div>
              <h3>${escapeHtml(character.name)}</h3>
              <small>${fighter.team === "red" ? "P1 · 我方" : "P2 · 对手"} · ${escapeHtml(character.role)}</small>
            </div>
          </header>
          <div class="tune-rows">${fields.map((field) => tuneRowMarkup(fighter, field)).join("")}</div>
        </section>
      `;
    }).join("");
    const notes = [
      '<p class="tune-note">生命上限拉到 9999 会进入无限血量：血条显示 ∞，受到攻击不会死亡。</p>',
    ];
    if (blue?.isDummy) {
      notes.push('<p class="tune-note">训练木桩拥有独立耐久，不参与属性调参。</p>');
    }
    UI.tuneGrid.innerHTML = cards + notes.join("");
  }

  function applyFighterTuning(fighter, fullHeal = false) {
    if (!fighter || fighter.isDummy) return;
    const tune = fighter.tune;
    if (!tune) return;
    const nextMaxHp = Math.max(1, Math.round(tune.maxHp));
    const wasInfinite = !!fighter.infiniteHp;
    const ratio = fighter.maxHp > 0 && Number.isFinite(fighter.hp)
      ? clamp(fighter.hp / fighter.maxHp, 0, 1)
      : 1;
    fighter.maxHp = nextMaxHp;
    fighter.infiniteHp = nextMaxHp >= INFINITE_HP_THRESHOLD;
    if (fighter.infiniteHp) {
      fighter.hp = Infinity;
    } else if (fullHeal || wasInfinite) {
      fighter.hp = nextMaxHp;
    } else if (!fighter.dead) {
      fighter.hp = clamp(Math.round(nextMaxHp * ratio), 1, nextMaxHp);
    }
    fighter.speed = Math.max(0, tune.speed) * view.scale;
    fighter.r = Math.max(4, tune.radius) * view.scale;
    constrainFighter(fighter);
    updateFighterHud(fighter);
    updateShieldHud(fighter);
  }

  function handleTuneInput(event) {
    const input = event.target.closest("input[data-stat]");
    if (!input) return;
    if (input.type === "number" && event.type === "input") return;
    const fighter = input.dataset.side === "red" ? red : blue;
    if (!fighter || fighter.isDummy) return;
    const field = TUNE_FIELDS.find((entry) => entry.key === input.dataset.stat);
    if (!field) return;
    let value = Number(input.value);
    if (!Number.isFinite(value)) return;
    value = clamp(value, field.min, field.max);
    if (field.integer) value = Math.round(value);
    else value = Number(value.toFixed(2));
    fighter.tune[field.key] = value;
    S.statTuning[fighter.charId] = { ...fighter.tune };

    const display = field.integer ? String(value) : value.toFixed(2);
    const paired = UI.tuneGrid.querySelectorAll(
      `input[data-side="${fighter.team}"][data-stat="${field.key}"]`,
    );
    paired.forEach((element) => {
      element.value = display;
    });
    applyFighterTuning(fighter);
  }

  function resetTunedFighters() {
    for (const fighter of [red, blue]) {
      if (!fighter || fighter.isDummy) continue;
      delete S.statTuning[fighter.charId];
      fighter.tune = { ...fighter.char.stats };
      applyFighterTuning(fighter, true);
    }
    renderTunePanel();
  }

  function openTuneModal() {
    if (modalOpen || !UI.tuneModal) return;
    modalOpen = true;
    lastFocus = document.activeElement;
    renderTunePanel();
    UI.tuneModal.hidden = false;
    document.body.classList.add("modal-open");
    window.setTimeout(() => UI.tuneCloseBtn.focus(), 20);
  }

  function closeTuneModal() {
    if (!UI.tuneModal || UI.tuneModal.hidden) return;
    UI.tuneModal.hidden = true;
    modalOpen = false;
    document.body.classList.remove("modal-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  /* ------------------------------------------------------------------------
     Background music: available in every line-up, training and all modes
     ------------------------------------------------------------------------ */

  const PLAYLIST = [
    { title: "雨爱", artist: "DJ Lee", src: "./music/DJ-Lee雨爱.mp3" },
    { title: "如果可以", artist: "DJ 情深", src: "./music/如果可以-DJ情深.mp3" },
  ];

  function currentBgmTrack() {
    return PLAYLIST[S.music.trackIndex] || PLAYLIST[0];
  }

  function initializePlaylist() {
    if (UI.bgmSelect) {
      UI.bgmSelect.innerHTML = PLAYLIST.map(
        (track, index) =>
          `<option value="${index}">${escapeHtml(track.title)} · ${escapeHtml(track.artist)}</option>`,
      ).join("");
      UI.bgmSelect.value = String(S.music.trackIndex || 0);
    }
    if (UI.bgm) {
      UI.bgm.loop = false;
      const track = currentBgmTrack();
      if (track && UI.bgm.getAttribute("src") !== track.src) {
        UI.bgm.src = track.src;
        UI.bgm.load();
      }
    }
  }

  function setBgmTrack(index, autoplay = true) {
    const count = PLAYLIST.length;
    if (!count) return;
    S.music.trackIndex = ((Number(index) || 0) % count + count) % count;
    S.music.failed = false;
    if (UI.bgmSelect) UI.bgmSelect.value = String(S.music.trackIndex);
    if (UI.bgm) {
      const wasPlaying = !UI.bgm.paused;
      const track = currentBgmTrack();
      UI.bgm.src = track.src;
      UI.bgm.load();
      if (autoplay && (wasPlaying || (!S.music.muted && !S.paused))) {
        const playResult = UI.bgm.play();
        if (playResult && typeof playResult.then === "function") {
          playResult
            .then(() => {
              S.music.blocked = false;
              S.music.unlocked = true;
              updateBgmButton(true);
            })
            .catch(() => {
              S.music.blocked = true;
              updateBgmButton(true);
            });
        }
      }
    }
    updateBgmButton(true);
  }

  function stepBgm(delta) {
    if (!PLAYLIST.length) return;
    setBgmTrack((S.music.trackIndex || 0) + delta, true);
  }

  function isBgmEligible() {
    return true;
  }

  function updateBgmButton(eligible) {
    if (!UI.bgmBtn || !UI.bgm) return;
    UI.bgmBtn.hidden = !eligible;
    const playing = eligible && !UI.bgm.paused && !UI.bgm.ended;
    UI.bgmBtn.classList.toggle("is-playing", playing);
    UI.bgmBtn.setAttribute("aria-pressed", String(playing));

    const trackTitle = currentBgmTrack()?.title || "雨爱";
    let trainingLabel = "音乐 开";
    if (!eligible) {
      UI.bgmLabel.textContent = trackTitle;
      trainingLabel = "音乐";
    } else if (S.music.failed) {
      UI.bgmLabel.textContent = `${trackTitle} 不可用`;
      trainingLabel = "音乐 不可用";
    } else if (S.music.muted) {
      UI.bgmLabel.textContent = `${trackTitle} 已静音`;
      trainingLabel = "音乐 已静音";
    } else if (S.music.blocked) {
      UI.bgmLabel.textContent = `点击播放${trackTitle}`;
      trainingLabel = "音乐 点击播放";
    } else if (S.paused) {
      UI.bgmLabel.textContent = `${trackTitle} 暂停`;
      trainingLabel = "音乐 暂停";
    } else if (playing) {
      UI.bgmLabel.textContent = `${trackTitle} 播放中`;
      trainingLabel = "音乐 播放中";
    } else {
      UI.bgmLabel.textContent = trackTitle;
      trainingLabel = "音乐 开";
    }

    if (UI.trainingMusicBtn) {
      UI.trainingMusicBtn.hidden = !S.training.active;
      UI.trainingMusicBtn.textContent = trainingLabel;
      UI.trainingMusicBtn.classList.toggle("is-active", playing);
      UI.trainingMusicBtn.setAttribute("aria-pressed", String(playing));
    }
  }

  function syncBgm() {
    if (!UI.bgm) return;
    const eligible = isBgmEligible();
    updateBgmButton(eligible);
    if (!eligible) {
      if (!UI.bgm.paused) UI.bgm.pause();
      UI.bgm.currentTime = 0;
      return;
    }
    if (S.paused || S.music.muted || S.music.failed) {
      if (!UI.bgm.paused) UI.bgm.pause();
      updateBgmButton(eligible);
      return;
    }
    if (!UI.bgm.paused) {
      updateBgmButton(eligible);
      return;
    }
    const playResult = UI.bgm.play();
    if (playResult && typeof playResult.then === "function") {
      playResult
        .then(() => {
          S.music.blocked = false;
          S.music.unlocked = true;
          updateBgmButton(eligible);
        })
        .catch(() => {
          S.music.blocked = true;
          updateBgmButton(eligible);
        });
    }
    updateBgmButton(eligible);
  }

  function unlockBgm(event) {
    if (sfx && sfx.enabled) sfx.unlock();
    if (
      event &&
      event.target &&
      event.target.closest &&
      event.target.closest("#bgmBtn, #trainingMusicBtn")
    ) {
      return;
    }
    if (!isBgmEligible() || S.music.muted || S.music.failed || S.paused) return;
    if (UI.bgm && UI.bgm.paused) syncBgm();
  }

  function toggleBgm() {
    if (!isBgmEligible() || !UI.bgm) return;
    if (S.music.failed) return;
    if (S.music.blocked && !S.music.muted) {
      S.music.blocked = false;
      syncBgm();
      return;
    }
    S.music.muted = !S.music.muted;
    if (S.music.muted && !UI.bgm.paused) UI.bgm.pause();
    syncBgm();
  }

  function bindUI() {
    UI.pauseBtn.addEventListener("click", togglePause);
    UI.restartBtn.addEventListener("click", manualRestart);
    UI.rematchBtn.addEventListener("click", startNextRound);
    UI.infoBtn.addEventListener("click", openRulesModal);
    UI.modalCloseBtn.addEventListener("click", closeRulesModal);
    UI.rulesModal.querySelector("[data-close-modal]").addEventListener("click", closeRulesModal);

    if (UI.tuneBtn) UI.tuneBtn.addEventListener("click", openTuneModal);
    if (UI.fxBtn) UI.fxBtn.addEventListener("click", togglePostFx);
    if (UI.sfxBtn) UI.sfxBtn.addEventListener("click", toggleSfx);
    if (UI.aiDebugBtn) UI.aiDebugBtn.addEventListener("click", toggleAiDebug);
    if (UI.aiDebugClose) UI.aiDebugClose.addEventListener("click", toggleAiDebug);
    if (UI.cameraBtn) UI.cameraBtn.addEventListener("click", cycleCameraMode);
    if (UI.teamModeSelect) {
      UI.teamModeSelect.addEventListener("change", () => {
        applyTeamMode(UI.teamModeSelect.value);
        UI.teamModeSelect.blur();
      });
    }
    if (UI.teamEditBtn) UI.teamEditBtn.addEventListener("click", openTeamModal);
    if (UI.teamCloseBtn) UI.teamCloseBtn.addEventListener("click", closeTeamModal);
    if (UI.teamCancelBtn) UI.teamCancelBtn.addEventListener("click", closeTeamModal);
    if (UI.teamApplyBtn) UI.teamApplyBtn.addEventListener("click", applyTeamDraft);
    if (UI.teamModal) {
      UI.teamModal.querySelector("[data-close-team]")?.addEventListener("click", closeTeamModal);
    }
    if (UI.teamRedSizeSelect) UI.teamRedSizeSelect.addEventListener("change", handleTeamSizeChange);
    if (UI.teamBlueSizeSelect) UI.teamBlueSizeSelect.addEventListener("change", handleTeamSizeChange);
    if (UI.teamRedSlots) UI.teamRedSlots.addEventListener("change", handleTeamSlotChange);
    if (UI.teamBlueSlots) UI.teamBlueSlots.addEventListener("change", handleTeamSlotChange);
    if (UI.expandBtn) UI.expandBtn.addEventListener("click", toggleExpanded);
    if (UI.textModeBtn) UI.textModeBtn.addEventListener("click", cycleTextMode);
    if (UI.trainingTextBtn) UI.trainingTextBtn.addEventListener("click", cycleTextMode);
    if (UI.tuneCloseBtn) UI.tuneCloseBtn.addEventListener("click", closeTuneModal);
    if (UI.tuneDoneBtn) UI.tuneDoneBtn.addEventListener("click", closeTuneModal);
    if (UI.tuneResetBtn) UI.tuneResetBtn.addEventListener("click", resetTunedFighters);
    if (UI.tuneModal) {
      UI.tuneModal.querySelector("[data-close-tune]").addEventListener("click", closeTuneModal);
    }
    if (UI.tuneGrid) {
      UI.tuneGrid.addEventListener("input", handleTuneInput);
      UI.tuneGrid.addEventListener("change", handleTuneInput);
    }
    if (UI.bgmBtn) UI.bgmBtn.addEventListener("click", toggleBgm);
    if (UI.bgmSelect) {
      UI.bgmSelect.addEventListener("change", () => {
        setBgmTrack(Number(UI.bgmSelect.value), true);
        UI.bgmSelect.blur();
      });
    }
    if (UI.bgmPrevBtn) UI.bgmPrevBtn.addEventListener("click", () => stepBgm(-1));
    if (UI.bgmNextBtn) UI.bgmNextBtn.addEventListener("click", () => stepBgm(1));
    if (UI.bgm) {
      UI.bgm.volume = 0.38;
      UI.bgm.loop = false;
      UI.bgm.addEventListener("ended", () => stepBgm(1));
      UI.bgm.addEventListener("error", () => {
        S.music.failed = true;
        syncBgm();
      });
      initializePlaylist();
    }

    if (UI.hordeBtn) {
      UI.hordeBtn.addEventListener("click", () => {
        if (S.horde.active) exitHorde();
        else enterHorde();
      });
    }
    if (UI.hordeExitBtn) UI.hordeExitBtn.addEventListener("click", exitHorde);
    if (UI.hordeRestartBtn) UI.hordeRestartBtn.addEventListener("click", restartHorde);
    if (UI.hordeCharacter) {
      UI.hordeCharacter.addEventListener("change", () => {
        const value = UI.hordeCharacter.value;
        if (!CHARACTERS[value]) return;
        S.horde.characterId = value;
        if (S.horde.active) {
          S.lineup.red = value;
          resetHordeRun();
          syncLineupPresentation();
          UI.redFaction.textContent = "P1 · 打杂";
          UI.blueFaction.textContent = "HORDE";
          updateFighterHud(red, true);
        }
        UI.hordeCharacter.blur();
      });
    }

    for (const button of UI.hordeMoveButtons || []) {
      const move = button.dataset.hordeMove;
      const press = (event) => {
        event.preventDefault();
        if (!S.horde.active || S.horde.over || S.paused) return;
        S.horde.keys.add(move);
      };
      const release = (event) => {
        event.preventDefault();
        S.horde.keys.delete(move);
      };
      button.addEventListener("pointerdown", press);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("pointerleave", release);
    }
    for (const button of UI.hordeSkillButtons || []) {
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        if (!S.horde.active || S.horde.over || S.paused) return;
        const skill = button.dataset.hordeSkill;
        if (skill === "basic") hordeBasic();
        else if (skill === "melee") hordeMelee();
        else if (skill === "tactical") hordeTactical();
        else if (skill === "ultimate") hordeUltimate();
        else if (skill === "domain") hordeDomain();
      });
    }

    if (UI.pveBtn) {
      UI.pveBtn.addEventListener("click", () => {
        if (S.mode === "pve") exitPve();
        else enterPve();
      });
    }
    if (UI.pvePlayerSelect) {
      UI.pvePlayerSelect.addEventListener("change", () => {
        changePveCharacter("red", UI.pvePlayerSelect.value);
        UI.pvePlayerSelect.blur();
      });
    }
    if (UI.pveOpponentSelect) {
      UI.pveOpponentSelect.addEventListener("change", () => {
        changePveCharacter("blue", UI.pveOpponentSelect.value);
        UI.pveOpponentSelect.blur();
      });
    }
    if (UI.pvePauseBtn) UI.pvePauseBtn.addEventListener("click", togglePause);
    if (UI.pveCameraBtn) UI.pveCameraBtn.addEventListener("click", cycleCameraMode);
    if (UI.pveMusicBtn) UI.pveMusicBtn.addEventListener("click", toggleBgm);
    if (UI.pveRestartBtn) UI.pveRestartBtn.addEventListener("click", restartPve);
    if (UI.pveExitBtn) UI.pveExitBtn.addEventListener("click", exitPve);
    for (const button of UI.pveSkillButtons) {
      button.addEventListener("click", () => castPveSkill(button.dataset.pveSkill));
    }
    for (const button of UI.pveMoveKeys) {
      const direction = button.dataset.pveMove;
      const press = (event) => {
        if (!S.pve.active || S.paused) return;
        event.preventDefault();
        S.pve.touchMove[direction] = true;
        button.classList.add("is-held");
        try {
          button.setPointerCapture(event.pointerId);
        } catch {
          // Pointer capture is a convenience.
        }
      };
      const release = () => {
        S.pve.touchMove[direction] = false;
        button.classList.remove("is-held");
      };
      button.addEventListener("pointerdown", press);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("pointerleave", release);
    }
    if (UI.trainingBtn) {
      UI.trainingBtn.addEventListener("click", () => {
        if (S.mode === "training") exitTraining();
        else enterTraining();
      });
    }
    if (UI.trainingExitBtn) UI.trainingExitBtn.addEventListener("click", exitTraining);
    if (UI.trainingPauseBtn) UI.trainingPauseBtn.addEventListener("click", togglePause);
    if (UI.trainingCameraBtn) UI.trainingCameraBtn.addEventListener("click", cycleCameraMode);
    if (UI.trainingExpandBtn) UI.trainingExpandBtn.addEventListener("click", toggleExpanded);
    if (UI.trainingMusicBtn) UI.trainingMusicBtn.addEventListener("click", toggleBgm);
    if (UI.trainingResetBtn) UI.trainingResetBtn.addEventListener("click", resetTrainingDummy);
    if (UI.showcaseBtn) {
      UI.showcaseBtn.addEventListener("click", () => {
        const characterId = (red && red.charId) || S.codexId || "blaze";
        enterShowcase(characterId);
        if (UI.showcaseExitBtn) UI.showcaseExitBtn.hidden = false;
      });
    }
    if (UI.showcaseExitBtn) {
      UI.showcaseExitBtn.addEventListener("click", () => {
        exitShowcase();
        UI.showcaseExitBtn.hidden = true;
      });
    }
    if (UI.trainingCharacter) {
      UI.trainingCharacter.addEventListener("change", () => {
        changeTrainingCharacter(UI.trainingCharacter.value);
        UI.trainingCharacter.blur();
      });
    }
    if (UI.trainingFreeCast) {
      UI.trainingFreeCast.addEventListener("change", () => {
        S.training.freeCast = UI.trainingFreeCast.checked;
        updateTrainingSkillPanel();
        setTrainingHint(
          S.training.freeCast ? "已开启无限咒力与无冷却" : "已关闭无限资源，技能开始消耗咒力与冷却",
          2,
        );
        UI.trainingFreeCast.blur();
      });
    }
    for (const button of UI.trainingSkillButtons) {
      button.addEventListener("click", () => castTrainingSkill(button.dataset.trainingSkill));
    }
    for (const button of UI.trainingMoveKeys) {
      const direction = button.dataset.move;
      const press = (event) => {
        if (!S.training.active || S.paused) return;
        event.preventDefault();
        S.training.touchMove[direction] = true;
        button.classList.add("is-held");
        try {
          button.setPointerCapture(event.pointerId);
        } catch {
          // Pointer capture is a convenience.
        }
      };
      const release = () => {
        S.training.touchMove[direction] = false;
        button.classList.remove("is-held");
      };
      button.addEventListener("pointerdown", press);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("pointerleave", release);
    }

    if (UI.gameCanvas) {
      UI.gameCanvas.addEventListener("pointermove", (event) => {
        if (S.horde.active) {
          setHordeAimFromPointer(event);
          return;
        }
        if (S.pve.active) {
          setPveAimFromPointer(event);
          return;
        }
        if (!S.training.active) return;
        setTrainingAimFromPointer(event);
      });
      UI.gameCanvas.addEventListener("pointerdown", (event) => {
        if (S.horde.active) {
          setHordeAimFromPointer(event);
          if (event.button !== 0 || S.paused || S.horde.over) return;
          event.preventDefault();
          hordeBasic();
          return;
        }
        if (S.pve.active) {
          setPveAimFromPointer(event);
          if (event.button !== 0 || S.paused) return;
          event.preventDefault();
          pveBasicAttack();
          return;
        }
        if (!S.training.active) return;
        setTrainingAimFromPointer(event);
        if (event.button !== 0 || S.paused) return;
        event.preventDefault();
        trainingBasicAttack();
      });
    }

    UI.redSwitchBtn.addEventListener("click", () => openSelectModal("red"));
    UI.blueSwitchBtn.addEventListener("click", () => openSelectModal("blue"));
    UI.selectCloseBtn.addEventListener("click", closeSelectModal);
    UI.selectModal.querySelector("[data-close-select]").addEventListener("click", closeSelectModal);
    UI.selectCodexLink.addEventListener("click", () => {
      closeSelectModal();
    });

    for (const button of UI.selectSideButtons) {
      button.addEventListener("click", () => {
        S.selectSide = button.dataset.selectSide;
        renderSelectGrid();
      });
    }

    UI.selectGrid.addEventListener("click", (event) => {
      const option = event.target.closest("[data-select-id]");
      if (!option) return;
      selectFighter(S.selectSide, option.dataset.selectId);
    });

    UI.codexRoster.addEventListener("click", (event) => {
      const entry = event.target.closest("[data-codex-id]");
      if (!entry) return;
      S.codexId = entry.dataset.codexId;
      renderCodexRoster();
      renderCodexDetail();
    });

    UI.codexDetail.addEventListener("click", (event) => {
      const button = event.target.closest("[data-assign-side]");
      if (!button) return;
      selectFighter(button.dataset.assignSide, S.codexId);
    });

    for (const button of UI.speedButtons) {
      button.addEventListener("click", () => setSpeed(Number(button.dataset.speed)));
    }

    // Capture-phase guard: while a play mode is active the browser must never
    // scroll, move focus, or activate a focused button on our keys. This runs
    // before the game handlers and also covers key-repeat events, which the
    // action handlers deliberately ignore.
    window.addEventListener(
      "keydown",
      (event) => {
        if (!isPlayMode()) return;
        // Leave browser and OS shortcuts alone.
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (!GAME_KEY_CODES.has(event.code)) return;
        event.preventDefault();
        // A focused control would otherwise swallow movement and act on Space.
        const active = document.activeElement;
        if (
          active &&
          active !== document.body &&
          (active.tagName === "INPUT" ||
            active.tagName === "SELECT" ||
            active.tagName === "TEXTAREA" ||
            active.tagName === "BUTTON" ||
            active.isContentEditable)
        ) {
          active.blur();
        }
      },
      { capture: true },
    );

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (modalOpen) {
          event.preventDefault();
          closeActiveModal();
        } else if (S.paused) {
          togglePause();
        } else if (S.mode === "pve") {
          event.preventDefault();
          exitPve();
        } else if (S.mode === "training") {
          event.preventDefault();
          exitTraining();
        } else if (S.mode === "horde") {
          event.preventDefault();
          exitHorde();
        }
        return;
      }

      if (modalOpen || event.repeat) return;
      if (S.mode === "horde" && handleHordeKey(event)) return;
      if (S.mode === "pve" && handlePveKey(event)) return;
      if (S.mode === "training" && handleTrainingKey(event)) return;
      const activeTag = event.target?.tagName;
      if (activeTag === "INPUT" || activeTag === "SELECT" || activeTag === "TEXTAREA") return;

      if (event.key === "c" || event.key === "C") {
        event.preventDefault();
        cycleCameraMode();
        return;
      }
      if (event.key === "e" || event.key === "E") {
        event.preventDefault();
        toggleExpanded();
        return;
      }
      if (event.key === "t" || event.key === "T") {
        event.preventDefault();
        cycleTextMode();
        return;
      }

      if (event.code === "Space") {
        event.preventDefault();
        if (document.activeElement && document.activeElement !== document.body) {
          document.activeElement.blur();
        }
        togglePause();
      } else if (event.key === "r" || event.key === "R") {
        // R restarts the match in auto battle, but during PvE it must not wipe
        // the player's run by accident.
        if (S.mode === "pve" && S.pve.active) return;
        if (S.horde.active) restartHorde();
        else manualRestart();
      } else if (event.key === "1" || event.key === "2" || event.key === "3") {
        setSpeed(Number(event.key));
      }
    });

    window.addEventListener("keyup", releasePveMove);
    window.addEventListener("keyup", releaseTrainingMove);
    window.addEventListener("keyup", releaseHordeMove);
    window.addEventListener("blur", clearPveMovement);
    window.addEventListener("blur", clearTrainingMovement);
    window.addEventListener("blur", clearHordeMovement);
    window.addEventListener("pointerdown", unlockBgm, { passive: true });
    window.addEventListener("keydown", unlockBgm);
  }

  function updateFxButton() {
    if (!UI.fxBtn || !UI.fxLabel) return;
    if (!vfx || !vfx.ok) {
      UI.fxBtn.hidden = true;
      return;
    }
    UI.fxBtn.hidden = false;
    const enabled = !!vfx.enabled;
    UI.fxBtn.classList.toggle("is-active", enabled);
    UI.fxBtn.setAttribute("aria-pressed", String(enabled));
    UI.fxLabel.textContent = enabled ? "特效 高" : "特效 关";
  }

  function setPostFxEnabled(enabled, persist = true) {
    if (!vfx || !vfx.ok) {
      updateFxButton();
      return;
    }
    vfx.setEnabled(enabled);
    if (persist) {
      settings.set("postFX", !!enabled);
      try {
        localStorage.setItem("ballArenaPostFX", enabled ? "on" : "off");
      } catch (_) {
        // Ignore storage restrictions.
      }
    }
    updateFxButton();
  }

  /* ------------------------------------------------------------------
     D3 — AI decision panel. Shows every fighter's current intent, the scores
     behind it, the marked target and the opening window, so AI behaviour can
     be inspected instead of guessed at.
     ------------------------------------------------------------------ */
  function renderAiDebug() {
    if (!UI.aiDebugBody) return;
    const groups = [
      { team: "red", units: [red, ...redAllies] },
      { team: "blue", units: [blue, ...blueAllies] },
    ];
    const parts = [];
    for (const group of groups) {
      const focus = teamFocusTarget(group.team);
      parts.push(
        `<div class="ai-debug__focus">集火目标：${focus && focus.char ? escapeHtml(focus.char.name) : "—"}</div>`,
      );
      for (const unit of group.units) {
        if (!unit || unit.dead) continue;
        const dbg = unit.aiDebug;
        const name = unit.char ? escapeHtml(unit.char.name) : "?";
        const roster = Object.entries((dbg && dbg.scores) || {})
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(
            ([key, value]) =>
              `<div class="ai-debug__line"><span class="${dbg && key === dbg.intent ? "ai-debug__intent" : ""}">${key}</span><span>${value}</span></div>`,
          )
          .join("");
        parts.push(
          `<div class="ai-debug__row">
            <div class="ai-debug__line"><span class="ai-debug__name">${name}</span><span class="ai-debug__tag ai-debug__tag--${group.team}">${group.team === "red" ? "红" : "蓝"}${unit.isAlly ? "·副" : ""}</span></div>
            <div class="ai-debug__line"><span>意图</span><span class="ai-debug__intent">${dbg ? escapeHtml(dbg.intent) : "—"}</span></div>
            <div class="ai-debug__line"><span>目标</span><span>${dbg ? escapeHtml(dbg.target) : "—"}</span></div>
            <div class="ai-debug__line ai-debug__muted"><span>HP ${Math.round(unit.hp)}/${unit.maxHp}</span><span>破绽 ${dbg ? dbg.opening.toFixed(2) : "0"}</span></div>
            ${roster}
          </div>`,
        );
      }
    }
    UI.aiDebugBody.innerHTML = parts.join("");
  }

  function toggleAiDebug() {
    aiDebugOn = !aiDebugOn;
    if (UI.aiDebugPanel) UI.aiDebugPanel.hidden = !aiDebugOn;
    if (UI.aiDebugLabel) UI.aiDebugLabel.textContent = aiDebugOn ? "AI 调试 开" : "AI 调试";
    if (UI.aiDebugBtn) UI.aiDebugBtn.classList.toggle("is-active", aiDebugOn);
    if (aiDebugOn) {
      aiDebugTimer = 0;
      renderAiDebug();
    }
  }

  function togglePostFx() {    if (!vfx || !vfx.ok) return;
    setPostFxEnabled(!vfx.enabled);
  }

  function updateSfxButton() {
    if (!UI.sfxBtn || !UI.sfxLabel) return;
    if (!sfx) {
      UI.sfxBtn.hidden = true;
      return;
    }
    UI.sfxBtn.hidden = false;
    UI.sfxBtn.classList.toggle("is-active", !!sfx.enabled);
    UI.sfxBtn.setAttribute("aria-pressed", String(!!sfx.enabled));
    UI.sfxLabel.textContent = !sfx.enabled ? "音效 关" : sfx.unlocked ? "音效 开" : "音效 点击";
  }

  function setSfxEnabled(enabled, persist = true) {
    if (!sfx) return;
    sfx.setEnabled(enabled);
    if (persist) {
      settings.set("sfx", !!enabled);
      try {
        localStorage.setItem("ballArenaSFX", enabled ? "on" : "off");
      } catch (_) {
        // Ignore storage restrictions.
      }
    }
    updateSfxButton();
  }

  function toggleSfx() {
    if (!sfx) return;
    if (!sfx.buttonArmed) {
      sfx.buttonArmed = true;
      sfx.unlock();
      updateSfxButton();
      return;
    }
    setSfxEnabled(!sfx.enabled);
  }

  function abilityForChant(event) {
    const words = (event.words || []).join("");
    if (event.tag === "领域咏唱") return "domain.open";
    if (event.tag === "终结咏唱") return event.caster?.charId === "archer" ? "archer.caladbolg" : "cyrene.ultimate";
    if (event.tag === "结界") return "cyrene.field";
    if (event.tag === "投影") return "archer.hound";
    if (event.tag === "虚式") return "gojo.purple";
    if (words.includes("苍") && words.includes("赫")) return "gojo.fusion";
    if (words.includes("赫")) return "gojo.he";
    if (words.includes("解")) return "sukuna.dismantle";
    if (words.includes("竈") || words.includes("開")) return "sukuna.fire";
    if (words.includes("偏光") || words.includes("表里")) return "gojo.purple";
    if (words.includes("剑制")) return "domain.open";
    if (words.includes("猎犬")) return "archer.hound";
    if (words.includes("乐土")) return "cyrene.field";
    if (words.includes("誓约") || words.includes("诗的")) return "cyrene.ultimate";
    return null;
  }

  function bindSfxEvents() {
    if (!sfx) return;
    bus.on("combat:hit", (event) => {
      const kind = event.kind === "ultimate" ? "hit" : event.kind;
      sfx.hit(kind, (Number(event.amount) || 0) / 55);
    });
    bus.on("combat:swing", () => sfx.slash());
    bus.on("ability:chant", (event) => {
      const ability = abilityForChant(event);
      if (ability) {
        sfx.cueAbility(ability, event.caster);
        return;
      }
      sfx.skill("chant", Math.min(1.2, Number(event.duration) || 0.9), 180);
    });
    bus.on("ability:cast", (event) => {
      if (sfx.wasCued(event.ability)) return;
      if (event.ability === "saber.charge") {
        sfx.playVoice("voiceSaberExcalibur");
        sfx.skill("saberCharge", 0.95, 300);
        return;
      }
      if (event.ability === "saber.excalibur") {
        sfx.beam();
        return;
      }
      if (event.ability === "acheron.ultimate") {
        sfx.ultimate();
        return;
      }
      if (event.ability === "saber.tactical") {
        sfx.slash();
        return;
      }
      sfx.cueAbility(event.ability, event.caster);
    });
  }

  function initSfx() {
    if (!window.BallArenaSFX || !(window.AudioContext || window.webkitAudioContext)) {
      if (UI.sfxBtn) UI.sfxBtn.hidden = true;
      return;
    }
    sfx = new window.BallArenaSFX();
    sfx.initHowls();
    let saved = settings.get("sfx", null);
    if (saved === null) {
      try {
        saved = localStorage.getItem("ballArenaSFX") === "off" ? false : null;
      } catch (_) {
        saved = null;
      }
    }
    sfx.enabled = saved !== false;
    bindSfxEvents();
    bus.on("audio:unlocked", updateSfxButton);
    updateSfxButton();
  }

  function initVfx() {
    if (!UI.gameCanvas || !UI.fxCanvas || !window.BallArenaVfxDirector) {
      if (UI.fxBtn) UI.fxBtn.hidden = true;
      return;
    }
    vfx = new window.BallArenaVfxDirector({
      gameCanvas: UI.gameCanvas,
      fxCanvas: UI.fxCanvas,
      particleCanvas: UI.particleCanvas,
      pixiCanvas: UI.pixiCanvas,
    });
    if (!vfx.init()) {
      vfx = null;
      updateFxButton();
      return;
    }
    let saved = settings.get("postFX", null);
    if (saved === null) {
      try {
        saved = localStorage.getItem("ballArenaPostFX") === "off" ? false : null;
      } catch (_) {
        saved = null;
      }
    }
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const enabled = saved === false ? false : saved === true ? true : !reduced;
    setPostFxEnabled(enabled, false);
  }

  function init() {
    bindUI();
    applyTextMode();
    if (UI.trainingCharacter) {
      UI.trainingCharacter.innerHTML = TRAINING_ORDER.map((id) => {
        const character = getCharacter(id);
        return `<option value="${character.id}">${escapeHtml(character.name)} · ${character.en}</option>`;
      }).join("");
    }
    if (UI.trainingFreeCast) UI.trainingFreeCast.checked = S.training.freeCast;
    populateHordeCharacters();
    if (UI.hordeCharacter) UI.hordeCharacter.value = S.horde.characterId;
    resize();
    initExtras();
    setSpeed(1);
    syncLineupPresentation();
    renderCodexRoster();
    renderCodexDetail();
    initInput();
    beginRound(1);
    initVfx();
    initSfx();
    lastFrame = performance.now();
    requestAnimationFrame(frame);
  }


  /* ------------------------------------------------------------------
     D4 — headless benchmark. Steps the real simulation without rendering so
     balance is measured instead of guessed.
       BallArenaBench.matrix1v1({ rounds: 4 })
       BallArenaBench.matrixTeams({ teams: [[...], ...], rounds: 3 })
     ------------------------------------------------------------------ */
  const benchProbe = { active: false, hits: 0, dmg: {}, casts: {} };

  bus.on("combat:hit", (event) => {
    if (!benchProbe.active || !event) return;
    benchProbe.hits += 1;
    const id = event.source && event.source.charId;
    if (id) benchProbe.dmg[id] = (benchProbe.dmg[id] || 0) + (Number(event.amount) || 0);
  });
  bus.on("ability:cast", (event) => {
    if (!benchProbe.active || !event) return;
    const key = event.ability || "?";
    benchProbe.casts[key] = (benchProbe.casts[key] || 0) + 1;
  });

  function benchStep(dt) {
    S.time += dt;
    if (S.saberCast) {
      updateSaberCinematic(dt);
    } else if (S.phase === "battle") {
      updateBattle(dt);
    } else if (S.phase === "countdown") {
      updateCountdown(dt);
    }
    updateEffects(dt);
    updateFighterTrails(dt);
  }

  function benchPrepare() {
    S.training.active = false;
    S.pve.active = false;
    S.horde.active = false;
    S.showcase = null;
    S.cine = null;
    S.saberCast = null;
    S.mode = "battle";
  }

  function benchMatch(redIds, blueIds, maxTime) {
    benchPrepare();
    S.lineups = { red: redIds, blue: blueIds };
    benchProbe.active = true;
    benchProbe.hits = 0;
    benchProbe.dmg = {};
    benchProbe.casts = {};
    beginRound(1);
    startBattle();
    const limit = Math.round((maxTime || 80) * 60);
    let guard = 0;
    while (S.phase === "battle" && guard < limit) {
      benchStep(FIXED_STEP);
      guard += 1;
    }
    benchProbe.active = false;
    const timedOut = S.phase === "battle";
    const winner = timedOut ? "timeout" : S.winner || "draw";
    return {
      winner,
      seconds: Math.round(S.elapsed * 10) / 10,
      hits: benchProbe.hits,
      dmg: { ...benchProbe.dmg },
      casts: { ...benchProbe.casts },
    };
  }

  function benchAccumulate(rows, key, result) {
    let row = rows[key];
    if (!row) {
      row = rows[key] = { wins: 0, losses: 0, timeouts: 0, seconds: 0, hits: 0, casts: {}, dmg: {} };
    }
    if (result.winner === "red") row.wins += 1;
    else if (result.winner === "blue") row.losses += 1;
    else if (result.winner === "timeout") row.timeouts += 1;
    row.seconds += result.seconds;
    row.hits += result.hits;
    for (const [k, v] of Object.entries(result.casts)) row.casts[k] = (row.casts[k] || 0) + v;
    for (const [k, v] of Object.entries(result.dmg)) row.dmg[k] = (row.dmg[k] || 0) + v;
    return row;
  }

  function benchMatrix1v1(options = {}) {
    const chars = options.characters || ["blaze", "frost", "archer", "volt", "umbra", "cyrene"];
    const rounds = Math.max(1, options.rounds || 4);
    const maxTime = options.maxTime || 80;
    if (options.seed != null) rng.reseed(options.seed);
    const saved = {
      mode: S.mode,
      lineups: S.lineups ? { red: [...S.lineups.red], blue: [...S.lineups.blue] } : null,
      training: S.training.active,
      pve: S.pve.active,
      horde: S.horde.active,
    };
    const table = {};
    for (const a of chars) {
      for (const b of chars) {
        if (a === b) continue;
        let wins = 0;
        let losses = 0;
        let timeouts = 0;
        let seconds = 0;
        let hits = 0;
        const casts = {};
        const dmg = {};
        for (let r = 0; r < rounds; r += 1) {
          const res = benchMatch([a], [b], maxTime);
          if (res.winner === "red") wins += 1;
          else if (res.winner === "blue") losses += 1;
          else timeouts += 1;
          seconds += res.seconds;
          hits += res.hits;
          for (const [k, v] of Object.entries(res.casts)) casts[k] = (casts[k] || 0) + v;
          for (const [k, v] of Object.entries(res.dmg)) dmg[k] = (dmg[k] || 0) + v;
        }
        table[`${a}>${b}`] = {
          a,
          b,
          rounds,
          wins,
          losses,
          timeouts,
          avgSeconds: +(seconds / rounds).toFixed(1),
          avgHits: +(hits / rounds).toFixed(1),
          casts,
          dmg,
        };
      }
    }
    S.lineups = saved.lineups;
    S.mode = saved.mode;
    S.training.active = saved.training;
    S.pve.active = saved.pve;
    S.horde.active = saved.horde;
    beginRound(1);
    return table;
  }

  function benchMatrixTeams(options = {}) {
    const teams = options.teams || [
      ["blaze", "frost", "archer"],
      ["volt", "umbra", "cyrene"],
      ["blaze", "volt", "umbra"],
      ["frost", "archer", "cyrene"],
      ["blaze", "archer", "cyrene"],
      ["frost", "volt", "umbra"],
    ];
    const rounds = Math.max(1, options.rounds || 3);
    const maxTime = options.maxTime || 90;
    if (options.seed != null) rng.reseed(options.seed);
    const saved = {
      mode: S.mode,
      lineups: S.lineups ? { red: [...S.lineups.red], blue: [...S.lineups.blue] } : null,
      training: S.training.active,
      pve: S.pve.active,
      horde: S.horde.active,
    };
    const table = {};
    for (let i = 0; i < teams.length; i += 1) {
      for (let j = i + 1; j < teams.length; j += 1) {
        let wins = 0;
        let losses = 0;
        let timeouts = 0;
        let seconds = 0;
        let hits = 0;
        const casts = {};
        const dmg = {};
        for (let r = 0; r < rounds; r += 1) {
          const res = benchMatch([...teams[i]], [...teams[j]], maxTime);
          if (res.winner === "red") wins += 1;
          else if (res.winner === "blue") losses += 1;
          else timeouts += 1;
          seconds += res.seconds;
          hits += res.hits;
          for (const [k, v] of Object.entries(res.casts)) casts[k] = (casts[k] || 0) + v;
          for (const [k, v] of Object.entries(res.dmg)) dmg[k] = (dmg[k] || 0) + v;
        }
        table[`${teams[i].join("+")}>${teams[j].join("+")}`] = {
          teamA: teams[i],
          teamB: teams[j],
          rounds,
          wins,
          losses,
          timeouts,
          avgSeconds: +(seconds / rounds).toFixed(1),
          avgHits: +(hits / rounds).toFixed(1),
          casts,
          dmg,
        };
      }
    }
    S.lineups = saved.lineups;
    S.mode = saved.mode;
    S.training.active = saved.training;
    S.pve.active = saved.pve;
    S.horde.active = saved.horde;
    beginRound(1);
    return table;
  }

  window.BallArenaBench = {
    match: benchMatch,
    matrix1v1: benchMatrix1v1,
    matrixTeams: benchMatrixTeams,
    setTuning: (patch) => {
      if (!patch) return { ...aiTuning };
      for (const key of ["inertia", "opening", "focus"]) {
        if (patch[key] != null) aiTuning[key] = !!patch[key];
      }
      return { ...aiTuning };
    },
    tuning: () => ({ ...aiTuning }),
    state: () => ({ mode: S.mode, phase: S.phase, round: S.round, elapsed: S.elapsed }),
  };

  init();
})();
