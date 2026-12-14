import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState
} from "react";
import { party } from "./config/party";

const loginStorageKey = "girls-night-user";
const completedStorageKey = "girls-night-completed-activities";
const completedTowerSlotsStorageKey = "girls-night-completed-tower-slots";
const towerStateVersionStorageKey = "girls-night-tower-state-version";
const towerStateVersion = "fillable-15-v9";
const wishesStorageKey = "girls-night-wish-cake";
const cakeCandlesStorageKey = "girls-night-shared-cake-candles";
const lighterStorageKey = "girls-night-shared-lighter";
const idealTalkStorageKey = "girls-night-ideal-talk";
const wishesPerUser = 5;
const memoriesDbName = "girls-night-memories-v2";
const memoriesStoreName = "memories";
const pins: Record<string, string> = {
  "도희": "1231",
  "나현": "0916"
};

const loginBaseSource = new URL("./assets/login-base.png?login-v2", import.meta.url).href;
const loginCharacterGlowSource = new URL(
  "./assets/login-character-glow.png?login-v2",
  import.meta.url
).href;
const profileSources: Record<string, string> = {
  "도희": new URL("./assets/profile-dohee.png?profile-v2", import.meta.url).href,
  "나현": new URL("./assets/profile-nahyun.png?profile-v2", import.meta.url).href
};

const activityColors: Record<string, string> = {
  shopping: "#f5a3b7",
  "check-in": "#b8d8ff",
  dessert: "#ffd37a",
  cocktail: "#bfe8d4",
  "wish-cake": "#d8b8ff",
  "ideal-talk": "#ffb3a1",
  invitation: "#f8b6c8",
  "prep-list": "#f7d28d",
  "shopping-list": "#ffd37a",
  "hotel-guide": "#c7e5ff",
  dinner: "#ffc1a3",
  "pave-chocolate": "#caa07a",
  "cocktail-making": "#bfe8d4",
  pudding: "#ffe19a",
  "pajama-party": "#d8b8ff",
  "hangover-ramen": "#ffb36e",
  checkout: "#d7d2c8",
  "cat-cafe": "#f6c6d5",
  "film-camera": "#f7f0df"
};

const towerSlots = [
  { x: 50.662, y: 32.539, w: 22.206, h: 9.766 },
  { x: 40.000, y: 44.883, w: 20.588, h: 7.422 },
  { x: 58.603, y: 44.922, w: 19.853, h: 7.812 },
  { x: 31.250, y: 56.484, w: 19.853, h: 7.187 },
  { x: 49.485, y: 56.523, w: 19.265, h: 7.266 },
  { x: 67.426, y: 56.367, w: 19.853, h: 7.422 },
  { x: 22.132, y: 68.359, w: 19.559, h: 7.344 },
  { x: 40.294, y: 68.203, w: 19.706, h: 7.187 },
  { x: 57.794, y: 68.242, w: 21.176, h: 7.266 },
  { x: 76.471, y: 68.242, w: 19.706, h: 7.266 },
  { x: 13.676, y: 80.273, w: 20.294, h: 7.734 },
  { x: 31.103, y: 80.352, w: 19.853, h: 8.203 },
  { x: 49.485, y: 80.273, w: 19.559, h: 7.734 },
  { x: 67.647, y: 80.234, w: 19.412, h: 7.656 },
  { x: 85.294, y: 80.078, w: 19.706, h: 7.187 }
];

const towerActivities = [
  { id: "invitation", title: "초대장" },
  { id: "prep-list", title: "사전준비물리스트" },
  { id: "shopping-list", title: "구매리스트" },
  { id: "hotel-guide", title: "숙소 도착" },
  { id: "dinner", title: "저녁식사" },
  { id: "pave-chocolate", title: "파베초콜릿 만들기" },
  { id: "cocktail-making", title: "칵테일 만들기" },
  { id: "pudding", title: "푸딩 만들기" },
  { id: "ideal-talk", title: "이상형 토크" },
  { id: "wish-cake", title: "위시케이크" },
  { id: "pajama-party", title: "파자마파티" },
  { id: "hangover-ramen", title: "아침 해장라면" },
  { id: "checkout", title: "숙소 체크아웃" },
  { id: "cat-cafe", title: "고양이카페" },
  { id: "film-camera", title: "필름카메라" }
] as const;

type TowerActivity = (typeof towerActivities)[number];
const firstTowerActivityId = towerActivities[0].id;

const towerCocktailOverlaySources = Array.from(
  { length: towerSlots.length },
  (_, index) =>
    new URL(`./assets/tower-cocktail-${index + 1}.png?fullcanvas-v2`, import.meta.url)
      .href
);
const filmCameraFrameSource = new URL(
  "./assets/film-camera-frame.png?camera-original-v1",
  import.meta.url
).href;
const filmCameraEdgeEffectSource = new URL(
  "./assets/film-camera-edge-effect.png?camera-hole-v2",
  import.meta.url
).href;
const filmCameraConveyorMaskSource = new URL(
  "./assets/film-camera-conveyor-mask.png?mask-v1",
  import.meta.url
).href;
const filmCameraCloseSource = new URL(
  "./assets/film-camera-close.png?close-v1",
  import.meta.url
).href;
const photoEditCancelSource = new URL(
  "./assets/photo-edit-cancel.png?photo-edit-v2",
  import.meta.url
).href;
const photoEditConfirmSource = new URL(
  "./assets/photo-edit-confirm.png?photo-edit-v2",
  import.meta.url
).href;
const photoEditRotateSource = new URL(
  "./assets/photo-edit-rotate.png?photo-edit-v2",
  import.meta.url
).href;
const invitationLetterOpenSource = new URL(
  "./assets/invitation-letter-open.png?invitation-v2",
  import.meta.url
).href;
const invitationAcceptButtonSource = new URL(
  "./assets/invitation-accept-button.png?invitation-v2",
  import.meta.url
).href;
const activityClosePixelSource = new URL(
  "./assets/activity-close-pixel.png?activity-close-v2",
  import.meta.url
).href;
const prepListActivitySource = new URL(
  "./assets/tower-activity-2.png?prep-list-v2",
  import.meta.url
).href;
const prepListFillSources = Array.from({ length: 14 }, (_, index) =>
  new URL(`./assets/prep-list-fill-${index + 1}.png?prep-fill-v1`, import.meta.url).href
);
const shoppingListActivitySource = new URL(
  "./assets/tower-activity-3.png?shopping-list-v2",
  import.meta.url
).href;
const shoppingListCompleteSource = new URL(
  "./assets/shopping-list-complete-fill.png?shopping-complete-v2",
  import.meta.url
).href;
const shoppingListFillSources = Array.from({ length: 11 }, (_, index) =>
  new URL(`./assets/shopping-list-fill-${index + 1}.png?shopping-fill-v2`, import.meta.url)
    .href
);
const hotelGuideActivitySource = new URL(
  "./assets/tower-activity-4.png?hotel-guide-v1",
  import.meta.url
).href;
const hotelGuideCompleteSource = new URL(
  "./assets/hotel-guide-complete-fill.png?hotel-guide-complete-v1",
  import.meta.url
).href;
const wishCakeFirstSource = new URL(
  "./assets/wish-cake-first.png?wish-cake-v2",
  import.meta.url
).href;
const wishCakeSecondSource = new URL(
  "./assets/wish-cake-second.png?wish-cake-v2",
  import.meta.url
).href;
const wishCakeWickPlacedSource = new URL(
  "./assets/wish-cake-wick-placed.png?wish-cake-v1",
  import.meta.url
).href;
const wishCakeRolledExampleSource = new URL(
  "./assets/wish-cake-rolled-example.png?wish-cake-v1",
  import.meta.url
).href;
const wishCakeCandleSources: Record<string, string> = {
  "#f5a3b7": new URL("./assets/wish-cake-candle-pink.png?wish-cake-v1", import.meta.url).href,
  "#ffd37a": new URL("./assets/wish-cake-candle-yellow.png?wish-cake-v1", import.meta.url).href,
  "#bfe8d4": new URL("./assets/wish-cake-candle-green.png?wish-cake-v1", import.meta.url).href,
  "#b8d8ff": new URL("./assets/wish-cake-candle-blue.png?wish-cake-v1", import.meta.url).href,
  "#d8b8ff": new URL("./assets/wish-cake-candle-purple.png?wish-cake-v1", import.meta.url).href
};
const wishCakeWaxSources: Record<string, string> = {
  "#f5a3b7": new URL("./assets/wish-cake-wax-pink.png?wish-cake-v1", import.meta.url).href,
  "#ffd37a": new URL("./assets/wish-cake-wax-yellow.png?wish-cake-v1", import.meta.url).href,
  "#bfe8d4": new URL("./assets/wish-cake-wax-green.png?wish-cake-v1", import.meta.url).href,
  "#b8d8ff": new URL("./assets/wish-cake-wax-blue.png?wish-cake-v1", import.meta.url).href,
  "#d8b8ff": new URL("./assets/wish-cake-wax-purple.png?wish-cake-v1", import.meta.url).href
};
const wishCakeUnlitCandleSource = new URL(
  "./assets/wish-cake-unlit-candle.png?wish-cake-v1",
  import.meta.url
).href;
const wishCakeWickSource = new URL(
  "./assets/wish-cake-wick.png?wish-cake-v1",
  import.meta.url
).href;
const wishCakeLighterSource = new URL(
  "./assets/wish-cake-lighter.png?wish-cake-v1",
  import.meta.url
).href;
const idealTalkBaseSource = new URL(
  "./assets/ideal-talk-base.png?ideal-talk-v2",
  import.meta.url
).href;
const idealBingoStraightLineSource = new URL(
  "./assets/ideal-bingo-line-straight.png?ideal-talk-v2",
  import.meta.url
).href;
const idealBingoDiagonalLineSource = new URL(
  "./assets/ideal-bingo-line-diagonal.png?ideal-talk-v2",
  import.meta.url
).href;
const simpleAssetActivities: Record<string, { label: string; image: string; complete?: string }> = {
  dinner: {
    label: "저녁식사",
    image: new URL("./assets/tower-activity-5.png?activity-5-v1", import.meta.url).href,
    complete: new URL("./assets/activity-5-complete-fill.png?activity-5-v1", import.meta.url).href
  },
  "pave-chocolate": {
    label: "파베초콜릿 만들기",
    image: new URL("./assets/tower-activity-6.png?activity-6-v1", import.meta.url).href,
    complete: new URL("./assets/activity-6-complete-fill.png?activity-6-v1", import.meta.url).href
  },
  "cocktail-making": {
    label: "칵테일 만들기",
    image: new URL("./assets/tower-activity-7.png?activity-7-v1", import.meta.url).href,
    complete: new URL("./assets/activity-7-complete-fill.png?activity-7-v1", import.meta.url).href
  },
  pudding: {
    label: "푸딩 만들기",
    image: new URL("./assets/tower-activity-8.png?pudding-v1", import.meta.url).href
  },
  "pajama-party": {
    label: "나도 걸스나잇",
    image: new URL("./assets/tower-activity-11.png?pajama-v2", import.meta.url).href
  },
  "hangover-ramen": {
    label: "아침 해장라면",
    image: new URL("./assets/tower-activity-12.png?hangover-v3", import.meta.url).href
  },
  checkout: {
    label: "체크아웃",
    image: new URL("./assets/tower-activity-13.png?checkout-v1", import.meta.url).href
  },
  "cat-cafe": {
    label: "나도 냥힐링",
    image: new URL("./assets/tower-activity-14.png?cat-cafe-v1", import.meta.url).href
  }
};
const simpleAssetHitAreas: Record<
  string,
  {
    close: { x: number; y: number; w: number; h: number };
    complete: { x: number; y: number; w: number; h: number };
  }
> = {
  dinner: {
    complete: { x: 13.8235, y: 26.1719, w: 5.4412, h: 2.8906 },
    close: { x: 78.9706, y: 24.8438, w: 10.1471, h: 5.3906 }
  },
  "pave-chocolate": {
    complete: { x: 13.8235, y: 25.4688, w: 5.2941, h: 2.8125 },
    close: { x: 78.9706, y: 24.1406, w: 10.1471, h: 5.3906 }
  },
  "cocktail-making": {
    complete: { x: 13.6765, y: 31.6406, w: 5.4412, h: 2.8906 },
    close: { x: 78.8235, y: 30.3125, w: 10.1471, h: 5.3906 }
  },
  pudding: {
    complete: { x: 13.8235, y: 33.8281, w: 5.2941, h: 2.8125 },
    close: { x: 78.9706, y: 32.5, w: 10, h: 5.3125 }
  },
  "pajama-party": {
    complete: { x: 13.6765, y: 30.0781, w: 5.4412, h: 2.8906 },
    close: { x: 78.8235, y: 28.75, w: 10.1471, h: 5.3906 }
  },
  "hangover-ramen": {
    complete: { x: 13.6765, y: 27.5, w: 5.4412, h: 2.8125 },
    close: { x: 78.8235, y: 26.1719, w: 10.1471, h: 5.3125 }
  },
  checkout: {
    complete: { x: 13.6765, y: 34.9219, w: 5.2941, h: 2.8125 },
    close: { x: 78.8235, y: 33.5938, w: 10, h: 5.3125 }
  },
  "cat-cafe": {
    complete: { x: 13.8235, y: 31.25, w: 5.2941, h: 2.8125 },
    close: { x: 78.9706, y: 29.9219, w: 10, h: 5.3125 }
  }
};
const hitAreaStyle = (area: { x: number; y: number; w: number; h: number }): CSSProperties => ({
  left: `${area.x}%`,
  top: `${area.y}%`,
  width: `${area.w}%`,
  height: `${area.h}%`
});
const filmCameraSlotIndex = towerSlots.length - 1;

const prepListCheckpoints = [
  { x: 15.5882, y: 42.3438, w: 3.0882, h: 1.6406 },
  { x: 54.4118, y: 42.3438, w: 3.0882, h: 1.6406 },
  { x: 15.5882, y: 45.625, w: 3.0882, h: 1.6406 },
  { x: 54.4118, y: 45.625, w: 3.0882, h: 1.6406 },
  { x: 15.5882, y: 48.9453, w: 3.0882, h: 1.7188 },
  { x: 54.4118, y: 48.9453, w: 3.0882, h: 1.7188 },
  { x: 15.5882, y: 52.2266, w: 3.0882, h: 1.7188 },
  { x: 54.4118, y: 52.2266, w: 3.0882, h: 1.7188 },
  { x: 15.5882, y: 55.5078, w: 3.0882, h: 1.7188 },
  { x: 54.4118, y: 55.5078, w: 3.0882, h: 1.7188 },
  { x: 15.5882, y: 58.7109, w: 3.0882, h: 1.7188 },
  { x: 54.4118, y: 58.7891, w: 3.0882, h: 1.7188 },
  { x: 54.4118, y: 62.1094, w: 3.0882, h: 1.6406 },
  { x: 54.4118, y: 65.3906, w: 3.0882, h: 1.6406 }
];

const shoppingListCheckpoints = [
  { x: 15.2941, y: 30.625, w: 5.4412, h: 2.8906 },
  { x: 57.0588, y: 30.625, w: 5.4412, h: 2.8906 },
  { x: 15.2941, y: 33.5938, w: 5.4412, h: 2.8906 },
  { x: 57.0588, y: 33.5938, w: 5.4412, h: 2.8906 },
  { x: 15.2941, y: 36.5625, w: 5.4412, h: 2.8906 },
  { x: 57.0588, y: 36.5625, w: 5.4412, h: 2.8906 },
  { x: 15.2941, y: 39.5313, w: 5.4412, h: 2.8906 },
  { x: 57.0588, y: 39.5313, w: 5.4412, h: 2.8906 },
  { x: 15.2941, y: 47.6563, w: 5.4412, h: 2.8906 },
  { x: 57.0588, y: 47.6563, w: 5.4412, h: 2.8906 },
  { x: 57.0588, y: 50.625, w: 5.4412, h: 2.8906 }
];

const towerParentIndexes = [
  [],
  [0],
  [0],
  [1],
  [1, 2],
  [2],
  [3],
  [3, 4],
  [4, 5],
  [5],
  [6],
  [6, 7],
  [7, 8],
    [8, 9],
    [10, 11, 12, 13]
  ];

const isCurrentTowerStateVersion = () =>
  window.localStorage.getItem(towerStateVersionStorageKey) === towerStateVersion;

const getUserWishesStorageKey = (user: string | null) =>
  `${wishesStorageKey}-${user ?? "guest"}`;

const emptyPhotoBoard = () => Array<string | null>(9).fill(null);
const emptyBingoBoard = () => Array<string>(16).fill("");
const emptyMarkedBoard = () => Array<boolean>(16).fill(false);
const isFilledBingoBoard = (board: string[] | undefined) =>
  Boolean(board) && board!.every((cell) => cell.trim());
const areIdealBingosFilled = (bingo: IdealTalkState["bingo"]) =>
  party.users.every((writer) =>
    party.users
      .filter((target) => target !== writer)
      .every((target) => isFilledBingoBoard(bingo[writer]?.[target]))
  );

type MemoryItem = {
  id: string;
  type: "image" | "video";
  url: string;
  originalUrl?: string;
  originalBlob?: Blob;
};

type StoredMemory = {
  id: string;
  type: "image" | "video";
  blob: Blob;
  originalBlob?: Blob;
};

const isPreviewStoredMemory = (memory: StoredMemory) =>
  memory.id.startsWith("preview-memory-") ||
  memory.blob.type === "image/svg+xml" ||
  memory.originalBlob?.type === "image/svg+xml";

const isPreviewMemory = (memory: MemoryItem) =>
  memory.id.startsWith("preview-memory-") ||
  memory.originalBlob?.type === "image/svg+xml";

type CropBox = {
  x: number;
  y: number;
  size: number;
};

type WishCandle = {
  text: string;
  color: string;
  trayX?: number;
  trayY?: number;
};

type CakeCandle = WishCandle & {
  x: number;
  y: number;
  owner?: string;
  sourceIndex?: number;
  lit?: boolean;
};

type SharedLighter = {
  x: number;
  y: number;
  holder: string | null;
};

type IdealTalkState = {
  photos: Record<string, Array<string | null>>;
  photoReady: Record<string, boolean>;
  photoRevealed: boolean;
  bingo: Record<string, Record<string, string[]>>;
  bingoReady: Record<string, boolean>;
  bingoRevealed: boolean;
  marks: Record<string, Record<string, boolean[]>>;
};

type IdealCropTarget = {
  cellIndex: number;
  src: string;
};

const createIdealTalkState = (): IdealTalkState => ({
  photos: {},
  photoReady: {},
  photoRevealed: false,
  bingo: {},
  bingoReady: {},
  bingoRevealed: false,
  marks: {}
});

const createPreviewIdealPhoto = (user: string, index: number) => {
  const colors = ["#f5a3b7", "#ffd37a", "#b8d8ff", "#bfe8d4", "#d8b8ff", "#ffb3a1"];
  const color = colors[index % colors.length];
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 420">
      <rect width="420" height="420" fill="#130b0f"/>
      <rect x="18" y="18" width="384" height="384" fill="${color}" opacity=".92"/>
      <circle cx="${105 + (index % 3) * 96}" cy="${115 + Math.floor(index / 3) * 72}" r="74" fill="#fffaf4" opacity=".24"/>
      <path d="M70 294c64-70 117-96 164-70 38 21 67 19 116-18v126H70z" fill="#2b161f" opacity=".24"/>
      <text x="210" y="224" text-anchor="middle" fill="#2b161f" font-family="Arial" font-size="34" font-weight="800">${user}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const createPreviewBingoBoard = (targetUser: string) => [
  `${targetUser} 웃음`,
  "목소리",
  "대화 템포",
  "취향",
  "센스",
  "다정함",
  "눈빛",
  "스타일",
  "깔끔함",
  "차분함",
  "귀여움",
  "추진력",
  "농담 코드",
  "손",
  "취미",
  "분위기"
];

const openMemoriesDb = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(memoriesDbName, 1);

    request.onupgradeneeded = () => {
      request.result.createObjectStore(memoriesStoreName, { keyPath: "id" });
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });

const loadStoredMemories = async () => {
  const db = await openMemoriesDb();

  return new Promise<StoredMemory[]>((resolve, reject) => {
    const request = db
      .transaction(memoriesStoreName, "readonly")
      .objectStore(memoriesStoreName)
      .getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result as StoredMemory[]);
  });
};

const saveStoredMemory = async (memory: StoredMemory) => {
  const db = await openMemoriesDb();

  return new Promise<void>((resolve, reject) => {
    const request = db
      .transaction(memoriesStoreName, "readwrite")
      .objectStore(memoriesStoreName)
      .put(memory);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};

const deleteStoredMemory = async (id: string) => {
  const db = await openMemoriesDb();

  return new Promise<void>((resolve, reject) => {
    const request = db
      .transaction(memoriesStoreName, "readwrite")
      .objectStore(memoriesStoreName)
      .delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};

const clearStoredMemories = async () => {
  const db = await openMemoriesDb();

  return new Promise<void>((resolve, reject) => {
    const request = db
      .transaction(memoriesStoreName, "readwrite")
      .objectStore(memoriesStoreName)
      .clear();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
};

function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(() =>
    window.localStorage.getItem(loginStorageKey)
  );
  const [selectedUser, setSelectedUser] = useState(party.users[0]);
  const [pin, setPin] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeScheduleId, setActiveScheduleId] = useState<string | null>(null);
  const [prepListChecks, setPrepListChecks] = useState<boolean[]>(() =>
    Array(prepListCheckpoints.length).fill(false)
  );
  const [shoppingListChecks, setShoppingListChecks] = useState<boolean[]>(() =>
    Array(shoppingListCheckpoints.length).fill(false)
  );
  const [completedTowerSlots, setCompletedTowerSlots] = useState<Record<number, boolean>>(() => {
    if (!isCurrentTowerStateVersion()) return {};
    try {
      return JSON.parse(window.localStorage.getItem(completedTowerSlotsStorageKey) ?? "{}");
    } catch {
      return {};
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [activeMemoryIndex, setActiveMemoryIndex] = useState(0);
  const [previousMemory, setPreviousMemory] = useState<MemoryItem | null>(null);
  const [filmManagerOpen, setFilmManagerOpen] = useState(false);
  const [filmWindCount, setFilmWindCount] = useState(0);
  const [filmTurn, setFilmTurn] = useState(0);
  const [filmRolling, setFilmRolling] = useState(false);
  const [filmSettled, setFilmSettled] = useState(false);
  const [filmCameraOpen, setFilmCameraOpen] = useState(false);
  const [pendingCompletionId, setPendingCompletionId] = useState<string | null>(null);
  const [pendingTowerSlotIndex, setPendingTowerSlotIndex] = useState<number | null>(null);
  const [proofCropQueue, setProofCropQueue] = useState<MemoryItem[]>([]);
  const [cropMemoryId, setCropMemoryId] = useState<string | null>(null);
  const [cropBox, setCropBox] = useState<CropBox>({
    x: 0,
    y: 0,
    size: 100
  });
  const [wishText, setWishText] = useState("");
  const [wishes, setWishes] = useState<WishCandle[]>(() => {
    try {
      return JSON.parse(
        window.localStorage.getItem(
          getUserWishesStorageKey(window.localStorage.getItem(loginStorageKey))
        ) ?? "[]"
      );
    } catch {
      return [];
    }
  });
  const [cakeCandles, setCakeCandles] = useState<CakeCandle[]>(() => {
    try {
      return JSON.parse(window.localStorage.getItem(cakeCandlesStorageKey) ?? "[]");
    } catch {
      return [];
    }
  });
  const [sharedLighter, setSharedLighter] = useState<SharedLighter>(() => {
    try {
      return JSON.parse(window.localStorage.getItem(lighterStorageKey) ?? "{\"x\":84,\"y\":86,\"holder\":null}");
    } catch {
      return { x: 84, y: 86, holder: null };
    }
  });
  const [idealTalk, setIdealTalk] = useState<IdealTalkState>(() => {
    try {
      return {
        ...createIdealTalkState(),
        ...JSON.parse(window.localStorage.getItem(idealTalkStorageKey) ?? "{}")
      };
    } catch {
      return createIdealTalkState();
    }
  });
  const [idealViewUser, setIdealViewUser] = useState<string | null>(null);
  const [idealCropTarget, setIdealCropTarget] = useState<IdealCropTarget | null>(null);
  const [idealCountdown, setIdealCountdown] = useState<number | null>(null);
  const [rolledWish, setRolledWish] = useState("");
  const [wickPlaced, setWickPlaced] = useState(false);
  const [dippedCandle, setDippedCandle] = useState<WishCandle | null>(null);
  const [rollProgress, setRollProgress] = useState(0);
  const [wishRolling, setWishRolling] = useState(false);
  const [paperOffset, setPaperOffset] = useState({ x: 0, y: 0 });
  const [wickOffset, setWickOffset] = useState({ x: 0, y: 0 });
  const [draggedWishTool, setDraggedWishTool] = useState<"wick" | "candle" | null>(null);
  const [draggedCakeCandle, setDraggedCakeCandle] = useState<{
    candle: WishCandle;
    sourceIndex: number;
    x: number;
    y: number;
  } | null>(null);
  const [cropDragMode, setCropDragMode] = useState<"move" | "resize" | null>(null);
  const [capOpened, setCapOpened] = useState(false);
  const [pourStarted, setPourStarted] = useState(false);
  const [introOverlay, setIntroOverlay] = useState<"idle" | "playing" | "hold">("idle");
  const [introVideoReady, setIntroVideoReady] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [towerFirstFillVideoPlaying, setTowerFirstFillVideoPlaying] = useState(false);
  const [completedActivities, setCompletedActivities] = useState<Record<string, boolean>>(() => {
    if (!isCurrentTowerStateVersion()) return {};
    try {
      return JSON.parse(window.localStorage.getItem(completedStorageKey) ?? "{}");
    } catch {
      return {};
    }
  });
  const [visibleFilledActivities, setVisibleFilledActivities] =
    useState<Record<string, boolean>>(() => {
      if (!isCurrentTowerStateVersion()) return {};
      try {
        return JSON.parse(window.localStorage.getItem(completedStorageKey) ?? "{}");
      } catch {
        return {};
      }
    });
  const coverRef = useRef<HTMLElement | null>(null);
  const towerRef = useRef<HTMLElement | null>(null);
  const cakeBodyRef = useRef<HTMLDivElement | null>(null);
  const cropPreviewRef = useRef<HTMLDivElement | null>(null);
  const activityProofInputRef = useRef<HTMLInputElement | null>(null);
  const pendingCompletionIdRef = useRef<string | null>(null);
  const rollStartXRef = useRef<number | null>(null);
  const rollStartProgressRef = useRef(0);
  const rollPaperRectRef = useRef<DOMRect | null>(null);
  const rollPointerIdRef = useRef<number | null>(null);
  const candleDragStartRef = useRef<{
    x: number;
    y: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const candleDragColorRef = useRef<string | null>(null);
  const wickDragStartRef = useRef<{
    x: number;
    y: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const cakeDragOffsetRef = useRef({ startX: 0, startY: 0, snapX: 0, snapY: 0 });
  const lighterDragRef = useRef({ startX: 0, startY: 0, startLighterX: 84, startLighterY: 86 });
  const activeSchedule = towerActivities.find((item) => item.id === activeScheduleId);
  const hasOpenOverlay =
    Boolean(activeScheduleId) ||
    filmCameraOpen ||
    filmManagerOpen ||
    Boolean(cropMemoryId) ||
    proofCropQueue.length > 0;
  const activeMemory = memories[activeMemoryIndex] ?? null;
  const cropMemory = proofCropQueue[0] ?? memories.find((item) => item.id === cropMemoryId) ?? null;
  const otherUser = party.users.find((user) => user !== currentUser) ?? party.users[0];
  const viewedIdealUser = idealViewUser ?? currentUser ?? party.users[0];
  const myPhotoBoard = idealTalk.photos[currentUser ?? ""] ?? emptyPhotoBoard();
  const viewedPhotoBoard = idealTalk.photos[viewedIdealUser] ?? emptyPhotoBoard();
  const targetBingoWriter = currentUser ?? party.users[0];
  const targetBingoBoard =
    idealTalk.bingo[targetBingoWriter]?.[viewedIdealUser] ?? emptyBingoBoard();
  const reviewBingoWriter =
    party.users.find((user) => user !== viewedIdealUser) ?? party.users[0];
  const reviewBingoBoard =
    idealTalk.bingo[reviewBingoWriter]?.[viewedIdealUser] ?? emptyBingoBoard();
  const reviewMarkedBoard =
    idealTalk.marks[viewedIdealUser]?.[reviewBingoWriter] ?? emptyMarkedBoard();
  const isPhotoBoardFilled = myPhotoBoard.every(Boolean);
  const myBingoForOther = currentUser
    ? idealTalk.bingo[currentUser]?.[otherUser] ?? emptyBingoBoard()
    : emptyBingoBoard();
  const isBingoBoardFilled = myBingoForOther.every((cell) => cell.trim());
  const isWishCakeComplete = wishes.length >= wishesPerUser;
  const isLighterUnlocked = party.users.every(
    (user) => cakeCandles.filter((candle) => candle.owner === user).length >= wishesPerUser
  );

  useEffect(() => {
    if (window.localStorage.getItem(towerStateVersionStorageKey) === towerStateVersion) {
      return;
    }

    window.localStorage.removeItem(completedStorageKey);
    window.localStorage.removeItem(completedTowerSlotsStorageKey);
    window.localStorage.setItem(towerStateVersionStorageKey, towerStateVersion);
    setCompletedActivities({});
    setVisibleFilledActivities({});
    setCompletedTowerSlots({});
  }, []);

  useEffect(() => {
    if (currentUser && !party.users.includes(currentUser)) {
      window.localStorage.removeItem(loginStorageKey);
      setCurrentUser(null);
      setSelectedUser(party.users[0]);
      return;
    }

    try {
      setWishes(JSON.parse(window.localStorage.getItem(getUserWishesStorageKey(currentUser)) ?? "[]"));
    } catch {
      setWishes([]);
    }
  }, [currentUser]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === cakeCandlesStorageKey) {
        try {
          setCakeCandles(JSON.parse(event.newValue ?? "[]"));
        } catch {
          setCakeCandles([]);
        }
      }

      if (event.key === lighterStorageKey) {
        try {
          setSharedLighter(JSON.parse(event.newValue ?? "{\"x\":84,\"y\":86,\"holder\":null}"));
        } catch {
          setSharedLighter({ x: 84, y: 86, holder: null });
        }
      }

      if (event.key === idealTalkStorageKey) {
        try {
          setIdealTalk({
            ...createIdealTalkState(),
            ...JSON.parse(event.newValue ?? "{}")
          });
        } catch {
          setIdealTalk(createIdealTalkState());
        }
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (activeScheduleId === "ideal-talk" && !idealViewUser && currentUser) {
      setIdealViewUser(currentUser);
    }
  }, [activeScheduleId, currentUser, idealViewUser]);

  useEffect(() => {
    if (idealCountdown === null) return undefined;

    if (idealCountdown <= 0) {
      setIdealCountdown(null);
      return undefined;
    }

    const timer = window.setTimeout(() => setIdealCountdown((count) => (count ?? 1) - 1), 850);

    return () => window.clearTimeout(timer);
  }, [idealCountdown]);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    window.setTimeout(() => window.scrollTo(0, 0), 0);
  }, []);

  useEffect(() => {
    if (!wishRolling) return undefined;

    const updateRoll = (clientX: number) => {
      if (!rollPaperRectRef.current) return;
      const { left, right, width } = rollPaperRectRef.current;
      const nextProgress = Math.max(
        0,
        Math.min(1, (right - Math.max(left, Math.min(right, clientX))) / width)
      );
      setRollProgress(nextProgress);
    };

    const stopRoll = (clientX: number) => {
      if (!rollPaperRectRef.current) return;
      const { left, right, width } = rollPaperRectRef.current;
      const nextProgress = Math.max(
        0,
        Math.min(1, (right - Math.max(left, Math.min(right, clientX))) / width)
      );
      setRollProgress(nextProgress);
      if (nextProgress > 0.85) {
        rollWishPaper();
      }
      rollStartXRef.current = null;
      rollPaperRectRef.current = null;
      setWishRolling(false);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (rollPointerIdRef.current !== event.pointerId) return;
      event.preventDefault();
      updateRoll(event.clientX);
    };
    const handlePointerUp = (event: PointerEvent) => {
      if (rollPointerIdRef.current !== event.pointerId) return;
      event.preventDefault();
      stopRoll(event.clientX);
      rollPointerIdRef.current = null;
    };
    const handlePointerCancel = (event: PointerEvent) => {
      if (rollPointerIdRef.current !== event.pointerId) return;
      rollStartXRef.current = null;
      rollPaperRectRef.current = null;
      rollPointerIdRef.current = null;
      setWishRolling(false);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: false });
    window.addEventListener("pointerup", handlePointerUp, { passive: false });
    window.addEventListener("pointercancel", handlePointerCancel);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerCancel);
    };
  }, [wishRolling]);

  useEffect(() => {
    loadStoredMemories()
      .then((storedMemories) => {
        const previewMemories = storedMemories.filter(isPreviewStoredMemory);
        previewMemories.forEach((memory) => {
          void deleteStoredMemory(memory.id);
        });

        setMemories(
          storedMemories
            .filter((memory) => !isPreviewStoredMemory(memory))
            .map((memory) => ({
              id: memory.id,
              type: memory.type,
              url: URL.createObjectURL(memory.blob),
              originalUrl: URL.createObjectURL(memory.originalBlob ?? memory.blob),
              originalBlob: memory.originalBlob ?? memory.blob
            }))
        );
        setActiveMemoryIndex(0);
      })
      .catch(() => undefined);
  }, []);

  const handleLogin = () => {
    if (pins[selectedUser] !== pin) {
      setLoginError("PIN을 다시 확인해줘.");
      return;
    }

    window.localStorage.setItem(loginStorageKey, selectedUser);
    setCurrentUser(selectedUser);
    setPin("");
    setLoginError("");
  };

  const handleLogout = () => {
    window.localStorage.removeItem(loginStorageKey);
    setCurrentUser(null);
  };

  const resetPreviewData = () => {
    if (!import.meta.env.DEV) return;

    window.localStorage.removeItem(loginStorageKey);
    window.localStorage.removeItem(completedStorageKey);
    window.localStorage.removeItem(completedTowerSlotsStorageKey);
    window.localStorage.removeItem(towerStateVersionStorageKey);
    window.localStorage.removeItem(wishesStorageKey);
    party.users.forEach((user) => window.localStorage.removeItem(getUserWishesStorageKey(user)));
    window.localStorage.removeItem(cakeCandlesStorageKey);
    window.localStorage.removeItem(lighterStorageKey);
    window.localStorage.removeItem(idealTalkStorageKey);
    void clearStoredMemories();
    memories.forEach((memory) => {
      URL.revokeObjectURL(memory.url);
      if (memory.originalUrl) URL.revokeObjectURL(memory.originalUrl);
    });
    setCurrentUser(null);
    setCompletedActivities({});
    setCompletedTowerSlots({});
    setVisibleFilledActivities({});
    setPrepListChecks(Array(prepListCheckpoints.length).fill(false));
    setShoppingListChecks(Array(shoppingListCheckpoints.length).fill(false));
    setWishes([]);
    setCakeCandles([]);
    setSharedLighter({ x: 84, y: 86, holder: null });
    setIdealTalk(createIdealTalkState());
    setIdealViewUser(null);
    setIdealCropTarget(null);
    setIdealCountdown(null);
    setWishText("");
    setRolledWish("");
    setWickPlaced(false);
    setDippedCandle(null);
    setRollProgress(0);
    setWishRolling(false);
    setPaperOffset({ x: 0, y: 0 });
    setWickOffset({ x: 0, y: 0 });
    setMemories([]);
    setActiveMemoryIndex(0);
    setPreviousMemory(null);
    setFilmManagerOpen(false);
    setFilmWindCount(0);
    setFilmTurn(0);
    setFilmRolling(false);
    setFilmSettled(false);
    setFilmCameraOpen(false);
    setPendingCompletionId(null);
    setPendingTowerSlotIndex(null);
    proofCropQueue.forEach((memory) => {
      URL.revokeObjectURL(memory.url);
      if (memory.originalUrl && memory.originalUrl !== memory.url) {
        URL.revokeObjectURL(memory.originalUrl);
      }
    });
    setProofCropQueue([]);
    setCropMemoryId(null);
    setMenuOpen(false);
    setCapOpened(false);
    setPourStarted(false);
    setIntroOverlay("idle");
    setIntroVideoReady(false);
    setIntroDone(false);
    setTowerFirstFillVideoPlaying(false);
    window.scrollTo(0, 0);
  };

  const resetPreviewCake = () => {
    if (!import.meta.env.DEV) return;

    window.localStorage.removeItem(cakeCandlesStorageKey);
    setCakeCandles([]);
    setMenuOpen(false);
  };

  const fillOtherUserCakeForPreview = () => {
    if (!import.meta.env.DEV) return;

    const otherUser = party.users.find((user) => user !== currentUser) ?? party.users[0];
    const colors = ["#f5a3b7", "#ffd37a", "#b8d8ff", "#bfe8d4", "#d8b8ff"];

    setCakeCandles((current) => {
      const withoutOtherUser = current.filter((candle) => candle.owner !== otherUser);
      const otherCandles = Array.from({ length: wishesPerUser }, (_, index) => ({
        text: `${otherUser} preview ${index + 1}`,
        color: colors[index % colors.length],
        owner: otherUser,
        sourceIndex: index,
        x: 18 + index * 16,
        y: 40
      }));
      const next = [...withoutOtherUser, ...otherCandles];
      window.localStorage.setItem(cakeCandlesStorageKey, JSON.stringify(next));
      return next;
    });
    setMenuOpen(false);
  };

  const fillOtherUserIdealTalkForPreview = () => {
    if (!import.meta.env.DEV || !currentUser) return;

    const previewUser = party.users.find((user) => user !== currentUser) ?? party.users[0];

    updateIdealTalk((current) => {
      const nextPhotoReady = {
        ...current.photoReady,
        [previewUser]: true
      };
      const shouldReveal = party.users.every((user) => nextPhotoReady[user]);
      const nextBingoReady = {
        ...current.bingoReady,
        [previewUser]: true
      };
      const shouldRevealBingo = party.users.every((user) => nextBingoReady[user]);

      if (shouldReveal || shouldRevealBingo) {
        setIdealCountdown(3);
      }

      return {
        ...current,
        photos: {
          ...current.photos,
          [previewUser]: Array.from({ length: 9 }, (_, index) =>
            createPreviewIdealPhoto(previewUser, index)
          )
        },
        photoReady: nextPhotoReady,
        photoRevealed: shouldReveal ? true : current.photoRevealed,
        bingo: {
          ...current.bingo,
          [previewUser]: {
            ...(current.bingo[previewUser] ?? {}),
            [currentUser]: createPreviewBingoBoard(currentUser)
          }
        },
        bingoReady: nextBingoReady,
        bingoRevealed: shouldRevealBingo ? true : current.bingoRevealed
      };
    });
    setMenuOpen(false);
  };

  const fillTowerAndFilmForPreview = () => {
    if (!import.meta.env.DEV) return;

    const nextCompleted = towerActivities
      .slice(0, filmCameraSlotIndex)
      .reduce<Record<string, boolean>>((acc, activity) => {
        acc[activity.id] = true;
        return acc;
      }, {});

    window.localStorage.setItem(completedStorageKey, JSON.stringify(nextCompleted));
    window.localStorage.setItem(towerStateVersionStorageKey, towerStateVersion);
    setCompletedActivities(nextCompleted);
    setVisibleFilledActivities(nextCompleted);
    setIntroDone(true);
    setIntroOverlay("idle");
    setIntroVideoReady(false);
    setTowerFirstFillVideoPlaying(false);
    setFilmWindCount(0);
    setFilmTurn(0);
    setFilmRolling(false);
    setFilmSettled(false);
    setMemories((current) => {
      current.filter(isPreviewMemory).forEach((memory) => {
        URL.revokeObjectURL(memory.url);
        if (memory.originalUrl && memory.originalUrl !== memory.url) {
          URL.revokeObjectURL(memory.originalUrl);
        }
        void deleteStoredMemory(memory.id);
      });

      return current.filter((memory) => !isPreviewMemory(memory));
    });

    setActiveMemoryIndex(0);
    setFilmCameraOpen(true);
    setMenuOpen(false);
  };

  const unlockTowerForPreview = () => {
    if (!import.meta.env.DEV) return;

    const nextCompleted = towerActivities
      .slice(0, filmCameraSlotIndex)
      .reduce<Record<string, boolean>>((acc, activity) => {
        acc[activity.id] = true;
        return acc;
      }, {});

    window.localStorage.setItem(completedStorageKey, JSON.stringify(nextCompleted));
    window.localStorage.setItem(towerStateVersionStorageKey, towerStateVersion);
    setCompletedActivities(nextCompleted);
    setVisibleFilledActivities(nextCompleted);
    setIntroDone(true);
    setIntroOverlay("idle");
    setTowerFirstFillVideoPlaying(false);
    setActiveScheduleId(null);
    setFilmCameraOpen(false);
    setMenuOpen(false);
  };

  const saveIdealTalk = (next: IdealTalkState) => {
    try {
      window.localStorage.setItem(idealTalkStorageKey, JSON.stringify(next));
    } catch {
      // 사진은 임시 미리보기에서도 바로 보여야 해서 저장 실패와 화면 반영을 분리한다.
    }
    setIdealTalk(next);
  };

  const normalizeIdealTalk = (state: IdealTalkState): IdealTalkState => ({
    ...createIdealTalkState(),
    ...state,
    photos: state.photos ?? {},
    photoReady: state.photoReady ?? {},
    bingo: state.bingo ?? {},
    bingoReady: state.bingoReady ?? {},
    marks: state.marks ?? {}
  });

  const updateIdealTalk = (updater: (current: IdealTalkState) => IdealTalkState) => {
    setIdealTalk((current) => {
      const next = normalizeIdealTalk(updater(normalizeIdealTalk(current)));
      try {
        window.localStorage.setItem(idealTalkStorageKey, JSON.stringify(next));
      } catch {
        // localStorage 용량이 모자라도 현재 화면 상태는 유지한다.
      }
      return next;
    });
  };

  const handleIdealPhotoSelect = (event: React.ChangeEvent<HTMLInputElement>, cellIndex: number) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      setCropBox({ x: 0, y: 0, size: 100 });
      setIdealCropTarget({ cellIndex, src: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const saveIdealCroppedPhoto = async () => {
    if (!idealCropTarget || !currentUser) return;

    const image = new Image();
    image.src = idealCropTarget.src;
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Image load failed"));
    });

    const canvas = document.createElement("canvas");
    canvas.width = 420;
    canvas.height = 420;
    const context = canvas.getContext("2d");
    if (!context) return;

    const previewRect = cropPreviewRef.current?.getBoundingClientRect();
    const previewWidth = previewRect?.width ?? image.naturalWidth;
    const previewHeight = previewRect?.height ?? image.naturalHeight;
    const renderedCropSize = (previewWidth * cropBox.size) / 100;
    const renderedCropHeightPercent = (renderedCropSize / previewHeight) * 100;
    const sourceX = (cropBox.x / 100) * image.naturalWidth;
    const sourceY = (cropBox.y / 100) * image.naturalHeight;
    const sourceSize = Math.max(
      1,
      Math.min(
        (cropBox.size / 100) * image.naturalWidth,
        (renderedCropHeightPercent / 100) * image.naturalHeight,
        image.naturalWidth - sourceX,
        image.naturalHeight - sourceY
      )
    );

    context.drawImage(image, sourceX, sourceY, sourceSize, sourceSize, 0, 0, 420, 420);

    const photo = canvas.toDataURL("image/jpeg", 0.72);
    updateIdealTalk((current) => {
      const photos = current.photos[currentUser] ?? emptyPhotoBoard();
      const nextPhotos = [...photos];
      nextPhotos[idealCropTarget.cellIndex] = photo;

      return {
        ...current,
        photos: {
          ...current.photos,
          [currentUser]: nextPhotos
        },
        photoReady: {
          ...current.photoReady,
          [currentUser]: false
        },
        photoRevealed: false,
        bingoRevealed: false
      };
    });
    setIdealCropTarget(null);
  };

  const rotateIdealCropImage = async () => {
    if (!idealCropTarget) return;

    const image = new Image();
    image.src = idealCropTarget.src;
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Image load failed"));
    });

    const canvas = document.createElement("canvas");
    canvas.width = image.naturalHeight;
    canvas.height = image.naturalWidth;
    const context = canvas.getContext("2d");
    if (!context) return;

    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(Math.PI / 2);
    context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
    setCropBox({ x: 0, y: 0, size: 100 });
    setIdealCropTarget({
      ...idealCropTarget,
      src: canvas.toDataURL("image/jpeg", 0.9)
    });
  };

  const toggleIdealReady = () => {
    if (!currentUser) return;

    if (!idealTalk.photoRevealed) {
      if (!isPhotoBoardFilled) return;

      updateIdealTalk((current) => {
        const nextReady = {
          ...current.photoReady,
          [currentUser]: !current.photoReady[currentUser]
        };
        const shouldReveal = party.users.every((user) => nextReady[user]);

        if (shouldReveal) {
          setIdealCountdown(3);
        }

        return {
          ...current,
          photoReady: nextReady,
          photoRevealed: shouldReveal ? true : current.photoRevealed
        };
      });
    }
  };

  const updateIdealBingoCell = (index: number, value: string) => {
    if (!currentUser || !idealTalk.photoRevealed || viewedIdealUser === currentUser) return;

    updateIdealTalk((current) => {
      const writerBoards = current.bingo[currentUser] ?? {};
      const board = writerBoards[viewedIdealUser] ?? emptyBingoBoard();
      const nextBoard = [...board];
      nextBoard[index] = value;
      const nextBingo = {
        ...current.bingo,
        [currentUser]: {
          ...writerBoards,
          [viewedIdealUser]: nextBoard
        }
      };
      const shouldRevealBingo = areIdealBingosFilled(nextBingo);

      if (shouldRevealBingo && !current.bingoRevealed) {
        setIdealCountdown(3);
      }

      return {
        ...current,
        bingo: nextBingo,
        bingoReady: {
          ...current.bingoReady,
          [currentUser]: false
        },
        bingoRevealed: shouldRevealBingo ? true : current.bingoRevealed
      };
    });
  };

  const toggleIdealBingoMark = (index: number) => {
    if (!currentUser || !idealTalk.bingoRevealed || viewedIdealUser !== currentUser) return;

    updateIdealTalk((current) => {
      const markTargetUser = viewedIdealUser;
      const markWriter = party.users.find((user) => user !== markTargetUser) ?? party.users[0];
      const targetMarks = current.marks[markTargetUser] ?? {};
      const marks = targetMarks[markWriter] ?? emptyMarkedBoard();
      const nextMarks = [...marks];
      nextMarks[index] = !nextMarks[index];

      return {
        ...current,
        marks: {
          ...current.marks,
          [markTargetUser]: {
            ...targetMarks,
            [markWriter]: nextMarks
          }
        }
      };
    });
  };

  const rollWishPaper = () => {
    const nextWish = wishText.trim() || "wish";
    if (!wickPlaced) return;

    setRolledWish(nextWish);
    setWishText("");
    setRollProgress(1);
  };

  const dipWishInWax = (color: string) => {
    if (!rolledWish || wishes.length >= wishesPerUser) return;

    setDippedCandle({
      text: rolledWish,
      color
    });
  };

  const storeDippedCandle = (
    forcedCandle?: WishCandle,
    dropEvent?: React.PointerEvent<HTMLElement>
  ) => {
    const candleToStore = forcedCandle ?? dippedCandle;
    if (!candleToStore || wishes.length >= wishesPerUser) return;
    const tray = document.querySelector<HTMLElement>(".candle-tray");
    const trayRect = tray?.getBoundingClientRect();
    const trayX =
      dropEvent && trayRect
        ? Math.max(9, Math.min(91, ((dropEvent.clientX - trayRect.left) / trayRect.width) * 100))
        : 18 + wishes.length * 16;
    const trayY =
      dropEvent && trayRect
        ? Math.max(35, Math.min(65, ((dropEvent.clientY - trayRect.top) / trayRect.height) * 100))
        : 50;
    const nextCandle = {
      ...candleToStore,
      trayX,
      trayY
    };

    setWishes((current) => {
      const next = [
        ...current,
        nextCandle
      ].slice(0, wishesPerUser);
      window.localStorage.setItem(getUserWishesStorageKey(currentUser), JSON.stringify(next));
      return next;
    });
    setDippedCandle(null);
    setRolledWish("");
    setRollProgress(0);
    setWishRolling(false);
    setPaperOffset({ x: 0, y: 0 });
    setWickOffset({ x: 0, y: 0 });
    setWickPlaced(false);
    setDraggedWishTool(null);
    candleDragColorRef.current = null;
    rollStartXRef.current = null;
    rollPaperRectRef.current = null;
    rollPointerIdRef.current = null;
    candleDragStartRef.current = null;
    wickDragStartRef.current = null;
  };

  const placeCandleOnCake = (
    candle: WishCandle,
    sourceIndex: number,
    event: React.PointerEvent<HTMLElement>
  ) => {
    const cakeBody = cakeBodyRef.current;

    if (!cakeBody) return;

    const rect = cakeBody.getBoundingClientRect();
    const isInside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;

    if (!isInside) return;

    const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));

    setCakeCandles((current) => {
      if (
        current.some(
          (item) => item.owner === currentUser && item.sourceIndex === sourceIndex
        )
      ) {
        return current;
      }

      const next = [...current, { ...candle, owner: currentUser ?? "guest", sourceIndex, x, y }];
      window.localStorage.setItem(cakeCandlesStorageKey, JSON.stringify(next));
      return next;
    });
  };

  const lightCakeCandle = (index: number) => {
    setCakeCandles((current) => {
      const next = current.map((candle, candleIndex) =>
        candleIndex === index ? { ...candle, lit: true } : candle
      );
      window.localStorage.setItem(cakeCandlesStorageKey, JSON.stringify(next));
      return next;
    });
  };

  const saveSharedLighter = (next: SharedLighter) => {
    setSharedLighter(next);
    window.localStorage.setItem(lighterStorageKey, JSON.stringify(next));
  };

  const releaseSharedLighter = () => {
    setSharedLighter((current) => {
      const next = { ...current, holder: null };
      window.localStorage.setItem(lighterStorageKey, JSON.stringify(next));
      return next;
    });
  };

  const lightCandlesNearLighter = (lighter: SharedLighter) => {
    const cakeBody = cakeBodyRef.current;
    if (!cakeBody) return;

    const rect = cakeBody.getBoundingClientRect();
    const lighterFlameX = lighter.x - (30 / rect.width) * 100;
    const lighterFlameY = lighter.y;

    setCakeCandles((current) => {
      const next = current.map((candle) => {
        const candleWickX = candle.x;
        const candleWickY = candle.y - (69 / rect.height) * 100;
        const dx = ((candleWickX - lighterFlameX) / 100) * rect.width;
        const dy = ((candleWickY - lighterFlameY) / 100) * rect.height;

        return !candle.lit && Math.hypot(dx, dy) < 10 ? { ...candle, lit: true } : candle;
      });

      if (next !== current) {
        window.localStorage.setItem(cakeCandlesStorageKey, JSON.stringify(next));
      }

      return next;
    });
  };

  const handleWishToolDrop = (event: React.PointerEvent<HTMLElement>) => {
    const pointHitsElement = (element: HTMLElement) => {
      const rect = element.getBoundingClientRect();
      return (
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom
      );
    };
    const waxBottle = Array.from(document.querySelectorAll<HTMLElement>(".wax-bottle"))
      .find(pointHitsElement);
    const candleTray = Array.from(document.querySelectorAll<HTMLElement>(".candle-tray"))
      .find(pointHitsElement);
    const wishPaper = Array.from(document.querySelectorAll<HTMLElement>(".wish-paper"))
      .find(pointHitsElement);

    if (draggedWishTool === "wick" && wishPaper) {
      setWickPlaced(true);
      setRollProgress(0);
      setWishRolling(false);
      rollStartXRef.current = null;
      rollPaperRectRef.current = null;
      rollPointerIdRef.current = null;
      setWickOffset({ x: 0, y: 0 });
    }

    if (draggedWishTool === "candle" && waxBottle?.dataset.color) {
      candleDragColorRef.current = waxBottle.dataset.color;
      dipWishInWax(waxBottle.dataset.color);
    }

    if (draggedWishTool === "candle" && candleTray) {
      const color = dippedCandle?.color ?? candleDragColorRef.current;
      if (rolledWish && color) {
        storeDippedCandle({ text: rolledWish, color }, event);
      }
    }

    setDraggedWishTool(null);
  };

  const addMemories = (files: FileList | null, limit?: number) => {
    if (!files) return 0;

    const nextMemories = Array.from(files).slice(0, limit).map((file) => ({
        id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
        type: file.type.startsWith("video") ? "video" as const : "image" as const,
        url: URL.createObjectURL(file),
        originalUrl: URL.createObjectURL(file),
        originalBlob: file,
        blob: file
      }));

    if (nextMemories.length === 0) return 0;

    setMemories((current) => {
      const next = [
        ...current,
        ...nextMemories.map(({ blob: _blob, ...memory }) => memory)
      ];

      setActiveMemoryIndex(current.length);
      return next;
    });

    nextMemories.forEach((memory) => {
      void saveStoredMemory({
        id: memory.id,
        type: memory.type,
        blob: memory.blob,
        originalBlob: memory.blob
      });
    });

    return nextMemories.length;
  };

  const cancelCropEditor = () => {
    if (proofCropQueue.length > 0) {
      proofCropQueue.forEach((memory) => {
        URL.revokeObjectURL(memory.url);
        if (memory.originalUrl && memory.originalUrl !== memory.url) {
          URL.revokeObjectURL(memory.originalUrl);
        }
      });
      setProofCropQueue([]);
      setPendingCompletionId(null);
      setPendingTowerSlotIndex(null);
      if (activityProofInputRef.current) {
        activityProofInputRef.current.value = "";
      }
      return;
    }

    setCropMemoryId(null);
  };

  const removeMemory = (id: string) => {
    const memory = memories.find((item) => item.id === id);
    if (memory) {
      URL.revokeObjectURL(memory.url);
      if (memory.originalUrl && memory.originalUrl !== memory.url) {
        URL.revokeObjectURL(memory.originalUrl);
      }
    }

    setMemories((current) => {
      const removedIndex = current.findIndex((item) => item.id === id);
      const next = current.filter((item) => item.id !== id);

      setActiveMemoryIndex((currentIndex) => {
        if (next.length === 0) return 0;
        if (removedIndex === -1) return Math.min(currentIndex, next.length - 1);
        if (currentIndex > removedIndex) return currentIndex - 1;
        return Math.min(currentIndex, next.length - 1);
      });

      return next;
    });
    void deleteStoredMemory(id);
  };

  const openCropEditor = (memory: MemoryItem, index: number) => {
    setActiveMemoryIndex(index);

    if (memory.type !== "image") return;

    setCropBox({
      x: 0,
      y: 0,
      size: 100
    });
    setCropMemoryId(memory.id);
  };

  const updateCropBoxFromPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!cropDragMode || !cropPreviewRef.current) return;

    const rect = cropPreviewRef.current.getBoundingClientRect();
    const pointerX = ((event.clientX - rect.left) / rect.width) * 100;
    const pointerY = ((event.clientY - rect.top) / rect.height) * 100;

    setCropBox((current) => {
      const cropAspect = idealCropTarget ? 1 : 0.75;
      const getCropHeight = (size: number) => ((rect.width * (size / 100) * cropAspect) / rect.height) * 100;

      if (cropDragMode === "resize") {
        const maxSizeByHeight = ((100 - current.y) * rect.height) / (rect.width * cropAspect);
        const size = Math.max(20, Math.min(100 - current.x, maxSizeByHeight, pointerX - current.x));
        return {
          ...current,
          size
        };
      }

      const cropHeight = getCropHeight(current.size);
      const x = Math.max(0, Math.min(100 - current.size, pointerX - current.size / 2));
      const y = Math.max(0, Math.min(100 - cropHeight, pointerY - cropHeight / 2));

      return {
        ...current,
        x,
        y
      };
    });
  };

  const completePendingActivityAfterProof = (scheduleId: string) => {
    const wasFirstActivityComplete = Boolean(completedActivities[firstTowerActivityId]);
    const isFirstActivity = scheduleId === firstTowerActivityId;

    updateCompletedActivities((current) => ({
      ...current,
      [scheduleId]: true
    }));

    if (!isFirstActivity || wasFirstActivityComplete) {
      setVisibleFilledActivities((current) => ({
        ...current,
        [scheduleId]: true
      }));
    }

    setActiveScheduleId(null);

    if (isFirstActivity && !wasFirstActivityComplete) {
      setTowerFirstFillVideoPlaying(true);
    }
  };

  const saveCroppedMemory = async () => {
    if (!cropMemory) return;

    const image = new Image();
    image.src = cropMemory.originalUrl ?? cropMemory.url;

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Image load failed"));
    });

    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 900;

    const context = canvas.getContext("2d");
    if (!context) return;

    const previewRect = cropPreviewRef.current?.getBoundingClientRect();
    const previewWidth = previewRect?.width ?? 400;
    const previewHeight = previewRect?.height ?? 300;
    const cropX = (previewWidth * cropBox.x) / 100;
    const cropY = (previewHeight * cropBox.y) / 100;
    const cropWidth = (previewWidth * cropBox.size) / 100;
    const cropHeight = (cropWidth * 3) / 4;
    const sourceX = Math.max(0, (cropX / previewWidth) * image.naturalWidth);
    const sourceY = Math.max(0, (cropY / previewHeight) * image.naturalHeight);
    const rawSourceWidth = Math.min(
      image.naturalWidth - sourceX,
      (cropWidth / previewWidth) * image.naturalWidth
    );
    const rawSourceHeight = Math.min(
      image.naturalHeight - sourceY,
      (cropHeight / previewHeight) * image.naturalHeight
    );
    const sourceWidth = Math.min(rawSourceWidth, (rawSourceHeight * 4) / 3);
    const sourceHeight = (sourceWidth * 3) / 4;

    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.92)
    );
    if (!blob) return;

    const previousUrl = cropMemory.url;
    const nextUrl = URL.createObjectURL(blob);
    const isProofCrop = proofCropQueue.length > 0 && proofCropQueue[0]?.id === cropMemory.id;

    if (isProofCrop) {
      const completedMemory: MemoryItem = {
        ...cropMemory,
        url: nextUrl
      };

      setMemories((current) => {
        setActiveMemoryIndex(current.length);
        return [...current, completedMemory];
      });

      await saveStoredMemory({
        id: completedMemory.id,
        type: "image",
        blob,
        originalBlob: completedMemory.originalBlob
      });

      URL.revokeObjectURL(previousUrl);

      const [, ...restProofQueue] = proofCropQueue;
      setProofCropQueue(restProofQueue);

      const completedProofActivityId = pendingCompletionIdRef.current ?? pendingCompletionId;
      if (restProofQueue.length === 0 && completedProofActivityId) {
        completePendingActivityAfterProof(completedProofActivityId);
        setPendingCompletionId(null);
        pendingCompletionIdRef.current = null;
        setPendingTowerSlotIndex(null);
        if (activityProofInputRef.current) {
          activityProofInputRef.current.value = "";
        }
      }

      setCropBox({
        x: 0,
        y: 0,
        size: 100
      });
      return;
    }

    setMemories((current) =>
      current.map((item) =>
        item.id === cropMemory.id
          ? {
              ...item,
              url: nextUrl
            }
          : item
      )
    );
    URL.revokeObjectURL(previousUrl);
    await saveStoredMemory({
      id: cropMemory.id,
      type: "image",
      blob,
      originalBlob: cropMemory.originalBlob
    });
    setCropMemoryId(null);
  };

  const rotateCropMemory = async () => {
    if (!cropMemory) return;

    const image = new Image();
    image.src = cropMemory.originalUrl ?? cropMemory.url;

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Image load failed"));
    });

    const canvas = document.createElement("canvas");
    canvas.width = image.naturalHeight;
    canvas.height = image.naturalWidth;

    const context = canvas.getContext("2d");
    if (!context) return;

    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(Math.PI / 2);
    context.drawImage(
      image,
      -image.naturalWidth / 2,
      -image.naturalHeight / 2,
      image.naturalWidth,
      image.naturalHeight
    );

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.92)
    );
    if (!blob) return;

    const previousUrl = cropMemory.url;
    const previousOriginalUrl = cropMemory.originalUrl;
    const nextUrl = URL.createObjectURL(blob);
    const isProofCrop = proofCropQueue.length > 0 && proofCropQueue[0]?.id === cropMemory.id;

    if (isProofCrop) {
      setProofCropQueue((current) => {
        const [first, ...rest] = current;
        if (!first) return current;
        return [
          {
            ...first,
            url: nextUrl,
            originalUrl: nextUrl,
            originalBlob: blob
          },
          ...rest
        ];
      });
      URL.revokeObjectURL(previousUrl);
      if (previousOriginalUrl && previousOriginalUrl !== previousUrl) {
        URL.revokeObjectURL(previousOriginalUrl);
      }
      setCropBox({
        x: 0,
        y: 0,
        size: 100
      });
      return;
    }

    setMemories((current) =>
      current.map((item) =>
        item.id === cropMemory.id
          ? {
              ...item,
              url: nextUrl,
              originalUrl: nextUrl,
              originalBlob: blob
            }
          : item
      )
    );
    URL.revokeObjectURL(previousUrl);
    if (previousOriginalUrl && previousOriginalUrl !== previousUrl) {
      URL.revokeObjectURL(previousOriginalUrl);
    }
    setCropBox({
      x: 0,
      y: 0,
      size: 100
    });
    await saveStoredMemory({
      id: cropMemory.id,
      type: "image",
      blob,
      originalBlob: blob
    });
  };

  const showNextMemory = () => {
    if (activeMemory) {
      setPreviousMemory(activeMemory);
      window.setTimeout(() => setPreviousMemory(null), 900);
    }

    setActiveMemoryIndex((current) =>
      memories.length ? (current + 1) % memories.length : 0
    );
  };

  const windFilm = () => {
    if (filmRolling || memories.length === 0) return;

    const duration = Math.max(16000, memories.length * 2800);
    const nextWindCount = Math.min(5, filmWindCount + 1);
    setFilmSettled(false);
    setFilmRolling(true);
    setFilmWindCount(nextWindCount);
    setFilmTurn((turn) => turn + 1);
    window.setTimeout(() => {
      setFilmRolling(false);
      setFilmSettled(true);
      if (nextWindCount >= 5) {
        updateCompletedActivities((current) => ({
          ...current,
          [towerActivities[filmCameraSlotIndex].id]: true
        }));
        setVisibleFilledActivities((current) => ({
          ...current,
          [towerActivities[filmCameraSlotIndex].id]: true
        }));
      }
    }, duration);
  };

  const updateCompletedActivities = (
    updater: (current: Record<string, boolean>) => Record<string, boolean>
  ) => {
    setCompletedActivities((current) => {
      const next = updater(current);
      window.localStorage.setItem(completedStorageKey, JSON.stringify(next));
      return next;
    });
  };

  const updateCompletedTowerSlots = (
    updater: (current: Record<number, boolean>) => Record<number, boolean>
  ) => {
    setCompletedTowerSlots((current) => {
      const next = updater(current);
      window.localStorage.setItem(completedTowerSlotsStorageKey, JSON.stringify(next));
      return next;
    });
  };

  const isTowerSlotComplete = (slotIndex: number) => {
    const activity = towerActivities[slotIndex];
    if (!activity) return false;
    return Boolean(completedActivities[activity.id]);
  };

  const isTowerSlotFlowOpen = (slotIndex: number): boolean => {
    if (slotIndex === 0) return true;

    if (slotIndex === filmCameraSlotIndex) {
      return towerParentIndexes[slotIndex].every((parentIndex) => {
        return isTowerSlotComplete(parentIndex);
      });
    }

    return towerParentIndexes[slotIndex].some((parentIndex) => {
      return isTowerSlotComplete(parentIndex);
    });
  };

  const canCompleteActivity = (scheduleId: string) => {
    const order = towerActivities.findIndex((item) => item.id === scheduleId);

    if (order === -1) return false;
    return isTowerSlotFlowOpen(order);
  };

  const getTowerSlotIndexFromPoint = (clientX: number, clientY: number) => {
    const towerElement = towerRef.current?.querySelector<HTMLElement>(".champagne-tower");
    if (!towerElement) return -1;

    const rect = towerElement.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;

    return towerSlots.findIndex((slot) => {
      const left = slot.x - slot.w / 2;
      const right = slot.x + slot.w / 2;
      const top = slot.y - slot.h / 2;
      const bottom = slot.y + slot.h / 2;
      return x >= left && x <= right && y >= top && y <= bottom;
    });
  };

  const openTowerSlot = (slotIndex: number) => {
    if (slotIndex < 0 || !isTowerSlotFlowOpen(slotIndex)) return;

    if (slotIndex === filmCameraSlotIndex) {
      setFilmCameraOpen(true);
      return;
    }

    const activity = towerActivities[slotIndex];
    if (!activity) return;
    setActiveScheduleId(activity.id);
  };

  const handleTowerPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const slotIndex = getTowerSlotIndexFromPoint(event.clientX, event.clientY);
    if (slotIndex < 0) return;

    event.preventDefault();
    openTowerSlot(slotIndex);
  };

  const scrollToElement = (element: HTMLElement, duration = 2200) => {
    const start = window.scrollY;
    const end = element.getBoundingClientRect().top + window.scrollY;
    const distance = end - start;
    const startedAt = performance.now();

    const animate = (now: number) => {
      const elapsed = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      window.scrollTo(0, start + distance * eased);

      if (elapsed < 1) {
        window.requestAnimationFrame(animate);
      }
    };

    window.requestAnimationFrame(animate);
  };

  const openBottle = () => {
    if (introDone || introOverlay !== "idle") return;

    setCapOpened(true);
    setIntroVideoReady(false);
    setIntroOverlay("playing");
  };

  const handleCoverPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (introDone || introOverlay !== "idle") return;

    const rect = event.currentTarget.getBoundingClientRect();
    const imageWidth = 1080;
    const imageHeight = 1966;
    const scale = Math.max(rect.width / imageWidth, rect.height / imageHeight);
    const renderedWidth = imageWidth * scale;
    const renderedHeight = imageHeight * scale;
    const offsetX = (rect.width - renderedWidth) / 2;
    const offsetY = (rect.height - renderedHeight) / 2;
    const imageX = (event.clientX - rect.left - offsetX) / scale;
    const imageY = (event.clientY - rect.top - offsetY) / scale;
    const isOnCap =
      imageX >= 410 &&
      imageX <= 685 &&
      imageY >= 380 &&
      imageY <= 610;

    if (!isOnCap) return;

    event.preventDefault();
    openBottle();
  };

  const exitIntroOverlay = () => {
    setIntroDone(true);
    setIntroOverlay("idle");
    setIntroVideoReady(false);
    window.scrollTo(0, 0);
  };

  const completeFromModal = (scheduleId: string) => {
    const isAlreadyComplete = Boolean(completedActivities[scheduleId]);
    if (!isAlreadyComplete && !canCompleteActivity(scheduleId)) return;

    if (!isAlreadyComplete && scheduleId === firstTowerActivityId) {
      updateCompletedActivities((current) => ({
        ...current,
        [scheduleId]: true
      }));
      setActiveScheduleId(null);
      setTowerFirstFillVideoPlaying(true);
      return;
    }

    if (!isAlreadyComplete) {
      pendingCompletionIdRef.current = scheduleId;
      setPendingCompletionId(scheduleId);
      activityProofInputRef.current?.click();
      return;
    }

    updateCompletedActivities((current) => ({
      ...current,
      [scheduleId]: false
    }));
    setVisibleFilledActivities((current) => ({
      ...current,
      [scheduleId]: false
    }));
  };

  const acceptInvitation = () => {
    updateCompletedActivities((current) => ({
      ...current,
      [firstTowerActivityId]: true
    }));
    setActiveScheduleId(null);
    setTowerFirstFillVideoPlaying(true);
  };

  const finishActivityWithPhotos = (files: FileList | null) => {
    const completionId = pendingCompletionIdRef.current ?? pendingCompletionId;
    if (!completionId) return;

    const selectedFiles = Array.from(files ?? []).slice(0, 4);

    if (activityProofInputRef.current) {
      activityProofInputRef.current.value = "";
    }

    if (selectedFiles.length < 1) return;

    pendingCompletionIdRef.current = completionId;
    setPendingCompletionId(completionId);

    const nextQueue = selectedFiles.map((file) => ({
      id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
      type: "image" as const,
      url: URL.createObjectURL(file),
      originalUrl: URL.createObjectURL(file),
      originalBlob: file
    }));

    setCropBox({
      x: 0,
      y: 0,
      size: 100
    });
    setCropMemoryId(null);
    setProofCropQueue(nextQueue);
  };

  if (!currentUser) {
    return (
      <main className="login-screen asset-login-screen">
        <section className="login-stage" aria-label="로그인">
          <img className="login-base-image" src={loginBaseSource} alt="" draggable={false} />
          {selectedUser === "나현" && (
            <div className="login-glow-clip login-glow-nahyun" aria-hidden="true">
              <img src={loginCharacterGlowSource} alt="" draggable={false} />
            </div>
          )}
          {selectedUser === "도희" && (
            <div className="login-glow-clip login-glow-dohee" aria-hidden="true">
              <img src={loginCharacterGlowSource} alt="" draggable={false} />
            </div>
          )}

          <button
            aria-label="나현 선택"
            className="login-hit-area login-character-hit login-character-nahyun"
            type="button"
            onClick={() => {
              setSelectedUser("나현");
              setLoginError("");
            }}
          />
          <button
            aria-label="도희 선택"
            className="login-hit-area login-character-hit login-character-dohee"
            type="button"
            onClick={() => {
              setSelectedUser("도희");
              setLoginError("");
            }}
          />

          <input
            aria-label="비밀번호"
            className="login-pin-input"
            inputMode="numeric"
            maxLength={4}
            pattern="[0-9]*"
            type="password"
            value={pin}
            onChange={(event) => {
              setPin(event.target.value.replace(/\D/g, ""));
              setLoginError("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") handleLogin();
            }}
          />
          <button
            aria-label="입장"
            className="login-hit-area login-enter-hit"
            type="button"
            onClick={handleLogin}
          />

          {loginError && <p className="login-error asset-login-error">{loginError}</p>}
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      {!hasOpenOverlay && (
      <div className="top-menu">
        <button
          aria-label="설정 열기"
          className="menu-dot"
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <img src={profileSources[currentUser]} alt="" draggable={false} />
        </button>
        {menuOpen && (
          <div className="menu-popover">
            {import.meta.env.DEV && (
              <>
                <button className="dev-reset-button" type="button" onClick={resetPreviewData}>
                  테스트 데이터 리셋
                </button>
                <button className="dev-reset-button" type="button" onClick={resetPreviewCake}>
                  케이크만 리셋
                </button>
                <button className="dev-reset-button" type="button" onClick={fillOtherUserCakeForPreview}>
                  상대 초 채우기
                </button>
                <button className="dev-reset-button" type="button" onClick={fillOtherUserIdealTalkForPreview}>
                  상대 이상형 테스트 채우기
                </button>
                <button className="dev-reset-button" type="button" onClick={fillTowerAndFilmForPreview}>
                  타워/필름 테스트 채우기
                </button>
                <button className="dev-reset-button" type="button" onClick={unlockTowerForPreview}>
                  타워 테스트 잠금해제
                </button>
              </>
            )}
            <button type="button" onClick={handleLogout}>
              로그아웃
            </button>
          </div>
        )}
      </div>
      )}

      {!introDone && (
        <section className="cover-section" ref={coverRef} onPointerDown={handleCoverPointerDown}>
          <div className="cover-stage">
            <button
              className="cover-start-button"
              type="button"
              onClick={openBottle}
              aria-label="소주병 열기"
            />
          </div>
        </section>
      )}

      {introDone && (
        <section
          className={`timeline-section tower-page ${
            completedActivities[firstTowerActivityId] && !towerFirstFillVideoPlaying
              ? "is-tower-filled"
              : ""
          }`}
          ref={towerRef}
        >
          <div
            className="champagne-tower intro-ready"
            aria-label="활동 샴페인 타워"
            onPointerDown={handleTowerPointerDown}
          >
            {towerSlots.map((_, index) => {
              const activity = towerActivities[index];
              const isVisible =
                Boolean(activity && visibleFilledActivities[activity.id]);

              if (!isVisible) return null;

              return (
                <img
                  alt=""
                  aria-hidden="true"
                  className={`tower-cocktail-overlay tower-cocktail-overlay-${index + 1}`}
                  key={`tower-cocktail-overlay-${index}`}
                  src={towerCocktailOverlaySources[index]}
                />
              );
            })}
            {towerFirstFillVideoPlaying && (
              <video
                autoPlay
                className="tower-fill-video"
                muted
                playsInline
                src="/assets/tower-first-fill.mp4"
                preload="auto"
                onEnded={() => {
                  setVisibleFilledActivities((current) => ({
                    ...current,
                    [firstTowerActivityId]: true
                  }));
                  setTowerFirstFillVideoPlaying(false);
                }}
              />
            )}
            {towerSlots.map((slot, index) => {
              const activity = towerActivities[index];
              const isFlowOpen = isTowerSlotFlowOpen(index);
              const isFilled = Boolean(activity && visibleFilledActivities[activity.id]);
              const isLocked = !isFlowOpen;

              return (
                <button
                  className={`tower-glass glass-${index + 1} ${
                    isFilled ? "is-filled" : ""
                  } ${isLocked ? "is-locked" : ""}`}
                  data-activity-id={activity?.id}
                  data-slot-index={index + 1}
                  style={
                    {
                      "--activity-color": activity
                        ? activityColors[activity.id]
                        : "#f7f0df",
                      left: `${slot.x}%`,
                      top: `${slot.y}%`,
                      width: `${slot.w}%`,
                      height: `${slot.h}%`
                    } as React.CSSProperties
                  }
                  key={activity?.id ?? `tower-slot-${index}`}
                  type="button"
                  disabled={isLocked}
                  tabIndex={-1}
                >
                  <svg viewBox="0 0 100 140" aria-hidden="true">
                    <defs>
                      <clipPath id={`glass-clip-${activity?.id ?? `slot-${index}`}`}>
                        <path d="M24 23h52L66 92c-3 19-29 19-32 0L24 23Z" />
                      </clipPath>
                    </defs>
                    <rect
                      className="glass-fill"
                      clipPath={`url(#glass-clip-${activity?.id ?? `slot-${index}`})`}
                      x="18"
                      y={isFilled ? "48" : "116"}
                      width="64"
                      height={isFilled ? "68" : "0"}
                    />
                    <path className="glass-rim" d="M21 23h58" />
                    <path className="glass-bowl" d="M24 23h52L66 92c-3 19-29 19-32 0L24 23Z" />
                    <path className="glass-stem" d="M50 97v25" />
                    <path className="glass-foot" d="M33 124h34" />
                    <path className="glass-glare" d="M36 35c1 18 3 31 8 42" />
                  </svg>
                  <span className="sr-only">{activity?.title ?? `타워 잔 ${index + 1}`}</span>
                </button>
              );
            })}
          </div>

        </section>
      )}

      {filmCameraOpen && isTowerSlotFlowOpen(filmCameraSlotIndex) && (
        <div
          className="modal-backdrop film-camera-backdrop"
          role="presentation"
          onClick={() => setFilmCameraOpen(false)}
        >
          <section
            className="film-section tower-camera-section"
            aria-label="사진과 영상 기록"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              aria-label="닫기"
              className="close-button film-close-button"
              type="button"
              onClick={() => setFilmCameraOpen(false)}
            >
              <img alt="" aria-hidden="true" src={filmCameraCloseSource} />
            </button>
              <div
                className={`film-screen film-camera wind-${filmWindCount} ${
                  filmRolling ? "is-rolling" : ""
                } ${filmSettled ? "has-rolled" : ""}`}
                role="button"
                tabIndex={0}
                onContextMenu={(event) => event.preventDefault()}
              >
                <div
                  className="film-conveyor-underlay"
                  aria-hidden="true"
                  style={
                    {
                      "--film-conveyor-mask": `url(${filmCameraConveyorMaskSource})`
                    } as React.CSSProperties
                  }
                />
                <div
                  className="film-conveyor-slot"
                  aria-hidden={!activeMemory}
                  style={
                    {
                      "--film-conveyor-mask": `url(${filmCameraConveyorMaskSource})`
                    } as React.CSSProperties
                  }
                >
                  {activeMemory && (
                    <figure className="film-frame film-strip">
                      <div
                        key={filmTurn}
                        className="film-reel"
                        style={
                          {
                            "--film-count": memories.length,
                            "--film-set-width": `${memories.length * 166}px`,
                            "--film-duration": `${Math.max(16000, memories.length * 2800)}ms`
                          } as React.CSSProperties
                        }
                      >
                        {[...memories, ...memories, ...memories].map((memory, index) => (
                          <div className="film-cell" key={`${memory.id}-${index}`}>
                            {memory.type === "video" ? (
                              <video muted playsInline src={memory.url} />
                            ) : (
                              <img alt="" src={memory.url} />
                            )}
                          </div>
                        ))}
                      </div>
                    </figure>
                  )}
                </div>
                <img
                  alt=""
                  aria-hidden="true"
                  className="film-edge-effect"
                  src={filmCameraEdgeEffectSource}
                />
                <img
                  alt=""
                  aria-hidden="true"
                  className="film-camera-frame"
                  src={filmCameraFrameSource}
                />
                <button
                  aria-label="필름 감기"
                  className="film-winder"
                  disabled={filmRolling}
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    windFilm();
                  }}
                />
              </div>
          </section>
        </div>
      )}

      <input
        ref={activityProofInputRef}
        accept="image/*"
        className="activity-proof-input"
        multiple
        type="file"
        onChange={(event) => finishActivityWithPhotos(event.target.files)}
      />

      {filmManagerOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setFilmManagerOpen(false)}
        >
          <section
            aria-label="사진과 영상 관리"
            className="film-manager"
            role="dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="film-manager-header">
              <div className="film-manager-tools">
                <label aria-label="추가" className="film-manager-icon">
                  +
                  <input
                    accept="image/*,video/*"
                    multiple
                    type="file"
                    onChange={(event) => {
                      addMemories(event.target.files);
                      event.currentTarget.value = "";
                    }}
                  />
                </label>
                {activeMemory && (
                  <button
                    aria-label="삭제"
                    className="film-manager-icon"
                    type="button"
                    onClick={() => removeMemory(activeMemory.id)}
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      <path d="M9 3h6l1 2h4v2H4V5h4l1-2Z" />
                      <path d="M6 9h12l-1 12H7L6 9Zm4 2v8h2v-8h-2Zm4 0v8h2v-8h-2Z" />
                    </svg>
                  </button>
                )}
              </div>
              <button
                aria-label="닫기"
                className="film-manager-icon"
                type="button"
                onClick={() => setFilmManagerOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="film-manager-list">
              {memories.length === 0 ? (
                <div className="film-manager-empty">No film yet</div>
              ) : (
                memories.map((memory, index) => (
                  <article className="film-manager-item" key={memory.id}>
                    <button
                      className={`film-manager-thumb ${
                        index === activeMemoryIndex ? "is-selected" : ""
                      }`}
                      type="button"
                      onClick={() => openCropEditor(memory, index)}
                    >
                      {memory.type === "video" ? (
                        <video src={memory.url} />
                      ) : (
                        <img alt="" src={memory.url} />
                      )}
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {cropMemory && (
        <div
          className="modal-backdrop crop-backdrop"
          role="presentation"
          onClick={cancelCropEditor}
        >
          <section
            aria-label="사진 자르기"
            className="crop-editor"
            role="dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className="crop-preview"
              ref={cropPreviewRef}
              onPointerMove={updateCropBoxFromPointer}
              onPointerUp={() => setCropDragMode(null)}
              onPointerLeave={() => setCropDragMode(null)}
            >
              <img
                alt=""
                src={cropMemory.originalUrl ?? cropMemory.url}
              />
              <div
                className="crop-box"
                style={{
                  left: `${cropBox.x}%`,
                  top: `${cropBox.y}%`,
                  width: `${cropBox.size}%`
                }}
                onPointerDown={(event) => {
                  setCropDragMode("move");
                  updateCropBoxFromPointer(event);
                }}
              >
                <span
                  className="crop-handle"
                  onPointerDown={(event) => {
                    event.stopPropagation();
                    setCropDragMode("resize");
                  }}
                />
              </div>
            </div>
            <div className="crop-actions">
              <button
                aria-label="회전"
                className="crop-rotate-button"
                type="button"
                onClick={() => void rotateCropMemory()}
              >
                <img alt="" aria-hidden="true" src={photoEditRotateSource} />
              </button>
              <button aria-label="취소" type="button" onClick={cancelCropEditor}>
                <img alt="" aria-hidden="true" src={photoEditCancelSource} />
              </button>
              <button aria-label="확인" type="button" onClick={() => void saveCroppedMemory()}>
                <img alt="" aria-hidden="true" src={photoEditConfirmSource} />
              </button>
            </div>
          </section>
        </div>
      )}

      {idealCropTarget && (
        <div
          className="modal-backdrop crop-backdrop"
          role="presentation"
          onClick={() => setIdealCropTarget(null)}
        >
          <section
            aria-label="이상형 사진 자르기"
            className="crop-editor ideal-crop-editor"
            role="dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className="crop-preview ideal-crop-preview"
              ref={cropPreviewRef}
              onPointerMove={updateCropBoxFromPointer}
              onPointerUp={() => setCropDragMode(null)}
              onPointerLeave={() => setCropDragMode(null)}
            >
              <img alt="" src={idealCropTarget.src} />
              <div
                className="crop-box square"
                style={{
                  left: `${cropBox.x}%`,
                  top: `${cropBox.y}%`,
                  width: `${cropBox.size}%`
                }}
                onPointerDown={(event) => {
                  setCropDragMode("move");
                  updateCropBoxFromPointer(event);
                }}
              >
                <span
                  className="crop-handle"
                  onPointerDown={(event) => {
                    event.stopPropagation();
                    setCropDragMode("resize");
                  }}
                />
              </div>
            </div>
            <div className="crop-actions">
              <button
                aria-label="회전"
                className="crop-rotate-button"
                type="button"
                onClick={() => void rotateIdealCropImage()}
              >
                <img alt="" aria-hidden="true" src={photoEditRotateSource} />
              </button>
              <button aria-label="취소" type="button" onClick={() => setIdealCropTarget(null)}>
                <img alt="" aria-hidden="true" src={photoEditCancelSource} />
              </button>
              <button aria-label="확인" type="button" onClick={() => void saveIdealCroppedPhoto()}>
                <img alt="" aria-hidden="true" src={photoEditConfirmSource} />
              </button>
            </div>
          </section>
        </div>
      )}

      {activeSchedule?.id === firstTowerActivityId && (
        <div
          className="modal-backdrop asset-activity-backdrop invitation-backdrop"
          role="presentation"
          onClick={() => setActiveScheduleId(null)}
        >
          <section
            aria-label="초대장"
            className="asset-activity-modal invitation-modal"
            role="dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              alt=""
              aria-hidden="true"
              className="asset-activity-image invitation-letter-open"
              draggable={false}
              src={invitationLetterOpenSource}
            />
            <img
              alt=""
              aria-hidden="true"
              className="asset-activity-image invitation-accept-art"
              draggable={false}
              src={invitationAcceptButtonSource}
            />
            <button
              aria-label="초대장 수락"
              className="asset-modal-hit invitation-accept-hit"
              type="button"
              onPointerDown={(event) => {
                event.preventDefault();
                event.stopPropagation();
                acceptInvitation();
              }}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                acceptInvitation();
              }}
            />
          </section>
        </div>
      )}

      {activeSchedule?.id === "prep-list" && (
        <div
          className="modal-backdrop asset-activity-backdrop"
          role="presentation"
          onClick={() => setActiveScheduleId(null)}
        >
          <section
            aria-label="사전준비물리스트"
            className="asset-activity-modal prep-list-activity-modal"
            role="dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              alt=""
              aria-hidden="true"
              className="asset-activity-image"
              draggable={false}
              src={prepListActivitySource}
            />
            {prepListChecks.map((checked, index) =>
              checked ? (
                <img
                  alt=""
                  aria-hidden="true"
                  className="asset-activity-image prep-list-fill-overlay"
                  draggable={false}
                  key={`prep-fill-${index}`}
                  src={prepListFillSources[index]}
                />
              ) : null
            )}
            <button
              aria-label="닫기"
              className="asset-modal-hit asset-close-hit"
              type="button"
              onClick={() => setActiveScheduleId(null)}
            >
              <img alt="" aria-hidden="true" src={activityClosePixelSource} />
            </button>
            <button
              aria-label="사전준비물 완료"
              className={`asset-modal-hit prep-complete-hit ${
                completedActivities["prep-list"] ? "is-checked" : ""
              }`}
              type="button"
              onClick={() => completeFromModal("prep-list")}
            />
            {prepListCheckpoints.map((point, index) => (
              <button
                aria-label={`준비물 ${index + 1} 체크`}
                className={`asset-modal-hit prep-item-hit ${
                  prepListChecks[index] ? "is-checked" : ""
                }`}
                key={`prep-check-${index}`}
                style={
                  {
                    left: `${point.x}%`,
                    top: `${point.y}%`,
                    width: `${point.w}%`,
                    height: `${point.h}%`
                  } as React.CSSProperties
                }
                type="button"
                onClick={() => {
                  setPrepListChecks((current) =>
                    current.map((checked, itemIndex) =>
                      itemIndex === index ? !checked : checked
                    )
                  );
                }}
              />
            ))}
          </section>
        </div>
      )}

      {activeSchedule?.id === "shopping-list" && (
        <div
          className="modal-backdrop asset-activity-backdrop"
          role="presentation"
          onClick={() => setActiveScheduleId(null)}
        >
          <section
            aria-label="구매리스트"
            className="asset-activity-modal shopping-list-activity-modal"
            role="dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              alt=""
              aria-hidden="true"
              className="asset-activity-image"
              draggable={false}
              src={shoppingListActivitySource}
            />
            {completedActivities["shopping-list"] && (
              <img
                alt=""
                aria-hidden="true"
                className="asset-activity-image prep-list-fill-overlay"
                draggable={false}
                src={shoppingListCompleteSource}
              />
            )}
            <button
              aria-label="닫기"
              className="asset-modal-hit shopping-close-hit"
              type="button"
              onClick={() => setActiveScheduleId(null)}
            />
            <button
              aria-label="구매리스트 완료"
              className={`asset-modal-hit prep-complete-hit shopping-complete-hit ${
                completedActivities["shopping-list"] ? "is-checked" : ""
              }`}
              type="button"
              onClick={() => completeFromModal("shopping-list")}
            />
            {shoppingListCheckpoints.map((point, index) => (
              <button
                aria-label={`구매리스트 ${index + 1} 체크`}
                className={`asset-modal-hit prep-item-hit shopping-item-hit ${
                  shoppingListChecks[index] ? "is-checked" : ""
                }`}
                key={`shopping-check-${index}`}
                style={
                  {
                    left: `${point.x}%`,
                    top: `${point.y}%`,
                    width: `${point.w}%`,
                    height: `${point.h}%`
                  } as React.CSSProperties
                }
                type="button"
                onClick={() => {
                  setShoppingListChecks((current) =>
                    current.map((checked, itemIndex) =>
                      itemIndex === index ? !checked : checked
                    )
                  );
                }}
              />
            ))}
          </section>
        </div>
      )}

      {activeSchedule?.id === "hotel-guide" && (
        <div
          className="modal-backdrop asset-activity-backdrop"
          role="presentation"
          onClick={() => setActiveScheduleId(null)}
        >
          <section
            aria-label="숙소 도착"
            className="asset-activity-modal hotel-guide-activity-modal"
            role="dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              alt=""
              aria-hidden="true"
              className="asset-activity-image"
              draggable={false}
              src={hotelGuideActivitySource}
            />
            {completedActivities["hotel-guide"] && (
              <img
                alt=""
                aria-hidden="true"
                className="asset-activity-image prep-list-fill-overlay"
                draggable={false}
                src={hotelGuideCompleteSource}
              />
            )}
            <button
              aria-label="닫기"
              className="asset-modal-hit hotel-guide-close-hit"
              type="button"
              onClick={() => setActiveScheduleId(null)}
            />
            <button
              aria-label="숙소 도착 완료"
              className={`asset-modal-hit hotel-guide-complete-hit ${
                completedActivities["hotel-guide"] ? "is-checked" : ""
              }`}
              type="button"
              onClick={() => completeFromModal("hotel-guide")}
            />
          </section>
        </div>
      )}

      {activeSchedule && simpleAssetActivities[activeSchedule.id] && (
        <div
          className="modal-backdrop asset-activity-backdrop"
          role="presentation"
          onClick={() => setActiveScheduleId(null)}
        >
          <section
            aria-label={simpleAssetActivities[activeSchedule.id].label}
            className="asset-activity-modal simple-asset-activity-modal"
            role="dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              alt=""
              aria-hidden="true"
              className="asset-activity-image"
              draggable={false}
              src={simpleAssetActivities[activeSchedule.id].image}
            />
            {completedActivities[activeSchedule.id] &&
              simpleAssetActivities[activeSchedule.id].complete && (
              <img
                alt=""
                aria-hidden="true"
                className="asset-activity-image prep-list-fill-overlay"
                draggable={false}
                src={simpleAssetActivities[activeSchedule.id].complete}
              />
            )}
            <button
              aria-label="닫기"
              className="asset-modal-hit simple-asset-close-hit"
              style={hitAreaStyle(simpleAssetHitAreas[activeSchedule.id].close)}
              type="button"
              onClick={() => setActiveScheduleId(null)}
            />
            <button
              aria-label={`${simpleAssetActivities[activeSchedule.id].label} 완료`}
              className={`asset-modal-hit simple-asset-complete-hit ${
                completedActivities[activeSchedule.id] ? "is-checked" : ""
              }`}
              style={hitAreaStyle(simpleAssetHitAreas[activeSchedule.id].complete)}
              type="button"
              onClick={() => completeFromModal(activeSchedule.id)}
            />
          </section>
        </div>
      )}

      {activeSchedule &&
        activeSchedule.id !== firstTowerActivityId &&
        activeSchedule.id !== "prep-list" &&
        activeSchedule.id !== "shopping-list" &&
        activeSchedule.id !== "hotel-guide" &&
        !simpleAssetActivities[activeSchedule.id] && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setActiveScheduleId(null)}
        >
          <section
            aria-labelledby="schedule-modal-title"
            className={`schedule-modal ${
              activeSchedule.id === "wish-cake"
                ? "wish-cake-modal"
                : activeSchedule.id === "ideal-talk"
                  ? "ideal-talk-modal"
                  : ""
            }`}
            role="dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="modal-header">
              <label className="modal-title-check">
                <input
                  checked={Boolean(completedActivities[activeSchedule.id])}
                  disabled={
                    !completedActivities[activeSchedule.id] &&
                    !canCompleteActivity(activeSchedule.id)
                  }
                  type="checkbox"
                  onChange={() => completeFromModal(activeSchedule.id)}
                />
                <h2 id="schedule-modal-title">{activeSchedule.title}</h2>
              </label>
              <button
                aria-label="닫기"
                className="close-button"
                type="button"
                onClick={() => setActiveScheduleId(null)}
              >
                ×
              </button>
            </header>
            {activeSchedule.id === "wish-cake" && (
              <div className={`wish-cake-game ${
                isWishCakeComplete ? "wish-cake-second-page" : "wish-cake-first-page"
              }`}>
                <img
                  alt=""
                  aria-hidden="true"
                  className="wish-cake-background"
                  draggable={false}
                  src={
                    isWishCakeComplete
                      ? wishCakeSecondSource
                      : wickPlaced
                          ? wishCakeWickPlacedSource
                          : wishCakeFirstSource
                  }
                />
                <button
                  aria-label="닫기"
                  className="asset-modal-hit wish-cake-close-hit"
                  type="button"
                  onClick={() => setActiveScheduleId(null)}
                />
                <button
                  aria-label="위시케이크 완료"
                  className={`asset-modal-hit wish-cake-complete-hit ${
                    completedActivities["wish-cake"] ? "is-checked" : ""
                  }`}
                  type="button"
                  onClick={() => completeFromModal("wish-cake")}
                />
                {!isWishCakeComplete ? (
                  <>
                    <div
                      className={`wish-paper ${rolledWish ? "is-rolled" : ""} ${
                        wickPlaced ? "has-wick" : ""
                      } ${dippedCandle ? "is-waxed" : ""} ${
                        rollProgress > 0 && !rolledWish ? "is-rolling" : ""
                      }`}
                      style={
                        {
                          "--roll": rollProgress,
                          "--candle-color": dippedCandle?.color ?? "#fffdf7",
                          "--active-candle-image": `url(${
                            dippedCandle
                              ? wishCakeCandleSources[dippedCandle.color] ?? wishCakeUnlitCandleSource
                              : wishCakeUnlitCandleSource
                          })`,
                          "--unlit-candle-image": `url(${wishCakeUnlitCandleSource})`,
                          "--drag-x": `${paperOffset.x}px`,
                          "--drag-y": `${paperOffset.y}px`
                        } as React.CSSProperties
                      }
                    >
                      <div className={`wish-sheet ${wishes.length === wishesPerUser - 1 && rollProgress > 0 ? "is-final-hidden" : ""}`}>
                        <textarea
                          placeholder="소원"
                          value={wishText}
                          disabled={Boolean(rolledWish) || rollProgress > 0}
                          onChange={(event) => setWishText(event.target.value)}
                        />
                      </div>
                      {rollProgress > 0 && !rolledWish && (
                        <div className="wish-rolling-layer" aria-hidden="true">
                          <div className="wish-rolling-sheet">
                            {wishText || "소원"}
                          </div>
                        </div>
                      )}
                      {wickPlaced && !rolledWish && <span className="wish-wick is-on-paper" />}
                      {wickPlaced && !rolledWish && (
                        <button
                          aria-label="종이 말기"
                          className="wish-roll-handle"
                          type="button"
                          onPointerDown={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            event.currentTarget.setPointerCapture(event.pointerId);
                            rollStartXRef.current = event.clientX;
                            rollStartProgressRef.current = rollProgress;
                            rollPaperRectRef.current =
                              event.currentTarget.closest(".wish-paper")?.getBoundingClientRect() ?? null;
                            rollPointerIdRef.current = event.pointerId;
                            setWishRolling(true);
                          }}
                        />
                      )}
                      {rolledWish && (
                        <div
                          className="active-candle"
                          style={
                            {
                              "--candle-color": dippedCandle?.color ?? "#fffdf7",
                              "--drag-x": `${paperOffset.x}px`,
                              "--drag-y": `${paperOffset.y}px`
                            } as React.CSSProperties
                          }
                          onPointerDown={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            event.currentTarget.setPointerCapture(event.pointerId);
                            setDraggedWishTool("candle");
                            candleDragColorRef.current = dippedCandle?.color ?? null;
                            candleDragStartRef.current = {
                              x: event.clientX,
                              y: event.clientY,
                              offsetX: paperOffset.x,
                              offsetY: paperOffset.y
                            };
                          }}
                          onPointerMove={(event) => {
                            if (draggedWishTool !== "candle" || !candleDragStartRef.current) return;
                            const nextOffset = {
                              x:
                                candleDragStartRef.current.offsetX +
                                event.clientX -
                                candleDragStartRef.current.x,
                              y:
                                candleDragStartRef.current.offsetY +
                                event.clientY -
                                candleDragStartRef.current.y
                            };
                            setPaperOffset({
                              x: nextOffset.x,
                              y: nextOffset.y
                            });
                            const waxBottle = Array.from(document.querySelectorAll<HTMLElement>(".wax-bottle"))
                              .find((element) => {
                                const rect = element.getBoundingClientRect();
                                return (
                                  event.clientX >= rect.left &&
                                  event.clientX <= rect.right &&
                                  event.clientY >= rect.top &&
                                  event.clientY <= rect.bottom
                                );
                              });
                            if (waxBottle?.dataset.color && rolledWish) {
                              candleDragColorRef.current = waxBottle.dataset.color;
                              setDippedCandle({ text: rolledWish, color: waxBottle.dataset.color });
                            }
                          }}
                          onPointerUp={(event) => {
                            handleWishToolDrop(event);
                            candleDragStartRef.current = null;
                          }}
                        >
                          <img
                            alt=""
                            aria-hidden="true"
                            src={
                              dippedCandle
                                ? wishCakeCandleSources[dippedCandle.color] ?? wishCakeUnlitCandleSource
                                : wishCakeUnlitCandleSource
                            }
                          />
                        </div>
                      )}
                    </div>
                    <div
                      className="wick-source-slot"
                      style={
                        {
                          "--used-wicks": Math.min(wishesPerUser, wishes.length + (wickPlaced ? 1 : 0))
                        } as React.CSSProperties
                      }
                    >
                      {!isWishCakeComplete && !wickPlaced && wishes.length < wishesPerUser && (
                        <span
                          className="wish-wick loose"
                          style={
                            {
                              "--wick-drag-x": `${wickOffset.x}px`,
                              "--wick-drag-y": `${wickOffset.y}px`,
                              "--wick-image": `url(${wishCakeWickSource})`
                            } as React.CSSProperties
                          }
                          onPointerDown={(event) => {
                            event.currentTarget.setPointerCapture(event.pointerId);
                            setDraggedWishTool("wick");
                            wickDragStartRef.current = {
                              x: event.clientX,
                              y: event.clientY,
                              offsetX: wickOffset.x,
                              offsetY: wickOffset.y
                            };
                          }}
                          onPointerMove={(event) => {
                            if (!wickDragStartRef.current) return;
                            setWickOffset({
                              x:
                                wickDragStartRef.current.offsetX +
                                event.clientX -
                                wickDragStartRef.current.x,
                              y:
                                wickDragStartRef.current.offsetY +
                                event.clientY -
                                wickDragStartRef.current.y
                            });
                          }}
                          onPointerUp={(event) => {
                            handleWishToolDrop(event);
                            wickDragStartRef.current = null;
                          }}
                        />
                      )}
                    </div>
                    <div className="wax-workbench">
                      <div className="wax-row" aria-label="왁스병">
                        {["#f5a3b7", "#ffd37a", "#bfe8d4", "#b8d8ff", "#d8b8ff"].map((color) => (
                          <button
                            aria-label="왁스 선택"
                            className="wax-bottle"
                            data-color={color}
                            key={color}
                            style={
                              {
                                "--wax-color": color,
                                "--wax-image": `url(${wishCakeWaxSources[color]})`
                              } as React.CSSProperties
                            }
                            type="button"
                          />
                        ))}
                      </div>
                      <div className="candle-tray" aria-label="초 트레이">
                        {wishes.map((wish, index) => {
                          const candle = typeof wish === "string" ? { text: wish, color: "#f5a3b7" } : wish;

                          return (
                            <span
                              className="stored-candle"
                              key={`${candle.text}-tray-${index}`}
                              style={
                                {
                                  "--candle-color": candle.color,
                                  "--candle-image": `url(${wishCakeCandleSources[candle.color] ?? wishCakeCandleSources["#f5a3b7"]})`,
                                  "--tray-x": `${candle.trayX ?? 18 + index * 16}%`,
                                  "--tray-y": `${candle.trayY ?? 50}%`
                                } as React.CSSProperties
                              }
                              title={candle.text}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="private-candle-bank" aria-label="내 초 보관함">
                      {wishes.map((wish, index) => {
                        const candle = typeof wish === "string" ? { text: wish, color: "#f5a3b7" } : wish;
                        const placed = cakeCandles.some(
                          (item) => item.owner === currentUser && item.sourceIndex === index
                        );

                        if (placed) return null;

                        return (
                          <button
                            aria-label="케이크에 초 꽂기"
                            className="stored-candle placeable"
                            key={`${candle.text}-private-${index}`}
                            style={
                              {
                                "--candle-color": candle.color,
                                "--candle-image": `url(${wishCakeCandleSources[candle.color] ?? wishCakeCandleSources["#f5a3b7"]})`,
                                "--drag-x": draggedCakeCandle?.sourceIndex === index ? `${draggedCakeCandle.x}px` : "0px",
                                "--drag-y": draggedCakeCandle?.sourceIndex === index ? `${draggedCakeCandle.y}px` : "0px"
                              } as React.CSSProperties
                            }
                            title={candle.text}
                            type="button"
                            onPointerDown={(event) => {
                              if (placed) return;
                              event.preventDefault();
                              event.currentTarget.setPointerCapture(event.pointerId);
                              const rect = event.currentTarget.getBoundingClientRect();
                              const snapX = event.clientX - (rect.left + rect.width / 2);
                              const snapY = event.clientY - rect.bottom;
                              cakeDragOffsetRef.current = {
                                startX: event.clientX,
                                startY: event.clientY,
                                snapX,
                                snapY
                              };
                              setDraggedCakeCandle({ candle, sourceIndex: index, x: snapX, y: snapY });
                            }}
                            onPointerMove={(event) => {
                              if (!draggedCakeCandle || draggedCakeCandle.sourceIndex !== index) return;
                              setDraggedCakeCandle({
                                candle,
                                sourceIndex: index,
                                x:
                                  event.clientX -
                                  cakeDragOffsetRef.current.startX +
                                  cakeDragOffsetRef.current.snapX,
                                y:
                                  event.clientY -
                                  cakeDragOffsetRef.current.startY +
                                  cakeDragOffsetRef.current.snapY
                              });
                            }}
                            onPointerUp={(event) => {
                              if (!draggedCakeCandle || draggedCakeCandle.sourceIndex !== index) return;
                              placeCandleOnCake(candle, index, event);
                              setDraggedCakeCandle(null);
                            }}
                          />
                        );
                      })}
                    </div>
                    <div className="cake-stage" aria-label="위시케이크">
                      <div className="cake-plate" />
                      <div className="cake-body" ref={cakeBodyRef}>
                        {cakeCandles.map((wish, index) => {
                        const candle = wish;

                        return (
                          <button
                            aria-label="초 불붙이기"
                            className={`wish-candle ${candle.lit ? "is-lit" : ""}`}
                            key={`${candle.text}-${index}`}
                            style={
                              {
                                "--candle-x": `${"x" in candle ? candle.x : 50}%`,
                                "--candle-y": `${"y" in candle ? candle.y : 0}%`,
                                "--candle-color": candle.color,
                                "--candle-image": `url(${wishCakeCandleSources[candle.color] ?? wishCakeCandleSources["#f5a3b7"]})`
                              } as React.CSSProperties
                            }
                            title={candle.text}
                            type="button"
                          />
                        );
                      })}
                        {isLighterUnlocked && (
                          <button
                            aria-label="라이터"
                            className={`cake-lighter ${
                              sharedLighter.holder && sharedLighter.holder !== currentUser ? "is-locked" : ""
                            }`}
                            style={
                              {
                                "--lighter-x": `${sharedLighter.x}%`,
                                "--lighter-y": `${sharedLighter.y}%`,
                                "--lighter-image": `url(${wishCakeLighterSource})`
                              } as React.CSSProperties
                            }
                            type="button"
                            onPointerDown={(event) => {
                              if (sharedLighter.holder && sharedLighter.holder !== currentUser) return;
                              event.preventDefault();
                              event.currentTarget.setPointerCapture(event.pointerId);
                              lighterDragRef.current = {
                                startX: event.clientX,
                                startY: event.clientY,
                                startLighterX: sharedLighter.x,
                                startLighterY: sharedLighter.y
                              };
                              saveSharedLighter({ ...sharedLighter, holder: currentUser });
                            }}
                            onPointerMove={(event) => {
                              if (sharedLighter.holder !== currentUser || !cakeBodyRef.current) return;
                              const rect = cakeBodyRef.current.getBoundingClientRect();
                              const next = {
                                x: Math.max(
                                  0,
                                  Math.min(
                                    100,
                                    lighterDragRef.current.startLighterX +
                                      ((event.clientX - lighterDragRef.current.startX) / rect.width) * 100
                                  )
                                ),
                                y: Math.max(
                                  -45,
                                  Math.min(
                                    115,
                                    lighterDragRef.current.startLighterY +
                                      ((event.clientY - lighterDragRef.current.startY) / rect.height) * 100
                                  )
                                ),
                                holder: currentUser
                              };
                              saveSharedLighter(next);
                              lightCandlesNearLighter(next);
                            }}
                            onPointerUp={() => {
                              if (sharedLighter.holder !== currentUser) return;
                              releaseSharedLighter();
                            }}
                            onPointerCancel={() => {
                              if (sharedLighter.holder !== currentUser) return;
                              releaseSharedLighter();
                            }}
                          >
                            <span />
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
            {activeSchedule.id === "ideal-talk" && (
              <div className="ideal-talk-game">
                <img
                  alt=""
                  aria-hidden="true"
                  className="ideal-talk-background"
                  draggable={false}
                  src={idealTalkBaseSource}
                />
                <button
                  aria-label="닫기"
                  className="asset-modal-hit ideal-talk-close-hit"
                  type="button"
                  onClick={() => setActiveScheduleId(null)}
                />
                <button
                  aria-label="이상형 토크 완료"
                  className={`asset-modal-hit ideal-talk-complete-hit ${
                    completedActivities["ideal-talk"] ? "is-checked" : ""
                  }`}
                  type="button"
                  onClick={() => completeFromModal("ideal-talk")}
                />
                {idealCountdown !== null && (
                  <div className="ideal-countdown" aria-live="assertive">
                    {idealCountdown || ""}
                  </div>
                )}
                <div className="ideal-user-switch" aria-label="이상형토크 사용자">
                  <button
                    aria-label="내 구절판 보기"
                    className={viewedIdealUser === currentUser ? "is-active" : ""}
                    type="button"
                    disabled={!currentUser}
                    onClick={() => {
                      if (!currentUser) return;
                      setIdealViewUser(currentUser);
                    }}
                  />
                  <button
                    aria-label="레디"
                    className={`ideal-ready-button ${
                      currentUser && idealTalk.photoReady[currentUser] ? "is-ready" : ""
                    }`}
                    type="button"
                    disabled={idealTalk.photoRevealed || !isPhotoBoardFilled}
                    onClick={toggleIdealReady}
                  />
                  <button
                    aria-label="상대 구절판 보기"
                    className={viewedIdealUser === otherUser ? "is-active" : ""}
                    type="button"
                    disabled={!idealTalk.photoRevealed}
                    onClick={() => setIdealViewUser(otherUser)}
                  />
                </div>

                <div className="ideal-photo-board" aria-label="사진 구절판">
                  {viewedPhotoBoard.map((photo, index) => {
                    const canEditPhoto = viewedIdealUser === currentUser && !idealTalk.photoReady[currentUser ?? ""];

                    return (
                      <label
                        className={`ideal-photo-cell ${photo ? "has-photo" : ""} ${
                          canEditPhoto ? "can-edit" : ""
                        }`}
                        key={`ideal-photo-${index}`}
                        style={
                          photo
                            ? ({
                                "--ideal-photo": `url(${photo})`
                              } as React.CSSProperties)
                            : undefined
                        }
                      >
                        {!photo && <span />}
                        {canEditPhoto && (
                          <input
                            accept="image/*"
                            type="file"
                            onChange={(event) => handleIdealPhotoSelect(event, index)}
                          />
                        )}
                      </label>
                    );
                  })}
                </div>

                <div className="ideal-bingo-board" aria-label="이상형 빙고판">
                  {(idealTalk.bingoRevealed
                    ? reviewBingoBoard
                    : targetBingoBoard
                  ).map((value, index) => {
                    const isReviewing = idealTalk.bingoRevealed && viewedIdealUser === currentUser;
                    const marked = isReviewing && reviewMarkedBoard[index];
                    const canWrite =
                      idealTalk.photoRevealed &&
                      !idealTalk.bingoRevealed &&
                      viewedIdealUser !== currentUser;

                    return canWrite ? (
                      <textarea
                        className="ideal-bingo-cell"
                        key={`ideal-bingo-${index}`}
                        value={value}
                        onChange={(event) => updateIdealBingoCell(index, event.target.value)}
                      />
                    ) : (
                      <button
                        className={`ideal-bingo-cell ${marked ? "is-marked" : ""}`}
                        key={`ideal-bingo-${index}`}
                        type="button"
                        disabled={!isReviewing}
                        onClick={() => toggleIdealBingoMark(index)}
                      >
                        {value}
                      </button>
                    );
                  })}
                  {[
                    [0, 1, 2, 3],
                    [4, 5, 6, 7],
                    [8, 9, 10, 11],
                    [12, 13, 14, 15],
                    [0, 4, 8, 12],
                    [1, 5, 9, 13],
                    [2, 6, 10, 14],
                    [3, 7, 11, 15],
                    [0, 5, 10, 15],
                    [3, 6, 9, 12]
                  ].map((line, index) =>
                    line.every((cell) => reviewMarkedBoard[cell]) && idealTalk.bingoRevealed ? (
                      <span
                        className={`ideal-bingo-line line-${index + 1}`}
                        key={`ideal-line-${index}`}
                        style={
                          {
                            "--ideal-line-straight": `url(${idealBingoStraightLineSource})`,
                            "--ideal-line-diagonal": `url(${idealBingoDiagonalLineSource})`
                          } as React.CSSProperties
                        }
                      />
                    ) : null
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {introOverlay !== "idle" && (
        <button
          aria-label="샴페인 타워로 이동"
          className={`cap-transition ${introOverlay} ${introVideoReady ? "is-ready" : ""}`}
          type="button"
          onClick={introOverlay === "hold" ? exitIntroOverlay : undefined}
        >
          {introOverlay === "playing" ? (
            <video
              autoPlay
              muted
              playsInline
              preload="auto"
              src="/assets/cap-transition.mp4?cap-v39-20260716"
              onCanPlay={() => setIntroVideoReady(true)}
              onEnded={() => setIntroOverlay("hold")}
            />
          ) : (
            <span className="cap-click-prompt" aria-hidden="true" />
          )}
        </button>
      )}
    </main>
  );
}

export default App;
