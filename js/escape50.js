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

document.querySelector('a[href="escape50_hint.html"]')?.addEventListener("click", () => {
  hintCount++;
  ANA.send("open_hint", { count: hintCount });
});

const DEV_MODE = new URLSearchParams(location.search).has("dev");
let uiLang = "jp";
const USE_LOCAL_ASSETS = location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname) || location.search.includes("localimg=1");
const BASE_COMMON = USE_LOCAL_ASSETS ? "images" : "https://pub-40dbb77d211c4285aa9d00400f68651b.r2.dev/images";

const I50 = (file) => `${BASE_COMMON}/50/${file}`;

const BGM_BASE = USE_LOCAL_ASSETS
  ? "sounds/50"
  : "https://pub-40dbb77d211c4285aa9d00400f68651b.r2.dev/sounds/50";
const DEFAULT_BGM = `${BGM_BASE}/lu_la_la.mp3`;
const END_BGM = `${BGM_BASE}/night_lounge.mp3`;
const TRUE_END_BGM = `${BGM_BASE}/see_you.mp3`;
const SPECIAL_TRUE_END_BGM = `${BGM_BASE}/yukino_hurumachi.mp3`;

const IMAGES = {
  rooms: {
    mainEntrance: I50("main_entrance.webp"),
    mainShop: I50("main_shop.webp"),
    mainCabinet: I50("main_cabinet.webp"),
    mainShelf: I50("main_shelf.webp"),
    mainRegi: I50("mainRegi.webp"),
    kitchen: I50("kitchen.webp"),
    kitchenShelf: I50("kitchen_shelf.webp"),
    oven: I50("oven.webp"),
    desk: I50("desk.webp"),
    refrigerator: I50("refrigerator.webp"),
    end: I50("end.webp"),
    trueEnd: [I50("true_end.webp"), I50("true_end2.webp")],
  },
  items: {
    bear: `${BASE_COMMON}/bear.webp`,
    bearWithBtn: I50("bear_with_btn.webp"),
    bearWithMikan: I50("bear_with_mikan.webp"),
    bearFlying: I50("bear_flying.webp"),
    dial: I50("dial.webp"),
    arrowRight: `${BASE_COMMON}/common/arrow_right.png`,
    card4: I50("card_4.webp"),
    donut: I50("donut.webp"),
    popCurry: I50("modal_pop_curry.webp"),
    popCurryAburi: I50("modal_pop_curry_aburi.webp"),
    ovenButtonFire: I50("oven_btn_fire.webp"),
    ovenButtonWind: I50("oven_btn_wind.webp"),
    ovenButtonWater: I50("oven_btn_water.webp"),
    ovenButtonSnow: I50("oven_btn_snow.webp"),
    donutDisp: I50("donut_disp.webp"),
    mikan: I50("mikan.webp"),
    breadMandarin: I50("bread_mandarin.webp"),
    breadSpecial: I50("bread_special.webp"),
    btnBlue: I50("btn_blue.webp"),
    btnRed: I50("btn_red.webp"),
    key: I50("key.webp"),
    tongs: I50("tongs.webp"),
    tongsWithDonut: I50("tongs_with_donut.webp"),
    dough: I50("dough.webp"),
    creamcheese: I50("creamcheese.webp"),
    ghost: I50("ghost.webp"),
    cup: I50("cup.webp"),
    cupFilledPowder: I50("cup_filled_powder.webp"),
    recipi: I50("recipe.webp"),
  },
  itemNames: {
    dough: "パン生地",
    dial: "ダイヤル",
    card4: "スタンプカード",
    popCurry: "カレーパンのPOP",
    popCurryAburi: "炙ったカレーパンのPOP",
    mikan: "みかん",
    breadMandarin: "マンダリン・ド・ノエル",
    breadSpecial: "雪の祝福",
    creamcheese: "クリームチーズ",
    btnBlue: "青いボタン",
    btnRed: "赤いボタン",
    key: "鍵",
    tongs: "トング",
    tongsWithDonut: "ドーナツ付きトング",
    cup: "カップ",
    cupFilledPowder: "小麦粉入りのカップ",
    recipi: "レシピ",
  },
  modals: {
    badEnd: I50("badend.webp"),
    mikanShocked: I50("modal_mikan_shocked.webp"),
    mikanUpset: I50("modal_mikan_upset.webp"),
    mikanSmile: I50("modal_mikan_smile.webp"),
    cabinetOpen: I50("modal_cabinet_open.webp"),
    ovenOpen: I50("modal_oven_open.webp"),
    underOvenOpen: I50("modal_under_oven_open.webp"),
    underOvenOpen2: I50("modal_under_oven_open_2.webp"),
    cupScoop: I50("modal_cup_scoop.webp"),
    deskDrawerOpen: I50("modal_desk_drawer_open.webp"),
    mainShelfOpen: I50("modal_main_shelf_open.webp"),
    manual: I50("modal_manual.webp"),
    ghostMandarin1: I50("modal_ghost_mandarin_1.webp"),
    ghostMandarin2: I50("modal_ghost_mandarin_2.webp"),
    ghostSnowpan1: I50("modal_ghost_snowpan_1.webp"),
    ghostSnowpan2: I50("modal_ghost_snowpan_2.webp"),
    goodSmell: I50("modal_good_smell.webp"),
    goodSmellEn: I50("modal_good_smell_en.webp"),
    bearPassBtn: I50("modal_bear_pass_btn.webp"),
    breadcase: I50("modal_breadcase.webp"),
    dialInDrawer: I50("modal_dial_in_drawer.webp"),
    chocochip: I50("modal_choco.webp"),
    cinnamon: I50("modal_cinnamon.webp"),
    posterHeart: I50("modal_poster_heart.webp"),
    tower: I50("modal_tower.webp"),
    popChoco: I50("modal_pop_choco.webp"),
    popChocoEn: I50("modal_pop_choco_en.webp"),
    popCinnamon: I50("modal_pop_cinnamon.webp"),
    popCinnamonEn: I50("modal_pop_cinnamon_en.webp"),
    popMelon: I50("modal_pop_melon.webp"),
    popMelonEn: I50("modal_pop_melon_en.webp"),

    popInStorage: I50("modal_pop_in_storage.webp"),
    popCurryEn: I50("modal_pop_curry_en.webp"),
    popCurryAburiEn: I50("modal_pop_curry_aburi_en.webp"),

    popDonuts: I50("modal_pop_donuts.webp"),
    popDonutsEn: I50("modal_pop_donuts_en.webp"),

    trayDonuts: I50("modal_tray_donuts.webp"),
    trayDonutsTong: I50("modal_tray_donuts_tongs.webp"),
    trayDonutsPut: I50("modal_tray_donuts_put.webp"),
    newspaper: I50("newspaper.webp"),
    newspaperEn: I50("newspaper_en.webp"),
    penstand: I50("modal_penstand.webp"),
    penstand2: I50("modal_penstand_2.webp"),
    penstandBtn: I50("modal_penstand_btn.webp"),

    characterTree: I50("modal_character_tree.webp"),
    threeCards: I50("modal_three_cards.webp"),
    recipeAburi: I50("modal_recipe_aburi.webp"),
    bearCongratulations: I50("modal_bear_congratulations.webp"),
    bearWithMikan: I50("modal_bear_with_mikan.webp"),
    bearWithMikanHightouch: I50("modal_bear_with_mikan_hightouch.webp"),
    bearHintMikan: I50("modal_bear_hint_mikan.webp"),
    bearHintRecipe: I50("modal_bear_hint_recipe.webp"),
    bearCelebration: I50("modal_bear_celebration.webp"),

  }
};

const SAVE_KEY = "escapeGameState50";
const SAVE_VERSION = 1;
const SAVE_KEYS = [SAVE_KEY + "_1", SAVE_KEY + "_2"];
const END_IDS = new Set(["end", "trueEnd"]);

const LOWER_OVEN_SLOTS = [
  { x: 29, y: 39, width: 20, height: 20 },
  { x: 51, y: 39, width: 20, height: 20 },
];
const LOWER_OVEN_BAKE_BUTTON = { x: 38, y: 86, width: 24, height: 11 };
const LOWER_OVEN_CONTROL_BUTTONS = [
  { element: "fire", label: "火", image: "ovenButtonFire" },
  { element: "wind", label: "風", image: "ovenButtonWind" },
  { element: "water", label: "水", image: "ovenButtonWater" },
  { element: "snow", label: "雪", image: "ovenButtonSnow" },
].map((button, index) => ({ ...button, x: 21 + index * 17, y: 73, width: 7, height: 7 }));
const LOWER_OVEN_GLOW_DURATION = 500;
let lowerOvenGlowStartedAt = null;
let lowerOvenGlowFrame = null;

const rooms = {
  mainEntrance: {
    name: "入口",
    clickableAreas: [
      {
        x: 0.2, y: 23.8, width: 18.4, height: 66.8,
        onClick: clickWrap(function () {
          changeRoom("mainCabinet");
        }),
        description: '入り口そばのキャビネット',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 61.5, y: 47.3, width: 11.7, height: 11.0,
        onClick: clickWrap(function () {
          showObj(null, "スノウメロンパン", IMAGES.modals.popMelon, "スノウメロンパンというパンの売り場だ", IMAGES.modals.popMelonEn);
        }),
        description: 'スノウメロンパンのトレイ',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 65.5, y: 59.0, width: 11.6, height: 7.6,
        onClick: clickWrap(function () {
          showProductPop("シナモンロールパン", "シナモンロールの売り場だ", IMAGES.modals.cinnamon,
            IMAGES.modals.popCinnamon, IMAGES.modals.popCinnamonEn);
        }),
        description: 'シナモンロールのトレイ',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 44.4, y: 74.5, width: 22.2, height: 3.8,
        onClick: clickWrap(openEntranceDrawer),
        description: '入り口のパン棚の下の引き出し',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 20.2, y: 29.2, width: 19.3, height: 45.4,
        onClick: clickWrap(openEntranceDoor),
        description: 'ドア',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      roomArrow(88, "arrowRight", "mainShop", "店内へ進む", 90)],
  },
  mainShop: {
    name: "店内",
    clickableAreas: [
      {
        x: 47.9, y: 64.7, width: 12.5, height: 10.6,
        onClick: clickWrap(function () {
          showProductPop("チョコチップパン", "ギャンブルチョコチップパンというパンの売り場だ", IMAGES.modals.chocochip,
            IMAGES.modals.popChoco, IMAGES.modals.popChocoEn);
        }),
        description: 'ギャンブルチョコチップパン',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 36.6, y: 78.6, width: 35.1, height: 9.4,
        onClick: clickWrap(function () {
          const flags = getMainFlags();
          if (flags.setDial) {
            openProductStorage();
            return;
          }

          if (gameState.selectedItem === "dial" && hasItem("dial")) {
            removeItem("dial");
            flags.setDial = true;
            markProgress("install_dial");
            updateMessage("ダイアルを嵌め込んだ");
            playSE("se-metal");
            renderCanvasRoom();
            return;
          }

          updateMessage("なにか嵌め込めそうな穴が開いている。");
        }),
        description: 'パンの商品台下の収納',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 65.0, y: 80.5, width: 3.4, height: 3.0,
        onClick: clickWrap(function () {

        }),
        description: 'ダイヤルを嵌め込む穴',
        zIndex: 5,
        usable: () => false,
        item: { img: 'dial', visible: () => getMainFlags().setDial }
      },
      {
        x: 80.5, y: 27.9, width: 19.3, height: 56.8,
        onClick: clickWrap(function () {
          changeRoom("mainShelf");
        }),
        description: 'パン棚へ',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 46.4, y: 28.3, width: 14.8, height: 29.3,
        onClick: clickWrap(openKitchenDoor),
        description: '奥のドア',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      roomArrow(88, "arrowRight", "mainEntrance", "入口へ戻る", 90)],
  },
  mainCabinet: {
    name: "入口付近", clickableAreas: [
      {
        x: 17.1, y: 34.5, width: 19.7, height: 19.2,
        onClick: clickWrap(function () {
          showObj(null, "ポスター", IMAGES.modals.posterHeart, "ポスターが貼ってある");

        }),
        description: 'ブレッドインユアハートのポスター',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 28.4, y: 15.7, width: 27.9, height: 10.4,
        onClick: clickWrap(function () {
          if (getMainFlags().card4Taken || hasItem("card4")) {
            updateMessage("もうなにもない");
            return;
          }
          showImageModal("ブレッドケースを開けた", IMAGES.modals.breadcase, null, [
            { text: "閉じる", action: "close" },
          ], () => {
            if (!addItem("card4")) return;
            showObj("card4Taken", getItemName("card4"), IMAGES.items.card4, "スタンプカードを手に入れた。");
          }, "カードを取る");
        }),
        description: 'ブレッドケース',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 17.0, y: 71.5, width: 65.7, height: 24.1,
        onClick: clickWrap(openCabinetDoor),
        description: 'キャビネット扉',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      roomArrow(88, "arrowRight", "mainEntrance", "入口へ戻る", 90)
    ]
  },
  mainShelf: {
    name: "店内の棚", clickableAreas: [
      {
        x: 67.5, y: 0.5, width: 30.4, height: 27.8,
        onClick: clickWrap(function () {
          showObj(null, "ミカンが積まれている", IMAGES.modals.tower, "ミカンがクリスマスツリーのように積まれている");

        }),
        description: 'ミカンタワー',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 5.7, y: 31.3, width: 43.4, height: 22.2,
        onClick: clickWrap(function () {
          const title = "ドーナツのトレイ";
          const flags = getMainFlags();
          if (!flags.trayDonutPlaced && gameState.selectedItem === "tongsWithDonut" && hasItem("tongsWithDonut")) {
            removeItem("tongsWithDonut");
            flags.trayDonutPlaced = true;
            markProgress("place_donut_on_tray");
            showModal(title, modalAnimation([IMAGES.modals.trayDonutsTong, IMAGES.modals.trayDonutsPut]), [
              { text: "閉じる", action: "close" },
            ]);
            updateMessage("ドーナツを置いた。");
            return;
          }
          const trayImage = flags.trayDonutPlaced ? IMAGES.modals.trayDonutsPut : IMAGES.modals.trayDonuts;
          showProductPop(title, "ドーナツのトレイだ", trayImage, IMAGES.modals.popDonuts, IMAGES.modals.popDonutsEn);
        }),
        description: 'ドーナツのトレイ',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 2.2, y: 74.2, width: 97.6, height: 23.4,
        onClick: clickWrap(openMainShelfStorage),
        description: '棚の下の収納',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      roomArrow(88, "arrowRight", "mainShop", "店内へ戻る", 90)
    ]
  },
  mainRegi: { name: "レジ", clickableAreas: [] },
  kitchen: {
    name: "キッチン",
    clickableAreas: [
      {
        x: 67.9, y: 29.0, width: 14.6, height: 14.6,
        onClick: clickWrap(function () {
          const title = "「あ、これ？さっき拾ったんだ。どうぞ」";
          const item = gameState.selectedItem;
          if ((item === "breadMandarin" || item === "breadSpecial") && hasItem(item)) {
            updateMessage("わあ、美味しそう！");
            return;
          }
          if (item === "mikan") {
            showObj(null, "「みかんだ！皮がちょっと削れちゃってるね」", IMAGES.modals.bearHintMikan, "「みかんだ！皮がちょっと削れちゃってるね」");
            return;
          }
          if (item === "popCurry") {
            showObj(null, "「カレーパンもおいしそうだねえ。なんかシミが付いてるね」", IMAGES.modals.bearHintRecipe, "「カレーパンもおいしそうだねえ。なんかシミが付いてるね」");
            return;
          }
          if (item === "creamcheese") {
            updateMessage("チーズパンも良いなあ");
            return;
          }

          const buttons = [{ text: "閉じる", action: "close" }];
          if (getMainFlags().bearBtnTaken) {
            showImageModal("「ここのパン、美味しいんだよ。毎朝食べてるんだ」", IMAGES.items.bear, null, buttons);
            return;
          }
          showImageModal("「ここのパン、美味しいんだよ。毎朝食べてるんだ」", IMAGES.items.bearWithBtn, null, buttons, () => {
            acquireItemOnce("bearBtnTaken", "btnRed", title, IMAGES.modals.bearPassBtn, "クマ妖精は赤いボタンをくれた。");
          }, "クマ妖精が持っているボタンを見る");
        }),
        description: 'クマ妖精',
        zIndex: 5,
        usable: () => getMainFlags().bearAppear,
        item: {
          img: () => getMainFlags().bearBtnTaken ? "bear" : "bearWithBtn",
          visible: () => getMainFlags().bearAppear
        }
      },
      {
        x: 52.7, y: 68.3, width: 16.2, height: 8.8,
        onClick: clickWrap(function () {
          showImageModal("新聞", IMAGES.modals.newspaper, IMAGES.modals.newspaperEn, [
            { text: "読む", action: showNewspaperArticle },
            { text: "閉じる", action: "close" },
          ]);
        }),
        description: '新聞',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 0.1, y: 64.3, width: 18.1, height: 30.0,
        onClick: clickWrap(function () {
          changeRoom("desk");
        }),
        description: 'デスク',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 8.3, y: 26.6, width: 16.2, height: 37.5,
        onClick: clickWrap(function () {
          changeRoom("kitchenShelf")
        }),
        description: '収納庫',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 26.7, y: 27.4, width: 25.1, height: 26.9,
        onClick: clickWrap(function () {
          changeRoom("oven");
        }),
        description: 'オーブン',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 86.2, y: 32.4, width: 12.4, height: 51.2,
        onClick: clickWrap(openRefrigerator),
        description: '冷蔵庫',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      roomArrow(88, "arrowRight", "mainShop", "店内へ戻る", 90)],
  },
  oven: {
    name: "オーブン", clickableAreas: [
      {
        x: 31.1, y: 9.3, width: 15.6, height: 7.2,
        onClick: clickWrap(function () {

        }),
        description: 'オーブンの中のドーナツ',
        zIndex: 5,
        usable: () => false,
        item: { img: 'donutDisp', visible: () => !getMainFlags().foundDonut }
      },
      {
        x: 15.0, y: 0.4, width: 82.1, height: 24.7,
        onClick: clickWrap(openUpperOven),
        description: 'オーブンの上段',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 14.8, y: 33.3, width: 81.9, height: 27.0,
        onClick: clickWrap(() => {
          const flags = gameState.lowerOven.flags;
          const breadOnTray = flags.ingredients?.includes("breadSpecial");
          if (!breadOnTray && (flags.breadSpecialBaked || hasItem("breadSpecial"))) {
            updateMessage("オーブンだ。");
            return;
          }
          changeRoom("lowerOven");
        }),
        description: 'オーブンの下段',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 13.5, y: 68.6, width: 72.4, height: 29.9,
        onClick: clickWrap(function () {
          const flags = getMainFlags();
          if (flags.belowOvenDoorUnlocked) {
            openBelowOvenDoor();
            return;
          }
          const itemId = gameState.selectedItem;
          const buttonFlags = {
            btnBlue: "ovenBlueButtonInstalled",
            btnRed: "ovenRedButtonInstalled",
          };
          const flagKey = buttonFlags[itemId];
          if (flagKey && !flags[flagKey] && hasItem(itemId)) {
            removeItem(itemId);
            flags[flagKey] = true;
            markProgress(`install_${itemId}`, { item: itemId });
            playSE("se-metal");
            renderCanvasRoom();
            updateMessage(`${getItemName(itemId)}を嵌め込んだ`);
            return;
          }
          if (flags.ovenBlueButtonInstalled && flags.ovenRedButtonInstalled) {
            openBelowOvenDoor();
            return;
          }
          updateMessage("なにか嵌め込めそうな穴が開いている");
        }),
        description: 'オーブン下の扉',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 65.4, y: 72.1, width: 5.4, height: 5.0,
        onClick: clickWrap(function () {

        }),
        description: '青いボタン表示部',
        zIndex: 5,
        usable: () => false,
        item: { img: 'btnBlue', visible: () => getMainFlags().ovenBlueButtonInstalled }
      },
      {
        x: 59.3, y: 72.1, width: 5.3, height: 5.0,
        onClick: clickWrap(function () {

        }),
        description: '赤いボタン表示部',
        zIndex: 5,
        usable: () => false,
        item: { img: 'btnRed', visible: () => getMainFlags().ovenRedButtonInstalled }
      },
      roomArrow(88, "arrowRight", "kitchen", "キッチンへ戻る", 90),
    ]
  },
  lowerOven: {
    name: "オーブンの下段",
    clickableAreas: [
      ...LOWER_OVEN_SLOTS.map((slot, index) => ({
        ...slot,
        description: `材料置き場 ${index + 1}`,
        onClick: clickWrap(() => useLowerOvenSlot(index)),
        item: {
          img: () => gameState.lowerOven.flags.ingredients?.[index],
          visible: () => Boolean(gameState.lowerOven.flags.ingredients?.[index]),
        },
      })),
      ...LOWER_OVEN_CONTROL_BUTTONS.map(({ x, y, width, height, element, label, image }) => ({
        x, y, width, height,
        description: `${label}のボタン`,
        item: { img: image, visible: () => true },
        clickSound: "se-modal-click",
        onClick: () => pressLowerOvenButton(element),
      })),
      {
        ...LOWER_OVEN_BAKE_BUTTON,
        description: "焼く / Bake",
        onClick: clickWrap(bakeLowerOven),
      },
      roomArrow(88, "arrowRight", "oven", "オーブンへ戻る", 90),
    ],
  },
  desk: {
    name: "机", clickableAreas: [
      {
        x: 22.1, y: 32.4, width: 22.5, height: 12.0,
        onClick: clickWrap(function () {
          showObj(null, "紙がある", IMAGES.modals.characterTree, "文字が書かれた紙がある");
        }),
        description: '文字が書かれた紙',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 8.4, y: 49.2, width: 81.6, height: 6.4,
        onClick: clickWrap(openDeskDrawer),
        description: '机の引き出し',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 47.1, y: 11.3, width: 14.4, height: 21.9,
        onClick: clickWrap(function () {
          const title = "ペンスタンド";
          if (getMainFlags().penstandMikanTaken || hasItem("mikan")) {
            acquireItemOnce("penstandBtnTaken", "btnBlue", "ペンスタンドの底になにかある", IMAGES.modals.penstandBtn, "青いボタンを手に入れた。");
            return;
          }
          showImageModal(title, IMAGES.modals.penstand, null, [
            { text: "閉じる", action: "close" },
          ], () => {
            if (!addItem("mikan")) return;
            showObj("penstandMikanTaken", title, IMAGES.modals.penstand2, "みかんを手に入れた。");
          }, "みかんを取る");
        }),
        description: 'ペンスタンド',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 63.2, y: 29.5, width: 27.3, height: 13.3,
        onClick: clickWrap(function () {
          showModal("日記", "<p>日記がある。読みますか？</p>", [
            {
              text: "読む",
              action: () => showModal("日記", `<article class="paper-article">
                <h4>11/11</h4>
                <p>あの事件から、毎朝パンを供えている。いつもなくなっているから、きっとあの子が食べてくれているんだろう。今日はカレーパンにした。</p>
                <h4>11/14</h4>
                <p>近くにできた居酒屋、店長と話が合って盛り上がった。その時の話題から着想を得て、新作パンを考案してみた。売れるといいな。</p>
                <h4>12/1</h4>
                <p>店内をクリスマス仕様に飾りつけた。途中でミカンが1つ、どこかへ消えてしまった気がする・・・探したけど見つからない。</p>
                <h4>12/18</h4>
                <p>新作のチョコチップパン、売れないな・・・良いアイディアだと思ったんだが。そういえば、ミカンカレーパンのPOPがどこかに消えてしまった。どうも最近不思議なことが起きる。</p>
              </article>`, [{ text: "閉じる", action: "close" }]),
            },
            { text: "閉じる", action: "close" },
          ]);
        }),
        description: '日記',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      roomArrow(88, "arrowRight", "kitchen", "キッチンへ戻る", 90),
    ]
  },
  kitchenShelf: {
    name: "キッチンの棚", clickableAreas: [
      {
        x: 32.9, y: 27.3, width: 36.3, height: 8.9,
        onClick: clickWrap(function () {
          showObj(null, "スタンプカードがある", IMAGES.modals.threeCards, "スタンプカードがある");
        }),
        description: '3枚のスタンプカード',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 9.1, y: 41.5, width: 89.5, height: 33.7,
        onClick: clickWrap(function () {
          const slot = gameState.selectedItemSlot;
          if (gameState.selectedItem === "cup" && gameState.inventory[slot] === "cup") {
            gameState.inventory[slot] = "cupFilledPowder";
            playSE("se-item");
            const message = "小麦粉をすくった。";
            showObj(null, message, IMAGES.modals.cupScoop, message);
            return;
          }
          updateMessage("小麦粉の袋がある。");
        }),
        description: '小麦粉の袋',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },

      roomArrow(88, "arrowRight", "kitchen", "キッチンへ戻る", 90),
    ]
  },
  refrigerator: {
    name: "冷蔵庫",
    clickableAreas: [
      {
        x: 50.2, y: 41.3, width: 21.3, height: 20.6,
        onClick: clickWrap(function () {
          acquireItemOnce('foundDough', 'dough', "パン生地がある", IMAGES.items.dough, "パン生地を手に入れた");
        }),
        description: 'パン生地',
        zIndex: 5,
        usable: () => !getMainFlags().foundDough,
        item: { img: 'dough', visible: () => !getMainFlags().foundDough }
      },
      {
        x: 11.4, y: 19.6, width: 72.9, height: 19.4,
        onClick: clickWrap(function () {
          updateMessage("牛乳が並んでいる");
        }),
        description: '牛乳',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 49.9, y: 63.8, width: 21.5, height: 16.9,
        onClick: clickWrap(function () {
          if (gameState.selectedItem === "mikan" && hasItem("mikan")) {
            showImageModal("・・・", IMAGES.modals.mikanShocked, null, [
              { text: "閉じる", action: "close" },
            ]);
            return;
          }
          updateMessage("食品コンテナだ。みかんの皮が入っている。");
        }),
        description: '食品コンテナ',
        zIndex: 5,
        usable: () => true,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 15.1, y: 69.7, width: 18.2, height: 17.6,
        onClick: clickWrap(function () {
          acquireItemOnce('foundCreamCheese', 'creamcheese', "クリームチーズがある", IMAGES.items.creamcheese, "クリームチーズを手に入れた");
        }),
        description: 'クリームチーズ',
        zIndex: 5,
        usable: () => !getMainFlags().foundCreamCheese,
        item: { img: 'creamcheese', visible: () => !getMainFlags().foundCreamCheese }
      },
      roomArrow(88, "arrowRight", "kitchen", "キッチンへ戻る", 90)
    ],
  },
  end: {
    name: "ノーマルエンド",
    description: "パン屋から脱出しました！おめでとうございます！",
    clickableAreas: [
      {
        x: 70.1, y: 70.2, width: 29.5, height: 29.5,
        onClick: clickWrap(offerBreadToGhost),
        description: '亡霊',
        zIndex: 5,
        usable: () => true,
        item: { img: 'ghost', visible: () => true }
      },
      {
        x: 51.3, y: 64.5, width: 16.7, height: 18.2,
        onClick: clickWrap(function () {
          showObj(null, "クマ妖精とみかんが戯れている", IMAGES.modals.bearWithMikan, "クマ妖精とみかんが戯れている");

        }),
        description: 'クマ妖精とみかん',
        zIndex: 5,
        usable: () => Boolean(gameState.end.flags.hadMikan),
        item: { img: 'bearWithMikan', visible: () => Boolean(gameState.end.flags.hadMikan) }
      },
      {
        x: 38.0, y: 33.4, width: 16.2, height: 14.8,
        onClick: clickWrap(function () {
          showObj(null, "「脱出おめでとう！」", IMAGES.modals.bearCongratulations, "「脱出おめでとう！」");
        }),
        description: '飛んでいるクマ妖精',
        zIndex: 5,
        usable: () => !gameState.end.flags.hadMikan,
        item: { img: 'bearFlying', visible: () => !gameState.end.flags.hadMikan }
      },
      {
        x: 0, y: 0, width: 100, height: 100,
        onClick: clickWrap(() => showEndingReport("end")),
        description: "エンディングレポート",
      }
    ],
  },
  trueEnd: {
    name: "トゥルーエンド",
    description: "パン屋から脱出、鎮魂も行いました！おめでとうございます！",
    clickableAreas: [
      {
        x: 62.5, y: 57.6, width: 23.2, height: 26.5,
        onClick: clickWrap(function () {
          showObj(null, "「メリークリスマス！」", IMAGES.modals.bearCelebration, "「メリークリスマス！」");

        }),
        description: 'マッチを拾うクマ妖精',
        zIndex: 5,
        usable: () => gameState.trueEnd.flags.backgroundState === 0,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 33.7, y: 52.8, width: 39.5, height: 31.8,
        onClick: clickWrap(function () {
          showObj(null, "「メリークリスマス！」", IMAGES.modals.bearWithMikanHightouch, "クマ妖精とみかんは嬉しそうにしている");

        }),
        description: 'クマ妖精とみかん',
        zIndex: 5,
        usable: () => gameState.trueEnd.flags.backgroundState === 1,
        item: { img: 'IMAGE_KEY', visible: () => true }
      },
      {
        x: 0, y: 0, width: 100, height: 100,
        onClick: clickWrap(() => showEndingReport("trueEnd")),
        description: "エンディングレポート",
      }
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
    currentRoom: "mainEntrance",
    openRooms: ["mainEntrance"],
    inventory: [],
    main: {
      flags: {
        foundCreamCheese: false,
        foundDough: false,
        trayDonutPlaced: false,
        setDial: false,
        penstandMikanTaken: false,
        penstandBtnTaken: false,
        bearAppear: false,
        bearBtnTaken: false,
        ovenBlueButtonInstalled: false,
        ovenRedButtonInstalled: false,
        belowOvenDoorUnlocked: false,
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
  const ending = rooms[endingId];
  const elapsed = Math.max(0, Math.round((Date.now() - playStartedAt) / 1000));
  const playTime = `${Math.floor(elapsed / 60)}分${String(elapsed % 60).padStart(2, "0")}秒`;
  showModal("エンディング", `
    <div style="max-width:520px;text-align:center;">
      <h2 style="margin-top:0;">${ending.name}</h2>
      <p style="margin:6px 0 12px;font-weight:bold;">${ending.description}</p>
      <p style="margin:4px 0;">プレイ時間：<b>${playTime}</b></p>
      <p style="margin:4px 0;">ヒント利用：<b>${hintCount} 回</b></p>
      <p style="margin:12px 0;font-size:.9em;opacity:.85;">遊んでくれてありがとうございました！</p>
    </div>
  `, [
    { text: "最初から", action: "restart" },
    { text: "プレイ後アンケート", action: () => openFeedbackForm(endingId) },
    { text: "閉じる", action: "close" },
  ]);
}
function openFeedbackForm(endingId) {
  const feedbackUrl = "https://docs.google.com/forms/d/e/1FAIpQLSemC-V5fF0d01Qlpn48ZRRPxgRaKkOwLcFD-ydwuUm6NeZlCA/viewform";
  const params = new URLSearchParams({ "entry.666725843": rooms[endingId].name });
  window.open(`${feedbackUrl}?${params.toString()}`, "_blank", "noopener");
}

function initGame() {
  changeRoom(gameState.currentRoom);
  updateInventoryDisplay();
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
      playSE(area.clickSound ?? "se-click");
    } else if (area.action) {
      handleAreaClick(area.action, e); // 互換のために残してもOK
    }
  }
});

function changeRoom(roomId) {
  if (!Object.hasOwn(rooms, roomId)) return;
  if (END_IDS.has(gameState.currentRoom) && !END_IDS.has(roomId)) return;

  if (roomId !== "lowerOven" && lowerOvenGlowStartedAt !== null) {
    cancelAnimationFrame(lowerOvenGlowFrame);
    lowerOvenGlowFrame = null;
    lowerOvenGlowStartedAt = null;
  }

  if (roomId === "lowerOven") {
    gameState.lowerOven.flags.buttonSequence = [];
  }

  if (roomId === "end") {
    const flags = gameState.end.flags;
    if (gameState.currentRoom !== "end" || flags.hadMikan === undefined) {
      flags.hadMikan = hasItem("mikan");
    }
    gameState.inventory = gameState.inventory.filter(item => item === "breadMandarin" || item === "breadSpecial");
  } else if (END_IDS.has(roomId)) {
    gameState.inventory = [];
  }

  addNaviItem(roomId);
  const previousRoom = gameState.currentRoom;
  gameState.currentRoom = roomId;
  if (END_IDS.has(roomId) && roomId !== previousRoom) {
    ANA.once("ending", roomId, {
      ending: roomId,
      time_sec: Math.round((Date.now() - playStartedAt) / 1000),
      background_state: gameState[roomId].flags.backgroundState,
    });
  }
  document.getElementById("endingSnow").hidden = roomId !== "end";
  syncRoomBGM(roomId);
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
    }, 100);
  }, transitionDelay);
}

function renderCanvasRoom() {
  const ctx = canvas.getContext("2d");
  const roomId = gameState.currentRoom;
  const room = rooms[roomId];
  const backgrounds = IMAGES.rooms[roomId];
  const bgSrc = Array.isArray(backgrounds)
    ? backgrounds[gameState[roomId].flags.backgroundState] ?? backgrounds[0]
    : backgrounds;
  const bgImg = loadedImages[bgSrc];
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (roomId === "lowerOven") {
    drawLowerOven(ctx);
  } else if (bgImg?.naturalWidth) {
    ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
  } else {
    ctx.save();
    ctx.fillStyle = "#24140d";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f4f1e8";
    ctx.font = "28px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(room.name, canvas.width / 2, canvas.height / 2);
    ctx.restore();
  }

  drawRoomItems(ctx, canvas, roomId);
  if (roomId === "lowerOven" && lowerOvenGlowStartedAt !== null) {
    drawLowerOvenGlow(ctx);
  }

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
      const px = (a.x / 100) * canvas.width;
      const py = (a.y / 100) * canvas.height;
      const pw = (a.width / 100) * canvas.width;
      const ph = (a.height / 100) * canvas.height;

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

function drawLowerOvenGlow(ctx) {
  const elapsed = performance.now() - lowerOvenGlowStartedAt;
  const intensity = elapsed < 90
    ? elapsed / 90
    : Math.max(0, (LOWER_OVEN_GLOW_DURATION - elapsed) / (LOWER_OVEN_GLOW_DURATION - 90)) ** 2;

  ctx.save();
  ctx.scale(canvas.width / 100, canvas.height / 100);
  ctx.globalAlpha = intensity;
  const glow = ctx.createRadialGradient(50, 39, 3, 50, 39, 42);
  glow.addColorStop(0, "rgba(255, 113, 54, 0.55)");
  glow.addColorStop(0.55, "rgba(215, 58, 30, 0.33)");
  glow.addColorStop(1, "rgba(215, 58, 30, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(11, 14, 78, 55);
  ctx.restore();
}

function drawLowerOven(ctx) {
  ctx.save();
  ctx.scale(canvas.width / 100, canvas.height / 100);
  ctx.fillStyle = "#332821";
  ctx.fillRect(0, 0, 100, 100);
  ctx.fillStyle = "#8e7565";
  ctx.fillRect(7, 9, 86, 76);
  ctx.fillStyle = "#231c18";
  ctx.fillRect(11, 14, 78, 55);
  ctx.fillStyle = "#4a382c";
  ctx.fillRect(15, 32, 70, 34);
  ctx.fillStyle = "#b39a83";
  ctx.fillRect(15, 66, 70, 2);
  ctx.fillStyle = "#f4e1c5";
  ctx.font = "bold 4px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("オーブンに材料を置く", 50, 21);
  ctx.font = "3px sans-serif";
  ctx.fillText("Place the ingredients in the oven", 50, 27);
  ctx.strokeStyle = "#b39a83";
  ctx.lineWidth = 0.35;
  ctx.setLineDash([1.2, 0.8]);
  for (const { x, y, width, height } of LOWER_OVEN_SLOTS) {
    ctx.strokeRect(x, y, width, height);
  }
  ctx.setLineDash([]);
  ctx.fillStyle = "#3b302a";
  ctx.fillRect(11, 72, 78, 10);
  ctx.fillStyle = "#b5a095";
  for (const { x, y, width, height } of LOWER_OVEN_CONTROL_BUTTONS) {
    ctx.fillRect(x, y, width, height);
  }
  const { x, y, width, height } = LOWER_OVEN_BAKE_BUTTON;
  ctx.fillStyle = "#e8aa6f";
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = "#332821";
  ctx.font = "bold 4px sans-serif";
  ctx.fillText("焼く / Bake", x + width / 2, y + height / 2, width - 2);
  ctx.restore();
}

function drawRoomItems(ctx, canvas, roomId, behindBackground = false) {
  const room = rooms[roomId];

  room.clickableAreas.forEach((area) => {
    if (Boolean(area.item?.behindBackground) !== behindBackground) return;
    if (area.item && area.item.visible && area.item.visible()) {
      const key = typeof area.item.img === "function" ? area.item.img() : area.item.img;

      const imgSrc = typeof area.item.src === "function" ? area.item.src() :
        area.item.src || IMAGES.items[key];
      const img = loadedImages[imgSrc];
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

function addItem(itemId) {
  playSE("se-item");
  if (gameState.inventory.length < 14) {
    gameState.inventory.push(itemId);
    updateInventoryDisplay();
    return true;
  } else {
    updateMessage("アイテム欄がいっぱいだ。どこかで減らしてこよう");
    return false;
  }
}

function removeItem(itemId) {
  const index = gameState.inventory.indexOf(itemId);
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

  const selectedItem = gameState.inventory[gameState.selectedItemSlot];
  if (selectedItem === "breadSpecial" && clickedItem === "mikan") {
    clearUsingItem();
    showImageModal("みかんは微笑んでいる", IMAGES.modals.mikanSmile, null, [{ text: "閉じる", action: "close" }]);
    return;
  }

  if ((selectedItem === "recipi" && clickedItem === "mikan")
    || (selectedItem === "mikan" && clickedItem === "recipi")) {
    clearUsingItem();
    showModal("みかんは暴れている。", `
      <div class="mikan-hint-stage">
        <img src="${IMAGES.modals.mikanUpset}" alt="">
      </div>
      <p class="mikan-hint-directions">右下 → 左上 → 左下 → 左下 → 右上</p>
    `, [{ text: "閉じる", action: "close" }]);
    return;
  }

  // -------------------------
  // 3) それ以外は今まで通りの挙動（既存ロジック）
  // -------------------------

  if (gameState.selectedItemSlot === slotIndex) {
    gameState.selectedItem = null;
    gameState.selectedItemSlot = null;
    updateMessage("アイテム選択を解除しました。");
    updateInventoryDisplay();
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
  if (itemId === "popCurryAburi") {
    buttons.unshift({
      text: "裏を見る",
      action: () => showImageModal(title, IMAGES.modals.recipeAburi, null, [{ text: "閉じる", action: "close" }]),
    });
  }
  if (src) {
    const altSrc = {
      popCurry: IMAGES.modals.popCurryEn,
      popCurryAburi: IMAGES.modals.popCurryAburiEn,
    }[itemId] ?? null;
    showImageModal(title, src, altSrc, buttons);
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
  return roomId === "mainEntrance" || roomId === "mainShop" || roomId === "kitchen";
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

function pressLowerOvenButton(element) {
  const flags = gameState.lowerOven.flags;
  flags.buttonSequence ??= [];
  flags.buttonSequence.push(element);
  updateMessage(`${flags.buttonSequence.length}回入力した。`);
}

function bakeLowerOven() {
  const flags = gameState.lowerOven.flags;
  const sequence = flags.buttonSequence ?? [];
  flags.buttonSequence = [];
  const ingredients = flags.ingredients ?? [];
  const placedIngredients = ingredients.filter(Boolean);
  if (placedIngredients.length === 0) {
    updateMessage("先に天板に材料を置こう。");
    return;
  }

  if (placedIngredients.length === 1 && placedIngredients[0] === "mikan") {
    showModal("本当に焼きますか？", "", [
      { text: "はい", action: showMikanBadEnd },
      { text: "いいえ", action: "close" },
    ]);
    return;
  }

  startLowerOvenGlow();

  if (placedIngredients.length === 2 && placedIngredients.includes("mikan") && placedIngredients.includes("dough")
    && sequence.join(",") === "wind,fire,water,wind") {
    ingredients[ingredients.indexOf("dough")] = "breadMandarin";
    ingredients[ingredients.indexOf("mikan")] = null;
    markProgress("bake_bread_mandarin", { item: "breadMandarin" });
    renderCanvasRoom();
    updateMessage(`${getItemName("breadMandarin")}が焼き上がった。甘いみかんの香りが、キッチンいっぱいに広がった。`);
    return;
  }

  if (placedIngredients.length === 2 && placedIngredients.includes("creamcheese") && placedIngredients.includes("dough")
    && sequence.join(",") === "snow,wind,fire,snow") {
    ingredients[ingredients.indexOf("dough")] = "breadSpecial";
    ingredients[ingredients.indexOf("creamcheese")] = null;
    flags.breadSpecialBaked = true;
    markProgress("bake_bread_special", { item: "breadSpecial" });
    renderCanvasRoom();
    updateMessage(`${getItemName("breadSpecial")}が焼き上がった。`);
    return;
  }

  if (placedIngredients.length === 1 && placedIngredients[0] === "popCurry"
    && sequence.length === 4 && sequence.every(element => element === "water")) {
    const slotIndex = ingredients.indexOf("popCurry");
    ingredients[slotIndex] = "popCurryAburi";
    markProgress("torch_curry_pop", { item: "popCurryAburi" });
    updateMessage("カレーパンのPOPを炙った。");
    return;
  }

  updateMessage("何もできなかった。");
}

function startLowerOvenGlow() {
  cancelAnimationFrame(lowerOvenGlowFrame);
  lowerOvenGlowStartedAt = performance.now();
  lowerOvenGlowFrame = requestAnimationFrame(animateLowerOvenGlow);
  playSE("se-fire");
}

function showMikanBadEnd() {
  ANA.once("ending", "badEnd", {
    ending: "badEnd",
    time_sec: Math.round((Date.now() - playStartedAt) / 1000),
  });
  const wasPlaying = !bgm.paused;
  bgm.pause();
  gameState.lowerOven.flags.buttonSequence = [];
  startLowerOvenGlow();

  const title = "【BAD END】何も生まれなかった。";
  showModal(title, `
    <img class="showobj-image" src="${IMAGES.modals.badEnd}" alt="バッドエンド">
  `, [{
    text: "最初から",
    action: () => {
      restartGame();
      if (wasPlaying) bgm.play().catch(updateBGMButton);
    },
  }]);
  updateMessage(title);
}

function animateLowerOvenGlow() {
  if (gameState.currentRoom !== "lowerOven") {
    lowerOvenGlowStartedAt = null;
    lowerOvenGlowFrame = null;
    return;
  }

  if (performance.now() - lowerOvenGlowStartedAt < LOWER_OVEN_GLOW_DURATION) {
    lowerOvenGlowFrame = requestAnimationFrame(animateLowerOvenGlow);
  } else {
    lowerOvenGlowStartedAt = null;
    lowerOvenGlowFrame = null;
  }
  renderCanvasRoom();
}

function useLowerOvenSlot(index) {
  const flags = gameState.lowerOven.flags;
  const ingredient = flags.ingredients?.[index];
  const selectedItem = gameState.selectedItem;
  if (ingredient) {
    if (selectedItem) {
      updateMessage("ここにはすでに材料が置いてある。");
      return;
    }
    if (!addItem(ingredient)) return;
    flags.ingredients[index] = null;
    updateMessage(`${getItemName(ingredient)}を取り出した。`);
  } else {
    if (!["dough", "mikan", "creamcheese", "popCurry"].includes(selectedItem) || !hasItem(selectedItem)) {
      updateMessage("天板に材料を置けそうだ。");
      return;
    }
    removeItem(selectedItem);
    flags.ingredients ??= Array(LOWER_OVEN_SLOTS.length).fill(null);
    flags.ingredients[index] = selectedItem;
    updateMessage(`${getItemName(selectedItem)}を天板に置いた。`);
  }
  renderCanvasRoom();
}

function offerBreadToGhost() {
  const bread = gameState.selectedItem;
  if ((bread !== "breadMandarin" && bread !== "breadSpecial") || !hasItem(bread)) {
    updateMessage("「パン…」");
    return;
  }

  const special = bread === "breadSpecial";
  const modals = IMAGES.modals;
  const frames = special ? [modals.ghostSnowpan1, modals.ghostSnowpan2] : [modals.ghostMandarin1, modals.ghostMandarin2];
  removeItem(bread);
  gameState.trueEnd.flags.backgroundState = special ? 1 : 0;
  markProgress("offer_bread_to_ghost", { item: bread });
  showModal("亡霊？にパンを渡した。", modalAnimation(frames), [{
    text: "次へ",
    action: () => {
      showModal("ありがとう…", "", []);
      const state = gameState;
      setTimeout(() => {
        if (gameState === state) {
          travelWithSteps("trueEnd", { soundId: null, transitionDelay: 600, closeModalOnArrival: true });
        }
      }, 1200);
    },
  }]);
}

function openEntranceDoor() {
  const flags = getMainFlags();
  if (flags.entranceDoorUnlocked) {
    travelWithSteps("end");
    return;
  }
  if (gameState.selectedItem === "key" && hasItem("key")) {
    removeItem("key");
    flags.entranceDoorUnlocked = true;
    markProgress("unlock_entrance_door");
    playSE("se-gacha");
    updateMessage("ドアのカギを開けた。");
    return;
  }
  updateMessage("ドアにはロックがかかっている。");
}

function openMainShelfStorage() {
  const title = "棚の下の収納";
  const flags = getMainFlags();
  if (flags.mainShelfStorageUnlocked) {
    showModal(title, `
      <img class="showobj-image" src="${IMAGES.modals.mainShelfOpen}" alt="開いた収納">
      <p>マニュアルがある。読みますか？</p>
    `, [
      {
        text: "読む",
        action: () => showImageModal("マニュアル", IMAGES.modals.manual, null, [{ text: "閉じる", action: "close" }]),
      },
      { text: "閉じる", action: "close" },
    ]);
    return;
  }

  const positions = ["左上", "右上", "左下", "右下"];
  const solution = "右下左上左下左下右上";
  const sequence = [];
  const cells = positions.map(position => `<button type="button" aria-label="${position}"></button>`).join("");
  showModal(title, `<div id="mainShelfStorageGrid" class="drawer-grid shelf-storage-grid" role="group" aria-label="${title}の鍵">${cells}</div>
    <p id="mainShelfStorageStatus" role="status"></p>`, [
    {
      text: "OK", action: () => {
        if (sequence.join("") !== solution) {
          sequence.length = 0;
          status.textContent = "鍵は開かない。もう一度入力しよう。";
          return;
        }
        flags.mainShelfStorageUnlocked = true;
        markProgress("unlock_main_shelf_storage");
        closeModal();
        playSE("se-clear");
        updateMessage(`${title}の鍵が開いた。`);
      }
    },
    { text: "閉じる", action: "close" },
  ]);
  const status = document.getElementById("mainShelfStorageStatus");
  document.getElementById("mainShelfStorageGrid").querySelectorAll("button").forEach((button, index) => {
    button.onclick = () => {
      sequence.push(positions[index]);
      status.textContent = `${sequence.length}回入力`;
    };
  });
}

function openBelowOvenDoor() {
  const title = "オーブン下の扉";
  const flags = getMainFlags();
  if (flags.belowOvenDoorUnlocked) {
    if (!flags.belowOvenKeyTaken) {
      acquireItemOnce("belowOvenKeyTaken", "key", "中には鍵がある", IMAGES.modals.underOvenOpen, "鍵を手に入れた。");
      return;
    }

    if (flags.belowOvenCupTaken) {
      updateMessage("もう何もない");
      return;
    }

    const takeCup = () => {
      acquireItemOnce("belowOvenCupTaken", "cup", "カップを手に入れた。", IMAGES.items.cup, "カップを手に入れた。");
    };
    showImageModal(title, IMAGES.modals.underOvenOpen2, null, [{ text: "閉じる", action: "close" }], takeCup, "カップを取る");
    return;
  }

  let sequence = "";
  showModal(title, `<div id="belowOvenButtons" class="drawer-grid oven-color-grid" role="group" aria-label="オーブン下の扉の鍵">
    <button type="button" class="oven-red-button" aria-label="赤"></button>
    <button type="button" class="oven-blue-button" aria-label="青"></button>
  </div>
  <p id="belowOvenStatus" role="status"></p>`, [
    {
      text: "OK", action: () => {
        if (sequence !== "RBBRBRR") {
          sequence = "";
          status.textContent = "鍵は開かない。もう一度入力しよう。";
          return;
        }
        flags.belowOvenDoorUnlocked = true;
        markProgress("unlock_below_oven_door");
        closeModal();
        playSE("se-clear");
        updateMessage("オーブン下の扉の鍵が開いた。");
      }
    },
    { text: "閉じる", action: "close" },
  ]);
  const status = document.getElementById("belowOvenStatus");
  const buttons = document.getElementById("belowOvenButtons").querySelectorAll("button");
  buttons.forEach((button, index) => {
    button.onclick = () => {
      sequence += "RB"[index];
      status.textContent = `${sequence.length}回入力`;
    };
  });
}

function openUpperOven() {
  const title = "オーブンの上段";
  const flags = getMainFlags();
  if (flags.upperOvenUnlocked) {
    const showBearIntro = () => {
      playSE("se-fanta");
      showObj("bearAppear", "突然声が響いた", IMAGES.modals.goodSmell, "ドーナツの良い匂いがする。", IMAGES.modals.goodSmellEn, "It smells good.");
      renderCanvasRoom();
    };
    if (flags.foundDonut) {
      if (flags.bearAppear) {
        updateMessage("もうなにもない");
      } else {
        showBearIntro();
      }
      return;
    }
    const tongsSlot = gameState.selectedItemSlot;
    if (gameState.selectedItem === "tongs" && gameState.inventory[tongsSlot] === "tongs") {
      gameState.inventory[tongsSlot] = "tongsWithDonut";
      playSE("se-item");
      const message = "ドーナツを取り出した。";
      if (flags.bearAppear) {
        showObj("foundDonut", message, IMAGES.items.tongsWithDonut, message);
      } else {
        flags.foundDonut = true;
        markProgress("important_flag_foundDonut", { flagKey: "foundDonut" });
        showImageModal(message, IMAGES.items.tongsWithDonut, null, [{ text: "次へ", action: showBearIntro }]);
        updateMessage(message);
      }
      renderCanvasRoom();
      return;
    }
    const message = "素手では取り出せない";
    if (!flags.bearAppear) {
      showImageModal("オーブンの上段でドーナツが焼きあがっている", IMAGES.modals.ovenOpen, null, [{
        text: "次へ",
        action: showBearIntro,
      }]);
      updateMessage(message);
      return;
    }
    showObj(null, "オーブンの上段でドーナツが焼きあがっている。素手では取り出せない", IMAGES.modals.ovenOpen, message);
    return;
  }

  showSymbolLock(title, "ABDEHORSTW", "HEART", "upperOvenUnlocked", "oven-letter-grid");
}

function openCabinetDoor() {
  const title = "キャビネット扉";
  if (getMainFlags().cabinetDoorUnlocked) {
    if (getMainFlags().tongsTaken || hasItem("tongs")) {
      updateMessage("もうなにもない");
      return;
    }
    if (!addItem("tongs")) return;
    showObj("tongsTaken", "中にはトングがある", IMAGES.modals.cabinetOpen, "トングを手に入れた。");
    return;
  }

  showSymbolLock(title, "♪●★▲◇", "●▲★♪◇", "cabinetDoorUnlocked", "cabinet-symbol-grid",
    '<div class="cabinet-lock-arrow" role="img" aria-label="右向きの矢印">⟶</div>');
}

function openRefrigerator() {
  if (getMainFlags().refrigeratorUnlocked) {
    changeRoom("refrigerator");
    return;
  }
  showSymbolLock("冷蔵庫", "ADEIMNOTR", "DOMINO", "refrigeratorUnlocked", "refrigerator-letter-grid");
}

function openDeskDrawer() {
  const title = "机の引き出し";
  if (getMainFlags().deskDrawerUnlocked) {
    acquireItemOnce("deskRecipeTaken", "recipi", title, IMAGES.modals.deskDrawerOpen, "レシピを手に入れた。");
    return;
  }

  showSymbolLock(title, "0123456789", "389", "deskDrawerUnlocked", "desk-drawer-grid");
}

function showSymbolLock(title, symbols, solution, flagKey, gridClass = "", aboveGrid = "") {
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

function openEntranceDrawer() {
  const title = "入り口のパン棚の下の引き出し";
  const flags = getMainFlags();
  if (flags.drawerUnlocked) {
    if (flags.dialTaken) {
      updateMessage("もうなにもない");
      return;
    }
    if (!addItem("dial")) return;

    flags.dialTaken = true;
    markProgress("acquire_dialTaken", { item: "dial" });
    playSE("se-hikidashi");
    showObj(null, title, IMAGES.modals.dialInDrawer, "ダイヤルを手に入れた。");
    return;
  }

  const solution = [
    true, false, true,
    false, true, true,
    true, false, true,
  ];
  const cells = solution.map((_, index) =>
    `<button type="button" aria-label="${Math.floor(index / 3) + 1}行${index % 3 + 1}列" aria-pressed="false"></button>`
  ).join("");
  const submit = () => {
    if (!solution.every((selected, index) =>
      cellButtons[index].getAttribute("aria-pressed") === String(selected))) {
      status.textContent = "引き出しは開かない。";
      return;
    }
    flags.drawerUnlocked = true;
    markProgress("unlock_entrance_drawer");
    closeModal();
    playSE("se-clear");
    updateMessage("引き出しの鍵が開いた。");
  };

  showModal(title, `<div id="entranceDrawerGrid" class="drawer-grid" role="group" aria-label="引き出しの鍵のパネル">${cells}</div>
    <p id="entranceDrawerStatus" role="status"></p>`, [
    { text: "OK", action: submit },
    { text: "閉じる", action: "close" },
  ]);
  const cellButtons = document.getElementById("entranceDrawerGrid").querySelectorAll("button");
  const status = document.getElementById("entranceDrawerStatus");
  cellButtons.forEach(button => {
    button.onclick = () => {
      button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
      status.textContent = "";
    };
  });
}

function openProductStorage() {
  const title = "パンの商品台下の収納";
  const flags = getMainFlags();
  if (flags.productStorageUnlocked) {
    if (flags.popCurryTaken) {
      updateMessage("もうなにもない");
      return;
    }
    if (!addItem("popCurry")) return;

    flags.popCurryTaken = true;
    markProgress("acquire_popCurryTaken", { item: "popCurry" });
    playSE("se-hikidashi");
    showObj(null, title, IMAGES.modals.popInStorage, "カレーパンのPOPを手に入れた。");
    return;
  }

  const solution = "RRRLLLLL";
  let turns = "";
  let angle = 0;
  const turn = (direction, step) => {
    turns += direction;
    angle += step;
    dial.style.transform = `rotate(${angle}deg)`;
    status.textContent = "";
  };
  const submit = () => {
    if (turns !== solution) {
      turns = "";
      angle = 0;
      dial.style.transform = "rotate(0deg)";
      status.textContent = "鍵は開かない。";
      return;
    }

    flags.productStorageUnlocked = true;
    markProgress("unlock_product_storage");
    closeModal();
    playSE("se-clear");
    updateMessage("収納の鍵が開いた。");
  };

  showModal(title, `
    <img id="productStorageDial" class="storage-dial" src="${IMAGES.items.dial}" alt="ダイアル">
    <div class="storage-dial-controls">
      <button id="productStorageTurnLeft" type="button">↺ 反時計回り</button>
      <button id="productStorageTurnRight" type="button">↻ 時計回り</button>
    </div>
    <p id="productStorageStatus" role="status"></p>`, [
    { text: "OK", action: submit },
    { text: "閉じる", action: "close" },
  ]);
  const dial = document.getElementById("productStorageDial");
  const status = document.getElementById("productStorageStatus");
  document.getElementById("productStorageTurnLeft").onclick = () => turn("L", -45);
  document.getElementById("productStorageTurnRight").onclick = () => turn("R", 45);
}

function openKitchenDoor() {
  const flags = getMainFlags();
  if (flags.kitchenDoorUnlocked) {
    changeRoom("kitchen");
    return;
  }

  const colors = [
    { css: "yellow", label: "黄色" },
    { css: "#6A470C", label: "茶色" },
    { css: "gray", label: "グレー" },
    { css: "#97E078", label: "緑" },
    { css: "#FF751F", label: "オレンジ" },
  ];
  const solution = [3, 4, 1, 3, 1, 4];
  const selected = Array(solution.length).fill(-1);
  const positions = solution.map((_, index) => `${Math.floor(index / 2) + 1}行${index % 2 + 1}列`);
  const cells = positions.map(position =>
    `<button type="button" aria-label="${position} 白"></button>`
  ).join("");
  const submit = () => {
    if (!solution.every((color, index) => color === selected[index])) {
      status.textContent = "鍵は開かない。";
      return;
    }
    flags.kitchenDoorUnlocked = true;
    markProgress("unlock_kitchen_door");
    closeModal();
    playSE("se-clear");
    updateMessage("奥のドアの鍵が開いた。");
  };

  showModal("奥のドア", `<div id="kitchenDoorGrid" class="drawer-grid kitchen-door-grid" role="group" aria-label="奥のドアの鍵のパネル">${cells}</div>
    <p id="kitchenDoorStatus" role="status"></p>`, [
    { text: "OK", action: submit },
    { text: "閉じる", action: "close" },
  ]);
  const status = document.getElementById("kitchenDoorStatus");
  document.getElementById("kitchenDoorGrid").querySelectorAll("button").forEach((button, index) => {
    button.onclick = () => {
      selected[index] = (selected[index] + 1) % colors.length;
      const color = colors[selected[index]];
      button.style.backgroundColor = color.css;
      button.setAttribute("aria-label", `${positions[index]} ${color.label}`);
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

function showProductPop(title, message, imgSrc, popSrc, popEnSrc) {
  showImageModal(title, imgSrc, null, [{ text: "閉じる", action: "close" }], () => {
    showObj(null, title, popSrc, message, popEnSrc);
  });
  updateMessage(message);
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

function showNewspaperArticle() {
  showModal("新聞", `<article class="paper-article">
    <h4>車が歩道に突っ込む　9歳女児死亡</h4>
    <p>24日午後4時ごろ、市内の商店街で走行中の自動車が歩道に乗り上げ、通行人をはねる事故があった。</p>
    <p>この事故で、歩道にいた小学3年生の女児（9）が病院に搬送されたが、間もなく死亡が確認された。</p>
    <p>現場はパン店や飲食店などが立ち並ぶ路地で、買い物客でにぎわっていた。</p>
    <p>警察は運転手から事情を聴き、事故の詳しい原因を調べている</p>
    <section class="newspaper-interview">
      <h5>父親へのインタビュー</h5>
      <blockquote>「あの子はいつも、パン屋の前で立ち止まっていました。家のローンがあるからと、我慢させていたんです。あんなことになるなら、一度くらい買ってやればよかった……」</blockquote>
    </section>
  </article>`, [{ text: "閉じる", action: "close" }]);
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

function toggleBGM() {
  if (bgm.paused) {
    bgm.play().catch(updateBGMButton);
  } else {
    bgm.pause();
  }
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

// ゲームリスタート
function restartGame() {
  gameState = getDefaultGameState();
  playStartedAt = Date.now();
  hintCount = 0;
  ANA.reset();

  closeModal();
  initGame();
}

function updateBGMButton() {
  bgmToggle.setAttribute("aria-pressed", String(!bgm.paused));
  bgmToggle.textContent = bgm.paused ? "🔇 BGM" : "🔊 BGM";
}

function syncRoomBGM(roomId) {
  const src = {
    end: END_BGM,
    trueEnd: gameState.trueEnd.flags.backgroundState === 1 ? SPECIAL_TRUE_END_BGM : TRUE_END_BGM,
  }[roomId] ?? DEFAULT_BGM;
  if (bgm.getAttribute("src") === src) return;

  const wasPlaying = !bgm.paused;
  bgm.src = src;
  if (wasPlaying) bgm.play().catch(updateBGMButton);
}

bgm.src = DEFAULT_BGM;
bgm.volume = 0.25;
bgm.addEventListener("play", updateBGMButton);
bgm.addEventListener("pause", updateBGMButton);
window.addEventListener("click", (event) => {
  if (!bgmToggle.contains(event.target)) bgm.play().catch(updateBGMButton);
}, { once: true });

document.getElementById("modalContent").addEventListener("click", (event) => {
  if (event.target.closest(".drawer-grid button:enabled")) playSE("se-modal-click");
}, { capture: true });

function playSE(id) {
  const se = document.getElementById(id);
  se.currentTime = 0;
  se.play().catch(() => { });
}
// どこかで最初に一度だけ呼ぶ

const loadedImages = {};

function preloadImages() {
  const sources = [
    ...Object.values(IMAGES.rooms).flat(),
    ...Object.values(IMAGES.items),
  ];
  for (const src of new Set(sources)) {
    const img = new Image();
    loadedImages[src] = img;
    img.onload = renderCanvasRoom;
    img.src = src;
  }
}

const startupModalSources = [IMAGES.modals.popMelon, IMAGES.modals.cinnamon];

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
  // 旧セーブにある引き出しのフラグを共通のフラグへ移す。
  const entranceFlags = merged.mainEntrance.flags;
  for (const key of ["drawerUnlocked", "dialTaken"]) {
    if (Object.hasOwn(entranceFlags, key)) {
      merged.main.flags[key] ??= entranceFlags[key];
      delete entranceFlags[key];
    }
  }
  // 旧セーブの3枠目の材料を、空き枠かアイテム欄へ移す。
  const ingredients = merged.lowerOven.flags.ingredients;
  if (ingredients?.length > LOWER_OVEN_SLOTS.length) {
    const overflow = ingredients.splice(LOWER_OVEN_SLOTS.length).filter(Boolean);
    for (const ingredient of overflow) {
      const emptySlot = ingredients.findIndex(item => !item);
      if (emptySlot === -1) {
        merged.inventory.push(ingredient);
      } else {
        ingredients[emptySlot] = ingredient;
      }
    }
  }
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
  canvas.inert = false;
  void preloadRemainingModalImages();
}

startGame();
