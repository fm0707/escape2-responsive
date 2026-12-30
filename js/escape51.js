const canvas = document.getElementById("gameCanvas");
const bgm = document.getElementById("bgm");
const bgmToggle = document.getElementById("bgm-toggle");
let playStartedAt = Date.now();
let hintCount = 0;

// --- Analytics helper ---
const ANA = {
  send(ev, params = {}) {
    try {
      gtag("event", ev, params);
    } catch (e) { }
  },
  sid: Math.random().toString(36).slice(2),
  sent: new Set(),
  reset() {
    this.sid = Math.random().toString(36).slice(2);
    this.sent.clear();
  },
  baseParams() {
    return {
      elapsed_sec: Math.round((Date.now() - playStartedAt) / 1000),
      hints: hintCount,
      save_version: SAVE_VERSION,
      room: gameState.currentRoom || null,
      sid: this.sid,
    };
  },
  once(ev, key = "", params = {}) {
    const k = `${ev}:${key}`;
    if (this.sent.has(k)) return;
    this.sent.add(k);
    this.send(ev, { ...this.baseParams(), ...params });
  },
};

function markProgress(step, extra = {}) { ANA.once("progress", step, { step, ...extra }); }

document.querySelector('a[href="escape51_hint.html"]')?.addEventListener("click", () => {
  hintCount++;
  ANA.send("open_hint", { count: hintCount });
});

const DEV_MODE = new URLSearchParams(location.search).has("dev");
let uiLang = "jp";
const USE_LOCAL_ASSETS = location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname) || location.search.includes("localimg=1");
const BASE_COMMON = USE_LOCAL_ASSETS ? "images" : "https://pub-40dbb77d211c4285aa9d00400f68651b.r2.dev/images";

const I51 = (file) => `${BASE_COMMON}/51/${file}`;

const BGM_BASE = USE_LOCAL_ASSETS
  ? "sounds/51"
  : "https://pub-40dbb77d211c4285aa9d00400f68651b.r2.dev/sounds/51";
const DEFAULT_BGM = `${BGM_BASE}/kaizokusen_dangeon.mp3`;
const END_BGM = `${BGM_BASE}/the_mastersingers_of_nuremberg.mp3`;
const TRUE_END_BGM = `${BGM_BASE}/Grieg_Morning_Mood_Op46.mp3`;

const IMAGES = {
  rooms: {
    fl1BookShelf: [I51("fl_1_bookshelf.webp"), I51("fl_1_bookshelf2.webp")],
    fl1Powerroom: I51("fl_1_powerroom.webp"),
    fl1Radder: I51("fl_1_ladder.webp"),
    fl1Storage: I51("fl_1_storage.webp"),
    fl1Desk: I51("fl_1_desk.webp"),
    fl2Ladder: I51("fl_2_ladder.webp"),
    fl2Mid: I51("fl_2_mid.webp"),
    fl2Stairs: I51("fl_2_stairs.webp"),
    fl3Kitchen: I51("fl_3_kitchen.webp"),
    fl3Table: I51("fl_3_table.webp"),
    fl3Bedroom: I51("fl_3_bedroom.webp"),
    fl3BedroomDoor: I51("fl_3_bedroom_door.webp"),
    fl3BoardGame: I51("fl_3_board_game.webp"),
    fl3Playroom: I51("fl_3_playroom.webp"),
    fl3Harp: I51("fl_3_harp.webp"),
    fl3Shelf: I51("fl_3_shelf.webp"),
    end: I51("end.webp"),
    trueEnd: I51("true_end.webp"),
  },
  items: {
    arrowRight: `${BASE_COMMON}/common/arrow_right.png`,
    redBack: `${BASE_COMMON}/common/red_back.png`,
    greenBack: `${BASE_COMMON}/common/green_back.png`,
    sheep: I51("sheep.webp"),
    sheepOpen: I51("sheep_open.webp"),
    bear: I51("bear.webp"),
    bearEating: I51("bear_eating.webp"),
    bearDancing: I51("bear_dancing.webp"),
    boxStorageLeftClose: I51("box_storage_left_close.webp"),
    boxStorageRightClose: I51("box_storage_right_close.webp"),
    boxStorageLeftOpen: I51("box_storage_left_open.webp"),
    boxStorageRightOpen: I51("box_storage_right_open.webp"),
    boxDeskClose: I51("box_desk_close.webp"),
    boxDeskOpen: I51("box_desk_open.webp"),
    hammer: I51("hammer.webp"),
    ringNoStone: I51("ring_no_stone.webp"),
    stoneRed: I51("stone_red.webp"),
    ringWithStone: I51("ring_with_stone.webp"),
    breadSchedule: I51("bread_schedule.webp"),
    piece: I51("piece.webp"),
    keyShip: I51("key_ship.webp"),
    harb: I51("harb.webp"),
    crystal: I51("crystal.webp"),
    beer: I51("beer.webp"),
    panCircle: I51("pan_circle.webp"),
    panKnit: I51("pan_knit.webp"),
    panLong: I51("pan_long.webp"),
    wara: I51("wara.webp"),
    waraBurnt: I51("wara_burnt.webp"),
    keyBoxRight: I51("key_box_right.webp"),
    keyBookshelf: I51("key_bookshelf.webp"),
    nail: I51("nail.webp"),
    kurumi: I51("kurumi.webp"),
    kurumiCracked: I51("kurumi_cracked.webp"),
    wood: I51("wood.webp"),
    ladderFixed: I51("ladder_fixed.webp"),
    snakeGreen: I51("snake_green.webp"),
    snakeGreen2: I51("snake_green2.webp"),
    snakePink: I51("snake_pink.webp"),
    snakePink2: I51("snake_pink2.webp"),
    snakeBlue: I51("snake_blue.webp"),
    snakeBlue2: I51("snake_blue2.webp"),
    boxHorseClosed: I51("box_horse_closed.webp"),
    boxHorseOpen: I51("box_horse_opened.webp"),
    carrot: I51("carrot.webp"),
    horse: I51("horse.webp"),
    horseEat: I51("horse_eat.webp"),
    seal: I51("seal.webp"),
    sealDisp: I51("seal_disp.webp"),
    lampOff: I51("lamp_off.webp"),
    lampOn: I51("lamp_on.webp"),
    statue: I51("statue.webp"),
    statueAfter: I51("statue_after.webp"),

  },
  itemNames: {
    hammer: "ハンマー",
    ringNoStone: "石のない指輪",
    stoneRed: "赤い石",
    ringWithStone: "赤い石の指輪",
    breadSchedule: "パンの予定表",
    piece: "王妃の駒",
    keyShip: "船の鍵",
    harb: "ハーブ",
    crystal: "クリスタル",
    beer: "ビール",
    panCircle: "丸パン",
    panKnit: "編みパン",
    panLong: "長いパン",
    kurumiCracked: "割れたクルミ",
    keyBoxRight: "カギ",
    keyBookshelf: "本棚の鍵",
    nail: "釘",
    wood: "木材",
    carrot: "ニンジン",
    seal: "凹凸がある円筒形の印章",
    lampOff: "ランプ",
    lampOn: "ランプ（点灯）",
  },
  modals: {
    circle: I51("circle.webp"),
    rule: I51("modal_rule.webp"),
    getPieces: I51("modal_get_pieces.webp"),
    boxPlayroomOpen: I51("modal_box_playroom_open.webp"),
    bearEating: I51("modal_bear_eating.webp"),
    bearDancingRight: I51("modal_bear_dancing_right.webp"),
    bearDancingLeft: I51("modal_bear_dancing_left.webp"),
    bearDanceFinished: I51("modal_bear_dance_finished.webp"),
    meriponRing: I51("modal_meripon_ring.webp"),
    meriponHarb: I51("modal_meripon_harb.webp"),
    meriponHarb2: I51("modal_meripon_harb2.webp"),
    meriponCrystal: I51("modal_meripon_crystal.webp"),
    getHammer: I51("modal_get_hammer.webp"),
    getKeyBookshelf: I51("modal_get_key_bookshelf.webp"),
    getNail: I51("modal_get_nail.webp"),
    getCarrot: I51("modal_get_carrot.webp"),
    controlPanel: I51("modal_control_panel.webp"),
    crackKurumi: I51("modal_crack_kurumi.webp"),
    mouseEat: I51("modal_mouse_eat.webp"),
    mouseBeam: I51("modal_mouse_beam.webp"),
    totem: I51("modal_totem.webp"),
    totem2: I51("modal_totem2.webp"),
    books: I51("modal_books.webp"),
    iconBear: I51("icon_bear.webp"),
    iconLion: I51("icon_lion.webp"),
    iconRabbit: I51("icon_rabbit.webp"),
    iconMonkey: I51("icon_monkey.webp"),
    iconBearFairy: I51("icon_bear_fairy.webp"),
    iconHorse: I51("icon_horse.webp"),
    iconEagle: I51("icon_eagle.webp"),
    iconMouse: I51("icon_mouse.webp"),
    iconFrog: I51("icon_frog.webp"),
    iconbeaver: I51("icon_beaver.webp"),
    crayBefore: I51("modal_cray_before.webp"),
    crayAfter: I51("modal_cray_after.webp"),
    sealNoString: I51("seal_nostring.webp"),
    statue: I51("statue.webp"),
    statueHammer: I51("modal_statue_hammer.webp"),
    badend: I51("badend.webp"),
    underBed: I51("modal_under_bed.webp"),
    underBedLighten: I51("modal_under_bed_lighten.webp"),
    underRag: I51("modal_under_rag.webp"),
    paperInBasket: I51("modal_paper_in_basket.webp"),
    journal: I51("modal_journal.webp"),
    plate: I51("modal_plate.webp"),
    broom: I51("modal_broom.webp"),
    statueHammer: I51("modal_statue_hammer.webp"),
    statueRingNoStone: I51("modal_statue_ring_no_stone.webp"),
    statueRingWithStone: I51("modal_statue_ring_with_stone.webp"),
    drum: I51("modal_drum.webp"),
    open: I51("modal_open.webp"),
    openZoom: I51("modal_open_zoom.webp"),
    dora: I51("modal_dora.webp"),
    threeIconTablet: I51("modal_three_icon_tablet.webp"),
    bearMeripon: I51("modal_bear_meripon.webp"),
    bearCrystal: I51("modal_bear_crystal.webp"),
    bearCracker: I51("modal_bear_cracker.webp"),
    badendHammer1: I51("badend_hammer1.webp"),
    badendHammer2: I51("badend_hammer2.webp"),
    sheepFuku: I51("modal_sheep_fuku.webp"),
  },
};

const SAVE_KEY = "escapeGameState51";
const SAVE_VERSION = 1;
const SAVE_KEYS = [SAVE_KEY + "_1", SAVE_KEY + "_2"];
const END_IDS = new Set(["end", "trueEnd"]);

const tableBreads = ["panCircle", "panKnit", "panLong"];
const fixedQueens = ["A4", "E2"];
const movableQueenCount = 5 - fixedQueens.length;
// Pixel coordinates on fl_3_board_game.webp (1024 × 1024).
const boardGrid = { left: 53, top: 50, step: 165 };
const queenCells = Array.from({ length: 25 }, (_, index) => {
  const col = index % 5;
  const row = Math.floor(index / 5);
  const square = "ABCDE"[col] + (row + 1);
  return {
    x: (boardGrid.left + col * boardGrid.step) / 10.24,
    y: (boardGrid.top + row * boardGrid.step) / 10.24,
    width: boardGrid.step / 10.24, height: boardGrid.step / 10.24,
    description: square,
    onClick: clickWrap(() => useQueenSquare(square))
  };
});

const harpStrings = [
  { x: 388, color: "#ffec40", sound: "harp_do", note: "ド" },
  { x: 510, color: "#55ff99", sound: "harp_re", note: "レ" },
  { x: 633, color: "#48cdff", sound: "harp_mi", note: "ミ" },
];
const rooms = {
  fl1BookShelf: {
    name: "本棚",
    clickableAreas: [
      {
        x: 21.0, y: 27.7, width: () => bookshelfMoved() ? 15 : 28.3, height: 10.9,
        onClick: clickWrap(function () {
          showObj(null, "本が並んでいる", IMAGES.modals.books, "本が並んでいる");

        }),
        description: '本',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 64.9, y: 81.1, width: 11.6, height: 9.6,
        onClick: clickWrap(() => inspectWalnut("kurumiCrackedTaken")),
        description: 'クルミ',
        zIndex: 5,
        usable: () => !getMainFlags().kurumiCrackedTaken,
        item: { img: 'kurumi', visible: () => !getMainFlags().kurumiCrackedTaken }
      },
      {
        x: 52.9, y: 46.9, width: 9.8, height: 12.5,
        onClick: clickWrap(function () {
          if (!gameState.selectedItem) return updateMessage("鍵穴がある");
          if (gameState.selectedItem === "keyBookshelf" && hasItem("keyBookshelf")) return moveBookshelf();
          if (gameState.selectedItem === "keyBoxRight" || gameState.selectedItem === "keyShip") updateMessage("鍵が合わない");
        }),
        description: '鍵穴',
        zIndex: 5,
        usable: () => !bookshelfMoved(),
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 44.6, y: 29.7, width: 9.9, height: 50.6,
        onClick: clickWrap(() => changeRoom("fl1Powerroom")),
        description: '本棚移動後の隙間',
        zIndex: 5,
        usable: bookshelfMoved,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      roomArrow(0, "arrowRight", "fl1Desk", "机へ", 180),
      roomArrow(88, "arrowRight", "fl1Radder", "はしごへ"),
    ],
  },
  fl1Powerroom: {
    name: "動力室",
    clickableAreas: [
      {
        x: 39.3, y: 59.4, width: 23.8, height: 19.7,
        onClick: clickWrap(usePowerDisk),
        description: '円盤',
        zIndex: 5,
        usable: () => true,
      },
      roomArrow(88, "arrowRight", "fl1BookShelf", "本棚に戻る", 90),
    ],
  },
  fl1Radder: {
    name: "はしご付近",
    clickableAreas: [
      {
        x: 0, y: 0, width: 100, height: 100,
        onClick: clickWrap(function () {
        }),
        description: 'はしご修理後表示',
        zIndex: 5,
        usable: () => false,
        item: { img: 'ladderFixed', visible: () => getMainFlags().ladderFixed }
      },
      {
        x: 40.9, y: 16.2, width: 18.9, height: 66.0,
        onClick: clickWrap(repairLadder),
        description: 'はしご',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      roomArrow(0, "arrowRight", "fl1BookShelf", "本棚へ", 180),
    ],
  },
  fl1Storage: {
    name: "資材置き場",
    clickableAreas: [
      {
        x: 14.6, y: 33.0, width: 12.0, height: 23.6,
        onClick: clickWrap(function () {
          if (gameState.selectedItem === "kurumiCracked" && hasItem("kurumiCracked")) {
            feedTotemMouse();
            return;
          }
          showDetailImageModal("トーテムポールのようなものがある", IMAGES.modals.totem,
            IMAGES.modals.totem2, "トーテムポールを詳しく見る");
        }),
        description: 'トーテムポール',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 31.2, y: 63.8, width: 23.6, height: 23.6,
        onClick: clickWrap(function () {
          if (gameState.selectedItem === "keyBoxRight") return updateMessage("鍵が合わない");
          const panel = `<img class="showobj-image control-panel-image" src="${IMAGES.modals.threeIconTablet}" alt="3つの絵の金属板">`;
          showSymbolLock("左の箱", "0123456789", "650", "openBoxStorageLeft", "desk-drawer-grid storage-left-lock", panel, takeBookshelfKey);
        }),
        description: '左の箱閉じた状態',
        zIndex: 5,
        usable: () => !getMainFlags().openBoxStorageLeft,
        item: { img: 'boxStorageLeftClose', visible: () => !getMainFlags().openBoxStorageLeft }
      },
      {
        x: 28.2, y: 62.0, width: 26.0, height: 26.0,
        onClick: clickWrap(takeBookshelfKey),
        description: '左の箱開いた状態',
        zIndex: 5,
        usable: () => getMainFlags().openBoxStorageLeft,
        item: { img: 'boxStorageLeftOpen', visible: () => getMainFlags().openBoxStorageLeft }
      },
      {
        x: 56.9, y: 64.1, width: 23.6, height: 23.6,
        onClick: clickWrap(function () {
          const flags = getMainFlags();
          if (gameState.selectedItem !== "keyBoxRight") {
            updateMessage("カギがかかっている。");
            return;
          }
          removeItem("keyBoxRight");
          playSE("se-gacha");
          flags.openBoxStorageRight = true;
          acquireItemOnce("nailTaken", "nail", "釘を見つけた", IMAGES.modals.getNail, "釘を手に入れた。");
        }),
        description: '右の箱閉じた状態',
        zIndex: 5,
        usable: () => !getMainFlags().openBoxStorageRight,
        item: { img: 'boxStorageRightClose', visible: () => !getMainFlags().openBoxStorageRight }
      },
      {
        x: 56.9, y: 61.6, width: 26.0, height: 26.0,
        onClick: clickWrap(function () {
          updateMessage("もう何もない");
        }),
        description: '右の箱開いた状態',
        zIndex: 5,
        usable: () => getMainFlags().openBoxStorageRight,
        item: { img: 'boxStorageRightOpen', visible: () => getMainFlags().openBoxStorageRight }
      },
      {
        x: 10.6, y: 80.1, width: 19.6, height: 17.6,
        onClick: clickWrap(inspectStorageStraw),
        description: 'わら',
        zIndex: 5,
        usable: () => true,
        item: { img: () => getMainFlags().waraBurnt ? "waraBurnt" : "wara", visible: () => true }
      },
      {
        x: 16.4, y: 85.5, width: 8, height: 8,
        description: "燃えカスのカギ",
        usable: () => false,
        item: { img: "keyBoxRight", visible: () => getMainFlags().waraBurnt && !getMainFlags().keyBoxRightTaken && !getMainFlags().lampOnAshes }
      },
      {
        x: 14.4, y: 82.9, width: 12, height: 12,
        description: "燃えカスの上のランプ",
        usable: () => false,
        item: { img: () => getMainFlags().lampOnAshes, visible: () => !!getMainFlags().lampOnAshes }
      },
      {
        x: 52.9, y: 53.8, width: 12.4, height: 11.4,
        onClick: clickWrap(function () {
          acquireItemOnce("woodTaken", "wood", "木材を見つけた", IMAGES.items.wood, "木材を手に入れた。");
        }),
        description: '木材',
        zIndex: 5,
        usable: () => !getMainFlags().woodTaken,
        item: { img: 'wood', visible: () => !getMainFlags().woodTaken }
      },
      roomArrow(88, "arrowRight", "fl1Desk", "机へ"),
    ],
  },
  fl1Desk: {
    name: "机付近",
    clickableAreas: [
      {
        x: 60.3, y: 50.5, width: 19.5, height: 18.5,
        onClick: clickWrap(showDeskBoxLock),
        description: '閉じた工具箱',
        zIndex: 5,
        usable: () => !getMainFlags().openBoxDesk,
        item: { img: 'boxDeskClose', visible: () => !getMainFlags().openBoxDesk }
      },
      {
        x: 60.4, y: 46.9, width: 24.5, height: 21.8,
        onClick: clickWrap(function () {
          updateMessage("もう何もない");
        }),
        description: '開いた工具箱',
        zIndex: 5,
        usable: () => getMainFlags().openBoxDesk,
        item: { img: 'boxDeskOpen', visible: () => getMainFlags().openBoxDesk }
      },
      {
        x: 29.5, y: 56.6, width: 24.3, height: 11.9,
        onClick: clickWrap(inspectClayTablet),
        description: '粘土板',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      roomArrow(0, "arrowRight", "fl1Storage", "収納へ", 180),
      roomArrow(88, "arrowRight", "fl1BookShelf", "本棚へ"),
    ],
  },
  fl2Ladder: {
    name: "2階のはしご付近",
    clickableAreas: [
      {
        x: 63.4, y: 67.4, width: 30.7, height: 23.3,
        onClick: clickWrap(function () {
          changeRoom("fl1Radder");
        }),
        description: '1階へ降りる梯子',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 71.9, y: 43.6, width: 20.8, height: 20.6,
        onClick: clickWrap(() => ringSnakeBell("snakeBlue")),
        description: '鐘（青用）',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 35.4, y: 38.3, width: 7.7, height: 7.7,
        onClick: clickWrap(function () {
          showObj(null, "蛇がいる", IMAGES.items[snakeImage("snakeGreen")], "蛇がいる");
        }),
        description: '蛇緑',
        zIndex: 5,
        usable: () => true,
        item: { img: () => snakeImage("snakeGreen"), visible: () => true }
      },
      {
        x: 7.8, y: 49.2, width: 17.5, height: 23.3,
        onClick: clickWrap(function () {
          showObj(null, "ほうきがある", IMAGES.modals.broom, "ほうきがある");

        }),
        description: 'ほうき',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      roomArrow(0, "arrowRight", "fl2Mid", "2階中央へ", 180)
    ],
  },
  fl2Mid: {
    name: "2階中央",
    clickableAreas: [
      {
        x: 53.2, y: 62.5, width: 10.4, height: 11.2,
        onClick: clickWrap(function () {
          showObj(null, "蛇がいる", IMAGES.items[snakeImage("snakePink")], "蛇がいる");
        }),
        description: '蛇ピンク',
        zIndex: 5,
        usable: () => true,
        item: { img: () => snakeImage("snakePink"), visible: () => true }
      },
      {
        x: 20.0, y: 81.3, width: 16.1, height: 15.8,
        onClick: clickWrap(function () {
          showObj(null, "蛇がいる", IMAGES.items[snakeImage("snakeBlue")], "蛇がいる");
        }),
        description: '蛇青',
        zIndex: 5,
        usable: () => true,
        item: { img: () => snakeImage("snakeBlue"), visible: () => true }
      },
      {
        x: 27.8, y: 54.3, width: 16.9, height: 7.2,
        onClick: clickWrap(function () {
          if (!getMainFlags().horseFed && gameState.selectedItem === "carrot") {
            feedHorse();
            return;
          }
          updateMessage("わらがある。野菜のくずが落ちている");
        }),
        description: '餌置き場のわら',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 32.1, y: 54.6, width: 7, height: 7,
        usable: () => false,
        item: { img: "carrot", visible: () => gameState.fx?.horse?.carrotVisible }
      },
      {
        x: () => horsePose().x, y: () => horsePose().y,
        width: () => horsePose().width, height: () => horsePose().height,
        onClick: clickWrap(function () {
          updateMessage(getMainFlags().horseFed ? "馬は満足そうだ。" : "馬がいる。");
        }),
        description: '馬',
        zIndex: 6,
        usable: () => true,
        item: { img: () => horsePose().eating ? "horseEat" : "horse", visible: () => true }
      },
      {
        x: 51.9, y: 36.0, width: 10.0, height: 11.6,
        onClick: clickWrap(showControlPanel),
        description: '操作盤',
        zIndex: 7,
        usable: () => getMainFlags().horseFed
      },
      {
        x: 71.5, y: 58.3, width: 21.0, height: 20.8,
        onClick: clickWrap(function () {
          showSymbolLock("木箱", "0123456789", "632", "openBoxHorse", "desk-drawer-grid", "", takeCarrot);
        }),
        description: '馬の飼料箱閉じる',
        zIndex: 5,
        usable: () => !getMainFlags().openBoxHorse,
        item: { img: 'boxHorseClosed', visible: () => !getMainFlags().openBoxHorse }
      },
      {
        x: 71.5, y: 58.3, width: 21.0, height: 20.8,
        onClick: clickWrap(takeCarrot),
        description: '馬の飼料箱開く',
        zIndex: 5,
        usable: () => getMainFlags().openBoxHorse,
        item: { img: 'boxHorseOpen', visible: () => getMainFlags().openBoxHorse }
      },
      {
        x: 65.3, y: 43.2, width: 11.5, height: 11.5,
        onClick: clickWrap(function () {
          let message = "「上に行くの？ボクも行きたい！」";
          if (gameState.selectedItem === "hammer") {
            message = "「まさかそれで叩いたりしないよね？」";
          } else if (tableBreads.includes(gameState.selectedItem)) {
            message = "「テーブルで食べたいな！準備できたら呼んでね！」";
          }
          showObj(null, message, IMAGES.items.bear, message);
        }),
        description: 'クマ妖精',
        zIndex: 5,
        usable: () => !getMainFlags().bearEating,
        item: { img: 'bear', visible: () => !getMainFlags().bearEating }
      },
      {
        x: 67.3, y: 47.2, width: 7.5, height: 7.5,
        description: "赤い石",
        zIndex: 6,
        usable: redStoneAvailable,
        item: { img: "stoneRed", visible: redStoneAvailable },
        onClick: clickWrap(() => {
          acquireItemOnce("stoneRedTaken", "stoneRed", "赤い石を見つけた", IMAGES.items.stoneRed, "赤い石を手に入れた。");
        })
      },
      roomArrow(0, "arrowRight", "fl2Stairs", "階段へ", 180),
      roomArrow(88, "arrowRight", "fl2Ladder", "2階のはしごへ"),
    ],
  },
  fl2Stairs: {
    name: "2階の階段付近",
    clickableAreas: [
      {
        x: 75.3, y: 45.9, width: 17.1, height: 31.3,
        onClick: clickWrap(() => ringSnakeBell("snakePink")),
        description: '右の鐘（ピンク用）',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 2.1, y: 45.3, width: 18.8, height: 36.1,
        onClick: clickWrap(() => ringSnakeBell("snakeGreen")),
        description: '左の鐘（緑用）',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 38.5, y: 47.2, width: 25.3, height: 25.3,
        onClick: clickWrap(function () {
          updateMessage(getMainFlags().controlPanelSeen ? "MERIPON「メェ～」" : "「メェ～」");
        }),
        description: 'メリポン',
        zIndex: 5,
        usable: () => !getMainFlags().controlUnlocked,
        item: { img: 'sheep', visible: () => !getMainFlags().controlUnlocked }
      },
      {
        x: 23.5, y: 47.2, width: 25.3, height: 25.3,
        onClick: clickWrap(function () {
          if (!getMainFlags().ringNoStoneTaken) {
            acquireItemOnce("ringNoStoneTaken", "ringNoStone", "指輪を見つけた", IMAGES.modals.meriponRing, "石のない指輪を手に入れた。");
            return;
          }
          if (gameState.selectedItem === "harb" && hasItem("harb") && !getMainFlags().crystalTaken) {
            removeItem("harb");
            const message = "メリポンにハーブをあげた。";
            updateMessage(message);
            showModal(message, modalAnimation([IMAGES.modals.meriponHarb, IMAGES.modals.meriponHarb2]), [
              {
                text: "次へ", action: () => {
                  acquireItemOnce("crystalTaken", "crystal", "メリポンのお腹が開き、クリスタルを見つけた", IMAGES.modals.meriponCrystal, "クリスタルを手に入れた。");
                }
              },
            ]);
            return;
          }
          updateMessage("MERIPON「メェ～」");
        }),
        description: '開いたメリポン',
        zIndex: 5,
        usable: () => getMainFlags().controlUnlocked,
        item: {
          img: () => getMainFlags().ringNoStoneTaken ? 'sheep' : 'sheepOpen',
          visible: () => getMainFlags().controlUnlocked
        }
      },
      {
        x: 86.7, y: 51.4, width: 12.9, height: 17.5,
        onClick: clickWrap(function () {
          acquireItemOnce("foundSeal", "seal", "印章を見つけた", IMAGES.items.seal, "印章を手に入れた。");
        }),
        description: '印章',
        zIndex: 5,
        usable: () => !getMainFlags().foundSeal,
        item: { img: 'sealDisp', visible: () => !getMainFlags().foundSeal }
      },
      {
        x: 36.8, y: 19.6, width: 29.5, height: 45.8,
        onClick: clickWrap(() => changeRoom("fl3Kitchen")),
        description: '3階への階段',
        zIndex: 5,
        usable: () => getMainFlags().controlUnlocked,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      roomArrow(88, "arrowRight", "fl2Mid", "2階中央へ"),
    ],
  },
  fl3Kitchen: {
    name: "3階の食堂",
    clickableAreas: [
      {
        x: 4.1, y: 28.1, width: 19.1, height: 21.9,
        onClick: clickWrap(ringKitchenGong),
        description: '銅鑼',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 29.0, y: 32.0, width: 19.6, height: 6.6,
        onClick: clickWrap(showBreadShelf),
        description: '棚の2段目のパン',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 57.1, y: 37.0, width: 13.2, height: 11.7,
        onClick: clickWrap(showBeerCabinet),
        description: '壺の絵のキャビネット',
        zIndex: 5,
        usable: () => !getMainFlags().bearEating,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: () => gameState.fx?.kitchenBear?.x ?? 56.1,
        y: () => gameState.fx?.kitchenBear?.y ?? 36.7,
        width: 13.3, height: 13.3,
        alpha: () => gameState.fx?.kitchenBear?.alpha ?? 1,
        onClick: clickWrap(() => {
          const title = "クマ妖精は満足そうにパンを食べている。";
          showObj(null, title, IMAGES.modals.bearEating, title);
        }),
        description: 'クマ妖精表示位置',
        zIndex: 7,
        usable: bearAtTable,
        item: { img: 'bearEating', visible: () => bearAtTable() || !!gameState.fx?.kitchenBear }
      },
      {
        x: 58.3, y: 46.1, width: 29.3, height: 10.4,
        onClick: clickWrap(() => {
          if (getMainFlags().bearEating) return updateMessage(bearAtTable() ? "クマ妖精が食事をしている。" : "食事は終わったようだ。");
          changeRoom("fl3Table");
        }),
        description: 'テーブル',
        zIndex: 6,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 82.5, y: 56.6, width: 14.8, height: 7.1,
        onClick: clickWrap(function () {
          const message = "航海日誌がある。インクはまだ乾いていない。";
          updateMessage(message);
          showImageModal(message, IMAGES.modals.journal, null, [
            { text: "読む", action: readJournal },
            { text: "閉じる", action: "close" }
          ]);
        }),
        description: '航海日誌',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 9.2, y: 59.7, width: 45.1, height: 30.8,
        onClick: clickWrap(function () {
          changeRoom("fl2Stairs");
        }),
        description: '2階へ降りる階段',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      roomArrow(0, "arrowRight", "fl3Bedroom", "寝室へ", 180),
    ],
  },
  fl3Table: {
    name: "食堂のテーブル",
    clickableAreas: [
      {
        x: 0, y: 2, width: 39, height: 51,
        description: "ピッチャー", onClick: clickWrap(pourTableBeer),
      },
      {
        x: 54, y: 22, width: 18, height: 24,
        description: "カップ",
        onClick: clickWrap(() => updateMessage(getMainFlags().tableBeerFilled ? "ビールが入っている。" : "空のカップだ。")),
      },
      {
        x: 24, y: 50, width: 47, height: 47,
        description: "お皿", onClick: clickWrap(useTablePlate),
        item: { img: () => getMainFlags().tableBread, visible: () => !!getMainFlags().tableBread }
      },
      roomArrow(0, "arrowRight", "fl3Kitchen", "キッチンに戻る", 90),
    ],
  },
  fl3Bedroom: {
    name: "3階の寝室",
    clickableAreas: [
      {
        x: 71.5, y: 82.2, width: 16.4, height: 15.8,
        onClick: clickWrap(function () {
          if (getMainFlags().breadScheduleTaken) return updateMessage("もう何もない");
          showImageModal("かごの中に紙がある。", IMAGES.modals.paperInBasket, null,
            [{ text: "閉じる", action: "close" }], () => {
              acquireItemOnce("breadScheduleTaken", "breadSchedule", "パンの予定表", IMAGES.items.breadSchedule, "パンの予定表を手に入れた。");
            }, "紙を取る");
        }),
        description: '右手前のかご',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 7.5, y: 45.8, width: 10.8, height: 24.1,
        onClick: clickWrap(function () {
          showObj(null, "飾り板がある", IMAGES.modals.plate, "飾り板がある");
        }),
        description: '飾り板',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 66.6, y: 64.8, width: 32.3, height: 17.0,
        onClick: clickWrap(function () {
          showDetailImageModal("右のベッド", IMAGES.modals.open, IMAGES.modals.openZoom, "拡大して見る");
        }),
        description: '右ベッド',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 0.8, y: 79.8, width: 10.4, height: 10.0,
        onClick: clickWrap(function () {
          acquireItemOnce("foundLamp", "lampOff", "ランプを見つけた", IMAGES.items.lampOff, "ランプを手に入れた。");
        }),
        description: 'ランプ',
        zIndex: 5,
        usable: () => !getMainFlags().foundLamp,
        item: { img: 'lampOff', visible: () => !getMainFlags().foundLamp }
      },
      {
        x: 56.7, y: 42.3, width: 6.6, height: 7.5,
        onClick: clickWrap(function () {

        }),
        description: '木彫りの像遠景',
        zIndex: 5,
        usable: () => false,
        item: { img: statueImage, visible: () => true }
      },
      {
        x: 32.1, y: 29.0, width: 37.0, height: 22.3,
        onClick: clickWrap(function () {
          changeRoom("fl3BedroomDoor");
        }),
        description: '奥へ',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      roomArrow(88, "arrowRight", "fl3Kitchen", "キッチンへ"),
    ],
  },
  fl3BedroomDoor: {
    name: "3階の寝室のドア前",
    clickableAreas: [
      {
        x: 50.9, y: 35.8, width: 14.5, height: 30.0,
        onClick: clickWrap(function () {
          if (getMainFlags().statueRingPlaced) return changeRoom("fl3Playroom");
          updateMessage("ドアは開かない");
        }),
        description: 'ドア',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 74.6, y: 46.2, width: 28.3, height: 28.1,
        onClick: clickWrap(function () {
          if (gameState.selectedItem === "hammer") {
            playSE("se-puch");
            const message = "像をハンマーで叩いた。";
            updateMessage(message);
            showImageModal(message, IMAGES.modals.statueHammer, null, [
              { text: "次へ", action: () => showBadEnd("【BAD END】像の怒りに触れた。", IMAGES.modals.badend) }
            ]);
            return;
          }
          if (gameState.selectedItem === "ringNoStone" || gameState.selectedItem === "ringWithStone") {
            const hasStone = gameState.selectedItem === "ringWithStone";
            if (hasStone) removeItem("ringWithStone");
            const message = "指輪を像の指にはめた。";
            updateMessage(message);
            const image = hasStone ? IMAGES.modals.statueRingWithStone : IMAGES.modals.statueRingNoStone;
            showImageModal(message, image, null, [
              {
                text: "次へ", action: () => {
                  closeModal();
                  if (!hasStone) return updateMessage("何も起こらなかった。");
                  getMainFlags().statueRingPlaced = true;
                  playSE("se-gacha");
                  updateMessage("近くでかちゃりと音がした。");
                  renderCanvasRoom();
                }
              }
            ]);
            return;
          }
          if (getMainFlags().statueRingPlaced) {
            showObj(null, "木彫りの像がある", IMAGES.items.statueAfter, "像の指に指輪がはまっている。");
            return;
          }
          showObj(null, "木彫りの像がある", IMAGES.modals.statue, "木彫りの像がある。人差し指を突き出している。");
        }),
        description: '木彫りの像',
        zIndex: 5,
        usable: () => true,
        item: { img: statueImage, visible: () => true }
      },
      {
        x: 5.5, y: 66.2, width: 35.4, height: 10.4,
        onClick: clickWrap(function () {
          const lit = gameState.selectedItem === "lampOn";
          const message = lit ? "ランプでベッドの下を照らした。" : "ベッドの下は暗くてよく見えない。";
          showObj(null, message, lit ? IMAGES.modals.underBedLighten : IMAGES.modals.underBed, message);
        }),
        description: '左ベッド下',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      roomArrow(88, "arrowRight", "fl3Bedroom", "寝室に戻る", 90),
    ],
  },
  fl3Playroom: {
    name: "3階の娯楽室",
    clickableAreas: [
      {
        x: 4.3, y: 59.5, width: 23.0, height: 13.7,
        onClick: clickWrap(() => changeRoom("fl3BoardGame")),
        description: 'テーブルの上のボードゲーム',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 22.0, y: 79.7, width: 11.9, height: 9.9,
        onClick: clickWrap(() => inspectWalnut("playroomKurumiTaken")),
        description: '娯楽室のクルミ',
        zIndex: 5,
        usable: () => !getMainFlags().playroomKurumiTaken,
        item: { img: 'kurumi', visible: () => !getMainFlags().playroomKurumiTaken }
      },
      {
        x: 23.0, y: 41.4, width: 12.9, height: 16.8,
        onClick: clickWrap(() => changeRoom("fl3Shelf")),
        description: '棚',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 42.4, y: 35.6, width: 14.9, height: 26.1,
        onClick: clickWrap(function () {
          const flags = getMainFlags();
          if (flags.shipDoorUnlocked) return travelWithSteps(flags.diskSolved ? "trueEnd" : "end");
          if (gameState.selectedItem !== "keyShip" || !hasItem("keyShip")) {
            return updateMessage("ドアには鍵がかかっている。");
          }
          removeItem("keyShip");
          flags.shipDoorUnlocked = true;
          playSE("se-gacha");
          updateMessage("ドアの鍵を開けた。");
        }),
        description: '外へのドア',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 62.7, y: 52.6, width: 13.2, height: 10.8,
        onClick: clickWrap(showPlayroomCabinet),
        description: 'キャビネット',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 77.8, y: 55.1, width: 14.9, height: 14.6,
        onClick: clickWrap(() => changeRoom("fl3Harp")),
        description: '竪琴',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 89.2, y: 69.3, width: 10.2, height: 13.9,
        onClick: clickWrap(function () {
          showObj(null, "太鼓がある", IMAGES.modals.drum, "太鼓がある");
        }),
        description: '太鼓',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 63.5, y: 84.1, width: 18.9, height: 13.3,
        onClick: clickWrap(function () {
          showObj(null, "じゅうたんをめくってみた", IMAGES.modals.underRag, "じゅうたんをめくってみた");
        }),
        description: 'じゅうたん',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: () => dancePose.x, y: () => dancePose.y, width: 18.3, height: 18.2,
        onClick: clickWrap(showBearDance),
        description: 'クマ妖精ダンス位置',
        zIndex: 5,
        usable: () => getMainFlags().harpSolved,
        item: { img: "bearDancing", visible: () => getMainFlags().harpSolved, rotateDeg: () => dancePose.angle }
      },
      roomArrow(88, "arrowRight", "fl3BedroomDoor", "寝室のドアに戻る", 90),
    ],
  },
  fl3Harp: {
    name: "竪琴",
    clickableAreas: [
      ...harpStrings.map(({ note }, i) => ({
        x: 32 + i * 12, y: 16, width: 12, height: 59,
        description: note, clickSound: false,
        onClick: clickWrap(() => pluckHarp(i)),
      })),
      roomArrow(88, "arrowRight", "fl3Playroom", "プレイルームに戻る", 90),
    ],
  },
  fl3Shelf: {
    name: "娯楽室の棚",
    clickableAreas: [
      {
        x: 1.4, y: 32.9, width: 51.0, height: 30.8,
        onClick: clickWrap(showQueenRule),
        description: '粘土板',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 1.4, y: 69.9, width: 50.6, height: 25.4,
        onClick: clickWrap(function () {
          const flags = getMainFlags();
          if (!flags.boardSolved) return updateMessage("小箱は開かない");
          if (flags.keyShipTaken) {
            // 変更前のセーブでは鍵だけ取得済みの場合がある。
            return acquireItemOnce("harbTaken", "harb", "ハーブを見つけた", IMAGES.items.harb, "ハーブを手に入れた。");
          }
          if (gameState.inventory.length + 2 > INVENTORY_CAPACITY) {
            return updateMessage("アイテム欄を2枠空けよう。");
          }
          gameState.inventory.push("keyShip", "harb");
          flags.keyShipTaken = flags.harbTaken = true;
          playSE("se-item");
          updateInventoryDisplay();
          markProgress("acquire_keyShipTaken", { item: "keyShip" });
          showObj(null, "船の鍵とハーブを見つけた", IMAGES.modals.boxPlayroomOpen, "船の鍵とハーブを手に入れた。");
        }),
        description: '小箱',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 21.1, y: 81.3, width: 1.8, height: 1.6,
        onClick: clickWrap(function () {

        }),
        description: '小箱インジケーター',
        zIndex: 5,
        usable: () => false,
        item: { img: () => getMainFlags().boardSolved ? "greenBack" : "redBack", visible: () => true }
      },
      roomArrow(88, "arrowRight", "fl3Playroom", "プレイルームに戻る", 90),
    ],
  },
  fl3BoardGame: {
    name: "王妃のボードゲーム",
    clickableAreas: [
      ...queenCells,
      { x: 32, y: 91, width: 27, height: 8, description: "OK", onClick: clickWrap(checkQueenBoard) },
      roomArrow(88, "arrowRight", "fl3Playroom", "プレイルームに戻る", 90),
    ],
  },

  end: {
    name: "ノーマルエンド",
    description: "甲板へ脱出しました！",
    clickableAreas: [
      {
        x: 40.4, y: 62.2, width: 20.6, height: 25.0,
        onClick: clickWrap(function () {
          if (gameState.selectedItem === "crystal" && hasItem("crystal")) {
            const message = "クマ妖精にクリスタルを見せた。";
            return showObj(null, "「わあー、虹色だ」", IMAGES.modals.bearCrystal, message);
          }
          showObj(null, "「もうすぐ着くね」", IMAGES.modals.bearMeripon, "「もうすぐ着くね」");
        }),
        description: 'メリポンに乗るクマ妖精',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 0, y: 0, width: 100, height: 100,
        onClick: clickWrap(() => showEndingReport("end")),
        description: "エンディングレポート",
      },
    ],
  },
  trueEnd: {
    name: "トゥルーエンド",
    description: "緑の楽園に脱出しました！",
    clickableAreas: [
      {
        x: 31.7, y: 47.0, width: 21.4, height: 25.1,
        onClick: clickWrap(function () {
          showObj(null, "「おめでとう！」", IMAGES.modals.bearCracker, "「おめでとう！」");

        }),
        description: 'クラッカーを鳴らすクマ妖精',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 10.9, y: 60.6, width: 19.3, height: 22.0,
        onClick: clickWrap(function () {
          showObj(null, "「メェ～」", IMAGES.modals.sheepFuku, "羊は嬉しそうだ");

        }),
        description: 'エンディングのメリポン',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 0, y: 0, width: 100, height: 100,
        onClick: clickWrap(() => showEndingReport("trueEnd")),
        description: "エンディングレポート",
      },
    ],
  },
};

function roomArrow(x, img, destination, description, rotateDeg = 0, { y = 88, usable = () => true } = {}) {
  return {
    x, y, width: 12, height: 12,
    onClick: () => changeRoom(destination),
    description,
    zIndex: 10,
    usable,
    item: { img, visible: usable, rotateDeg },
  };
}

let gameState = getDefaultGameState();

function getDefaultGameState() {
  return {
    currentRoom: "fl1Radder",
    openRooms: ["fl1Radder"],
    inventory: [],
    main: {
      flags: {
        openBoxDesk: false,
        hammerTaken: false,
        kurumiCrackedTaken: false,
        playroomKurumiTaken: false,
        waraBurnt: false,
        lampOnAshes: null,
        keyBoxRightTaken: false,
        nailTaken: false,
        openBoxStorageLeft: false,
        keyBookshelfTaken: false,
        openBoxStorageRight: false,
        ladderFixed: false,
        activeSnake: null,
        crayStamped: false,
        openBoxHorse: false,
        carrotTaken: false,
        horseFed: false,
        controlPanelSeen: false,
        controlUnlocked: false,
        ringNoStoneTaken: false,
        beerTaken: false,
        beerCabinetUnlocked: false,
        tableBeerFilled: false,
        tableBread: null,
        bearEating: false,
        harpSolved: false,
        bearDanceSeen: false,
        stoneRedTaken: false,
        statueRingPlaced: false,
        playroomCabinetUnlocked: false,
        piecesTaken: false,
        boardPieces: {},
        boardSolved: false,
        keyShipTaken: false,
        harbTaken: false,
        crystalTaken: false,
        crystalPlaced: false,
        diskTurns: [5, 3, 6],
        diskSolved: false,
        shipDoorUnlocked: false,
        breadScheduleTaken: false,
      }
    },
    clickMessageIndexes: {},
    ...Object.fromEntries(Object.keys(rooms).map(roomId => [roomId, { flags: { backgroundState: 0 } }])),
    selectedItem: null,
    selectedItemSlot: null,
    usingItem: null,
    inventoryPage: 0,
  };
}

function getInventoryItemImage(itemId) {
  return IMAGES.items[itemId];
}

function showEndingReport(endingId = "end") {
  const ENDING_INFO = {
    end: {
      title: "🚢ノーマルエンド",
      desc: "甲板へ脱出しました！",
      secretText: "どこに着くのでしょうか。",
    },
    trueEnd: {
      title: "🌳トゥルーエンド",
      desc: "緑の楽園に脱出しました！",
      secretText: "💐 長い道のりにお付き合いいただき、ありがとうございました！",
    },
  };
  const info = ENDING_INFO[endingId] || ENDING_INFO.end;
  const elapsed = Math.max(0, Math.round((Date.now() - playStartedAt) / 1000));
  const playTime = `${Math.floor(elapsed / 60)}分${String(elapsed % 60).padStart(2, "0")}秒`;
  showModal("エンディング", `
    <div style="max-width:520px;text-align:center;">
      <h2 style="margin-top:0;">${info.title}</h2>
      <p style="margin:6px 0 12px;font-weight:bold;">${info.desc}</p>
      <p style="margin:4px 0;">プレイ時間：<b>${playTime}</b></p>
      <p style="margin:4px 0;">ヒント利用：<b>${hintCount} 回</b></p>
      ${info.secretText ? `<p style="margin:12px 0;font-size:.9em;opacity:.85;">${info.secretText}</p>` : ""}
    </div>
  `, [
    { text: "最初から", action: "restart" },
    { text: "プレイ後アンケート", action: () => openFeedbackForm(endingId) },
    { text: "閉じる", action: "close" },
  ]);
  document.getElementById("modalButtons").insertAdjacentHTML("afterend", `
    <div style="text-align:center;margin-top:8px;">
      <a href="https://www.buymeacoffee.com/suraseven" target="_blank" rel="noopener noreferrer"
        style="display:inline-block;padding:12px 20px;border-radius:10px;background:#ffdd00;color:#000;font:bold 16px/1.3 Arial,sans-serif;text-decoration:none;">
        ☕ Buy me a coffee
      </a>
    </div>
  `);
}

function openFeedbackForm(endingId) {
  const feedbackUrl = "  https://docs.google.com/forms/d/e/1FAIpQLSfQJMRQYB4xrLEO_WAIETAZWNTStR_8JuQZV-ZsAQQBIxb5PQ/viewform";
  const params = new URLSearchParams({ "entry.666725843": rooms[endingId].name });
  window.open(`${feedbackUrl}?${params.toString()}`, "_blank", "noopener");
}

function initGame() {
  changeRoom(gameState.currentRoom);
  updateInventoryDisplay();
  updateMessage("気が付くと壊れた梯子の前に立っていた。");
}

function resolveAreaMetric(area, key) {
  const value = area[key];
  return typeof value === "function" ? value() : value;
}

function getAreaDrawRect(area, canvas) {
  const baseX = (resolveAreaMetric(area, "x") / 100) * canvas.width;
  const baseY = (resolveAreaMetric(area, "y") / 100) * canvas.height;
  const baseW = (resolveAreaMetric(area, "width") / 100) * canvas.width;
  const baseH = (resolveAreaMetric(area, "height") / 100) * canvas.height;
  let x = baseX;
  let y = baseY;
  let w = baseW;
  let h = baseH;

  return { x, y, w, h };
}

function findHitArea(x, y, clickableAreas, canvas) {
  // zIndex降順で
  const sorted = clickableAreas.slice().sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0));
  for (const area of sorted) {
    // 必要ならusable判定もここで
    const usable = area.usable === undefined ? true : typeof area.usable === "function" ? area.usable() : area.usable;

    if (!usable) continue; // 使えないエリアは判定しない
    const { x: ax, y: ay, w: aw, h: ah } = getAreaDrawRect(area, canvas);
    if (x >= ax && x <= ax + aw && y >= ay && y <= ay + ah) {
      return area; // 最初にヒットしたものだけ返す！
    }
  }
  return null;
}

let hoveredAreaIndex = null; // 今hoverしてるエリア（なければnull）
canvas.addEventListener("mousemove", function (e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;

  const room = rooms[gameState.currentRoom];
  const area = findHitArea(x, y, room.clickableAreas, canvas);
  const idx = area ? room.clickableAreas.indexOf(area) : null;
  if (hoveredAreaIndex !== idx) {
    hoveredAreaIndex = idx;
    renderCanvasRoom();
  }
});

canvas.addEventListener("mouseout", function () {
  if (hoveredAreaIndex !== null) {
    hoveredAreaIndex = null;
    renderCanvasRoom();
  }
});

canvas.addEventListener("click", function (e) {
  // 入力ロック中はクリック無効（演出中など）
  if (gameState.fx && gameState.fx.lockInput) return;

  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;

  // ★今いる部屋のエリアだけ判定！
  const room = rooms[gameState.currentRoom];
  const area = findHitArea(x, y, room.clickableAreas, canvas);

  // if (area) {
  //     handleAreaClick(area.action, e);
  // }
  if (area) {
    if (typeof area.onClick === "function") {
      area.onClick(e);
      if (area.clickSound !== false) playSE(area.clickSound ?? "se-click");
    } else if (area.action) {
      handleAreaClick(area.action, e); // 互換のために残してもOK
    }
  }
});

function changeRoom(roomId) {
  if (!Object.hasOwn(rooms, roomId)) return;
  if (END_IDS.has(gameState.currentRoom) && !END_IDS.has(roomId)) return;

  if (END_IDS.has(roomId)) {
    gameState.inventory = roomId === "end" && hasItem("crystal") ? ["crystal"] : [];
  }

  addNaviItem(roomId);
  const previousRoom = gameState.currentRoom;
  gameState.currentRoom = roomId;
  enterMusicRoom(roomId);
  const track = roomId === "trueEnd" ? TRUE_END_BGM : roomId === "end" ? END_BGM : DEFAULT_BGM;
  if (bgm.getAttribute("src") !== track) {
    bgm.src = track;
    if (bgmEnabled) playBGM();
  }
  if (END_IDS.has(roomId) && roomId !== previousRoom) {
    ANA.once("ending", roomId, {
      ending: roomId,
      time_sec: Math.round((Date.now() - playStartedAt) / 1000),
      background_state: gameState[roomId].flags.backgroundState,
    });
  }
  if (END_IDS.has(roomId)) {
    gameState.inventoryPage = 0;
    clearUsingItem();
  }
  hoveredAreaIndex = null;
  renderCanvasRoom();
  const room = rooms[roomId];
  updateMessage(room.description || room.name + "です。");
  renderNavigation();
}

let endingTravelActive = false;
function travelWithSteps(destRoom, { soundId = "se-ashioto", transitionDelay = 480, closeModalOnArrival = false } = {}) {
  if (endingTravelActive || !Object.hasOwn(rooms, destRoom)) return;
  endingTravelActive = true;
  const state = gameState;
  const overlay = document.getElementById("roomEffectOverlay");
  state.fx ??= {};
  state.fx.lockInput = true;
  syncGameInput();
  if (soundId) playSE(soundId);
  if (overlay) {
    overlay.style.background = "#000";
    overlay.style.pointerEvents = "auto";
    overlay.style.opacity = 1;
  }
  setTimeout(() => {
    if (gameState === state) {
      if (closeModalOnArrival) closeModal();
      changeRoom(destRoom);
    }
    setTimeout(() => {
      if (overlay) {
        overlay.style.opacity = 0;
        overlay.style.background = "";
        overlay.style.pointerEvents = "none";
      }
      endingTravelActive = false;
      state.fx.lockInput = false;
      syncGameInput();
    }, 100);
  }, transitionDelay);
}

function currentBackground() {
  const roomId = gameState.currentRoom;
  const backgrounds = IMAGES.rooms[roomId];
  return Array.isArray(backgrounds)
    ? backgrounds[gameState[roomId].flags.backgroundState] ?? backgrounds[0]
    : backgrounds;
}

function renderCanvasRoom() {
  const ctx = canvas.getContext("2d");
  const roomId = gameState.currentRoom;
  const room = rooms[roomId];
  const bgSrc = currentBackground();
  const bgImg = getSceneImage(bgSrc);
  if (!bgImg) {
    const entry = sceneImages.get(bgSrc);
    showSceneLoading(entry.failed && entry.attempt >= retryDelays.length);
    return;
  }
  if (canvas.inert) {
    sceneLoading.hidden = true;
    canvas.inert = false;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

  if (roomId === "fl3BoardGame") drawQueenBoard(ctx);
  if (roomId === "fl3Table" && getMainFlags().tableBeerFilled) drawTableBeer(ctx);
  drawRoomItems(ctx, canvas, roomId);
  if (roomId === "fl1Powerroom" && getMainFlags().crystalPlaced) drawPowerCrystal(ctx);
  if (roomId === "fl3Harp") drawHarpLights(ctx);
  if (roomId === "fl3Playroom" && getMainFlags().harpSolved) drawDanceNotes(ctx);

  // ★ ここから重なり優先のhover枠線を描画
  if (hoveredAreaIndex !== null && hoveredAreaIndex !== undefined) {
    // zIndex降順でソート
    const sortedAreas = room.clickableAreas
      .map((area, i) => ({ ...area, __idx: i }))
      .filter((area) => (area.usable === undefined ? true : typeof area.usable === "function" ? area.usable() : area.usable))
      .sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0));
    // hoveredAreaIndexと一致するエリアをzIndex順で1つだけ枠描画
    const hoverArea = sortedAreas.find((area) => area.__idx === hoveredAreaIndex);
    if (hoverArea) {
      const { x: ax, y: ay, w: aw, h: ah } = getAreaDrawRect(hoverArea, canvas);
      ctx.save();
      ctx.strokeStyle = "gold";
      ctx.lineWidth = 2;
      ctx.strokeRect(ax, ay, aw, ah);
      ctx.restore();
    }
  }

  if (DEV_MODE) {
    ctx.save();
    ctx.lineWidth = 2;

    room.clickableAreas.forEach((a) => {
      ctx.strokeStyle = "rgba(255,0,0,0.8)";
      ctx.fillStyle = "rgba(255,0,0,0.35)";
      ctx.font = "14px sans-serif";
      const { x: px, y: py, w: pw, h: ph } = getAreaDrawRect(a, canvas);

      // 半透明の枠
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeRect(px, py, pw, ph);

      // description 表示
      if (a.description) {
        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillRect(px, py - 18, ctx.measureText(a.description).width + 8, 18);

        ctx.fillStyle = "white";
        ctx.fillText(a.description, px + 4, py - 4);
      }
    });

    ctx.restore();
  }
}

function drawRoomItems(ctx, canvas, roomId, behindBackground = false) {
  const room = rooms[roomId];

  room.clickableAreas.forEach((area) => {
    if (Boolean(area.item?.behindBackground) !== behindBackground) return;
    if (area.item && area.item.visible && area.item.visible()) {
      const key = typeof area.item.img === "function" ? area.item.img() : area.item.img;

      const imgSrc = typeof area.item.src === "function" ? area.item.src() :
        area.item.src || IMAGES.items[key];
      const img = getSceneImage(imgSrc);
      if (img && img.complete && img.naturalWidth > 0) {
        const areaAlpha = typeof area.alpha === "function" ? area.alpha() : area.alpha;
        const alpha = areaAlpha === undefined ? 1 : areaAlpha;
        let { x: px, y: py, w, h } = getAreaDrawRect(area, canvas);
        ctx.save();
        ctx.globalAlpha = alpha;

        // 小さなアイテムを見つけやすくするための光。
        if (area.item.glow) {
          ctx.shadowColor = "rgba(80, 180, 255, 1)";
          ctx.shadowBlur = Math.max(16, canvas.width * 0.035);
          // 光を重ねて、明るい背景でも青い縁が見えるようにする。
          ctx.drawImage(img, px, py, w, h);
          ctx.drawImage(img, px, py, w, h);
        }

        const rotDeg = area.item && typeof area.item.rotateDeg === "function" ? area.item.rotateDeg() : area.item ? area.item.rotateDeg : 0;

        if (rotDeg) {
          const rad = (rotDeg * Math.PI) / 180;
          const cx = px + w / 2;
          const cy = py + h / 2;

          ctx.translate(cx, cy);
          ctx.rotate(rad);
          ctx.drawImage(img, -w / 2, -h / 2, w, h);
        } else {
          ctx.drawImage(img, px, py, w, h);
        }

        ctx.restore();
      }
    }
  });
}

function readJournal() {
  showModal("航海第41日", `
    <p>ようやく雨がやんだ。<br>
      久しぶりに見る青空に、動物たちも喜んでいる。<br>
      しかし、見渡す限り水ばかりだ。</p>
  `, [{ text: "閉じる", action: "close" }], null, { contentClass: "journal-page" });
}

function showQueenRule() {
  showModal("五人の王妃", `
    <img class="queen-rule-image" src="${IMAGES.modals.rule}" alt="王妃の駒の動き">
    <p>王妃は、縦にも横にも斜めにも、<br>いくつでもマスを進むことができる。</p>
    <p>五人の王妃を、すべて盤上に座らせよ。</p>
    <p>いずれの王妃も、<br>他の王妃に討たれる場所に座ってはならぬ。</p>
  `, [{ text: "閉じる", action: "close" }], null, { contentClass: "journal-page" });
}

function drawQueenBoard(ctx) {
  const { boardPieces, boardSolved } = getMainFlags();
  const queen = getSceneImage(IMAGES.items.piece);
  ctx.save();
  ctx.scale(canvas.width / 1024, canvas.height / 1024);
  const { left, top, step } = boardGrid;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 36px Georgia, serif";
  function label(text, x, y) {
    ctx.fillStyle = "#392112";
    ctx.beginPath();
    ctx.arc(x, y, 23, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = "#ffe6b0";
    ctx.fillText(text, x, y + 2);
  }
  for (let i = 0; i < 5; i++) {
    label("ABCDE"[i], left + (i + 0.5) * step, 26);
    label(String(i + 1), 26, top + (i + 0.5) * step);
  }
  queenCells.forEach(({ x, y, description: square }) => {
    const left = x * 10.24, top = y * 10.24;
    if (!fixedQueens.includes(square) && !boardPieces[square]) return;
    if (boardPieces[square] && !boardSolved) {
      ctx.strokeStyle = "#975019";
      ctx.lineWidth = 6;
      ctx.strokeRect(left + 9, top + 9, step - 18, step - 18);
    }
    if (queen?.naturalWidth) {
      ctx.save();
      ctx.shadowColor = "#200c00bb";
      ctx.shadowBlur = 5;
      ctx.shadowOffsetY = 3;
      ctx.drawImage(queen, left + 14, top + 14, step - 28, step - 28);
      ctx.restore();
    }
  });
  ctx.fillStyle = boardSolved ? "#36513a" : "#421e10";
  ctx.fillRect(328, 932, 276, 82);
  ctx.strokeStyle = "#dda85e";
  ctx.lineWidth = 4;
  ctx.strokeRect(328, 932, 276, 82);
  ctx.fillStyle = "#ffe2a6";
  ctx.font = boardSolved ? "bold 36px Georgia, serif" : "bold 46px Georgia, serif";
  ctx.fillText(boardSolved ? "完成 / Solved" : "OK", 466, 976, 250);
  ctx.restore();
}

function showPlayroomCabinet() {
  const flags = getMainFlags();
  if (flags.piecesTaken) return updateMessage("もう何もない。");
  if (flags.playroomCabinetUnlocked) {
    // 旧セーブで取得済みの駒は、盤面に置いた分も含めて数える。
    const owned = gameState.inventory.filter(id => id === "piece").length + Object.keys(flags.boardPieces).length;
    const count = movableQueenCount - owned;
    if (count <= 0) return updateMessage("もう何もない。");
    if (gameState.inventory.length + count > INVENTORY_CAPACITY) {
      return updateMessage(`アイテム欄を${count}枠空けよう。`);
    }
    gameState.inventory.push(...Array(count).fill("piece"));
    flags.piecesTaken = true;
    playSE("se-item");
    updateInventoryDisplay();
    markProgress("acquire_piecesTaken", { item: "piece", count });
    const message = `王妃の駒を${count}個手に入れた。`;
    showObj(null, message, IMAGES.modals.getPieces, message);
    return;
  }

  const solution = "RLRRRL";
  let input = "";
  function submit() {
    if (input !== solution) {
      input = "";
      status.textContent = "キャビネットは開かない。";
      return;
    }
    flags.playroomCabinetUnlocked = true;
    playSE("se-gacha");
    closeModal();
    updateMessage("キャビネットの鍵が開いた。");
  }
  showModal("キャビネット", `
    <div id="playroomPad" class="drawer-grid">
      <button type="button" data-direction="L" aria-label="左"></button>
      <button type="button" data-direction="R" aria-label="右"></button>
    </div>
    <div id="playroomStatus" role="status"></div>
  `, [
    { text: "OK", action: submit },
    { text: "閉じる", action: "close" }
  ]);
  const status = document.getElementById("playroomStatus");
  document.querySelectorAll("#playroomPad button").forEach(button => {
    button.onclick = () => {
      if (input.length >= solution.length) return;
      input += button.dataset.direction;
      status.textContent = "";
    };
  });
}

function useQueenSquare(square) {
  const flags = getMainFlags();
  if (flags.boardSolved || fixedQueens.includes(square)) return updateMessage("この駒は動かせない。");
  const pieces = flags.boardPieces;
  const id = gameState.selectedItem;
  if (pieces[square]) {
    if (!addItem(pieces[square])) return;
    delete pieces[square];
    updateMessage(square + "の駒を取った。");
  } else {
    if (id !== "piece" || !hasItem(id)) return updateMessage("駒を置けそうだ。");
    pieces[square] = id;
    removeItem(id);
    updateMessage(square + "に駒を置いた。");
  }
  renderCanvasRoom();
}

function checkQueenBoard() {
  const flags = getMainFlags();
  if (flags.boardSolved) return updateMessage("すでに解いてある。");
  const squares = [...fixedQueens, ...Object.keys(flags.boardPieces)];
  if (squares.length < 5) return updateMessage("駒が足りない。");
  const attacks = squares.some(([col, row], i) => squares.slice(0, i).some(([otherCol, otherRow]) =>
    col === otherCol || row === otherRow ||
    Math.abs(col.charCodeAt(0) - otherCol.charCodeAt(0)) === Math.abs(row - otherRow)
  ));
  if (attacks) return updateMessage("何も起こらない。");
  flags.boardSolved = true;
  markProgress("boardSolved");
  playSE("se-gacha");
  updateMessage("カチッと音がして、駒が固定された。");
  renderCanvasRoom();
  showModal("近くでかちゃりと音がした", "", [{ text: "閉じる", action: "close" }]);
}

function statueImage() {
  return getMainFlags().statueRingPlaced ? "statueAfter" : "statue";
}

function bearAtTable() {
  const flags = getMainFlags();
  return flags.bearEating && !flags.harpSolved;
}

// Keep playback and animation timers out of saved game state.
const harpAudio = {};
const dancePose = { x: 43, y: 63.7, angle: 0 };
let musicFrame = null;
let harpInput = "";
let pluckedAt = [];
let celebrationAt = null;
let melodyTimer = null;

function playHarpSound(name) {
  const audio = harpAudio[name];
  audio.currentTime = 0;
  audio.play().catch(error => {
    if (error.name !== "AbortError") console.warn("竪琴の音源を再生できませんでした", name, error);
  });
}

function enterMusicRoom(roomId) {
  cancelAnimationFrame(musicFrame);
  musicFrame = null;
  harpInput = "";
  pluckedAt = [];
  celebrationAt = null;
  bgm.volume = roomId === "fl3Harp" ? 0.07 : 0.25;
  if (roomId !== "fl3Playroom" || !getMainFlags().harpSolved) {
    clearTimeout(melodyTimer);
    for (const audio of Object.values(harpAudio)) audio.pause();
  }
  if (roomId === "fl3Harp") {
    for (const name of [...harpStrings.map(string => string.sound), "mery"]) {
      if (harpAudio[name]) continue;
      const audio = new Audio();
      audio.preload = "auto";
      audio.src = `${BGM_BASE}/${name}.mp3`;
      harpAudio[name] = audio;
    }
  }
  if (roomId === "fl3Playroom" && getMainFlags().harpSolved) startBearDance();
}

function pluckHarp(index) {
  if (celebrationAt !== null) return;
  const now = performance.now();
  const string = harpStrings[index];
  playHarpSound(string.sound);
  pluckedAt[index] = now;
  const melody = "ミレドレミミ";
  harpInput = (harpInput + string.note).slice(-melody.length);
  const flags = getMainFlags();
  if (!flags.harpSolved && harpInput === melody) {
    flags.harpSolved = true;
    markProgress("harpSolved");
    celebrationAt = now + 300;
    melodyTimer = setTimeout(() => playHarpSound("mery"), 300);
    updateMessage("どこからか、楽しそうな足音が聞こえる。");
  }
  if (musicFrame === null) musicFrame = requestAnimationFrame(animateHarp);
}

function animateHarp(now) {
  if (celebrationAt !== null && now - celebrationAt >= 2400) celebrationAt = null;
  renderCanvasRoom();
  musicFrame = celebrationAt !== null || pluckedAt.some(start => now - start < 500)
    ? requestAnimationFrame(animateHarp) : null;
}

function drawHarpLights(ctx) {
  const now = performance.now();
  const elapsed = celebrationAt === null ? -1 : now - celebrationAt;
  const golden = elapsed >= 0;
  const fade = Math.max(0, Math.min(1, (2400 - elapsed) / 600));
  ctx.save();
  ctx.scale(canvas.width / 1024, canvas.height / 1024);
  harpStrings.forEach(({ x, color }, i) => {
    const age = now - pluckedAt[i];
    if (!golden && !(age < 500)) return;
    const strength = golden ? fade : 1 - age / 500;
    const vibration = golden ? 0 : Math.sin(age / 14) * 18 * strength;
    ctx.globalAlpha = strength;
    ctx.beginPath();
    ctx.moveTo(x, 165);
    ctx.quadraticCurveTo(x + vibration, 466, x, 769);
    ctx.shadowBlur = 24;
    ctx.shadowColor = ctx.strokeStyle = golden ? "#ffd03f" : color;
    ctx.lineWidth = 17;
    ctx.stroke();
    ctx.strokeStyle = "#fffceb";
    ctx.lineWidth = 4;
    ctx.stroke();
  });
  if (golden) {
    ctx.fillStyle = "#fff3a0";
    ctx.shadowBlur = 12;
    for (let i = 0; i < 36; i++) {
      const t = (elapsed / 1700 + i * 0.37) % 1;
      const x = 220 + (i * 113) % 575 + 24 * Math.sin(t * 6 + i);
      const y = 860 - 800 * t;
      const size = 5 + i % 8;
      ctx.globalAlpha = fade * Math.sin(t * Math.PI);
      ctx.fillRect(x - 2, y - size, 4, size * 2);
      ctx.fillRect(x - size, y - 2, size * 2, 4);
    }
  }
  ctx.restore();
}

function startBearDance() {
  const flags = getMainFlags();
  const entering = !flags.bearDanceSeen;
  const start = performance.now();
  dancePose.x = entering ? 101 : 43;
  dancePose.y = 63.7;
  dancePose.angle = 0;
  const frameInterval = 1000 / 20;
  let lastFrame = -1;
  function dance(now) {
    musicFrame = requestAnimationFrame(dance);
    const ms = Math.max(0, now - start);
    const frame = Math.floor(ms / frameInterval);
    if (frame === lastFrame) return;
    lastFrame = frame;
    const t = entering ? Math.min(1, ms / 2000) : 1;
    const beat = ms * Math.PI / 400;
    dancePose.x = 43 + 58 * (1 - t) ** 2 + 0.9 * Math.sin(beat);
    dancePose.y = 63.7 - 2.6 * Math.abs(Math.sin(beat));
    dancePose.angle = 10 * Math.sin(beat);
    if (!flags.bearDanceSeen && t === 1) {
      flags.bearDanceSeen = true;
      updateMessage("クマ妖精が楽しそうに踊っている。");
    }
    renderCanvasRoom();
  }
  musicFrame = requestAnimationFrame(dance);
}

function showBearDance() {
  if (gameState.selectedItem === "hammer") {
    removeItem("hammer");
    const message = "クマ妖精にハンマーを奪われた。";
    updateMessage(message);
    showModal(message, "", [{
      text: "次へ",
      action: () => {
        cancelAnimationFrame(musicFrame);
        clearTimeout(melodyTimer);
        harpAudio.mery?.pause();
        showHammerBadEnd();
      }
    }]);
    return;
  }
  const { bearDancingRight: right, bearDancingLeft: left, bearDanceFinished } = IMAGES.modals;
  const frames = [right, left, right, right, right, left, bearDanceFinished];
  const message = "クマ妖精が楽しそうに踊っている。";
  updateMessage(message);
  showModal(message, `<div class="bear-dance">
    ${frames.map(src => `<img src="${src}" alt="${src === right ? "右" : src === left ? "左" : "決めポーズ"}">`).join("")}
  </div>`, [{ text: "閉じる", action: "close" }]);

  const stage = document.querySelector(".bear-dance");
  const images = stage.querySelectorAll("img");
  const beat = 650;
  stage.style.setProperty("--beat", beat + "ms");
  let index = 0;
  function advance() {
    if (!stage.getClientRects().length) return;
    images[index].classList.remove("current");
    index++;
    images[index].classList.add("current");
    if (index < images.length - 1) setTimeout(advance, beat);
  }
  images[0].classList.add("current");
  Promise.all([...images].map(image => image.decode().catch(() => { }))).then(() => {
    stage.classList.add("playing");
    setTimeout(advance, beat);
  });
}

function drawDanceNotes(ctx) {
  ctx.save();
  ctx.scale(canvas.width / 100, canvas.height / 100);
  ctx.font = "bold 4px serif";
  ctx.textAlign = "center";
  const time = performance.now() / 1600;
  ["#ff5069", "#55ff99", "#48cdff"].forEach((color, i) => {
    const t = (time + i / 3) % 1;
    ctx.globalAlpha = Math.sin(t * Math.PI);
    ctx.fillStyle = color;
    const x = dancePose.x + 9 + (i - 1) * 11 + Math.sin(t * 6) * 2;
    ctx.fillText(i === 1 ? "♫" : "♪", x, dancePose.y + 3 - t * 13);
  });
  ctx.restore();
}

function redStoneAvailable() {
  const flags = getMainFlags();
  return flags.bearEating && !flags.stoneRedTaken;
}

async function ringKitchenGong() {
  if (gameState.selectedItem !== "hammer") {
    return showObj(null, "銅鑼がある。", IMAGES.modals.dora, "銅鑼がある。");
  }
  playSE("se-bell");
  updateMessage("銅鑼を鳴らした。");
  const flags = getMainFlags();
  if (flags.bearEating || !flags.tableBeerFilled || flags.tableBread !== "panLong") return;

  const state = gameState;
  state.fx ??= {};
  state.fx.lockInput = true;
  syncGameInput();
  hoveredAreaIndex = null;
  const start = performance.now();
  try {
    while (true) {
      const now = await new Promise(requestAnimationFrame);
      if (state !== gameState || state.currentRoom !== "fl3Kitchen") return;
      const elapsed = now - start - 800;
      if (elapsed < 0) continue;
      if (elapsed >= 1800) break;
      const t = elapsed / 1800;
      const progress = t * t * (3 - 2 * t);
      state.fx.kitchenBear = {
        x: 25 + (56.1 - 25) * progress,
        y: 68 + (36.7 - 68) * progress - 1.3 * Math.abs(Math.sin(t * Math.PI * 5)),
        alpha: Math.min(1, elapsed / 300)
      };
      renderCanvasRoom();
    }
    flags.bearEating = true;
    markProgress("bearEating");
    updateMessage("クマ妖精が食事を始めた。");
  } finally {
    delete state.fx.kitchenBear;
    state.fx.lockInput = false;
    syncGameInput();
    renderCanvasRoom();
  }
}

function showBreadShelf() {
  if (getMainFlags().bearEating) return updateMessage("パンがある。");
  if (getMainFlags().tableBread) {
    updateMessage("先にお皿のパンを取ろう。");
    return;
  }
  const held = gameState.inventory.find(id => tableBreads.includes(id));
  const choices = tableBreads.map(id => ({
    img: IMAGES.items[id],
    text: getItemName(id),
    style: "margin:0",
    action: () => {
      closeModal();
      if (getMainFlags().tableBread || gameState.inventory.find(item => tableBreads.includes(item)) !== held) return;
      if (id === held) return updateMessage(getItemName(id) + "をすでに持っている。");
      if (held) removeItem(held);
      if (!addItem(id)) return;
      updateMessage(held ? getItemName(id) + "に交換した。" : getItemName(id) + "を手に入れた。");
    }
  }));
  choices.push({ text: "閉じる", action: "close" });
  showModal("どのパンを持っていく？",
    held ? getItemName(held) + "を持っている。別のパンを選ぶと交換できる。" : "",
    choices, null, { contentClass: "bread-shelf" });
}

function useTablePlate() {
  const flags = getMainFlags();
  const previous = flags.tableBread;
  const next = gameState.selectedItem;
  if (next && (!tableBreads.includes(next) || !hasItem(next))) return updateMessage("ここにはパンを置けそうだ。");
  if (!next && !previous) return updateMessage("空のお皿だ。");
  if (next) removeItem(next);
  if (previous && !addItem(previous)) return;
  flags.tableBread = next || null;
  renderCanvasRoom();
  updateMessage(next ? getItemName(next) + "を置いた。" : getItemName(previous) + "を手に取った。");
}

let tablePourStart = null;
function pourTableBeer() {
  const flags = getMainFlags();
  if (flags.tableBeerFilled) return updateMessage("すでにビールが入っている。");
  if (gameState.selectedItem !== "beer" || !hasItem("beer")) return updateMessage("空のピッチャーだ。");
  removeItem("beer");
  flags.tableBeerFilled = true;
  playSE("se-tea");
  tablePourStart = performance.now();
  updateMessage("ピッチャーとカップにビールを注いだ。");
  function animate() {
    if (flags !== getMainFlags() || gameState.currentRoom !== "fl3Table" || performance.now() - tablePourStart >= 1600) {
      tablePourStart = null;
    } else {
      requestAnimationFrame(animate);
    }
    renderCanvasRoom();
  }
  animate();
}

function drawTableBeer(ctx) {
  const elapsed = tablePourStart === null ? 1600 : performance.now() - tablePourStart;
  ctx.save();
  ctx.scale(canvas.width / 1024, canvas.height / 1024);
  // Clip the rising surface to the inside of each pottery rim.
  function fillGlass(x, y, rx, ry, progress) {
    if (progress <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();
    const level = y + ry * (2 - 1.55 * Math.min(1, progress));
    const gold = ctx.createLinearGradient(x - rx, y, x + rx, y);
    gold.addColorStop(0, "#a54c04");
    gold.addColorStop(0.55, "#ffc32c");
    gold.addColorStop(1, "#dc8008");
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.ellipse(x, level, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffe9a1";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }
  fillGlass(219, 62, 131, 32, elapsed / 950);
  fillGlass(645, 277, 77, 40, (elapsed - 950) / 650);
  ctx.restore();
}

const INVENTORY_CAPACITY = 14;
function addItem(itemId) {
  playSE("se-item");
  if (gameState.inventory.length < INVENTORY_CAPACITY) {
    gameState.inventory.push(itemId);
    updateInventoryDisplay();
    return true;
  } else {
    updateMessage("アイテム欄がいっぱいだ。どこかで減らしてこよう");
    return false;
  }
}

function removeItem(itemId) {
  const slot = gameState.selectedItemSlot;
  const index = gameState.inventory[slot] === itemId ? slot : gameState.inventory.indexOf(itemId);
  if (index !== -1) {
    gameState.inventory.splice(index, 1);
    gameState.selectedItem = null;
    gameState.selectedItemSlot = null;
    updateInventoryDisplay();
  }
}

function hasItem(itemId) {
  return gameState.inventory.includes(itemId);
}

function getInventoryPageSize() {
  return window.matchMedia("(max-width: 600px)").matches ? 5 : 7;
}

function getInventoryPageCount() {
  return Math.max(1, Math.ceil(gameState.inventory.length / getInventoryPageSize()));
}

function clampInventoryPage(page) {
  return Math.min(Math.max(page, 0), getInventoryPageCount() - 1);
}

function ensureInventoryPageState() {
  if (typeof gameState.inventoryPage !== "number" || Number.isNaN(gameState.inventoryPage)) {
    gameState.inventoryPage = 0;
  }
  gameState.inventoryPage = clampInventoryPage(gameState.inventoryPage);
}

function setInventoryPage(page) {
  ensureInventoryPageState();
  const nextPage = clampInventoryPage(page);
  if (gameState.inventoryPage === nextPage) return;
  gameState.inventoryPage = nextPage;
  updateInventoryDisplay();
}

function useItem(slotIndex) {
  const clickedItem = gameState.inventory[slotIndex];
  if (!clickedItem) return;

  if (gameState.selectedItemSlot === slotIndex) {
    gameState.selectedItem = null;
    gameState.selectedItemSlot = null;
    updateMessage("アイテム選択を解除しました。");
    updateInventoryDisplay();
    return;
  }

  const selected = gameState.inventory[gameState.selectedItemSlot];
  if ((selected === "ringNoStone" && clickedItem === "stoneRed") ||
    (selected === "stoneRed" && clickedItem === "ringNoStone")) {
    gameState.inventory[gameState.inventory.indexOf("ringNoStone")] = "ringWithStone";
    gameState.inventory.splice(gameState.inventory.indexOf("stoneRed"), 1);
    clearUsingItem();
    playSE("se-item");
    markProgress("ringWithStone");
    showObj(null, "赤い石の指輪", IMAGES.items.ringWithStone, "指輪に赤い石をはめた。");
    return;
  }

  // ★通常の選択
  gameState.selectedItem = clickedItem;
  gameState.selectedItemSlot = slotIndex;
  updateMessage("アイテムを選択した。");
  updateInventoryDisplay();
}

function clearUsingItem(silent = true) {
  gameState.usingItem = null;
  gameState.selectedItem = null;
  gameState.selectedItemSlot = null;
  updateInventoryDisplay();
  // silent=true ならメッセージ更新もしない（失敗時は無音）
  if (!silent) updateMessage("アイテム選択を解除しました。");
}


function getItemName(itemId) {
  return IMAGES.itemNames[itemId] ?? itemId;
}

function openInventoryItemDetail(itemId, slotIndex, fallbackSrc) {
  if (gameState.fx?.lockInput) return;
  const src = getInventoryItemImage(itemId) || fallbackSrc;
  const title = getItemName(itemId);
  const buttons = [{ text: "閉じる", action: "close" }];
  if (src) {
    showImageModal(title, src, null, buttons);
  } else {
    showModal(title, "", buttons);
  }
}

function renderNavigation() {
  const navDiv = document.querySelector(".navigation");
  navDiv.innerHTML = "";
  if (!canUseNavigation()) return;

  const isMobile = window.matchMedia("(max-width: 600px)").matches;

  if (isMobile) {
    const btn = document.createElement("button");
    btn.className = "nav-btn";
    btn.textContent = "ナビ";
    btn.onclick = () => openNavModal();
    navDiv.appendChild(btn);
    return;
  }

  // PCは従来通り（ルームボタン並べる）
  gameState.openRooms
    .filter(isNavigationRoom)
    .forEach((roomId) => {
      const b = document.createElement("button");
      b.className = "nav-btn";
      b.textContent = rooms[roomId].name;
      b.onclick = () => changeRoom(roomId);
      navDiv.appendChild(b);
    });
}

function openNavModal() {
  if (!canUseNavigation()) return;
  const cur = gameState.currentRoom;
  const listHtml = `
    <div style="display:flex;flex-direction:column;gap:10px;max-height:60vh;overflow:auto;">
      ${gameState.openRooms
      .filter(isNavigationRoom)
      .map((roomId) => {
        const isHere = roomId === cur;
        return `
          <button class="nav-btn" style="width:100%; opacity:${isHere ? 0.5 : 1};"
            ${isHere ? "disabled" : ""}
            onclick="(function(){ closeModal(); changeRoom('${roomId}'); })()">
            ${rooms[roomId].name}${isHere ? "（ここ）" : ""}
          </button>
        `;
      })
      .join("")}
    </div>
  `;
  showModal("移動先", listHtml, [{ text: "閉じる", action: "close" }]);
}

function canUseNavigation() {
  const roomId = gameState.currentRoom;
  return !END_IDS.has(roomId);
}

function isNavigationRoom(roomId) {
  return ["fl1Radder", "fl2Ladder", "fl3Kitchen", "fl3Playroom"].includes(roomId);
}

function addNaviItem(room) {
  if (!isNavigationRoom(room)) return false;
  if (!gameState.openRooms.includes(room)) {
    gameState.openRooms.push(room);
    return true;
  }
  return false;
}

function updateInventoryDisplay() {
  ensureInventoryPageState();
  const slots = document.querySelectorAll(".inventory-slot");
  const prevButton = document.getElementById("inventoryPrev");
  const nextButton = document.getElementById("inventoryNext");
  const inspectButton = document.getElementById("inventoryInspect");
  const clearButton = document.getElementById("inventoryClear");
  const selectedName = document.getElementById("inventorySelectedName");
  const selectedThumb = document.getElementById("inventorySelectedThumb");
  const pageSize = getInventoryPageSize();
  const pageStart = gameState.inventoryPage * pageSize;
  const isMobile = window.matchMedia("(max-width: 600px)").matches;
  const mobileFilledSlotMinSize = "42px";
  slots.forEach((slot, visibleIndex) => {
    slot.style.display = visibleIndex < pageSize ? "flex" : "none";
    if (visibleIndex >= pageSize) return;
    const index = pageStart + visibleIndex;
    slot.innerHTML = "";
    slot.onclick = () => useItem(index);
    slot.dataset.slotIndex = String(index);
    if (gameState.inventory[index]) {
      if (isMobile) {
        slot.style.minWidth = mobileFilledSlotMinSize;
        slot.style.minHeight = mobileFilledSlotMinSize;
      } else {
        slot.style.minWidth = "";
        slot.style.minHeight = "";
      }
      const invItemId = gameState.inventory[index];
      const img = document.createElement("img");
      img.src = getInventoryItemImage(invItemId);
      img.onerror = function () {
        // 画像が読み込めない場合はプレースホルダーを表示
        this.style.display = "none";
        const placeholder = document.createElement("div");
        placeholder.className = "image-placeholder";
        placeholder.textContent = getItemName(invItemId);
        placeholder.style.width = "60px";
        placeholder.style.height = "60px";
        slot.appendChild(placeholder);
      };
      slot.appendChild(img);
      const magBtn = document.createElement("div");
      magBtn.className = "magnifier-btn";
      magBtn.title = "拡大表示";
      magBtn.innerHTML = '<img src="' + BASE_COMMON + '/magnifier.png" alt="拡大">';
      magBtn.onclick = (e) => {
        e.stopPropagation();
        openInventoryItemDetail(gameState.inventory[index], index, img.src);
      };
      slot.appendChild(magBtn);
    } else {
      slot.style.minWidth = "";
      slot.style.minHeight = "";
    }
    if (gameState.selectedItemSlot === index) {
      slot.classList.add("selected");
    } else {
      slot.classList.remove("selected");
    }
  });

  if (prevButton) {
    prevButton.disabled = gameState.inventoryPage <= 0;
    prevButton.onclick = () => setInventoryPage(gameState.inventoryPage - 1);
  }
  if (nextButton) {
    nextButton.disabled = gameState.inventoryPage >= getInventoryPageCount() - 1;
    nextButton.onclick = () => setInventoryPage(gameState.inventoryPage + 1);
  }

  const selectedSlotIndex = typeof gameState.selectedItemSlot === "number" ? gameState.selectedItemSlot : null;
  const selectedItemId = selectedSlotIndex !== null ? gameState.inventory[selectedSlotIndex] : null;

  if (selectedThumb) {
    selectedThumb.innerHTML = "";
    if (selectedItemId && getInventoryItemImage(selectedItemId)) {
      const thumbImg = document.createElement("img");
      thumbImg.src = getInventoryItemImage(selectedItemId);
      thumbImg.alt = getItemName(selectedItemId);
      selectedThumb.appendChild(thumbImg);
    }
  }

  if (selectedName) {
    selectedName.textContent = selectedItemId ? getItemName(selectedItemId) : "なし";
  }

  if (inspectButton) {
    inspectButton.disabled = !selectedItemId;
    inspectButton.onclick = () => {
      if (!selectedItemId) return;
      openInventoryItemDetail(selectedItemId, selectedSlotIndex, getInventoryItemImage(selectedItemId));
    };
  }

  if (clearButton) {
    clearButton.disabled = !selectedItemId;
    clearButton.onclick = () => {
      if (!selectedItemId) return;
      clearUsingItem(false);
    };
  }
}

// メッセージ更新
function updateMessage(message) {
  document.getElementById("msgText").textContent = message;
}

function clickWrap(fn) {
  return function (...args) {
    fn.apply(this, args);
    clearUsingItem();
  };
}

function cycleClickMessages(id, messages) {
  return clickWrap(() => {
    const indexes = gameState.clickMessageIndexes;
    const index = (indexes[id] ?? 0) % messages.length;
    updateMessage(messages[index]);
    indexes[id] = (index + 1) % messages.length;
  });
}

function getMainFlags() {
  gameState.main ??= {};
  gameState.main.flags ??= {};
  return gameState.main.flags;
}

async function inspectClayTablet() {
  const flags = getMainFlags();
  const { crayBefore, crayAfter, sealNoString } = IMAGES.modals;
  if (flags.crayStamped) {
    showObj(null, "模様が刻まれた粘土板", crayAfter, "粘土板に模様が刻まれている。");
    return;
  }
  if (gameState.selectedItem !== "seal") {
    showObj(null, "粘土板がある。まだ柔らかい", crayBefore, "粘土板がある。まだ柔らかい");
    return;
  }

  gameState.fx ??= {};
  gameState.fx.lockInput = true;
  syncGameInput();
  showModal("印章を転がした", '<canvas id="clayStamp" class="showobj-image" width="1024" height="1024"></canvas>', []);
  const ctx = document.getElementById("clayStamp").getContext("2d");
  let timeout;
  try {
    const images = [crayBefore, crayAfter, sealNoString].map(src => {
      const img = new Image();
      img.src = src;
      return img;
    });
    await Promise.race([
      Promise.all(images.map(img => img.decode())),
      new Promise((_, reject) => { timeout = setTimeout(reject, 8000); }),
    ]);
    clearTimeout(timeout);
    const [before, after, seal] = images;
    const start = performance.now();
    let sounded = false;
    while (true) {
      const now = await new Promise(requestAnimationFrame);
      const elapsed = now - start;
      const t = Math.max(0, Math.min(1, (elapsed - 400) / 2600));
      const x = -100 + 1224 * t;
      ctx.drawImage(before, 0, 0);
      if (t > 0 && !sounded) {
        playSE("se-suribachi");
        sounded = true;
      }
      // 印章の中心（粘土との接点）までを印字済みの画像にする。
      if (x > 0) {
        const width = Math.min(1024, x);
        ctx.drawImage(after, 0, 0, width, 1024, 0, 0, width, 1024);
      }
      if (t > 0 && t < 1) drawRollingSeal(ctx, seal, x);
      if (elapsed >= 3300) break;
    }
    flags.crayStamped = true;
    showObj(null, "粘土板に模様が刻まれた。", crayAfter, "粘土板に模様が刻まれた。");
  } catch {
    closeModal();
    updateMessage("印章の画像を読み込めませんでした。もう一度お試しください。");
  } finally {
    clearTimeout(timeout);
    gameState.fx.lockInput = false;
    syncGameInput();
  }
}

function drawRollingSeal(ctx, seal, x) {
  // 1024pxの素材から円筒を切り出し、移動距離と半径から回転角を求める。
  const angle = x / 94;
  ctx.save();
  ctx.translate(x, 512 + 2 * Math.sin(angle * 2));
  ctx.shadowColor = "rgba(48, 19, 4, 0.6)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = 8;
  ctx.shadowOffsetY = 10;
  ctx.drawImage(seal, 290, 0, 440, 1024, -100, -233, 200, 466);
  ctx.shadowColor = "transparent";
  // 上下の縁を残し、側面の模様を円筒に沿って回す。
  ctx.beginPath();
  ctx.roundRect(-68, -117, 142, 303, 22);
  ctx.clip();
  for (let dx = -68; dx < 74; dx += 2) {
    const longitude = Math.asin(dx / 94) - angle;
    const sourceX = 512 + 150 * Math.sin(longitude);
    ctx.drawImage(seal, sourceX, 255, 5, 666, dx, -117, 2, 303);
  }
  ctx.restore();
}

function ringSnakeBell(snake) {
  if (gameState.selectedItem !== "hammer") {
    updateMessage("鐘がある");
    return;
  }
  playSE("se-bell");
  playSE("se-suribachi");
  getMainFlags().activeSnake = snake;
  renderCanvasRoom();
  updateMessage("鐘を叩いた");
}

function snakeImage(snake) {
  return getMainFlags().activeSnake === snake ? snake + "2" : snake;
}

function repairLadder() {
  const flags = getMainFlags();
  if (flags.ladderFixed) {
    changeRoom("fl2Ladder");
    return;
  }
  if (!["nail", "hammer", "wood"].every(hasItem)) {
    updateMessage("はしごは壊れてしまっている。修理すれば登れるかもしれない。");
    return;
  }

  const overlay = document.getElementById("roomEffectOverlay");
  gameState.fx ??= {};
  gameState.fx.lockInput = true;
  syncGameInput();
  overlay.style.opacity = 1;
  setTimeout(() => {
    playSE("se-kugi");
    removeItem("nail");
    removeItem("wood");
    flags.ladderFixed = true;
    renderCanvasRoom();
    updateMessage("はしごを修理した。");
    setTimeout(() => {
      overlay.style.opacity = 0;
      gameState.fx.lockInput = false;
      syncGameInput();
    }, 1000);
  }, 600);
}

function inspectWalnut(flagKey) {
  if (gameState.selectedItem !== "hammer") {
    return showObj(null, "クルミが落ちている", IMAGES.items.kurumi, "クルミが落ちている");
  }
  playSE("se-hit");
  acquireItemOnce(flagKey, "kurumiCracked", "クルミを割った", IMAGES.modals.crackKurumi, "割れたクルミを手に入れた。");
}

function inspectStorageStraw() {
  const flags = getMainFlags();
  if (!flags.waraBurnt) return updateMessage("わらがある");
  if (flags.lampOnAshes === "lampOn") {
    if (!addItem("lampOn")) return;
    flags.lampOnAshes = null;
    renderCanvasRoom();
    showObj(null, "ランプを手に取った", IMAGES.items.lampOn, "火のついたランプを手に入れた。");
    return;
  }
  if (flags.lampOnAshes === "lampOff") return updateMessage("火のついていないランプが置いてある。");
  if (gameState.selectedItem === "lampOff" && hasItem("lampOff")) {
    removeItem("lampOff");
    flags.lampOnAshes = "lampOff";
    renderCanvasRoom();
    updateMessage("燃えカスの上にランプを置いた。");
    return;
  }
  acquireItemOnce("keyBoxRightTaken", "keyBoxRight", "カギを見つけた", IMAGES.items.keyBoxRight, "燃えカスからカギを手に入れた。");
}

function feedTotemMouse() {
  const flags = getMainFlags();
  if (flags.waraBurnt && flags.lampOnAshes !== "lampOff") {
    return updateMessage("燃やすものがない");
  }
  removeItem("kurumiCracked");
  showImageModal("ネズミがクルミを食べた。", IMAGES.modals.mouseEat, null, [
    {
      text: "次へ", action: () => {
        showModal("!?", `<img class="showobj-image" src="${IMAGES.modals.mouseBeam}" alt="">`,
          [{ text: "閉じる", action: "close" }], playMouseBeam);
      }
    },
  ]);
}

function playMouseBeam() {
  const flags = getMainFlags();
  const lightingLamp = flags.waraBurnt && flags.lampOnAshes === "lampOff";
  const ctx = canvas.getContext("2d");
  gameState.fx ??= {};
  gameState.fx.lockInput = true;
  syncGameInput();
  hoveredAreaIndex = null;
  playSE("se-byun");
  const start = performance.now();
  function frame(now) {
    const ms = Math.max(0, now - start);
    if (ms >= 600) {
      if (lightingLamp) flags.lampOnAshes = "lampOn";
      else flags.waraBurnt = true;
      gameState.fx.lockInput = false;
      syncGameInput();
      renderCanvasRoom();
      updateMessage(lightingLamp ? "ランプに火がついた。" : "藁が燃えてしまった。");
      return;
    }
    renderCanvasRoom();
    ctx.save();
    // 収納の背景画像（1024px）の両目から藁へ。
    ctx.scale(canvas.width / 1024, canvas.height / 1024);
    ctx.globalAlpha = Math.min(1, (600 - ms) / 150);
    ctx.lineCap = "round";
    ctx.shadowColor = "#ff4500";
    ctx.shadowBlur = 12;
    const reach = Math.min(1, ms / 100);
    ctx.beginPath();
    for (const x of [209, 225]) {
      ctx.moveTo(x, 407);
      ctx.lineTo(x + (209 - x) * reach, 407 + 503 * reach);
    }
    ctx.strokeStyle = "#ff541e";
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.strokeStyle = "#fffbdc";
    ctx.lineWidth = 3;
    ctx.stroke();
    if (ms >= 100) {
      const t = (ms - 100) / 500;
      ctx.fillStyle = "#ffdf74";
      for (let i = 0; i < 16; i++) {
        const angle = i * Math.PI / 8;
        const radius = t * (60 + (i % 3) * 25);
        ctx.fillRect(209 + Math.cos(angle) * radius, 910 + Math.sin(angle) * radius - 45 * t, 5, 5);
      }
    }
    ctx.restore();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function usePowerDisk() {
  const flags = getMainFlags();
  if (flags.crystalPlaced) return showDiskPuzzle();
  if (gameState.selectedItem !== "crystal" || !hasItem("crystal")) {
    return updateMessage("六角形のくぼみがある");
  }
  removeItem("crystal");
  flags.crystalPlaced = true;
  playSE("se-gacha");
  renderCanvasRoom();
  updateMessage("円盤にクリスタルをはめた。");
}

function drawPowerCrystal(ctx) {
  ctx.save();
  ctx.scale(canvas.width / 1024, canvas.height / 1024);
  ctx.translate(520, 685);
  const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 115);
  glow.addColorStop(0, "rgba(119,255,237,.46)");
  glow.addColorStop(1, "rgba(119,255,237,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(-115, -115, 230, 230);
  const gem = ctx.createLinearGradient(-12, -15, 10, 20);
  gem.addColorStop(0, "#ebffff");
  gem.addColorStop(0.4, "#32a699");
  gem.addColorStop(1, "#a7fff1");
  ctx.fillStyle = gem;
  ctx.shadowColor = "#73ffeb";
  ctx.shadowBlur = 12;
  ctx.fill(new Path2D("M0 -22 L13 -12 V12 L0 21 L-13 12 V-12 Z"));
  ctx.restore();
}

async function activatePowerRoom() {
  const state = gameState;
  playSE("se-hightech");
  const shake = [
    "none", "translate(-6px, 3px)", "translate(5px, -4px)",
    "translate(-4px, -2px)", "translate(3px, 3px)", "none"
  ];
  const animations = [...document.querySelectorAll(".game-container, .disk-modal")].map(element =>
    element.animate({ transform: shake }, { duration: 150, iterations: 6 })
  );
  await Promise.allSettled(animations.map(animation => animation.finished));
  if (gameState === state) playSE("se-gogogo");
}

function showDiskPuzzle() {
  const flags = getMainFlags();
  showModal("円盤", `
    <canvas id="powerDisk" width="1024" height="1024" aria-label="回したい輪をタップ"></canvas>
    <div id="diskStatus" role="status">読み込み中…</div>
  `, [{ text: "閉じる", action: "close" }], null, { contentClass: "disk-modal" });
  const disk = document.getElementById("powerDisk");
  const status = document.getElementById("diskStatus");
  const ctx = disk.getContext("2d");
  const image = new Image();
  // circle.webp の中心と、固定部分から外周までの境界（画像ピクセル）。
  const center = 508;
  const radii = [138, 258, 378, 505];
  const step = Math.PI / 4;
  let rotating = false;
  function draw(active = -1, progress = 1) {
    ctx.clearRect(0, 0, disk.width, disk.height);
    ctx.save();
    ctx.translate(center, center);
    for (let i = 3; i >= 0; i--) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, radii[i], 0, Math.PI * 2);
      ctx.clip();
      const turns = i === 0 ? 0 : flags.diskTurns[i - 1];
      const moving = i - 1 === active && i > 0;
      ctx.rotate((turns - (moving ? 1 - progress : 0)) * step);
      ctx.drawImage(image, -center, -center);
      if (moving) {
        ctx.fillStyle = "rgba(255,220,115,.2)";
        ctx.fill();
      }
      ctx.restore();
      if (i < 3 && !flags.diskSolved) {
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#281509";
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function refresh() {
    draw();
    disk.classList.toggle("solved", flags.diskSolved);
    status.textContent = flags.diskSolved ? "絵柄が揃った。" : "回転できそうだ。";
  }
  image.onerror = () => { status.textContent = "円盤の画像を読み込めませんでした。"; };
  image.onload = refresh;
  image.src = IMAGES.modals.circle;
  disk.onclick = event => {
    if (!image.naturalWidth || rotating || flags.diskSolved) return;
    const rect = disk.getBoundingClientRect();
    const x = (event.clientX - rect.left) * disk.width / rect.width - center;
    const y = (event.clientY - rect.top) * disk.height / rect.height - center;
    const radius = Math.hypot(x, y);
    const ring = radii.findIndex(r => radius <= r) - 1;
    if (ring < 0) return;
    rotating = true;
    playSE("se-modal-click");
    flags.diskTurns[ring] = (flags.diskTurns[ring] + 1) % 8;
    flags.diskSolved = flags.diskTurns.every(turn => turn === 0);
    if (flags.diskSolved) {
      markProgress("diskSolved");
      updateMessage("円盤の絵柄が揃った。");
    }
    const start = performance.now();
    function animate(now) {
      if (!disk.getClientRects().length && !flags.diskSolved) return;
      const t = Math.max(0, (now - start) / 300);
      if (t < 1) {
        draw(ring, t * (2 - t));
        requestAnimationFrame(animate);
        return;
      }
      rotating = false;
      refresh();
      if (flags.diskSolved && flags === getMainFlags()) activatePowerRoom();
    }
    requestAnimationFrame(animate);
  };
}

function bookshelfMoved() {
  return gameState.fl1BookShelf.flags.backgroundState === 1;
}

function moveBookshelf() {
  const state = gameState;
  const overlay = document.getElementById("roomEffectOverlay");
  state.fx ??= {};
  state.fx.lockInput = true;
  syncGameInput();
  hoveredAreaIndex = null;
  playSE("se-gogogo");
  overlay.style.opacity = 1;
  setTimeout(() => {
    if (gameState === state) {
      removeItem("keyBookshelf");
      state.fl1BookShelf.flags.backgroundState = 1;
      renderCanvasRoom();
      updateMessage("本棚が動いて、奥に通路が現れた。");
    }
    setTimeout(() => {
      overlay.style.opacity = 0;
      state.fx.lockInput = false;
      syncGameInput();
    }, 400);
  }, 650);
}

function takeBookshelfKey() {
  acquireItemOnce("keyBookshelfTaken", "keyBookshelf", "本棚の鍵を見つけた", IMAGES.modals.getKeyBookshelf, "本棚の鍵を手に入れた。");
  if (!getMainFlags().keyBookshelfTaken) renderCanvasRoom();
}

function showDeskBoxLock() {
  const icons = ["iconBear", "iconHorse", "iconEagle", "iconMouse", "iconFrog", "iconbeaver"];
  const names = ["クマ", "ウマ", "ワシ", "ネズミ", "カエル", "ビーバー"];
  const solution = ["iconBear", "iconEagle", "iconHorse"];
  const selection = Array(solution.length).fill(icons.indexOf("iconFrog"));
  const cells = selection.map(() => '<button type="button"><img alt=""></button>').join("");
  showModal("工具箱", `
    <div id="deskBoxLock" class="drawer-grid desk-drawer-grid">${cells}</div>
    <p id="deskBoxStatus" role="status"></p>
  `, [
    {
      text: "OK", action: () => {
        if (!solution.every((key, i) => icons[selection[i]] === key)) {
          status.textContent = "工具箱は開かない。";
          return;
        }
        getMainFlags().openBoxDesk = true;
        markProgress("unlock_openBoxDesk", { flagKey: "openBoxDesk" });
        closeModal();
        playSE("se-clear");
        renderCanvasRoom();
        updateMessage("工具箱の鍵が開いた。");
        if (!getMainFlags().hammerTaken) {
          acquireItemOnce("hammerTaken", "hammer", "ハンマーを手に入れた", IMAGES.modals.getHammer, "ハンマーを手に入れた。");
        }
      }
    },
    { text: "閉じる", action: "close" },
  ]);
  const status = document.getElementById("deskBoxStatus");
  document.getElementById("deskBoxLock").querySelectorAll("button").forEach((button, i) => {
    const img = button.querySelector("img");
    function renderIcon() {
      img.src = IMAGES.modals[icons[selection[i]]];
      button.setAttribute("aria-label", `${i + 1}マス目：${names[selection[i]]}`);
    }
    renderIcon();
    button.onclick = () => {
      selection[i] = (selection[i] + 1) % icons.length;
      renderIcon();
      status.textContent = "";
    };
  });
}

const horseStart = { x: 47.9, y: 34.5, width: 17.1, height: 17.3 };
const horseAtHay = { x: 32.6, y: 39.1, width: 21.5, height: 21.5 };

function horsePose() {
  return gameState.fx?.horse ?? (getMainFlags().horseFed ? horseAtHay : horseStart);
}

async function feedHorse() {
  if (!hasItem("carrot") || gameState.fx?.lockInput || getMainFlags().horseFed) return;
  const state = gameState;
  state.fx ??= {};
  state.fx.lockInput = true;
  syncGameInput();
  hoveredAreaIndex = null;
  removeItem("carrot");
  updateMessage("わらの上にニンジンを置いた。");
  const start = performance.now();
  let bitten = false;
  try {
    while (true) {
      const now = await new Promise(requestAnimationFrame);
      if (gameState !== state) return;
      const ms = now - start;
      const t = Math.min(1, Math.max(0, (ms - 500) / 1500));
      const progress = t * t * (3 - 2 * t);
      const pose = {};
      for (const key of Object.keys(horseStart)) {
        pose[key] = horseStart[key] + (horseAtHay[key] - horseStart[key]) * progress;
      }
      pose.y -= 0.45 * Math.abs(Math.sin(t * Math.PI * 5));
      pose.eating = ms >= 2000 && ms < 3500;
      pose.carrotVisible = ms < 2500;
      state.fx.horse = pose;
      if (!bitten && !pose.carrotVisible) {
        bitten = true;
        playSE("se-eat");
        updateMessage("馬がニンジンを食べた。");
      }
      if (ms >= 4000) break;
      renderCanvasRoom();
    }
    getMainFlags().horseFed = true;
    updateMessage("馬の後ろに操作盤があった。");
  } finally {
    delete state.fx.horse;
    state.fx.lockInput = false;
    syncGameInput();
    renderCanvasRoom();
  }
}

function showBeerCabinet() {
  const flags = getMainFlags();
  function takeBeer() {
    acquireItemOnce("beerTaken", "beer", "キャビネットからビールを見つけた", IMAGES.items.beer, "ビールを手に入れた。");
  }
  if (flags.beerTaken || flags.beerCabinetUnlocked) return takeBeer();

  const order = ["iconLion", "iconRabbit", "iconMonkey", "iconBearFairy"];
  const solution = ["iconRabbit", "iconBearFairy", "iconMonkey", "iconLion"];
  const names = { iconLion: "ライオン", iconRabbit: "ウサギ", iconMonkey: "サル", iconBearFairy: "クマ妖精" };
  let selected = null;
  showModal("壺の絵のキャビネット", `
    <div id="beerCabinet" class="drawer-grid">
      ${order.map(() => '<button type="button"><img alt=""></button>').join("")}
    </div>
    <div id="beerCabinetStatus" role="status"></div>
  `, [
    { text: "OK", action: submit },
    { text: "閉じる", action: "close" }
  ]);
  const status = document.getElementById("beerCabinetStatus");
  const buttons = document.querySelectorAll("#beerCabinet button");
  function submit() {
    if (!order.every((icon, index) => icon === solution[index])) {
      status.textContent = "キャビネットは開かない。";
      return;
    }
    flags.beerCabinetUnlocked = true;
    closeModal();
    takeBeer();
  }
  function render() {
    buttons.forEach((button, i) => {
      const img = button.querySelector("img");
      img.src = IMAGES.modals[order[i]];
      img.alt = names[order[i]];
      button.setAttribute("aria-pressed", String(i === selected));
    });
  }
  buttons.forEach((button, i) => {
    button.onclick = () => {
      status.textContent = "";
      if (selected === null) {
        selected = i;
      } else {
        [order[selected], order[i]] = [order[i], order[selected]];
        selected = null;
      }
      render();
    };
  });
  render();
}

function showControlPanel() {
  const flags = getMainFlags();
  flags.controlPanelSeen = true;
  if (flags.controlUnlocked) {
    showObj(null, "操作盤", IMAGES.modals.controlPanel, "操作盤はすでに解除されている。");
    return;
  }

  const solution = "↑→↓←";
  let input = "";
  function submit() {
    if (input !== solution) {
      input = "";
      status.hidden = false;
      status.textContent = "反応がない。";
      return;
    }
    flags.controlUnlocked = true;
    markProgress("unlock_controlUnlocked");
    playSE("se-hanko");
    renderCanvasRoom();
    showModal("どこかで音がした。", "", [{ text: "閉じる", action: "close" }]);
  }

  showModal("操作盤", `
    <img class="showobj-image control-panel-image" src="${IMAGES.modals.controlPanel}" alt="操作盤">
    <div id="controlPad" class="drawer-grid">
      <button type="button" aria-label="上">↑</button>
      <button type="button" aria-label="右">→</button>
      <button type="button" aria-label="下">↓</button>
      <button type="button" aria-label="左">←</button>
    </div>
    <div id="controlStatus" role="status" hidden></div>
  `, [
    { text: "OK", action: submit },
    { text: "閉じる", action: "close" },
  ]);
  const status = document.getElementById("controlStatus");
  document.getElementById("controlPad").querySelectorAll("button").forEach(button => {
    button.onclick = () => {
      if (input.length === solution.length) return;
      input += button.textContent;
      status.hidden = true;
    };
  });
}

function takeCarrot() {
  acquireItemOnce("carrotTaken", "carrot", "ニンジンを見つけた", IMAGES.modals.getCarrot, "ニンジンを手に入れた。");
}

function showSymbolLock(title, symbols, solution, flagKey, gridClass = "", aboveGrid = "", onUnlock) {
  const selection = Array(solution.length).fill(0);
  const cells = selection.map((_, index) =>
    `<button type="button" aria-label="${index + 1}文字目：${symbols[0]}"><span class="notranslate" translate="no">${symbols[0]}</span></button>`
  ).join("");
  const submit = () => {
    if (selection.map(index => symbols[index]).join("") !== solution) {
      status.textContent = `${title}は開かない。`;
      return;
    }
    getMainFlags()[flagKey] = true;
    markProgress(`unlock_${flagKey}`, { flagKey });
    closeModal();
    playSE("se-clear");
    updateMessage(`${title}の鍵が開いた。`);
    onUnlock?.();
  };

  showModal(title, `${aboveGrid}<div id="symbolLockGrid" class="drawer-grid ${gridClass}" role="group" aria-label="${title}の鍵">${cells}</div>
    <p id="symbolLockStatus" role="status"></p>`, [
    { text: "OK", action: submit },
    { text: "閉じる", action: "close" },
  ]);
  const status = document.getElementById("symbolLockStatus");
  document.getElementById("symbolLockGrid").querySelectorAll("button").forEach((button, index) => {
    const symbol = button.querySelector("span");
    button.onclick = () => {
      selection[index] = (selection[index] + 1) % symbols.length;
      const letter = symbols[selection[index]];
      symbol.textContent = letter;
      button.setAttribute("aria-label", `${index + 1}文字目：${letter}`);
      status.textContent = "";
    };
  });
}

function showObj(flagKey, title, imgSrc, msg, altImgSrc, msgEn) {
  if (flagKey && !getMainFlags()[flagKey]) {
    getMainFlags()[flagKey] = true;
    markProgress(`important_flag_${flagKey}`, { flagKey });
  }
  showImageModal(title, imgSrc, altImgSrc, [{ text: "閉じる", action: "close" }]);
  updateMessage(uiLang === "en" && altImgSrc ? msgEn || msg : msg);
}

function showDetailImageModal(title, src, detailSrc, label) {
  updateMessage(title);
  showImageModal(title, src, null, [{ text: "閉じる", action: "close" }], async event => {
    const button = event.currentTarget;
    button.disabled = true;
    const detail = new Image();
    detail.className = "showobj-image";
    detail.alt = title;
    detail.src = detailSrc;
    try {
      await detail.decode();
    } catch {
      button.disabled = false;
      return;
    }
    if (!button.isConnected) return;
    button.replaceChildren(detail);
    button.style.cursor = "default";
    button.setAttribute("aria-label", title);
  }, label);
}

function showImageModal(title, imgSrc, altImgSrc, buttons, onImageClick, imageButtonLabel = "商品案内を見る") {
  const imgId = "objImg_" + Date.now();
  const src = uiLang === "en" && altImgSrc ? altImgSrc : imgSrc;
  const img = `<img id="${imgId}" class="showobj-image" src="${src}" alt="">`;
  const content = onImageClick
    ? `<button id="${imgId}_button" class="showobj-image-button" type="button" aria-label="${imageButtonLabel}">${img}</button>`
    : img;

  if (altImgSrc) {
    buttons = [{
      text: "🌐 EN/JP",
      action: () => {
        const img = document.getElementById(imgId);
        if (!img) return;

        uiLang = uiLang === "en" ? "jp" : "en";
        img.src = uiLang === "en" ? altImgSrc : imgSrc;
      },
    }, ...buttons];
  }

  showModal(title, content, buttons);
  if (onImageClick) {
    document.getElementById(imgId + "_button").onclick = onImageClick;
  }
}

function showImagePages(title, pages, index = 0) {
  const { src, alt } = pages[index];
  const buttons = [];
  if (index > 0) {
    buttons.push({ text: "←", action: () => showImagePages(title, pages, index - 1) });
  }
  if (index < pages.length - 1) {
    buttons.push({ text: "→", action: () => showImagePages(title, pages, index + 1) });
  }
  buttons.push({ text: "閉じる", action: "close" });
  showModal(title, `<img class="showobj-image" src="${src}" alt="${alt}">`, buttons);
}

function modalAnimation(frames) {
  return `<div class="modal-anim">${frames.map(src => `<img src="${src}" alt="">`).join("")}</div>`;
}

function acquireItemOnce(flagKey, itemId, title, imgSrc, msg, onAfterClose) {
  const flags = getMainFlags();
  if (flags[flagKey]) {
    updateMessage("もう何もない");
    return;
  }
  if (!addItem(itemId)) return;

  flags[flagKey] = true;
  markProgress(`acquire_${flagKey}`, { item: itemId });
  renderCanvasRoom();

  const content = Array.isArray(imgSrc)
    ? modalAnimation(imgSrc)
    : `<img class="showobj-image" src="${imgSrc}" alt="">`;
  showModal(title, content, [{ text: "閉じる", action: "close" }], onAfterClose);
  updateMessage(msg);
}

function handleAreaClick(action, event) {
  ACTION_HANDLERS[action]?.(event);
}

const ACTION_HANDLERS = {};

let bgmEnabled = true;

function playBGM() {
  bgm.play().catch(error => {
    if (error.name === "NotAllowedError" || error.name === "AbortError") return;
    bgmEnabled = false;
    updateBGMButton();
  });
}

function toggleBGM() {
  bgmEnabled = !bgmEnabled;
  if (bgmEnabled) {
    playBGM();
  } else {
    bgm.pause();
  }
  updateBGMButton();
}

// モーダルと演出が重なる場合は、両方が終了するまで背面の操作を止める。
function syncGameInput() {
  const modalOpen = document.getElementById("modal").style.display === "flex";
  document.querySelector(".game-container").inert = modalOpen || !!gameState.fx?.lockInput;
}

// モーダル表示
function showModal(title, content, buttons, onSequenceSuccess, options) {
  options = options || {};
  const modalContent = document.getElementById("modalContent");
  modalContent.className = "modal-content";
  if (options.contentClass) modalContent.classList.add(...options.contentClass.split(/\s+/).filter(Boolean));
  let modalHtml = `<h3>${title}</h3><div>${content}</div>`;
  if (buttons && buttons.length > 0) {
    const columnStyle = options.columnButtons ? "display:flex; flex-direction:column; gap:12px; align-items:stretch;" : "text-align:center; display:flex; gap:10px; justify-content:center;";

    modalHtml += `<div id="modalButtons" style="${columnStyle}"></div>`;
    modalHtml += `<div id="modalClose" style="margin-top:25px;text-align:center;"></div>`;
  }
  modalContent.innerHTML = modalHtml;
  const closeButton = buttons?.find(button => button.action === "close");
  if (closeButton) {
    const closeBar = document.createElement("div");
    closeBar.className = "modal-top-close-bar";
    const topClose = document.createElement("button");
    topClose.type = "button";
    topClose.className = "modal-top-close";
    topClose.textContent = "×";
    topClose.setAttribute("aria-label", "モーダルを閉じる");
    topClose.onclick = () => {
      closeModal();
      if (typeof onSequenceSuccess === "function") onSequenceSuccess();
    };
    closeBar.appendChild(topClose);
    modalContent.prepend(closeBar);
  }
  modalContent.scrollTop = 0;
  modalContent.scrollLeft = 0;
  document.getElementById("modal").style.display = "flex";
  syncGameInput();

  if (!buttons || buttons.length === 0) return;

  // 画像/通常ボタンとcloseボタンで分ける
  const modalButtons = document.getElementById("modalButtons");
  const modalClose = document.getElementById("modalClose");

  buttons.forEach((button, idx) => {
    // 閉じるボタンは下へ
    if (button.action === "close") {
      const btn = document.createElement("button");
      btn.textContent = button.text || "閉じる";
      btn.className = "modal-close-btn";
      btn.onclick = function () {
        closeModal();
        if (typeof onSequenceSuccess === "function") {
          onSequenceSuccess();
        }
      };
      modalClose.appendChild(btn);
    } else {
      const btn = document.createElement("button");
      btn.style.margin = "0 10px 10px 0";
      if (button.img) {
        btn.innerHTML = `<img src="${button.img}" alt="${button.text || ""}" style="width:80px;height:80px;vertical-align:middle;">`;
      } else {
        btn.textContent = button.text;
        btn.className = "text-btn";
      }
      if (button.style) btn.style.cssText += button.style;
      btn.onclick = function () {
        if (button.action === "restart") {
          restartGame();
        } else if (typeof button.action === "function") {
          button.action();
        } else if (typeof button.action === "string") {
          closeModal();
          handleAreaClick(button.action);
        }
      };
      modalButtons.appendChild(btn);
    }
  });
}

function closeModal() {
  document.getElementById("modal").style.display = "none";
  syncGameInput();
  // 次のモーダルが登録されていれば表示
  if (window._nextModal) {
    // 登録内容は {title, content, buttons, after} オブジェクト
    let modal = window._nextModal;
    window._nextModal = null; // クリア

    if (typeof modal === "function") {
      try {
        modal();
      } catch (e) { }
      window.dispatchEvent(new Event("modal:closed"));
      return;
    }

    if (modal.before) modal.before();
    showModal(modal.title, modal.content, modal.buttons);
    if (modal.after) modal.after();
  }
  window.dispatchEvent(new Event("modal:closed"));
}

async function showHammerBadEnd() {
  const { badendHammer1, badendHammer2 } = IMAGES.modals;
  showBadEnd("【BAD END】クマ妖精は勢いよくハンマーを振り下ろした。", badendHammer1);
  const first = document.querySelector("#modalContent .showobj-image");
  const second = new Image();
  second.src = badendHammer2;
  try {
    await Promise.all([
      first.decode().then(() => new Promise(resolve => setTimeout(resolve, 500))),
      second.decode(),
      playSE("se-punch"),
    ]);
  } catch {
    return;
  }
  if (!first.isConnected || !first.getClientRects().length) return;
  first.src = badendHammer2;

}

function showBadEnd(title, image) {
  ANA.once("ending", "badEnd", {
    ending: "badEnd",
    time_sec: Math.round((Date.now() - playStartedAt) / 1000),
  });
  const wasPlaying = !bgm.paused;
  bgm.pause();
  playSE("se-uwaa");
  showImageModal(title, image, null, [{
    text: "最初から",
    action: () => {
      document.getElementById("se-uwaa")?.pause();
      restartGame();
      if (wasPlaying) bgm.play().catch(updateBGMButton);
    },
  }]);
  updateMessage(title);
}

function restartGame() {
  gameState = getDefaultGameState();
  playStartedAt = Date.now();
  hintCount = 0;
  ANA.reset();

  closeModal();
  initGame();
}

function updateBGMButton() {
  bgmToggle.setAttribute("aria-pressed", String(bgmEnabled));
  bgmToggle.textContent = bgmEnabled ? "🔊 BGM" : "🔇 BGM";
}

bgm.src = DEFAULT_BGM;
bgm.volume = 0.25;
playBGM();
window.addEventListener("click", (event) => {
  if (bgmEnabled && bgm.paused && !bgmToggle.contains(event.target)) playBGM();
}, { once: true });

document.getElementById("modalContent").addEventListener("click", (event) => {
  if (event.target.closest(".drawer-grid button:enabled")) playSE("se-modal-click");
}, { capture: true });

// 古いHTMLがキャッシュに残っている場合も、追加した効果音を使えるようにする。
for (const [id, file] of [["se-uwaa", "uwaa.wav"], ["se-tea", "tea.mp3"]]) {
  if (document.getElementById(id)) continue;
  const audio = new Audio("sounds/common/" + file);
  audio.id = id;
  document.body.appendChild(audio);
}

function playSE(id) {
  const se = document.getElementById(id);
  if (!se) return;
  try {
    if (se.currentTime > 0) se.currentTime = 0;
    se.play()?.catch(() => { });
  } catch (error) {
    console.warn("効果音を再生できませんでした", id, error);
  }
}

const sceneImages = new Map();
const retryDelays = [1000, 2000, 4000];
const sceneLoading = document.getElementById("sceneLoading");
const sceneLoadingText = document.getElementById("sceneLoadingText");
const retryScene = document.getElementById("retryScene");

function showSceneLoading(failed) {
  if (!sceneLoading.hidden && retryScene.hidden === !failed) return;
  canvas.inert = true;
  sceneLoading.hidden = false;
  sceneLoadingText.textContent = failed ? "画像を読み込めませんでした。" : "画像を読み込んでいます…";
  retryScene.hidden = !failed;
}

retryScene.onclick = () => {
  loadSceneImage(currentBackground(), 0, true);
  renderCanvasRoom();
};

function loadSceneImage(src, attempt = 0, manual = false) {
  const img = new Image();
  const entry = { img, attempt, failed: false, pendingRetry: false };
  sceneImages.set(src, entry);
  const timeout = setTimeout(() => finish(false), 20000);
  function finish(ok) {
    clearTimeout(timeout);
    img.onload = img.onerror = null;
    if (sceneImages.get(src) !== entry) return;
    entry.failed = !ok;
    if (!ok) img.removeAttribute("src");
    renderCanvasRoom();
  }
  img.onload = () => finish(true);
  img.onerror = () => finish(false);
  if (src === currentBackground()) img.fetchPriority = "high";
  img.src = (manual || attempt) && location.protocol !== "file:"
    ? src + "?retry=" + Date.now() : src;
}

// 先読み失敗時は、実際に表示する画像だけを再取得する。
function getSceneImage(src) {
  const entry = sceneImages.get(src);
  if (!entry) return null;
  if (!entry.failed) return entry.img.complete && entry.img.naturalWidth ? entry.img : null;
  if (!entry.pendingRetry && entry.attempt < retryDelays.length) {
    entry.pendingRetry = true;
    setTimeout(() => {
      if (sceneImages.get(src) === entry) loadSceneImage(src, entry.attempt + 1);
    }, retryDelays[entry.attempt]);
  }
  return null;
}

function preloadImages() {
  const sources = [
    currentBackground(),
    ...Object.values(IMAGES.rooms).flat(),
    ...Object.values(IMAGES.items),
  ];
  for (const src of new Set(sources)) loadSceneImage(src);
}

const startupModalSources = [];

async function preloadModalImage(src, priority) {
  const img = new Image();
  img.fetchPriority = priority;
  img.src = src;
  // 表示時の読み込みで再試行できるよう、先読みの失敗で進行を止めない。
  await img.decode().catch(() => { });
}

async function preloadRemainingModalImages() {
  const sources = new Set(Object.values(IMAGES.modals));
  for (const src of startupModalSources) sources.delete(src);

  for (const src of sources) {
    await preloadModalImage(src, "low");
  }
}

function isSaveBlocked() {
  return gameState.fx?.lockInput;
}

function saveGameToSlot(slotIndex) {
  if (isSaveBlocked()) {
    updateMessage("演出が終わってからセーブしてください。");
    return;
  }
  const toSave = { ...gameState, __version: SAVE_VERSION };
  // 演出中だけ使う状態は保存しない。
  delete toSave.fx;

  const payload = {
    data: toSave,
    savedAt: Date.now(),
  };

  localStorage.setItem(SAVE_KEYS[slotIndex], JSON.stringify(payload));
  updateMessage(`セーブ${slotIndex + 1}に保存しました！`);
}

function loadGameFromSlot(slotIndex) {
  const raw = localStorage.getItem(SAVE_KEYS[slotIndex]);
  if (!raw) {
    updateMessage(`セーブ${slotIndex + 1}のデータがありません`);
    return;
  }

  let saved;
  try {
    const parsed = JSON.parse(raw);
    // 新形式：{ data: {...}, savedAt: ... }
    if (parsed && parsed.data) {
      saved = parsed.data;
    } else {
      // 旧形式：そのまま gameState が入っている
      saved = parsed;
    }
  } catch (e) {
    console.error(e);
    updateMessage("セーブデータの読み込みに失敗しました");
    return;
  }

  if (!saved || saved.__version !== SAVE_VERSION) {
    updateMessage("互換性のないセーブデータは、このひな型では使用できません。");
    return;
  }
  const def = getDefaultGameState();
  const merged = deepMerge(def, saved);
  // 以前の駒は入手場所ごとに別のIDを使っていた。
  const normalizePiece = id => id === "piece1" || id === "piece2" ? "piece" : id;
  merged.inventory = merged.inventory.map(normalizePiece);
  merged.selectedItem = normalizePiece(merged.selectedItem);
  const placed = merged.main.flags.boardPieces;
  for (const square of Object.keys(placed)) placed[square] = normalizePiece(placed[square]);
  // 旧盤面のE2は固定駒になった。解答済みなら完成形を保ち、未解答なら手持ちに戻す。
  if (merged.main.flags.boardSolved) {
    merged.main.flags.boardPieces = { B1: "piece", C3: "piece", D5: "piece" };
  } else if (placed.E2) {
    delete placed.E2;
    if (merged.inventory.length < INVENTORY_CAPACITY) merged.inventory.push("piece");
  }
  const queenCount = merged.inventory.filter(id => id === "piece").length
    + Object.keys(merged.main.flags.boardPieces).length;
  if (merged.main.flags.piecesTaken) merged.main.flags.playroomCabinetUnlocked = true;
  merged.main.flags.piecesTaken = queenCount >= movableQueenCount;
  // 旧セーブでは皿のパンを優先し、皿が空なら手持ちの先頭のパンだけを残す。
  const breadSlot = merged.main.flags.tableBread ? -1 : merged.inventory.findIndex(id => tableBreads.includes(id));
  const inventory = merged.inventory.filter((id, i) => !tableBreads.includes(id) || i === breadSlot);
  if (inventory.length !== merged.inventory.length) {
    merged.inventory = inventory;
    merged.selectedItem = merged.selectedItemSlot = merged.usingItem = null;
  }
  if (merged.main.flags.hammerTaken) merged.main.flags.openBoxDesk = true;
  if (merged.main.flags.nailTaken) merged.main.flags.openBoxStorageRight = true;
  // 過去に演出中に保存されたデータも、操作可能な状態で復元する。
  delete merged.fx;

  if (!Array.isArray(merged.openRooms)) merged.openRooms = def.openRooms.slice();
  merged.openRooms = merged.openRooms.filter(isNavigationRoom);
  if (merged.openRooms.length === 0) merged.openRooms = def.openRooms.slice();
  if (!Object.hasOwn(rooms, merged.currentRoom)) merged.currentRoom = def.currentRoom;

  gameState = merged;

  changeRoom(gameState.currentRoom);
  updateInventoryDisplay();
  updateMessage(`セーブ${slotIndex + 1}をロードしました！`);
}

function getSaveSlotLabel(slotIndex) {
  const raw = localStorage.getItem(SAVE_KEYS[slotIndex]);
  if (!raw) {
    return `セーブ${slotIndex + 1}（空）`;
  }
  try {
    const parsed = JSON.parse(raw);
    const savedAt = parsed.savedAt;
    if (!savedAt) {
      return `セーブ${slotIndex + 1}（日時不明）`;
    }
    const d = new Date(savedAt);
    const jp = d.toLocaleString("ja-JP");
    return `セーブ${slotIndex + 1}（${jp}）`;
  } catch {
    return `セーブ${slotIndex + 1}（読み込みエラー）`;
  }
}

function openLoadMenu() {
  const buttons = [
    {
      text: getSaveSlotLabel(0),
      action: () => {
        loadGameFromSlot(0);
        closeModal();
      },
    },
    {
      text: getSaveSlotLabel(1),
      action: () => {
        loadGameFromSlot(1);
        closeModal();
      },
    },
    { text: "やめる", action: "close" },
  ];

  showModal("ロードするデータを選んでください", "", buttons, null, {
    columnButtons: true,
  });
}

function saveGame() {
  if (isSaveBlocked()) {
    updateMessage("演出が終わってからセーブしてください。");
    return;
  }
  const buttons = [
    {
      text: getSaveSlotLabel(0) + " に上書き保存",
      action: () => {
        saveGameToSlot(0);
        closeModal();
      },
    },
    {
      text: getSaveSlotLabel(1) + " に上書き保存",
      action: () => {
        saveGameToSlot(1);
        closeModal();
      },
    },
    { text: "やめる", action: "close" },
  ];

  showModal("セーブ先を選んでください", "", buttons, null, {
    columnButtons: true,
  });
}

function loadGame() {
  openLoadMenu();
}

function deepMerge(target, source) {
  if (source === undefined || source === null) return target;
  if (Array.isArray(source)) return source.slice();
  if (typeof source === "object") {
    const out = target && typeof target === "object" ? { ...target } : {};
    for (const k of Object.keys(source)) {
      out[k] = deepMerge(target ? target[k] : undefined, source[k]);
    }
    return out;
  }
  return source;
}

function showToast(text, ms = 2600) {
  const el = document.getElementById("toast");
  if (!el) return;
  if (showToast.hideTimer) clearTimeout(showToast.hideTimer);
  el.textContent = text;
  el.style.opacity = "1";
  el.style.transform = "translateX(-50%) translateY(0)";
  showToast.hideTimer = setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateX(-50%) translateY(-8px)";
    showToast.hideTimer = null;
  }, ms);
}

window.addEventListener("resize", () => {
  renderNavigation();
  updateInventoryDisplay();
});

async function startGame() {
  canvas.inert = true;
  updateMessage("画像を読み込んでいます…");
  const startupImages = startupModalSources.map(src => preloadModalImage(src, "high"));
  preloadImages();

  let timeoutId;
  await Promise.race([
    Promise.all(startupImages),
    new Promise(resolve => { timeoutId = setTimeout(resolve, 5000); }),
  ]);
  clearTimeout(timeoutId);

  initGame();
  updateBGMButton();
  void preloadRemainingModalImages();
}

startGame();
