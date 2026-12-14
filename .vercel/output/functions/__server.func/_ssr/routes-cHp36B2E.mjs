import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as ChevronDown, a as ScanLine, c as RotateCcw, d as Maximize2, f as Images, g as ChevronLeft, h as CircleHelp, i as ScanSearch, l as Plus, m as Crop, n as X, o as Ruler, p as Download, s as RotateCw, t as ZoomIn, u as Minus, v as Camera } from "../_libs/lucide-react.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { t as create } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-cHp36B2E.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function BroughtBy({ hidden }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
		className: cn("shrink-0 overflow-hidden border-t border-border bg-surface text-center transition-[max-height,opacity,padding] duration-200", hidden ? "max-h-0 border-0 py-0 opacity-0" : "safe-bottom max-h-16 border-border opacity-100"),
		"aria-hidden": hidden,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "px-4 py-1.5 text-xs text-muted",
			children: ["Brought to you by ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-semibold text-fg",
				children: "acmansportscard"
			})]
		})
	});
}
var CORNERS = [
	{
		id: "tl",
		label: "Top left",
		x: "left",
		y: "top"
	},
	{
		id: "tr",
		label: "Top right",
		x: "right",
		y: "top"
	},
	{
		id: "bl",
		label: "Bottom left",
		x: "left",
		y: "bottom"
	},
	{
		id: "br",
		label: "Bottom right",
		x: "right",
		y: "bottom"
	}
];
function CornerTiles({ front, back }) {
	const [which, setWhich] = (0, import_react.useState)("front");
	const photo = which === "back" && back?.url ? back : front;
	const [tiles, setTiles] = (0, import_react.useState)([]);
	const [open, setOpen] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!photo.url || !photo.width || !photo.height) return;
		let cancel = false;
		setTiles([]);
		setOpen(null);
		cropCorners(photo).then((next) => {
			if (!cancel) setTiles(next);
		}).catch(() => {
			if (!cancel) setTiles([]);
		});
		return () => {
			cancel = true;
		};
	}, [photo]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-baseline justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-lg font-semibold",
				children: "Corner close-ups"
			}), back?.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex rounded-lg border border-border p-0.5",
				role: "group",
				"aria-label": "Which photo",
				children: ["front", "back"].map((side) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: cn("h-9 rounded-md px-3 text-sm font-semibold", which === side ? "bg-primary text-bg" : "text-muted"),
					onClick: () => setWhich(side),
					children: side === "front" ? "Front" : "Back"
				}, side))
			}) : null]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted",
			children: "Tap a corner to enlarge it, then set the Corners slider."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3 grid grid-cols-2 gap-2",
			children: CORNERS.map((corner) => {
				const tile = tiles.find((item) => item.id === corner.id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "relative aspect-square overflow-hidden rounded-xl border border-border bg-bg disabled:opacity-40",
					disabled: !tile,
					"aria-label": `Enlarge ${corner.label.toLowerCase()} corner`,
					onClick: () => tile && setOpen(tile),
					children: [tile ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: tile.url,
						alt: "",
						className: "h-full w-full object-cover"
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-1.5 text-left text-xs font-semibold text-white",
						children: corner.label
					})]
				}, corner.id);
			})
		}),
		open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fixed inset-0 z-40 flex flex-col items-center justify-center bg-black/80 px-5",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": open.label,
			onClick: () => setOpen(null),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: open.url,
					alt: "",
					className: "max-h-[70dvh] w-full max-w-md rounded-xl object-contain"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-base font-semibold text-white",
					children: open.label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "mt-4 h-12 w-full max-w-md rounded-xl bg-primary text-base font-semibold text-bg",
					onClick: () => setOpen(null),
					children: "Close"
				})
			]
		}) : null
	] });
}
async function cropCorners(photo) {
	const img = await loadHtmlImage$1(photo.url);
	const scale = Math.min(1, 1100 / Math.max(photo.width, photo.height));
	const width = Math.max(1, Math.round(photo.width * scale));
	const height = Math.max(1, Math.round(photo.height * scale));
	const source = document.createElement("canvas");
	source.width = width;
	source.height = height;
	const ctx = source.getContext("2d");
	if (!ctx) return [];
	ctx.translate(width / 2, height / 2);
	ctx.rotate(photo.rotation * Math.PI / 180);
	ctx.drawImage(img, -width / 2, -height / 2, width, height);
	const cardW = (photo.outer.right - photo.outer.left) / 100 * width;
	const cardH = (photo.outer.bottom - photo.outer.top) / 100 * height;
	const span = Math.max(28, Math.min(cardW, cardH) * .22);
	return CORNERS.map((corner) => ({
		id: corner.id,
		label: corner.label,
		url: cropSquare(source, point(photo.outer, corner, width, height), span).toDataURL("image/jpeg", .86)
	}));
}
function point(outer, corner, width, height) {
	return {
		x: outer[corner.x] / 100 * width,
		y: outer[corner.y] / 100 * height
	};
}
function cropSquare(source, center, span) {
	const tile = 480;
	const out = document.createElement("canvas");
	out.width = tile;
	out.height = tile;
	const ctx = out.getContext("2d");
	if (!ctx) return out;
	ctx.fillStyle = "#10161c";
	ctx.fillRect(0, 0, tile, tile);
	const scale = tile / span;
	ctx.drawImage(source, (0 - (center.x - span / 2)) * scale, (0 - (center.y - span / 2)) * scale, source.width * scale, source.height * scale);
	return out;
}
function loadHtmlImage$1(src) {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => reject(/* @__PURE__ */ new Error("Couldn't read the photo."));
		img.src = src;
	});
}
var DEFAULT_OUTER = {
	left: 3,
	right: 97,
	top: 3,
	bottom: 97
};
var DEFAULT_INNER = {
	left: 8,
	right: 92,
	top: 8,
	bottom: 92
};
var MIN_GAP = .35;
function clamp$2(n, min, max) {
	if (max < min) return (min + max) / 2;
	return Math.min(max, Math.max(min, n));
}
function guideBounds(band, edge, outer, inner) {
	const g = MIN_GAP;
	if (band === "outer") {
		if (edge === "left") return {
			min: 0,
			max: inner.left - g
		};
		if (edge === "right") return {
			min: inner.right + g,
			max: 100
		};
		if (edge === "top") return {
			min: 0,
			max: inner.top - g
		};
		return {
			min: inner.bottom + g,
			max: 100
		};
	}
	if (edge === "left") return {
		min: outer.left + g,
		max: inner.right - g
	};
	if (edge === "right") return {
		min: inner.left + g,
		max: outer.right - g
	};
	if (edge === "top") return {
		min: outer.top + g,
		max: inner.bottom - g
	};
	return {
		min: inner.top + g,
		max: outer.bottom - g
	};
}
function clampGuide(band, edge, value, outer, inner) {
	const { min, max } = guideBounds(band, edge, outer, inner);
	return clamp$2(value, min, max);
}
function pair(a, b) {
	const first = Math.round(a / (a + b) * 1e3) / 10;
	return {
		a: first,
		b: Math.round((100 - first) * 10) / 10
	};
}
/**
* Left share is the left border divided by the left and right borders.
* Top share is the top border divided by the top and bottom borders.
* Each pair is shown to one decimal and sums to 100.
*/
function centeringSplit(outer, inner) {
	const left = inner.left - outer.left;
	const right = outer.right - inner.right;
	const top = inner.top - outer.top;
	const bottom = outer.bottom - inner.bottom;
	if (left <= 0 || right <= 0 || top <= 0 || bottom <= 0) return null;
	const lr = pair(left, right);
	const tb = pair(top, bottom);
	return {
		left: lr.a,
		right: lr.b,
		top: tb.a,
		bottom: tb.b
	};
}
function formatPct(n) {
	return n.toFixed(1);
}
function edgeLabel(band, edge) {
	return `${edge === "left" ? "Left" : edge === "right" ? "Right" : edge === "top" ? "Top" : "Bottom"} ${band === "outer" ? "card edge" : "print border"}`;
}
function splitTone(a, b) {
	const delta = Math.max(Math.abs(a - 50), Math.abs(b - 50));
	if (delta <= 2) return "good";
	if (delta <= 5) return "ok";
	return "off";
}
function svgUrl(svg) {
	return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
/** Front is shifted: left border is twice the right, top heavier than bottom. */
function sampleFront() {
	return {
		url: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1400" viewBox="0 0 1000 1400">
  <rect width="1000" height="1400" fill="#101417"/>
  <rect x="60" y="70" width="880" height="1260" fill="#f6f1e6"/>
  <rect x="180" y="196" width="700" height="1064" fill="#102e2c"/>
  <rect x="214" y="236" width="632" height="620" fill="#173f3b"/>
  <circle cx="530" cy="530" r="170" fill="#1f6a60"/>
  <circle cx="530" cy="530" r="92" fill="#f6f1e6"/>
  <rect x="214" y="890" width="168" height="46" fill="#e4b36a"/>
  <text x="298" y="921" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="#102e2c">SAMPLE</text>
  <text x="530" y="1024" text-anchor="middle" font-family="sans-serif" font-size="52" font-weight="700" fill="#f6f1e6">FIELD ACE</text>
  <text x="530" y="1084" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#8fd9cf">CENTERING DEMO</text>
  <rect x="214" y="1130" width="632" height="16" fill="#1f6a60"/>
  <rect x="214" y="1162" width="440" height="16" fill="#1f6a60"/>
</svg>`),
		outer: {
			left: 6,
			right: 94,
			top: 5,
			bottom: 95
		},
		inner: {
			left: 18,
			right: 88,
			top: 14,
			bottom: 90
		}
	};
}
/** Back is even top to bottom, and heavy on the left. */
function sampleBack() {
	return {
		url: svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1400" viewBox="0 0 1000 1400">
  <rect width="1000" height="1400" fill="#101417"/>
  <rect x="80" y="84" width="880" height="1232" fill="#efeae0"/>
  <rect x="220" y="168" width="680" height="1064" fill="#102e2c"/>
  <text x="560" y="300" text-anchor="middle" font-family="sans-serif" font-size="46" font-weight="700" fill="#f6f1e6">CARD BACK</text>
  <text x="560" y="360" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#8fd9cf">SAMPLE ONLY</text>
  <rect x="280" y="430" width="560" height="18" fill="#1f6a60"/>
  <rect x="280" y="470" width="480" height="18" fill="#1f6a60"/>
  <rect x="280" y="510" width="520" height="18" fill="#1f6a60"/>
  <rect x="280" y="550" width="400" height="18" fill="#1f6a60"/>
  <rect x="280" y="640" width="560" height="280" fill="#173f3b"/>
  <text x="560" y="800" text-anchor="middle" font-family="sans-serif" font-size="36" font-weight="700" fill="#f6f1e6">RULES</text>
  <rect x="280" y="980" width="560" height="18" fill="#1f6a60"/>
  <rect x="280" y="1020" width="460" height="18" fill="#1f6a60"/>
  <rect x="280" y="1060" width="520" height="18" fill="#1f6a60"/>
</svg>`),
		outer: {
			left: 8,
			right: 96,
			top: 6,
			bottom: 94
		},
		inner: {
			left: 22,
			right: 90,
			top: 12,
			bottom: 88
		}
	};
}
function emptySide() {
	return {
		url: null,
		width: 0,
		height: 0,
		outer: { ...DEFAULT_OUTER },
		inner: { ...DEFAULT_INNER },
		rotation: 0
	};
}
function revokeIfBlob(url) {
	if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
}
function loadImage$2(src) {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => {
			if (!img.naturalWidth || !img.naturalHeight) {
				reject(/* @__PURE__ */ new Error("Couldn't read that photo. Use JPEG, PNG, or WebP."));
				return;
			}
			resolve({
				width: img.naturalWidth,
				height: img.naturalHeight
			});
		};
		img.onerror = () => {
			reject(/* @__PURE__ */ new Error("Couldn't read that photo. Use JPEG, PNG, or WebP."));
		};
		img.src = src;
	});
}
async function readFile(file) {
	if (file.type && !file.type.startsWith("image/")) throw new Error("That file isn't an image.");
	const url = URL.createObjectURL(file);
	try {
		return {
			url,
			...await loadImage$2(url)
		};
	} catch (error) {
		URL.revokeObjectURL(url);
		throw error;
	}
}
function snapCondition(value) {
	const snapped = Math.round(value * 2) / 2;
	return Math.min(10, Math.max(1, snapped));
}
var useCardStore = create((set, get) => ({
	screen: "upload",
	side: "front",
	front: emptySide(),
	back: emptySide(),
	corners: 10,
	edges: 10,
	flaws: 10,
	inspecting: false,
	conditionScan: null,
	chooseSide: (side) => {
		const state = get();
		const has = Boolean(state[side].url);
		set({
			side,
			screen: state.screen === "frame" && !has ? "upload" : state.screen
		});
	},
	setScreen: (screen) => set({
		screen,
		inspecting: screen === "frame" ? get().inspecting : false
	}),
	setCondition: (part, value) => set({ [part]: snapCondition(value) }),
	setFlaws: (value) => set({ flaws: value }),
	setConditionScan: (conditionScan) => set({ conditionScan }),
	inspectPhoto: () => set({
		screen: "frame",
		inspecting: true
	}),
	startOver: () => {
		const { front, back } = get();
		revokeIfBlob(front.url);
		revokeIfBlob(back.url);
		set({
			screen: "upload",
			side: "front",
			front: emptySide(),
			back: emptySide(),
			corners: 10,
			edges: 10,
			flaws: 10,
			inspecting: false,
			conditionScan: null
		});
	},
	setImage: async (side, file) => {
		const loaded = await readFile(file);
		const prev = get()[side].url;
		revokeIfBlob(prev);
		set({ [side]: {
			url: loaded.url,
			width: loaded.width,
			height: loaded.height,
			outer: { ...DEFAULT_OUTER },
			inner: { ...DEFAULT_INNER },
			rotation: 0
		} });
	},
	replaceImage: (side, image) => {
		const prev = get()[side].url;
		revokeIfBlob(prev);
		set({
			[side]: {
				url: image.url,
				width: image.width,
				height: image.height,
				outer: { ...DEFAULT_OUTER },
				inner: { ...DEFAULT_INNER },
				rotation: 0
			},
			conditionScan: null
		});
	},
	loadSample: async (side) => {
		const sample = side === "front" ? sampleFront() : sampleBack();
		const size = await loadImage$2(sample.url);
		const prev = get()[side].url;
		revokeIfBlob(prev);
		set({ [side]: {
			url: sample.url,
			width: size.width,
			height: size.height,
			outer: { ...sample.outer },
			inner: { ...sample.inner },
			rotation: 0
		} });
	},
	clearSide: (side) => {
		revokeIfBlob(get()[side].url);
		set({ [side]: emptySide() });
	},
	moveGuide: (side, band, edge, value) => {
		const current = get()[side];
		const outer = { ...current.outer };
		const inner = { ...current.inner };
		const next = clampGuide(band, edge, value, outer, inner);
		if (band === "outer") outer[edge] = next;
		else inner[edge] = next;
		set({ [side]: {
			...current,
			outer,
			inner
		} });
	},
	setRotation: (side, degrees) => {
		const current = get()[side];
		const rotation = Math.round(Math.min(8, Math.max(-8, degrees)) * 1e3) / 1e3;
		if (rotation === current.rotation) return;
		set({ [side]: {
			...current,
			rotation
		} });
	},
	nudgeRotation: (side, delta) => {
		const current = get()[side];
		const rotation = Math.round(Math.min(8, Math.max(-8, current.rotation + delta)) * 1e3) / 1e3;
		if (rotation === current.rotation) return;
		set({ [side]: {
			...current,
			rotation
		} });
	},
	resetGuides: (side) => {
		const current = get()[side];
		set({ [side]: {
			...current,
			outer: { ...DEFAULT_OUTER },
			inner: { ...DEFAULT_INNER },
			rotation: 0
		} });
	}
}));
var PSA_TIERS = [
	{
		grade: 10,
		front: 55,
		back: 75
	},
	{
		grade: 9,
		front: 60,
		back: 90
	},
	{
		grade: 8,
		front: 65,
		back: 65
	},
	{
		grade: 7,
		front: 70,
		back: 70
	},
	{
		grade: 6,
		front: 80,
		back: 80
	}
];
var BGS_TIERS = [
	{
		grade: 10,
		front: 50.5,
		back: 55
	},
	{
		grade: 9.5,
		front: 55,
		back: 70
	},
	{
		grade: 9,
		front: 60,
		back: 80
	},
	{
		grade: 8.5,
		front: 65,
		back: 90
	},
	{
		grade: 8,
		front: 70,
		back: 70
	}
];
var SGC_TIERS = [
	{
		grade: 10,
		front: 55,
		back: 75
	},
	{
		grade: 9.5,
		front: 60,
		back: 60
	},
	{
		grade: 8,
		front: 65,
		back: 65
	},
	{
		grade: 7,
		front: 70,
		back: 70
	},
	{
		grade: 6,
		front: 80,
		back: 80
	}
];
var CGC_TIERS = [
	{
		grade: 10,
		front: 55,
		back: 75
	},
	{
		grade: 9,
		front: 60,
		back: 90
	},
	{
		grade: 8,
		front: 65,
		back: 65
	},
	{
		grade: 7,
		front: 70,
		back: 70
	},
	{
		grade: 6,
		front: 80,
		back: 80
	}
];
var WORDS = {
	"10": "Gem Mint",
	"9.5": "Mint+",
	"9": "Mint",
	"8.5": "NM-MT+",
	"8": "NM-MT",
	"7.5": "NM+",
	"7": "Near Mint",
	"6.5": "EX-MT+",
	"6": "EX-MT",
	"5.5": "EX+",
	"5": "Excellent",
	"4.5": "VG-EX+",
	"4": "VG-EX",
	"3.5": "Very Good+",
	"3": "Very Good",
	"2.5": "Good+",
	"2": "Good",
	"1.5": "Fair",
	"1": "Poor"
};
function floorToHalf(n) {
	return Math.floor(n * 2 + 1e-9) / 2;
}
function formatGrade(n) {
	const stepped = Math.round(n * 2) / 2;
	return Number.isInteger(stepped) ? String(stepped) : stepped.toFixed(1);
}
function worstOfSplit(split) {
	return Math.max(split.left, split.right, split.top, split.bottom);
}
function within(worst, limit) {
	if (worst == null) return true;
	return worst <= limit + .001;
}
function bestTier(tiers, front, back, fallback) {
	for (const tier of tiers) if (within(front, tier.front) && within(back, tier.back)) return tier.grade;
	return fallback;
}
function psaCap(front, back) {
	return bestTier(PSA_TIERS, front, back, 5);
}
function bgsCentering(front, back) {
	return bestTier(BGS_TIERS, front, back, 7);
}
function sgcCap(front, back) {
	return bestTier(SGC_TIERS, front, back, 5);
}
function cgcCap(front, back) {
	return bestTier(CGC_TIERS, front, back, 5);
}
/** Drop one lowest subgrade and average the other three. */
function bgsOverall(values) {
	const lowest = Math.min(...values);
	const rest = [...values];
	rest.splice(rest.indexOf(lowest), 1);
	const lifted = rest.reduce((sum, value) => sum + value, 0) / rest.length >= lowest + 1 - 1e-9;
	return Math.min(lowest + (lifted ? .5 : 0), lowest + 1, 10);
}
function tagScore(values) {
	const average = values.reduce((sum, value) => sum + value, 0) / values.length;
	return Math.round(average * 100);
}
/** Half-point band for a 100–1000 score. 975–1000 is a 10, 925–974 is 9.5. */
function tagBand(score) {
	const average = Math.min(10, Math.max(1, score / 100));
	return Math.round(average * 2) / 2;
}
function wholeNumber(grade) {
	return Math.floor(grade + 1e-9);
}
/** PSA has no half grades. SGC keeps 10 and 9.5; CGC keeps 10. */
function publishGrade(id, raw) {
	if (id === "PSA") return wholeNumber(raw);
	if (id === "SGC" && raw < 9.499) return wholeNumber(raw);
	if (id === "CGC" && raw < 9.999) return wholeNumber(raw);
	return raw;
}
function conditionFloor(corners, edges, flaws) {
	return floorToHalf(Math.min(corners, edges, flaws));
}
function centeringPhrase(front, back, cap) {
	const fmt = (n) => `${n.toFixed(1)}%`;
	if (back == null) return `front centering (${fmt(front)})`;
	const both = cap(front, back);
	const frontLimits = cap(50, back) > both + .001;
	const backLimits = cap(front, null) > both + .001;
	if (frontLimits && backLimits) return `front centering (${fmt(front)}) and back centering (${fmt(back)})`;
	if (backLimits) return `back centering (${fmt(back)})`;
	if (frontLimits) return `front centering (${fmt(front)})`;
	if (both < 9.999) return `front centering (${fmt(front)}) and back centering (${fmt(back)})`;
	return `front centering (${fmt(front)})`;
}
function listPhrase(parts) {
	if (parts.length <= 1) return parts[0] ?? "";
	if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
	return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`;
}
function limitedBy(parts, grade) {
	if (grade >= 9.999) return "Not limited — every factor allows a 10";
	if (parts.length === 0) return "Limited by the scale";
	return `Limited by ${listPhrase(parts)}`;
}
function conditionParts(corners, edges, flaws, cap) {
	if (conditionFloor(corners, edges, flaws) > cap + .001) return [];
	const low = Math.min(corners, edges, flaws);
	const parts = [];
	if (corners <= low + .001) parts.push("corners");
	if (edges <= low + .001) parts.push("edges");
	if (flaws <= low + .001) parts.push("obvious flaws");
	return parts;
}
function standardCard(id, capValue, capFn, front, back, corners, edges, flaws, label, note) {
	const floor = conditionFloor(corners, edges, flaws);
	const grade = publishGrade(id, Math.min(capValue, floor));
	const parts = [];
	if (capValue <= floor + .001) parts.push(centeringPhrase(front, back, capFn));
	parts.push(...conditionParts(corners, edges, flaws, capValue));
	return {
		id,
		grade,
		label,
		note,
		limitedBy: limitedBy(parts, grade)
	};
}
function wordLabel(grade) {
	return WORDS[formatGrade(grade)] ?? "";
}
function sideCentering(outer, inner) {
	const split = centeringSplit(outer, inner);
	if (!split) return null;
	return {
		split,
		worst: worstOfSplit(split)
	};
}
function estimateFromWorst(input) {
	const { front, back, corners, edges, flaws } = input;
	const condAllTen = corners >= 9.999 && edges >= 9.999 && flaws >= 9.999;
	const floor = conditionFloor(corners, edges, flaws);
	const psa = psaCap(front, back);
	const bgsCenter = bgsCentering(front, back);
	const sgc = sgcCap(front, back);
	const cgc = cgcCap(front, back);
	const psaGrade = publishGrade("PSA", Math.min(psa, floor));
	const sgcGrade = publishGrade("SGC", Math.min(sgc, floor));
	const cgcGrade = publishGrade("CGC", Math.min(cgc, floor));
	const tagGrade = Math.min(bgsCenter, floor);
	const sgcPristine = sgcGrade >= 9.999 && within(front, 50) && within(back, 55) && condAllTen;
	const cgcPristine = cgcGrade >= 9.999 && within(front, 50) && condAllTen;
	const subs = [
		bgsCenter,
		corners,
		edges,
		flaws
	];
	const lowest = Math.min(...subs);
	const overall = bgsOverall(subs);
	const rest = [...subs];
	rest.splice(rest.indexOf(lowest), 1);
	const lifted = rest.reduce((sum, value) => sum + value, 0) / rest.length >= lowest + 1 - 1e-9;
	const allTen = subs.every((value) => value >= 9.999);
	const bgsParts = [];
	if (bgsCenter <= lowest + .001) bgsParts.push(centeringPhrase(front, back, bgsCentering));
	if (corners <= lowest + .001) bgsParts.push("corners");
	if (edges <= lowest + .001) bgsParts.push("edges");
	if (flaws <= lowest + .001) bgsParts.push("obvious flaws");
	const bgsLimit = allTen ? "Not limited — all four subgrades are 10" : lifted ? `${limitedBy(bgsParts, lowest)} — other subgrades lift it by 0.5` : limitedBy(bgsParts, overall);
	const score = tagScore(subs);
	const band = tagBand(score);
	return {
		frontWorst: front,
		backWorst: back,
		corners,
		edges,
		flaws,
		cards: [
			standardCard("PSA", psa, psaCap, front, back, corners, edges, flaws, psaGrade >= 9.999 ? "Gem Mint" : wordLabel(psaGrade)),
			{
				id: "BGS",
				grade: overall,
				label: allTen ? "Pristine" : Math.abs(overall - 9.5) < .001 ? "Gem Mint" : wordLabel(overall),
				note: allTen ? "Black Label — all four subgrades are 10" : void 0,
				limitedBy: bgsLimit,
				subgrades: [
					{
						name: "Centering",
						value: bgsCenter
					},
					{
						name: "Corners",
						value: corners
					},
					{
						name: "Edges",
						value: edges
					},
					{
						name: "Flaws",
						value: flaws
					}
				]
			},
			standardCard("SGC", sgc, sgcCap, front, back, corners, edges, flaws, sgcPristine ? "Pristine" : sgcGrade >= 9.999 ? "Gem Mint" : wordLabel(sgcGrade)),
			standardCard("CGC", cgc, cgcCap, front, back, corners, edges, flaws, cgcPristine ? "Pristine" : cgcGrade >= 9.999 ? "Gem Mint" : wordLabel(cgcGrade)),
			{
				...standardCard("TAG", bgsCenter, bgsCentering, front, back, corners, edges, flaws, tagGrade >= 9.999 ? "Gem Mint" : wordLabel(tagGrade)),
				score,
				band
			}
		]
	};
}
function estimateGrades(input) {
	const front = sideCentering(input.frontOuter, input.frontInner);
	if (!front) return null;
	const back = input.backOuter && input.backInner ? sideCentering(input.backOuter, input.backInner) : null;
	const graded = estimateFromWorst({
		front: front.worst,
		back: back?.worst ?? null,
		corners: input.corners,
		edges: input.edges,
		flaws: input.flaws
	});
	return {
		front,
		back,
		corners: input.corners,
		edges: input.edges,
		flaws: input.flaws,
		cards: graded.cards
	};
}
/** Worst-side limit for a centering 10, shown as 55/45. */
var GEM_CENTERING = [
	{
		id: "PSA",
		front: 55,
		back: 75
	},
	{
		id: "BGS",
		front: 50.5,
		back: 55
	},
	{
		id: "SGC",
		front: 55,
		back: 75
	},
	{
		id: "CGC",
		front: 55,
		back: 75
	},
	{
		id: "TAG",
		front: 50.5,
		back: 55
	}
];
function cutoffLabel(maxSide) {
	const max = Math.round(maxSide * 10) / 10;
	const other = Math.round((100 - max) * 10) / 10;
	const text = (n) => Number.isInteger(n) ? String(n) : n.toFixed(1);
	return `${text(max)}/${text(other)}`;
}
function centeringMiss(worst, limit) {
	if (worst <= limit + .001) return 0;
	return worst - limit;
}
function psaVerdict(psaGrade, frontWorst, backWorst) {
	if (psaGrade >= 9.999) return {
		tone: "submit",
		title: "SUBMIT — Gem Mint candidate",
		harsh: false
	};
	const miss = Math.max(centeringMiss(frontWorst, 55), backWorst == null ? 0 : centeringMiss(backWorst, 75));
	if (miss > 0 && miss <= 5.001) {
		const shown = Math.round(miss * 10) / 10;
		return {
			tone: "borderline",
			title: `BORDERLINE — misses PSA 10 centering by ${(shown < .1 ? .1 : shown).toFixed(1)}%`,
			harsh: false
		};
	}
	return {
		tone: "hold",
		title: `HOLD — likely PSA ${formatGrade(psaGrade)}`,
		harsh: psaGrade < 8
	};
}
function passesGem(frontWorst, backWorst, frontLimit, backLimit) {
	if (centeringMiss(frontWorst, frontLimit) > 0) return false;
	if (backWorst != null && centeringMiss(backWorst, backLimit) > 0) return false;
	return true;
}
var DISCLAIMER = "Reflections, dust, and holofoil can look like damage. Change a score if the mark isn't real.";
function scanNote(marks) {
	if (marks.length === 0) return ["Nothing obvious on the photo. Fine scratches still won't show.", DISCLAIMER];
	return [...marks.map((mark) => `${mark.label}: ${mark.reason}`), DISCLAIMER];
}
/** Drop a mark the user says is fine, then rescore from whatever is left. */
function scoresFromMarks(marks) {
	const worst = (kind) => {
		const grades = marks.filter((mark) => mark.kind === kind).map((mark) => mark.grade);
		return grades.length > 0 ? Math.min(...grades) : 10;
	};
	const flaw = worst("flaw");
	const flaws = flaw <= 5 ? 5 : flaw <= 8 ? 8 : 10;
	return {
		corners: worst("corner"),
		edges: worst("edge"),
		flaws
	};
}
function analyzeRgba(data, width, height, outer, inner) {
	const L = clampPx(outer.left / 100 * width, 0, width - 1);
	const R = clampPx(outer.right / 100 * width, L + 2, width);
	const T = clampPx(outer.top / 100 * height, 0, height - 1);
	const B = clampPx(outer.bottom / 100 * height, T + 2, height);
	const iL = clampPx(inner.left / 100 * width, L + 1, R - 1);
	const iR = clampPx(inner.right / 100 * width, iL + 1, R);
	const iT = clampPx(inner.top / 100 * height, T + 1, B - 1);
	const iB = clampPx(inner.bottom / 100 * height, iT + 1, B);
	const cardW = R - L;
	const cardH = B - T;
	const corner = Math.max(6, Math.round(Math.min(cardW, cardH) * .09));
	const median = medianOf(borderReference(data, width, L, R, T, B, iL, iR, iT, iB, corner));
	const corners = [
		inspectPatch(data, width, height, L, T, L + corner, T + corner, median, "Top-left corner", "corner"),
		inspectPatch(data, width, height, R - corner, T, R, T + corner, median, "Top-right corner", "corner"),
		inspectPatch(data, width, height, L, B - corner, L + corner, B, median, "Bottom-left corner", "corner"),
		inspectPatch(data, width, height, R - corner, B - corner, R, B, median, "Bottom-right corner", "corner")
	];
	const edges = [
		inspectPatch(data, width, height, L, T + corner, iL, B - corner, median, "Left edge", "edge"),
		inspectPatch(data, width, height, iR, T + corner, R, B - corner, median, "Right edge", "edge"),
		inspectPatch(data, width, height, L + corner, T, R - corner, iT, median, "Top edge", "edge"),
		inspectPatch(data, width, height, L + corner, iB, R - corner, B, median, "Bottom edge", "edge")
	];
	const flaw = inspectInterior(data, width, height, iL, iT, iR, iB, cardW);
	return {
		corners: Math.min(...corners.map((patch) => patch.grade)),
		edges: Math.min(...edges.map((patch) => patch.grade)),
		flaws: flaw.grade,
		marks: [
			...corners,
			...edges,
			flaw
		].flatMap((patch) => patch.mark ? [patch.mark] : [])
	};
}
function inspectPatch(data, width, height, x0, y0, x1, y1, median, label, kind) {
	let hits = 0;
	let total = 0;
	const xStart = Math.max(0, x0);
	const yStart = Math.max(0, y0);
	const xEnd = Math.min(width, x1);
	const yEnd = Math.min(height, y1);
	for (let y = yStart; y < yEnd; y += 1) for (let x = xStart; x < xEnd; x += 1) {
		total += 1;
		if (isDamage(at(data, width, x, y), median)) hits += 1;
	}
	const grade = gradeFromRatio(total > 0 && hits >= 6 ? hits / total : 0);
	if (grade >= 10) return {
		grade,
		mark: null
	};
	return {
		grade,
		mark: {
			kind,
			label,
			grade,
			reason: grade <= 7 ? "looks chipped or soft" : "possible whitening or a soft spot",
			...percentBox(xStart, yStart, xEnd, yEnd, width, height)
		}
	};
}
function inspectInterior(data, width, height, x0, y0, x1, y1, cardW) {
	const left = x0 + Math.max(2, Math.round((x1 - x0) * .04));
	const top = y0 + Math.max(2, Math.round((y1 - y0) * .04));
	const right = x1 - Math.max(2, Math.round((x1 - x0) * .04));
	const bottom = y1 - Math.max(2, Math.round((y1 - y0) * .04));
	if (right - left < 8 || bottom - top < 8) return {
		grade: 10,
		mark: null
	};
	const mags = [];
	for (let y = top; y < bottom; y += 1) for (let x = left; x < right; x += 1) mags.push(gradient(data, width, height, x, y));
	const gate = Math.max(28, medianOf(mags) * 2.4);
	const strong = [];
	for (let y = top; y < bottom; y += 1) for (let x = left; x < right; x += 1) if (gradient(data, width, height, x, y) >= gate) strong.push({
		x,
		y
	});
	const interior = Math.max(1, (right - left) * (bottom - top));
	const textured = strong.length > interior * .08;
	const line = longestThinRun(strong);
	const tear = whiteBlob(data, width, left, top, right, bottom);
	if (tear && tear.area >= Math.max(40, interior * .012)) return {
		grade: 5,
		mark: flawMark("Possible tear or paper showing", 5, tear, width, height)
	};
	if (line && line.length >= cardW * .12 && (!textured || line.share >= .4)) {
		const major = line.length >= cardW * .32;
		return {
			grade: major ? 5 : 8,
			mark: flawMark(major ? "Possible crease or tear" : "Possible light crease", major ? 5 : 8, line, width, height)
		};
	}
	if (tear && tear.area >= Math.max(24, interior * .004)) return {
		grade: 8,
		mark: flawMark("Possible mark or stain", 8, tear, width, height)
	};
	return {
		grade: 10,
		mark: null
	};
}
function flawMark(reason, grade, box, width, height) {
	return {
		kind: "flaw",
		label: "Print area",
		reason,
		grade,
		...percentBox(box.x0, box.y0, box.x1, box.y1, width, height)
	};
}
function longestThinRun(pixels) {
	if (pixels.length < 8) return null;
	const set = new Set(pixels.map((pixel) => `${pixel.x},${pixel.y}`));
	const seen = /* @__PURE__ */ new Set();
	let best = null;
	for (const pixel of pixels) {
		const start = `${pixel.x},${pixel.y}`;
		if (seen.has(start)) continue;
		const stack = [pixel];
		seen.add(start);
		let count = 0;
		let minX = pixel.x;
		let maxX = pixel.x;
		let minY = pixel.y;
		let maxY = pixel.y;
		while (stack.length > 0) {
			const current = stack.pop();
			count += 1;
			minX = Math.min(minX, current.x);
			maxX = Math.max(maxX, current.x);
			minY = Math.min(minY, current.y);
			maxY = Math.max(maxY, current.y);
			for (const next of neighbors(current.x, current.y)) {
				const id = `${next.x},${next.y}`;
				if (!set.has(id) || seen.has(id)) continue;
				seen.add(id);
				stack.push(next);
			}
		}
		const bw = maxX - minX + 1;
		const bh = maxY - minY + 1;
		const length = Math.max(bw, bh);
		if (Math.min(bw, bh) > 5 || length < 8) continue;
		if (!best || length > best.length) best = {
			length,
			share: count / pixels.length,
			x0: minX,
			y0: minY,
			x1: maxX + 1,
			y1: maxY + 1
		};
	}
	return best;
}
function whiteBlob(data, width, left, top, right, bottom) {
	const pixels = [];
	for (let y = top; y < bottom; y += 1) for (let x = left; x < right; x += 1) {
		const [r, g, b] = at(data, width, x, y);
		if (luminance(r, g, b) > 225 && saturation(r, g, b) < .18) pixels.push({
			x,
			y
		});
	}
	if (pixels.length < 24) return null;
	const set = new Set(pixels.map((pixel) => `${pixel.x},${pixel.y}`));
	const seen = /* @__PURE__ */ new Set();
	let best = null;
	for (const pixel of pixels) {
		const start = `${pixel.x},${pixel.y}`;
		if (seen.has(start)) continue;
		const stack = [pixel];
		seen.add(start);
		let count = 0;
		let minX = pixel.x;
		let maxX = pixel.x;
		let minY = pixel.y;
		let maxY = pixel.y;
		while (stack.length > 0) {
			const current = stack.pop();
			count += 1;
			minX = Math.min(minX, current.x);
			maxX = Math.max(maxX, current.x);
			minY = Math.min(minY, current.y);
			maxY = Math.max(maxY, current.y);
			for (const next of neighbors(current.x, current.y)) {
				const id = `${next.x},${next.y}`;
				if (!set.has(id) || seen.has(id)) continue;
				seen.add(id);
				stack.push(next);
			}
		}
		if (!best || count > best.area) best = {
			area: count,
			x0: minX,
			y0: minY,
			x1: maxX + 1,
			y1: maxY + 1
		};
	}
	return best;
}
function neighbors(x, y) {
	return [
		{
			x: x - 1,
			y
		},
		{
			x: x + 1,
			y
		},
		{
			x,
			y: y - 1
		},
		{
			x,
			y: y + 1
		}
	];
}
function borderReference(data, width, L, R, T, B, iL, iR, iT, iB, corner) {
	const values = [];
	const push = (x, y) => values.push(luminance(...at(data, width, x, y)));
	for (let y = T + corner; y < B - corner; y += 2) {
		for (let x = L; x < iL; x += 1) push(x, y);
		for (let x = iR; x < R; x += 1) push(x, y);
	}
	for (let x = L + corner; x < R - corner; x += 2) {
		for (let y = T; y < iT; y += 1) push(x, y);
		for (let y = iB; y < B; y += 1) push(x, y);
	}
	return values.length > 0 ? values : [128];
}
function isDamage(rgb, median) {
	const L = luminance(rgb[0], rgb[1], rgb[2]);
	const whiteChip = L > 185 && saturation(rgb[0], rgb[1], rgb[2]) < .22 && L > median + 28;
	const darkDing = median > 70 && L < median - 55 && L < 80;
	return whiteChip || darkDing;
}
function gradeFromRatio(ratio) {
	const cuts = [
		.02,
		.05,
		.09,
		.14,
		.2,
		.28,
		.38,
		.5,
		.62,
		.75
	];
	const grades = [
		10,
		9.5,
		9,
		8.5,
		8,
		7.5,
		7,
		6,
		5,
		4,
		3
	];
	for (let i = 0; i < cuts.length; i += 1) if (ratio < cuts[i]) return grades[i];
	return 3;
}
function gradient(data, width, height, x, y) {
	const l = (px, py) => luminance(...at(data, width, clampPx(px, 0, width - 1), clampPx(py, 0, height - 1)));
	return Math.hypot(l(x + 1, y) - l(x - 1, y), l(x, y + 1) - l(x, y - 1));
}
function percentBox(x0, y0, x1, y1, width, height) {
	const x = x0 / width * 100;
	const y = y0 / height * 100;
	return {
		x: Math.max(0, x),
		y: Math.max(0, y),
		w: Math.max(0, Math.min(100 - x, (x1 - x0) / width * 100)),
		h: Math.max(0, Math.min(100 - y, (y1 - y0) / height * 100))
	};
}
function at(data, width, x, y) {
	const i = (y * width + x) * 4;
	return [
		data[i] ?? 0,
		data[i + 1] ?? 0,
		data[i + 2] ?? 0
	];
}
function luminance(r, g, b) {
	return .2126 * r + .7152 * g + .0722 * b;
}
function saturation(r, g, b) {
	const max = Math.max(r, g, b);
	if (max === 0) return 0;
	return (max - Math.min(r, g, b)) / max;
}
function medianOf(values) {
	const sorted = [...values].sort((a, b) => a - b);
	const mid = Math.floor(sorted.length / 2);
	return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}
function clampPx(n, min, max) {
	return Math.min(max, Math.max(min, Math.round(n)));
}
var SLIDERS = [{
	key: "corners",
	label: "Corners",
	hint: "Dings, soft tips, and fray. 10 means all four corners are sharp."
}, {
	key: "edges",
	label: "Edges",
	hint: "Chipping and whitening on the cut. 10 means the edges are clean."
}];
var FLAWS = [
	{
		value: 10,
		label: "None"
	},
	{
		value: 8,
		label: "Minor visible flaw"
	},
	{
		value: 5,
		label: "Major flaw like crease or tear"
	}
];
function worstLine(outer, inner) {
	const split = centeringSplit(outer, inner);
	if (!split) return "Guides need a real border on every side";
	return `Worst side ${formatPct(worstOfSplit(split))}% · L/R ${formatPct(split.left)}/${formatPct(split.right)} · T/B ${formatPct(split.top)}/${formatPct(split.bottom)}`;
}
function photoKey(side) {
	const guides = (value) => `${value.left},${value.right},${value.top},${value.bottom}`;
	return `${side.url ?? ""}@${side.rotation.toFixed(3)}:${guides(side.outer)}:${guides(side.inner)}`;
}
function loadHtmlImage(src) {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => reject(/* @__PURE__ */ new Error("Couldn't read the photo."));
		img.src = src;
	});
}
async function rasterize(side) {
	const img = await loadHtmlImage(side.url);
	const scale = Math.min(1, 640 / Math.max(img.naturalWidth, img.naturalHeight));
	const width = Math.max(1, Math.round(img.naturalWidth * scale));
	const height = Math.max(1, Math.round(img.naturalHeight * scale));
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx) throw new Error("Couldn't read the photo.");
	ctx.translate(width / 2, height / 2);
	ctx.rotate(side.rotation * Math.PI / 180);
	ctx.drawImage(img, -width / 2, -height / 2, width, height);
	return ctx.getImageData(0, 0, width, height);
}
function ConditionScreen() {
	const front = useCardStore((s) => s.front);
	const back = useCardStore((s) => s.back);
	const corners = useCardStore((s) => s.corners);
	const edges = useCardStore((s) => s.edges);
	const flaws = useCardStore((s) => s.flaws);
	const setScreen = useCardStore((s) => s.setScreen);
	const setCondition = useCardStore((s) => s.setCondition);
	const setFlaws = useCardStore((s) => s.setFlaws);
	const setConditionScan = useCardStore((s) => s.setConditionScan);
	const conditionScan = useCardStore((s) => s.conditionScan);
	const inspectPhoto = useCardStore((s) => s.inspectPhoto);
	const [scanning, setScanning] = (0, import_react.useState)(false);
	const [scanError, setScanError] = (0, import_react.useState)("");
	const values = {
		corners,
		edges
	};
	const frontReady = Boolean(front.url) && centeringSplit(front.outer, front.inner) !== null;
	const backFramed = Boolean(back.url);
	const scanKey = `${photoKey(front)}|${photoKey(back)}`;
	async function scanPhoto() {
		if (!front.url) return;
		setScanning(true);
		setScanError("");
		try {
			const frontImage = await rasterize(front);
			const frontScan = analyzeRgba(frontImage.data, frontImage.width, frontImage.height, front.outer, front.inner);
			const sides = [{
				side: "front",
				rotation: front.rotation,
				marks: frontScan.marks
			}];
			let cornerScore = frontScan.corners;
			let edgeScore = frontScan.edges;
			let flawScore = frontScan.flaws;
			if (back.url) {
				const backImage = await rasterize(back);
				const backScan = analyzeRgba(backImage.data, backImage.width, backImage.height, back.outer, back.inner);
				sides.push({
					side: "back",
					rotation: back.rotation,
					marks: backScan.marks
				});
				cornerScore = Math.min(cornerScore, backScan.corners);
				edgeScore = Math.min(edgeScore, backScan.edges);
				flawScore = Math.min(flawScore, backScan.flaws);
			}
			const labeled = sides.flatMap((side) => side.marks.map((mark) => ({
				...mark,
				label: `${side.side === "front" ? "Front" : "Back"} ${mark.label.toLowerCase()}`
			})));
			setCondition("corners", cornerScore);
			setCondition("edges", edgeScore);
			setFlaws(flawScore);
			setConditionScan({
				key: scanKey,
				notes: scanNote(labeled),
				sides
			});
		} catch {
			setScanError("Couldn't scan that photo. Set the scores yourself.");
		} finally {
			setScanning(false);
		}
	}
	(0, import_react.useEffect)(() => {
		if (!front.url || conditionScan?.key === scanKey) return;
		let cancel = false;
		setScanning(true);
		setScanError("");
		(async () => {
			try {
				const frontImage = await rasterize(front);
				if (cancel) return;
				const frontScan = analyzeRgba(frontImage.data, frontImage.width, frontImage.height, front.outer, front.inner);
				const sides = [{
					side: "front",
					rotation: front.rotation,
					marks: frontScan.marks
				}];
				let cornerScore = frontScan.corners;
				let edgeScore = frontScan.edges;
				let flawScore = frontScan.flaws;
				if (back.url) {
					const backImage = await rasterize(back);
					if (cancel) return;
					const backScan = analyzeRgba(backImage.data, backImage.width, backImage.height, back.outer, back.inner);
					sides.push({
						side: "back",
						rotation: back.rotation,
						marks: backScan.marks
					});
					cornerScore = Math.min(cornerScore, backScan.corners);
					edgeScore = Math.min(edgeScore, backScan.edges);
					flawScore = Math.min(flawScore, backScan.flaws);
				}
				if (cancel) return;
				const labeled = sides.flatMap((side) => side.marks.map((mark) => ({
					...mark,
					label: `${side.side === "front" ? "Front" : "Back"} ${mark.label.toLowerCase()}`
				})));
				setCondition("corners", cornerScore);
				setCondition("edges", edgeScore);
				setFlaws(flawScore);
				setConditionScan({
					key: scanKey,
					notes: scanNote(labeled),
					sides
				});
			} catch {
				if (!cancel) setScanError("Couldn't scan that photo. Set the scores yourself.");
			} finally {
				if (!cancel) setScanning(false);
			}
		})();
		return () => {
			cancel = true;
		};
	}, [
		scanKey,
		front,
		back,
		front.url,
		conditionScan?.key,
		setCondition,
		setFlaws,
		setConditionScan
	]);
	function dismissMark(sideName, index) {
		if (!conditionScan || conditionScan.key !== scanKey) return;
		const removed = conditionScan.sides.find((side) => side.side === sideName)?.marks[index];
		if (!removed) return;
		const sides = conditionScan.sides.map((side) => side.side === sideName ? {
			...side,
			marks: side.marks.filter((_, markIndex) => markIndex !== index)
		} : side);
		const labeled = sides.flatMap((side) => side.marks.map((mark) => ({
			...mark,
			label: `${side.side === "front" ? "Front" : "Back"} ${mark.label.toLowerCase()}`
		})));
		const scores = scoresFromMarks(labeled);
		if (removed.kind === "corner") setCondition("corners", scores.corners);
		else if (removed.kind === "edge") setCondition("edges", scores.edges);
		else setFlaws(scores.flaws);
		setConditionScan({
			key: conditionScan.key,
			notes: scanNote(labeled),
			sides
		});
	}
	if (!front.url) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "safe-top flex h-full flex-col items-center justify-center gap-4 px-6 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-lg font-semibold",
			children: "Add the front of the card first."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "h-12 rounded-xl bg-primary px-5 font-semibold text-bg",
			onClick: () => setScreen("upload"),
			children: "Back to photos"
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "safe-top safe-bottom h-full overflow-y-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex w-full max-w-md flex-col gap-5 px-5 py-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Back to guides",
						className: "grid size-11 shrink-0 place-items-center rounded-lg text-fg",
						onClick: () => setScreen("frame"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-6" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold tracking-widest text-primary",
						children: "STEP 2"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold leading-none",
						children: "Condition"
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-base text-muted",
					children: ["Score what you can see. Half points are allowed. ", backFramed ? "Back centering is included." : "No back photo, so only the front centering counts."]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-border bg-surface px-4 py-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: "Front"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 font-mono text-muted",
							children: worstLine(front.outer, front.inner)
						}),
						backFramed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 font-semibold",
							children: "Back"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 font-mono text-muted",
							children: worstLine(back.outer, back.inner)
						})] }) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 text-base font-semibold disabled:opacity-40",
					disabled: scanning || !frontReady,
					onClick: () => void scanPhoto(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanLine, {
						className: "size-5",
						"aria-hidden": true
					}), scanning ? "Scanning the photo…" : "Scan photo for flaws"]
				}),
				scanError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-warn",
					children: scanError
				}) : null,
				conditionScan?.key === scanKey ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3",
					children: [
						conditionScan.sides.filter((side) => side.marks.length > 0).map((side) => {
							const photo = side.side === "front" ? front : back;
							if (!photo.url) return null;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative overflow-hidden rounded-xl border border-border bg-bg",
								style: { aspectRatio: `${photo.width} / ${photo.height}` },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: photo.url,
									alt: "",
									className: "absolute inset-0 h-full w-full",
									style: { transform: `rotate(${side.rotation}deg)` },
									draggable: false
								}), side.marks.map((mark, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: cn("absolute rounded-sm border-2", mark.kind === "flaw" ? "border-cgc bg-cgc/25" : "border-warn bg-warn/25"),
									style: {
										left: `${mark.x}%`,
										top: `${mark.y}%`,
										width: `${mark.w}%`,
										height: `${mark.h}%`
									}
								}, `${mark.label}-${index}`))]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
								className: "mt-1 text-sm text-muted",
								children: side.side === "front" ? "Front" : "Back"
							})] }, side.side);
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "flex flex-col gap-2",
							children: conditionScan.sides.flatMap((side) => side.marks.map((mark, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-3 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-semibold",
										children: [
											side.side === "front" ? "Front" : "Back",
											" ",
											mark.label.toLowerCase()
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-0.5 block text-muted",
										children: mark.reason
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "h-11 shrink-0 rounded-lg border border-border px-3 text-sm font-semibold",
									onClick: () => dismissMark(side.side, index),
									children: "It's okay"
								})]
							}, `${side.side}-${mark.label}-${index}`)))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "flex flex-col gap-1 text-sm text-muted",
							children: (conditionScan.sides.some((side) => side.marks.length > 0) ? conditionScan.notes.slice(-1) : conditionScan.notes).map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: note }, note))
						})
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-5",
					children: [
						front.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CornerTiles, {
							front,
							back: back.url ? back : null
						}) : null,
						SLIDERS.map((slider) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-baseline justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-lg font-semibold",
										children: slider.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-3xl font-medium tabular-nums",
										children: values[slider.key].toFixed(1)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "grade-slider",
									type: "range",
									min: 1,
									max: 10,
									step: .5,
									value: values[slider.key],
									"aria-valuemin": 1,
									"aria-valuemax": 10,
									"aria-valuenow": values[slider.key],
									"aria-valuetext": values[slider.key].toFixed(1),
									onChange: (event) => setCondition(slider.key, Number(event.target.value))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm text-muted",
									children: slider.hint
								})
							]
						}, slider.key)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-baseline justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-lg font-semibold",
									children: "Obvious flaws"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-mono text-3xl font-medium tabular-nums",
									children: flaws.toFixed(1)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted",
								children: "The worst mark you can see without a loupe."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								role: "radiogroup",
								"aria-label": "Obvious flaws",
								className: "mt-3 flex flex-col gap-2",
								children: FLAWS.map((option) => {
									const selected = flaws === option.value;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										role: "radio",
										"aria-checked": selected,
										className: cn("flex min-h-11 items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-base font-semibold", selected ? "bg-primary text-bg" : "border border-border bg-surface-2 text-fg"),
										onClick: () => setFlaws(option.value),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: option.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono tabular-nums",
											children: option.value.toFixed(1)
										})]
									}, option.value);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm text-muted",
								children: "Small dents and fine scratches can't be detected from a photo."
							})
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 text-base font-semibold",
					onClick: inspectPhoto,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanSearch, {
						className: "size-5",
						"aria-hidden": true
					}), "Inspect zoomed photo"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-12 rounded-xl bg-primary text-base font-semibold text-bg disabled:opacity-40",
					disabled: !frontReady,
					onClick: () => setScreen("grade"),
					children: "See grade estimate"
				}),
				!frontReady ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-warn",
					children: "Move the guides so every border has some width."
				}) : null
			]
		})
	});
}
var MIN_ZOOM = 1;
var MAX_ZOOM = 8;
var LOUPE$1 = 148;
var LINE_HIT = 18;
function clamp$1(n, min, max) {
	return Math.min(max, Math.max(min, n));
}
function clampPan(panX, panY, zoom, viewW, viewH, fitW, fitH) {
	if (zoom <= 1.001) return {
		x: 0,
		y: 0
	};
	const extra = 36;
	const limX = Math.max(0, fitW * zoom / 2 - viewW / 2) + extra;
	const limY = Math.max(0, fitH * zoom / 2 - viewH / 2) + extra;
	return {
		x: clamp$1(panX, -limX, limX),
		y: clamp$1(panY, -limY, limY)
	};
}
var FrameStage = (0, import_react.forwardRef)(function FrameStage({ url, width: naturalW, height: naturalH, outer, inner, onMove, rotation, initialZoom = 1, focus = null, onGesture, onCanvasDown, onViewChange }, ref) {
	const viewEl = (0, import_react.useRef)(null);
	const [view, setView] = (0, import_react.useState)({
		w: 0,
		h: 0
	});
	const [zoom, setZoom] = (0, import_react.useState)(initialZoom);
	const [pan, setPan] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	const [loupe, setLoupe] = (0, import_react.useState)(null);
	const [active, setActive] = (0, import_react.useState)(null);
	const [cursor, setCursor] = (0, import_react.useState)("grab");
	const zoomRef = (0, import_react.useRef)(initialZoom);
	const panRef = (0, import_react.useRef)({
		x: 0,
		y: 0
	});
	const viewState = (0, import_react.useRef)(view);
	const outerRef = (0, import_react.useRef)(outer);
	const innerRef = (0, import_react.useRef)(inner);
	const onMoveRef = (0, import_react.useRef)(onMove);
	const pointers = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const gesture = (0, import_react.useRef)({ kind: "idle" });
	const raf = (0, import_react.useRef)(0);
	const mounted = (0, import_react.useRef)(true);
	const cursorRef = (0, import_react.useRef)(cursor);
	const onGestureRef = (0, import_react.useRef)(onGesture);
	const onCanvasDownRef = (0, import_react.useRef)(onCanvasDown);
	const onViewChangeRef = (0, import_react.useRef)(onViewChange);
	const busyRef = (0, import_react.useRef)(false);
	const zoomAtRef = (0, import_react.useRef)(() => {});
	const commitRef = (0, import_react.useRef)(() => {});
	viewState.current = view;
	outerRef.current = outer;
	innerRef.current = inner;
	onMoveRef.current = onMove;
	onGestureRef.current = onGesture;
	onCanvasDownRef.current = onCanvasDown;
	onViewChangeRef.current = onViewChange;
	zoomRef.current = zoom;
	panRef.current = pan;
	const fit = fitSize(naturalW, naturalH, view.w, view.h);
	const fitRef = (0, import_react.useRef)(fit);
	fitRef.current = fit;
	(0, import_react.useEffect)(() => {
		mounted.current = true;
		return () => {
			mounted.current = false;
			if (raf.current) cancelAnimationFrame(raf.current);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		zoomRef.current = initialZoom;
		panRef.current = {
			x: 0,
			y: 0
		};
		setZoom(initialZoom);
		setPan({
			x: 0,
			y: 0
		});
		setLoupe(null);
		setActive(null);
		gesture.current = { kind: "idle" };
		busyRef.current = false;
		publishView(initialZoom, {
			x: 0,
			y: 0
		});
	}, [url, initialZoom]);
	(0, import_react.useEffect)(() => {
		const el = viewEl.current;
		if (!el) return;
		const measure = () => {
			const rect = el.getBoundingClientRect();
			setView({
				w: rect.width,
				h: rect.height
			});
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);
	(0, import_react.useEffect)(() => {
		const el = viewEl.current;
		if (!el) return;
		const onWheel = (event) => {
			event.preventDefault();
			const dy = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaMode === 2 ? event.deltaY * el.clientHeight : event.deltaY;
			zoomAt(event.clientX, event.clientY, Math.exp(-dy * .0016));
		};
		el.addEventListener("wheel", onWheel, { passive: false });
		return () => el.removeEventListener("wheel", onWheel);
	}, []);
	function screenOf(xPct, yPct) {
		const { w: viewW, h: viewH } = viewState.current;
		const { w: fitW, h: fitH } = fitRef.current;
		const z = zoomRef.current;
		const p = panRef.current;
		const ix = xPct / 100 * fitW;
		const iy = yPct / 100 * fitH;
		return {
			x: viewW / 2 + p.x + (ix - fitW / 2) * z,
			y: viewH / 2 + p.y + (iy - fitH / 2) * z
		};
	}
	function clientToImage(clientX, clientY) {
		const rect = viewEl.current?.getBoundingClientRect();
		const { w: viewW, h: viewH } = viewState.current;
		const { w: fitW, h: fitH } = fitRef.current;
		const z = zoomRef.current || 1;
		const p = panRef.current;
		const sx = rect ? clientX - rect.left : 0;
		const sy = rect ? clientY - rect.top : 0;
		return {
			rect,
			sx,
			sy,
			ix: (sx - viewW / 2 - p.x) / z + fitW / 2,
			iy: (sy - viewH / 2 - p.y) / z + fitH / 2,
			fitW,
			fitH,
			viewW,
			viewH
		};
	}
	function publishView(nextZoom, nextPan) {
		onViewChangeRef.current?.({
			zoom: nextZoom,
			canZoomIn: nextZoom < 7.999,
			canZoomOut: nextZoom > 1.001,
			fitted: nextZoom <= 1.001 && nextPan.x === 0 && nextPan.y === 0
		});
	}
	function setBusy(active) {
		if (busyRef.current === active) return;
		busyRef.current = active;
		onGestureRef.current?.(active);
	}
	function commit(nextZoom, nextPan) {
		zoomRef.current = nextZoom;
		panRef.current = nextPan;
		if (!mounted.current) return;
		setZoom(nextZoom);
		setPan(nextPan);
		publishView(nextZoom, nextPan);
	}
	function zoomAt(clientX, clientY, factor) {
		const { w: fitW, h: fitH } = fitRef.current;
		const { w: viewW, h: viewH } = viewState.current;
		if (!fitW || !viewW) return;
		const z0 = zoomRef.current;
		const z1 = clamp$1(z0 * factor, MIN_ZOOM, MAX_ZOOM);
		const { sx, sy, ix, iy } = clientToImage(clientX, clientY);
		commit(z1, clampPan(sx - viewW / 2 - (ix - fitW / 2) * z1, sy - viewH / 2 - (iy - fitH / 2) * z1, z1, viewW, viewH, fitW, fitH));
	}
	zoomAtRef.current = zoomAt;
	commitRef.current = commit;
	(0, import_react.useImperativeHandle)(ref, () => ({
		zoomIn: () => zoomBy(viewEl.current, (x, y, factor) => zoomAtRef.current(x, y, factor), 1.35),
		zoomOut: () => zoomBy(viewEl.current, (x, y, factor) => zoomAtRef.current(x, y, factor), 1 / 1.35),
		fit: () => commitRef.current(1, {
			x: 0,
			y: 0
		})
	}), []);
	function hitLine(clientX, clientY) {
		const located = clientToImage(clientX, clientY);
		if (!located.rect) return null;
		const x = located.sx;
		const y = located.sy;
		let best = null;
		for (const band of ["outer", "inner"]) {
			const g = band === "outer" ? outerRef.current : innerRef.current;
			const segments = [
				{
					edge: "left",
					vertical: true,
					pos: g.left,
					a: g.top,
					b: g.bottom
				},
				{
					edge: "right",
					vertical: true,
					pos: g.right,
					a: g.top,
					b: g.bottom
				},
				{
					edge: "top",
					vertical: false,
					pos: g.top,
					a: g.left,
					b: g.right
				},
				{
					edge: "bottom",
					vertical: false,
					pos: g.bottom,
					a: g.left,
					b: g.right
				}
			];
			for (const segment of segments) if (segment.vertical) {
				const sx = screenOf(segment.pos, 0).x;
				const y1 = screenOf(0, segment.a).y;
				const y2 = screenOf(0, segment.b).y;
				if (y < Math.min(y1, y2) - 22 || y > Math.max(y1, y2) + 22) continue;
				const d = Math.abs(x - sx);
				if (d <= LINE_HIT && (!best || d < best.d)) best = {
					band,
					edge: segment.edge,
					d
				};
			} else {
				const sy = screenOf(0, segment.pos).y;
				const x1 = screenOf(segment.a, 0).x;
				const x2 = screenOf(segment.b, 0).x;
				if (x < Math.min(x1, x2) - 22 || x > Math.max(x1, x2) + 22) continue;
				const d = Math.abs(y - sy);
				if (d <= LINE_HIT && (!best || d < best.d)) best = {
					band,
					edge: segment.edge,
					d
				};
			}
		}
		return best ? {
			band: best.band,
			edge: best.edge
		} : null;
	}
	function placeLoupe(clientX, clientY, band, edge, focusX, focusY) {
		const rect = viewEl.current?.getBoundingClientRect();
		if (!rect) return;
		const boxW = LOUPE$1;
		const boxH = 168;
		const sx = clientX - rect.left;
		const sy = clientY - rect.top;
		let left = sx - boxW / 2;
		let top = sy - boxH - 18;
		if (top < 8) top = sy + 20;
		left = clamp$1(left, 8, Math.max(8, rect.width - boxW - 8));
		top = clamp$1(top, 8, Math.max(8, rect.height - boxH - 8));
		setLoupe({
			left,
			top,
			focusX,
			focusY,
			band,
			edge
		});
	}
	function applyMove(clientX, clientY, pointerId) {
		if (!mounted.current) return;
		const g = gesture.current;
		const { w: fitW, h: fitH } = fitRef.current;
		const { w: viewW, h: viewH } = viewState.current;
		if (!fitW || !viewW) return;
		if (g.kind === "pan" && g.id === pointerId) {
			const next = clampPan(g.panX + (clientX - g.sx), g.panY + (clientY - g.sy), zoomRef.current, viewW, viewH, fitW, fitH);
			commit(zoomRef.current, next);
			return;
		}
		if (g.kind === "line" && g.id === pointerId) {
			const { ix, iy } = clientToImage(clientX, clientY);
			const finger = g.edge === "left" || g.edge === "right" ? ix / fitW * 100 : iy / fitH * 100;
			const desired = g.origin + (finger - g.finger);
			const next = clampGuide(g.band, g.edge, desired, outerRef.current, innerRef.current);
			if (next !== desired) {
				g.origin = next;
				g.finger = finger;
			}
			onMoveRef.current(g.band, g.edge, next);
			const focusX = g.edge === "left" || g.edge === "right" ? next : clamp$1(ix / fitW * 100, 0, 100);
			const focusY = g.edge === "top" || g.edge === "bottom" ? next : clamp$1(iy / fitH * 100, 0, 100);
			placeLoupe(clientX, clientY, g.band, g.edge, focusX, focusY);
			return;
		}
		if (g.kind === "pinch") {
			const pts = [...pointers.current.values()];
			if (pts.length < 2) return;
			const dist = Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
			const midX = (pts[0].x + pts[1].x) / 2;
			const midY = (pts[0].y + pts[1].y) / 2;
			const z1 = clamp$1(g.zoom * (dist / g.dist), MIN_ZOOM, MAX_ZOOM);
			const rect = viewEl.current?.getBoundingClientRect();
			if (!rect) return;
			const sx = midX - rect.left;
			const sy = midY - rect.top;
			commit(z1, clampPan(sx - viewW / 2 - (g.ix - fitW / 2) * z1, sy - viewH / 2 - (g.iy - fitH / 2) * z1, z1, viewW, viewH, fitW, fitH));
		}
	}
	function schedule(clientX, clientY, pointerId) {
		if (raf.current) cancelAnimationFrame(raf.current);
		raf.current = requestAnimationFrame(() => {
			raf.current = 0;
			applyMove(clientX, clientY, pointerId);
		});
	}
	function beginPinch() {
		const pts = [...pointers.current.values()];
		if (pts.length < 2) return;
		const dist = Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
		const { ix, iy, fitW } = clientToImage((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
		if (!fitW) return;
		gesture.current = {
			kind: "pinch",
			dist,
			zoom: zoomRef.current,
			ix,
			iy
		};
		setBusy(true);
		setLoupe(null);
		setCursor("grab");
	}
	function onPointerDown(event) {
		event.preventDefault();
		onCanvasDownRef.current?.();
		try {
			event.currentTarget.setPointerCapture(event.pointerId);
		} catch {}
		pointers.current.set(event.pointerId, {
			x: event.clientX,
			y: event.clientY
		});
		if (pointers.current.size >= 2) {
			beginPinch();
			return;
		}
		const target = event.target instanceof Element ? event.target.closest("[data-band][data-edge]") : null;
		const hit = (target instanceof HTMLElement && target.dataset.band && target.dataset.edge ? {
			band: target.dataset.band,
			edge: target.dataset.edge
		} : null) ?? hitLine(event.clientX, event.clientY);
		if (hit) {
			const located = clientToImage(event.clientX, event.clientY);
			if (!located.fitW || !located.fitH) return;
			const guides = hit.band === "outer" ? outerRef.current : innerRef.current;
			const xPct = located.ix / located.fitW * 100;
			const yPct = located.iy / located.fitH * 100;
			const finger = hit.edge === "left" || hit.edge === "right" ? xPct : yPct;
			gesture.current = {
				kind: "line",
				id: event.pointerId,
				band: hit.band,
				edge: hit.edge,
				origin: guides[hit.edge],
				finger
			};
			setActive(hit);
			setCursor(hit.edge === "left" || hit.edge === "right" ? "col-resize" : "row-resize");
			if (target instanceof HTMLElement) target.focus();
			const focusX = hit.edge === "left" || hit.edge === "right" ? guides[hit.edge] : clamp$1(xPct, 0, 100);
			const focusY = hit.edge === "top" || hit.edge === "bottom" ? guides[hit.edge] : clamp$1(yPct, 0, 100);
			placeLoupe(event.clientX, event.clientY, hit.band, hit.edge, focusX, focusY);
			setBusy(true);
			return;
		}
		gesture.current = {
			kind: "pan",
			id: event.pointerId,
			sx: event.clientX,
			sy: event.clientY,
			panX: panRef.current.x,
			panY: panRef.current.y
		};
		setCursor("grabbing");
		setLoupe(null);
	}
	function onPointerMove(event) {
		const known = pointers.current.get(event.pointerId);
		if (known) {
			known.x = event.clientX;
			known.y = event.clientY;
		}
		if (gesture.current.kind === "idle") {
			const hit = hitLine(event.clientX, event.clientY);
			const next = hit ? hit.edge === "left" || hit.edge === "right" ? "col-resize" : "row-resize" : "grab";
			if (next !== cursorRef.current) {
				cursorRef.current = next;
				setCursor(next);
			}
			return;
		}
		schedule(event.clientX, event.clientY, event.pointerId);
	}
	function endPointer(event) {
		if (raf.current) {
			cancelAnimationFrame(raf.current);
			raf.current = 0;
		}
		if (pointers.current.has(event.pointerId) && gesture.current.kind !== "idle") applyMove(event.clientX, event.clientY, event.pointerId);
		pointers.current.delete(event.pointerId);
		const wasPinch = gesture.current.kind === "pinch";
		if (wasPinch || gesture.current.kind !== "idle" && "id" in gesture.current && gesture.current.id === event.pointerId) {
			gesture.current = { kind: "idle" };
			setBusy(false);
			setLoupe(null);
			setCursor("grab");
			cursorRef.current = "grab";
		}
		if (wasPinch) pointers.current.clear();
	}
	function nudge(band, edge, delta) {
		const g = band === "outer" ? outerRef.current : innerRef.current;
		onMoveRef.current(band, edge, g[edge] + delta);
	}
	function onKeyDown(event, band, edge) {
		const step = event.shiftKey ? 1 : .1;
		let delta = 0;
		if (edge === "left" || edge === "right") {
			if (event.key === "ArrowLeft") delta = -step;
			if (event.key === "ArrowRight") delta = step;
		} else {
			if (event.key === "ArrowUp") delta = -step;
			if (event.key === "ArrowDown") delta = step;
		}
		if (!delta) return;
		event.preventDefault();
		nudge(band, edge, delta);
		setActive({
			band,
			edge
		});
	}
	const ready = fit.w > 0 && fit.h > 0;
	const photoTL = ready ? screenPoint(0, 0, view, fit, pan, zoom) : {
		x: 0,
		y: 0
	};
	const photoBR = ready ? screenPoint(100, 100, view, fit, pan, zoom) : {
		x: 0,
		y: 0
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-none absolute inset-0 flex flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "safe-top shrink-0",
				"aria-hidden": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-11" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative min-h-0 flex-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					ref: viewEl,
					className: "stage pointer-events-auto absolute inset-0 overflow-hidden bg-bg",
					style: { cursor },
					onPointerDown,
					onPointerMove,
					onPointerUp: endPointer,
					onPointerCancel: endPointer,
					onContextMenu: (event) => event.preventDefault(),
					children: [
						ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute",
							style: {
								width: fit.w,
								height: fit.h,
								left: (view.w - fit.w) / 2,
								top: (view.h - fit.h) / 2,
								transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
								transformOrigin: "center center"
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: url,
								alt: "",
								draggable: false,
								className: "pointer-events-none h-full w-full select-none",
								style: {
									transform: `rotate(${rotation}deg)`,
									transformOrigin: "center center"
								}
							})
						}) : null,
						ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pointer-events-none absolute border border-border",
								style: {
									left: photoTL.x,
									top: photoTL.y,
									width: Math.max(0, photoBR.x - photoTL.x),
									height: Math.max(0, photoBR.y - photoTL.y)
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScreenGuides, {
								view,
								fit,
								pan,
								zoom,
								outer,
								inner,
								focus
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Handles, {
								view,
								fit,
								pan,
								zoom,
								outer,
								inner,
								active,
								focus,
								onKeyDown
							})
						] }) : null,
						loupe ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Loupe, {
							url,
							naturalW,
							naturalH,
							outer,
							inner,
							rotation,
							state: loupe
						}) : null
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "safe-bottom shrink-0",
				"aria-hidden": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-14" })
			})
		]
	});
});
function RotateNudge({ dir, onNudge }) {
	const repeat = (0, import_react.useRef)(null);
	const delay = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		return () => {
			if (delay.current != null) window.clearTimeout(delay.current);
			if (repeat.current != null) window.clearInterval(repeat.current);
		};
	}, []);
	function stop() {
		if (delay.current != null) window.clearTimeout(delay.current);
		if (repeat.current != null) window.clearInterval(repeat.current);
		delay.current = null;
		repeat.current = null;
	}
	function start(event) {
		event.preventDefault();
		event.currentTarget.setPointerCapture(event.pointerId);
		onNudge(dir * .001);
		let ticks = 0;
		delay.current = window.setTimeout(() => {
			repeat.current = window.setInterval(() => {
				ticks += 1;
				onNudge(dir * (ticks < 12 ? .001 : ticks < 28 ? .01 : .1));
			}, 50);
		}, 280);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": dir < 0 ? "Rotate left 0.001 degrees" : "Rotate right 0.001 degrees",
		className: "grid size-11 shrink-0 place-items-center rounded-lg border border-border bg-surface-2 text-fg",
		onPointerDown: start,
		onPointerUp: stop,
		onPointerCancel: stop,
		children: dir < 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCw, { className: "size-5" })
	});
}
function zoomBy(el, zoomAt, factor) {
	if (!el) return;
	const rect = el.getBoundingClientRect();
	zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, factor);
}
function fitSize(naturalW, naturalH, viewW, viewH) {
	if (!naturalW || !naturalH || !viewW || !viewH) return {
		w: 0,
		h: 0
	};
	const scale = Math.min(viewW / naturalW, viewH / naturalH);
	return {
		w: naturalW * scale,
		h: naturalH * scale
	};
}
function screenPoint(xPct, yPct, view, fit, pan, zoom) {
	const ix = xPct / 100 * fit.w;
	const iy = yPct / 100 * fit.h;
	return {
		x: view.w / 2 + pan.x + (ix - fit.w / 2) * zoom,
		y: view.h / 2 + pan.y + (iy - fit.h / 2) * zoom
	};
}
function rectBox(guides, view, fit, pan, zoom) {
	const a = screenPoint(guides.left, guides.top, view, fit, pan, zoom);
	const b = screenPoint(guides.right, guides.bottom, view, fit, pan, zoom);
	return {
		x: a.x,
		y: a.y,
		w: b.x - a.x,
		h: b.y - a.y
	};
}
function ScreenGuides({ view, fit, pan, zoom, outer, inner, focus = null }) {
	const o = rectBox(outer, view, fit, pan, zoom);
	const i = rectBox(inner, view, fit, pan, zoom);
	const focusBox = focus ? rectBox(focus.band === "outer" ? outer : inner, view, fit, pan, zoom) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "pointer-events-none absolute inset-0 h-full w-full",
		"aria-hidden": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				fill: "var(--color-primary)",
				fillOpacity: .12,
				fillRule: "evenodd",
				d: `M ${o.x} ${o.y} H ${o.x + o.w} V ${o.y + o.h} H ${o.x} Z M ${i.x} ${i.y} H ${i.x + i.w} V ${i.y + i.h} H ${i.x} Z`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: o.x,
				y: o.y,
				width: o.w,
				height: o.h,
				fill: "none",
				stroke: "var(--color-primary)",
				strokeWidth: 2.5
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: i.x,
				y: i.y,
				width: i.w,
				height: i.h,
				fill: "none",
				stroke: "var(--color-primary)",
				strokeWidth: 2,
				strokeDasharray: "7 5"
			}),
			focus && focusBox ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: edgePath(focusBox, focus.edge),
				fill: "none",
				stroke: "#ffffff",
				strokeWidth: 5
			}) : null
		]
	});
}
function edgePath(box, edge) {
	if (edge === "top") return `M ${box.x} ${box.y} H ${box.x + box.w}`;
	if (edge === "bottom") return `M ${box.x} ${box.y + box.h} H ${box.x + box.w}`;
	if (edge === "left") return `M ${box.x} ${box.y} V ${box.y + box.h}`;
	return `M ${box.x + box.w} ${box.y} V ${box.y + box.h}`;
}
function handleAnchor(band, edge, outer, inner) {
	const g = band === "outer" ? outer : inner;
	const t = band === "outer" ? .3 : .7;
	if (edge === "left" || edge === "right") return {
		x: g[edge],
		y: g.top + (g.bottom - g.top) * t
	};
	return {
		x: g.left + (g.right - g.left) * t,
		y: g[edge]
	};
}
function Handles({ view, fit, pan, zoom, outer, inner, active, focus = null, onKeyDown }) {
	const items = [];
	for (const band of ["outer", "inner"]) for (const edge of [
		"left",
		"right",
		"top",
		"bottom"
	]) items.push({
		band,
		edge
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: items.map(({ band, edge }) => {
		const anchor = handleAnchor(band, edge, outer, inner);
		const at = screenPoint(anchor.x, anchor.y, view, fit, pan, zoom);
		const selected = active ? active.band === band && active.edge === edge : focus?.band === band && focus.edge === edge;
		const value = (band === "outer" ? outer : inner)[edge];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			role: "slider",
			"aria-label": edgeLabel(band, edge),
			"aria-orientation": edge === "left" || edge === "right" ? "horizontal" : "vertical",
			"aria-valuemin": 0,
			"aria-valuemax": 100,
			"aria-valuenow": Math.round(value * 10) / 10,
			"aria-valuetext": `${value.toFixed(1)} percent across the photo`,
			"data-band": band,
			"data-edge": edge,
			className: "absolute z-10 size-11 -translate-x-1/2 -translate-y-1/2 touch-none",
			style: {
				left: at.x,
				top: at.y
			},
			onKeyDown: (event) => onKeyDown(event, band, edge),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("absolute top-1/2 left-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-sm", band === "outer" ? "bg-primary" : "border-2 border-primary bg-bg", selected && "ring-2 ring-primary ring-offset-2 ring-offset-bg") })
		}, `${band}-${edge}`);
	}) });
}
function Loupe({ url, naturalW, naturalH, outer, inner, rotation, state }) {
	const crop = naturalW * .1;
	const scale = LOUPE$1 / crop;
	const layoutX = state.focusX / 100 * naturalW;
	const layoutY = state.focusY / 100 * naturalH;
	const stroke = 2 * crop / LOUPE$1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-none absolute z-30",
		style: {
			left: state.left,
			top: state.top,
			width: LOUPE$1
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex h-5 items-center justify-center font-mono text-xs text-primary",
			children: edgeLabel(state.band, state.edge)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "loupe-shadow relative overflow-hidden rounded-full border-2 border-primary bg-bg",
			style: { height: LOUPE$1 },
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: url,
					alt: "",
					draggable: false,
					className: "absolute max-w-none select-none",
					style: {
						width: naturalW * scale,
						height: naturalH * scale,
						left: LOUPE$1 / 2 - layoutX * scale,
						top: LOUPE$1 / 2 - layoutY * scale,
						transform: `rotate(${rotation}deg)`,
						transformOrigin: "center center"
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					className: "absolute inset-0 h-full w-full",
					viewBox: `${layoutX - crop / 2} ${layoutY - crop / 2} ${crop} ${crop}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideStroke, {
						guides: outer,
						nw: naturalW,
						nh: naturalH,
						stroke,
						dashed: false,
						heavy: state.band === "outer"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideStroke, {
						guides: inner,
						nw: naturalW,
						nh: naturalH,
						stroke,
						dashed: true,
						heavy: state.band === "inner"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-primary" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-primary" })
			]
		})]
	});
}
function GuideStroke({ guides, nw, nh, stroke, dashed, heavy }) {
	const x = guides.left / 100 * nw;
	const y = guides.top / 100 * nh;
	const w = (guides.right - guides.left) / 100 * nw;
	const h = (guides.bottom - guides.top) / 100 * nh;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
		x,
		y,
		width: w,
		height: h,
		fill: "none",
		stroke: "var(--color-primary)",
		strokeWidth: heavy ? stroke * 1.4 : stroke,
		strokeDasharray: dashed ? `${stroke * 3} ${stroke * 2}` : void 0,
		opacity: heavy ? 1 : .7
	});
}
var GUIDE_EDGES = [
	"top",
	"bottom",
	"left",
	"right"
];
var EDGE_LABEL = {
	top: "Top",
	bottom: "Bottom",
	left: "Left",
	right: "Right"
};
function GuidedEdge({ edge, band, locked, outer, inner, onEdge, onBand, onMove, onLockNext, onFree }) {
	const bounds = guideBounds(band, edge, outer, inner);
	const value = (band === "outer" ? outer : inner)[edge];
	const shown = Math.round(value * 10) / 10;
	const last = edge === "right";
	const done = last && locked.includes(edge);
	function nudge(delta) {
		onMove(band, edge, Math.round((value + delta) * 10) / 10);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-semibold",
				children: "Guided edges"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "h-9 px-2 text-sm font-semibold text-primary",
				onClick: onFree,
				children: "Free mode"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-2 h-2 overflow-hidden rounded-full bg-bg",
			role: "progressbar",
			"aria-valuemin": 0,
			"aria-valuemax": 4,
			"aria-valuenow": locked.length,
			"aria-label": "Sides locked",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-full bg-primary",
				style: { width: `${locked.length / 4 * 100}%` }
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-1 text-xs text-muted",
			children: [locked.length, " of 4 sides locked"]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-2 grid grid-cols-4 gap-1",
			children: GUIDE_EDGES.map((item) => {
				const current = item === edge;
				const isLocked = locked.includes(item);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-current": current ? "step" : void 0,
					className: cn("h-10 rounded-lg text-sm font-semibold", current && isLocked && "bg-primary text-bg ring-2 ring-primary ring-offset-2 ring-offset-surface", current && !isLocked && "bg-primary text-bg", !current && isLocked && "border border-primary text-primary", !current && !isLocked && "border border-border bg-surface-2 text-fg"),
					onClick: () => onEdge(item),
					children: EDGE_LABEL[item]
				}, item);
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3 grid grid-cols-2 gap-2",
			role: "group",
			"aria-label": "Which line",
			children: ["outer", "inner"].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-pressed": band === item,
				className: cn("h-10 rounded-lg text-sm font-semibold", band === item ? "bg-primary text-bg" : "border border-border bg-surface-2"),
				onClick: () => onBand(item),
				children: item === "outer" ? "Outer" : "Inner"
			}, item))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-2 flex items-center gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "grid size-11 shrink-0 place-items-center rounded-lg border border-border text-lg",
					"aria-label": `Decrease ${EDGE_LABEL[edge]} ${band}`,
					onClick: () => nudge(-.1),
					children: "−"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "grade-slider min-w-0 flex-1",
					type: "range",
					min: bounds.min,
					max: bounds.max,
					step: .1,
					value: Math.min(bounds.max, Math.max(bounds.min, shown)),
					"aria-label": `${EDGE_LABEL[edge]} ${band === "outer" ? "card edge" : "print border"}`,
					onChange: (event) => onMove(band, edge, Number(event.target.value))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "grid size-11 shrink-0 place-items-center rounded-lg border border-border text-lg",
					"aria-label": `Increase ${EDGE_LABEL[edge]} ${band}`,
					onClick: () => nudge(.1),
					children: "+"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "w-14 text-right font-mono text-sm tabular-nums",
					children: [shown.toFixed(1), "%"]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "mt-3 h-11 w-full rounded-xl bg-primary text-sm font-semibold text-bg disabled:opacity-40",
			disabled: done,
			onClick: onLockNext,
			children: done ? "All sides locked" : last ? "Lock side" : "Lock & Next"
		})
	] });
}
/** 8-parameter homography. Destination pixel maps back to the source photo. */
function homographyToSource(src, destW, destH) {
	const dest = [
		{
			x: 0,
			y: 0
		},
		{
			x: destW,
			y: 0
		},
		{
			x: destW,
			y: destH
		},
		{
			x: 0,
			y: destH
		}
	];
	const rows = [];
	const target = [];
	for (let i = 0; i < 4; i += 1) {
		const { x, y } = dest[i];
		const { x: u, y: v } = src[i];
		rows.push([
			x,
			y,
			1,
			0,
			0,
			0,
			-u * x,
			-u * y
		]);
		target.push(u);
		rows.push([
			0,
			0,
			0,
			x,
			y,
			1,
			-v * x,
			-v * y
		]);
		target.push(v);
	}
	return solve(rows, target);
}
function applyH(h, x, y) {
	const w = h[6] * x + h[7] * y + 1;
	return {
		x: (h[0] * x + h[1] * y + h[2]) / w,
		y: (h[3] * x + h[4] * y + h[5]) / w
	};
}
function isConvexQuad(pts) {
	const turns = [];
	for (let i = 0; i < 4; i += 1) {
		const a = pts[i];
		const b = pts[(i + 1) % 4];
		const c = pts[(i + 2) % 4];
		turns.push((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x));
	}
	return turns.every((turn) => turn > 1) || turns.every((turn) => turn < -1);
}
function outputSize(src) {
	const edge = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
	let width = Math.round((edge(src[0], src[1]) + edge(src[3], src[2])) / 2);
	let height = Math.round((edge(src[0], src[3]) + edge(src[1], src[2])) / 2);
	const scale = Math.min(1, 1800 / Math.max(width, height, 1));
	width = Math.max(32, Math.round(width * scale));
	height = Math.max(32, Math.round(height * scale));
	return {
		width,
		height
	};
}
function solve(rows, target) {
	const n = 8;
	const m = rows.map((row, index) => [...row, target[index]]);
	for (let col = 0; col < n; col += 1) {
		let pivot = col;
		for (let row = col + 1; row < n; row += 1) if (Math.abs(m[row][col]) > Math.abs(m[pivot][col])) pivot = row;
		if (Math.abs(m[pivot][col]) < 1e-8) throw new Error("Those corners don't make a card. Spread them onto the four corners.");
		[m[col], m[pivot]] = [m[pivot], m[col]];
		const div = m[col][col];
		for (let c = col; c <= n; c += 1) m[col][c] /= div;
		for (let row = 0; row < n; row += 1) {
			if (row === col) continue;
			const factor = m[row][col];
			for (let c = col; c <= n; c += 1) m[row][c] -= factor * m[col][c];
		}
	}
	return m.map((row) => row[n]);
}
async function flattenPhoto(url, cornersPct, naturalW, naturalH) {
	const img = await loadImage$1(url);
	const scale = Math.min(1, 2200 / Math.max(naturalW, naturalH, 1));
	const srcW = Math.max(1, Math.round(naturalW * scale));
	const srcH = Math.max(1, Math.round(naturalH * scale));
	const source = document.createElement("canvas");
	source.width = srcW;
	source.height = srcH;
	const sourceCtx = source.getContext("2d", { willReadFrequently: true });
	if (!sourceCtx) throw new Error("Couldn't flatten that photo.");
	sourceCtx.drawImage(img, 0, 0, srcW, srcH);
	const src = cornersPct.map((point) => ({
		x: point.x / 100 * srcW,
		y: point.y / 100 * srcH
	}));
	if (!isConvexQuad(src)) throw new Error("Move each handle onto a corner of the card.");
	const { width, height } = outputSize(src);
	const h = homographyToSource(src, width, height);
	const srcData = sourceCtx.getImageData(0, 0, srcW, srcH).data;
	const out = document.createElement("canvas");
	out.width = width;
	out.height = height;
	const outCtx = out.getContext("2d");
	if (!outCtx) throw new Error("Couldn't flatten that photo.");
	const image = outCtx.createImageData(width, height);
	const data = image.data;
	for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
		const point = applyH(h, x + .5, y + .5);
		const index = (y * width + x) * 4;
		sample(srcData, srcW, srcH, point.x, point.y, data, index);
	}
	outCtx.putImageData(image, 0, 0);
	const blob = await new Promise((resolve) => out.toBlob(resolve, "image/jpeg", .92));
	if (!blob) throw new Error("Couldn't flatten that photo.");
	return {
		url: URL.createObjectURL(blob),
		width,
		height
	};
}
function sample(src, srcW, srcH, x, y, dest, index) {
	if (x < 0 || y < 0 || x >= srcW - 1 || y >= srcH - 1) {
		dest[index + 3] = 255;
		dest[index] = 8;
		dest[index + 1] = 11;
		dest[index + 2] = 13;
		return;
	}
	const x0 = Math.floor(x);
	const y0 = Math.floor(y);
	const tx = x - x0;
	const ty = y - y0;
	const i00 = (y0 * srcW + x0) * 4;
	const i10 = i00 + 4;
	const i01 = i00 + srcW * 4;
	const i11 = i01 + 4;
	for (let channel = 0; channel < 3; channel += 1) {
		const top = src[i00 + channel] * (1 - tx) + src[i10 + channel] * tx;
		const bottom = src[i01 + channel] * (1 - tx) + src[i11 + channel] * tx;
		dest[index + channel] = top * (1 - ty) + bottom * ty;
	}
	dest[index + 3] = 255;
}
function loadImage$1(url) {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => reject(/* @__PURE__ */ new Error("Couldn't flatten that photo."));
		img.src = url;
	});
}
var COLORS = [
	{
		id: "white",
		label: "White",
		stroke: "#ffffff"
	},
	{
		id: "teal",
		label: "Teal",
		stroke: "#2dd4bf"
	},
	{
		id: "black",
		label: "Black",
		stroke: "#111111"
	}
];
var LOUPE = 148;
var NAMES = [
	"Top left",
	"Top right",
	"Bottom right",
	"Bottom left"
];
function PerspectiveTool({ url, width, height, initial, onCancel, onApply }) {
	const stageRef = (0, import_react.useRef)(null);
	const drag = (0, import_react.useRef)(null);
	const [corners, setCorners] = (0, import_react.useState)([
		{
			x: initial.left,
			y: initial.top
		},
		{
			x: initial.right,
			y: initial.top
		},
		{
			x: initial.right,
			y: initial.bottom
		},
		{
			x: initial.left,
			y: initial.bottom
		}
	]);
	const [box, setBox] = (0, import_react.useState)({
		x: 0,
		y: 0,
		w: 0,
		h: 0
	});
	const [grid, setGrid] = (0, import_react.useState)(true);
	const [color, setColor] = (0, import_react.useState)("white");
	const [intensity, setIntensity] = (0, import_react.useState)(75);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [loupe, setLoupe] = (0, import_react.useState)(null);
	const stroke = COLORS.find((item) => item.id === color)?.stroke ?? "#ffffff";
	(0, import_react.useEffect)(() => {
		const stage = stageRef.current;
		if (!stage) return;
		const measure = () => {
			const rect = stage.getBoundingClientRect();
			const scale = Math.min(rect.width / width, rect.height / height);
			const w = width * scale;
			const h = height * scale;
			setBox({
				x: (rect.width - w) / 2,
				y: (rect.height - h) / 2,
				w,
				h
			});
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(stage);
		return () => observer.disconnect();
	}, [width, height]);
	function localPoint(event) {
		const rect = stageRef.current?.getBoundingClientRect();
		if (!rect) return {
			x: 0,
			y: 0
		};
		return {
			x: event.clientX - rect.left,
			y: event.clientY - rect.top
		};
	}
	function placeLoupe(index, xPct, yPct) {
		const stage = stageRef.current?.getBoundingClientRect();
		if (!stage || !box.w || !box.h) return;
		const handleX = box.x + xPct / 100 * box.w;
		const handleY = box.y + yPct / 100 * box.h;
		const boxH = 168;
		let left = handleX - LOUPE / 2;
		let top = handleY - boxH - 28;
		if (top < 8) top = handleY + 36;
		left = Math.min(Math.max(8, left), Math.max(8, stage.width - LOUPE - 8));
		top = Math.min(Math.max(8, top), Math.max(8, stage.height - boxH - 8));
		setLoupe({
			left,
			top,
			index,
			x: xPct,
			y: yPct
		});
	}
	function onPointerDown(event) {
		if (!box.w || !box.h) return;
		const point = localPoint(event);
		let best = -1;
		let bestDistance = 36;
		corners.forEach((corner, index) => {
			const x = box.x + corner.x / 100 * box.w;
			const y = box.y + corner.y / 100 * box.h;
			const distance = Math.hypot(point.x - x, point.y - y);
			if (distance < bestDistance) {
				best = index;
				bestDistance = distance;
			}
		});
		if (best < 0) return;
		drag.current = best;
		event.currentTarget.setPointerCapture(event.pointerId);
		const corner = corners[best];
		placeLoupe(best, corner.x, corner.y);
	}
	function onPointerMove(event) {
		const index = drag.current;
		if (index == null || !box.w || !box.h) return;
		const point = localPoint(event);
		const x = Math.min(100, Math.max(0, (point.x - box.x) / box.w * 100));
		const y = Math.min(100, Math.max(0, (point.y - box.y) / box.h * 100));
		setCorners((current) => current.map((corner, cornerIndex) => cornerIndex === index ? {
			x,
			y
		} : corner));
		placeLoupe(index, x, y);
	}
	function onPointerUp() {
		drag.current = null;
		setLoupe(null);
	}
	async function apply() {
		setBusy(true);
		setError(null);
		try {
			onApply(await flattenPhoto(url, corners, width, height));
		} catch (err) {
			setError(err instanceof Error ? err.message : "Couldn't flatten that photo.");
			setBusy(false);
		}
	}
	const points = corners.map((corner) => `${corner.x},${corner.y}`).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "absolute inset-0 z-30 flex flex-col bg-bg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "safe-top flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: "Correct perspective"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-11 rounded-lg px-3 text-sm font-semibold",
					onClick: onCancel,
					disabled: busy,
					children: "Cancel"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: stageRef,
				className: "relative min-h-0 flex-1 touch-none bg-[#10161c]",
				onPointerDown,
				onPointerMove,
				onPointerUp,
				onPointerCancel: onPointerUp,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: url,
						alt: "",
						className: "pointer-events-none absolute max-h-none max-w-none",
						style: {
							left: box.x,
							top: box.y,
							width: box.w,
							height: box.h
						},
						draggable: false
					}),
					box.w > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						className: "pointer-events-none absolute",
						style: {
							left: box.x,
							top: box.y,
							width: box.w,
							height: box.h
						},
						viewBox: "0 0 100 100",
						preserveAspectRatio: "none",
						"aria-hidden": true,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("clipPath", {
								id: "perspective-quad",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points })
							}) }),
							grid ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								clipPath: "url(#perspective-quad)",
								stroke,
								strokeWidth: "0.35",
								opacity: intensity / 100,
								children: [Array.from({ length: 7 }, (_, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: (index + 1) * 12.5,
									y1: "0",
									x2: (index + 1) * 12.5,
									y2: "100"
								}, `v${index}`)), Array.from({ length: 9 }, (_, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "0",
									y1: (index + 1) * 10,
									x2: "100",
									y2: (index + 1) * 10
								}, `h${index}`))]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
								points,
								fill: "none",
								stroke: "#2dd4bf",
								strokeWidth: "0.7"
							})
						]
					}) : null,
					corners.map((corner, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pointer-events-none absolute size-11 -translate-x-1/2 -translate-y-1/2",
						style: {
							left: box.x + corner.x / 100 * box.w,
							top: box.y + corner.y / 100 * box.h
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-1/2 left-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-primary bg-white shadow" })
					}, index)),
					loupe ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CornerLoupe, {
						url,
						width,
						height,
						corners,
						state: loupe
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "safe-bottom shrink-0 border-t border-border bg-surface px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Drag each corner onto a corner of the card. A magnifier stays above your finger."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-semibold",
							children: "Grid overlay"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "switch",
							"aria-checked": grid,
							className: cn("h-8 w-14 rounded-full p-1", grid ? "bg-primary" : "bg-surface-2"),
							onClick: () => setGrid((on) => !on),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("block size-6 rounded-full bg-white transition-transform", grid ? "translate-x-6" : "translate-x-0") })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-sm font-semibold",
							htmlFor: "grid-color",
							children: "Grid color"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							id: "grid-color",
							className: "h-11 rounded-lg border border-border bg-bg px-3 text-sm",
							value: color,
							onChange: (event) => setColor(event.target.value),
							children: COLORS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item.id,
								children: item.label
							}, item.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-3 block",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-baseline justify-between text-sm font-semibold",
							children: ["Grid intensity", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono text-muted tabular-nums",
								children: [intensity, "%"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "grade-slider",
							type: "range",
							min: 10,
							max: 100,
							step: 5,
							value: intensity,
							"aria-label": "Grid intensity",
							onChange: (event) => setIntensity(Number(event.target.value))
						})]
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-warn",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "mt-3 h-12 w-full rounded-xl bg-primary text-base font-semibold text-bg disabled:opacity-40",
						disabled: busy,
						onClick: () => void apply(),
						children: busy ? "Flattening…" : "Apply"
					})
				]
			})
		]
	});
}
function CornerLoupe({ url, width, height, corners, state }) {
	const crop = Math.max(48, width * .12);
	const scale = LOUPE / crop;
	const focusX = state.x / 100 * width;
	const focusY = state.y / 100 * height;
	const here = corners[state.index];
	const prev = corners[(state.index + 3) % 4];
	const next = corners[(state.index + 1) % 4];
	const toPx = (point) => `${point.x / 100 * width},${point.y / 100 * height}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-none absolute z-30",
		style: {
			left: state.left,
			top: state.top,
			width: LOUPE
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex h-5 items-center justify-center font-mono text-xs text-primary",
			children: NAMES[state.index]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "loupe-shadow relative overflow-hidden rounded-full border-2 border-primary bg-bg",
			style: { height: LOUPE },
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: url,
					alt: "",
					draggable: false,
					className: "absolute max-w-none select-none",
					style: {
						width: width * scale,
						height: height * scale,
						left: LOUPE / 2 - focusX * scale,
						top: LOUPE / 2 - focusY * scale
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
					className: "absolute inset-0 h-full w-full",
					viewBox: `${focusX - crop / 2} ${focusY - crop / 2} ${crop} ${crop}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
						points: `${toPx(prev)} ${toPx(here)} ${toPx(next)}`,
						fill: "none",
						stroke: "#2dd4bf",
						strokeWidth: Math.max(1.5, crop / 70)
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-primary" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-primary" })
			]
		})]
	});
}
function SideTabs({ side, onChange, compact = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "tablist",
		"aria-label": "Card side",
		className: cn("grid grid-cols-2 rounded-lg bg-surface-2", compact ? "gap-px p-px" : "gap-1 rounded-xl p-1"),
		children: ["front", "back"].map((item) => {
			const selected = side === item;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				role: "tab",
				"aria-selected": selected,
				className: cn("rounded-md font-semibold transition-colors", compact ? "h-7 px-0.5 text-[11px] leading-none" : "h-11 rounded-lg text-sm", selected ? "bg-primary text-bg" : "text-muted"),
				onClick: () => onChange(item),
				children: item === "front" ? "Front" : "Back"
			}, item);
		})
	});
}
function FrameScreen() {
	const side = useCardStore((s) => s.side);
	const current = useCardStore((s) => s[side]);
	const front = useCardStore((s) => s.front);
	const inspecting = useCardStore((s) => s.inspecting);
	const chooseSide = useCardStore((s) => s.chooseSide);
	const setScreen = useCardStore((s) => s.setScreen);
	const moveGuide = useCardStore((s) => s.moveGuide);
	const setRotation = useCardStore((s) => s.setRotation);
	const nudgeRotation = useCardStore((s) => s.nudgeRotation);
	const resetGuides = useCardStore((s) => s.resetGuides);
	const replaceImage = useCardStore((s) => s.replaceImage);
	const stageRef = (0, import_react.useRef)(null);
	const [perspective, setPerspective] = (0, import_react.useState)(false);
	const [tool, setTool] = (0, import_react.useState)(null);
	const [dim, setDim] = (0, import_react.useState)(false);
	const [view, setView] = (0, import_react.useState)({
		zoom: 1,
		canZoomIn: true,
		canZoomOut: false,
		fitted: true
	});
	const [edge, setEdge] = (0, import_react.useState)("top");
	const [band, setBand] = (0, import_react.useState)("outer");
	const [locked, setLocked] = (0, import_react.useState)({
		front: [],
		back: []
	});
	const hasFront = Boolean(front.url);
	const sideLocked = locked[side];
	const split = centeringSplit(current.outer, current.inner);
	function toggle(next) {
		setTool((currentTool) => currentTool === next ? null : next);
	}
	function reset() {
		resetGuides(side);
		setLocked((currentLocks) => ({
			...currentLocks,
			[side]: []
		}));
		setEdge("top");
		setBand("outer");
	}
	if (!current.url || !current.width || !current.height) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "safe-top flex h-full items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "h-11 px-4 font-semibold text-primary",
			onClick: () => setScreen("upload"),
			children: "Add a photo"
		})
	});
	const pair = (a, b) => a == null || b == null ? "—" : `${formatPct(a)}/${formatPct(b)}`;
	const readout = `L/R ${pair(split?.left, split?.right)} · T/B ${pair(split?.top, split?.bottom)}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative h-full min-h-0 bg-bg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "sr-only",
				children: "Centering guides"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FrameStage, {
				ref: stageRef,
				url: current.url,
				width: current.width,
				height: current.height,
				outer: current.outer,
				inner: current.inner,
				onMove: (nextBand, nextEdge, value) => moveGuide(side, nextBand, nextEdge, value),
				rotation: current.rotation,
				initialZoom: inspecting ? 2.5 : 1,
				focus: tool === "guides" ? {
					band,
					edge
				} : null,
				onGesture: setDim,
				onCanvasDown: () => setTool((currentTool) => currentTool ? null : currentTool),
				onViewChange: setView
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("pointer-events-none absolute inset-0 z-20 flex flex-col transition-opacity duration-200", dim && "opacity-[0.15]"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
						className: "pointer-events-auto safe-top bg-bg/60 backdrop-blur-md",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex h-11 items-center gap-0.5 px-0.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": inspecting ? "Back to condition" : "Back to photos",
									className: "grid size-8 shrink-0 place-items-center rounded-lg text-fg",
									onClick: () => setScreen(inspecting ? "condition" : "upload"),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-[5.25rem] shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SideTabs, {
										side,
										compact: true,
										onChange: chooseSide
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "flex-1 whitespace-nowrap text-center font-mono text-[11px] tracking-tight text-fg tabular-nums",
									"aria-label": "Centering split",
									children: readout
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "How to frame",
									"aria-pressed": tool === "help",
									className: cn("grid size-8 shrink-0 place-items-center rounded-lg", tool === "help" ? "bg-primary text-bg" : "text-fg"),
									onClick: () => toggle("help"),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleHelp, { className: "size-5" })
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "min-h-0 flex-1" }),
					tool ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pointer-events-auto px-3 pb-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto max-h-[min(24rem,52dvh)] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface/95 p-3 shadow-xl backdrop-blur-md",
							children: [
								tool === "rotate" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateNudge, {
											dir: -1,
											onNudge: (delta) => nudgeRotation(side, delta)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: "grade-slider min-w-0 flex-1",
											type: "range",
											min: -8,
											max: 8,
											step: .001,
											value: current.rotation,
											"aria-label": "Rotate photo",
											"aria-valuemin": -8,
											"aria-valuemax": 8,
											"aria-valuenow": current.rotation,
											"aria-valuetext": `${current.rotation.toFixed(3)} degrees`,
											onChange: (event) => setRotation(side, Number(event.target.value))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateNudge, {
											dir: 1,
											onNudge: (delta) => nudgeRotation(side, delta)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "w-16 shrink-0 text-right font-mono text-xs text-muted tabular-nums",
											children: [
												current.rotation > 0 ? "+" : "",
												current.rotation.toFixed(3),
												"°"
											]
										})
									]
								}) : null,
								tool === "zoom" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetIcon, {
												label: "Zoom out",
												disabled: !view.canZoomOut,
												onClick: () => stageRef.current?.zoomOut(),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "size-5" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetIcon, {
												label: "Zoom in",
												disabled: !view.canZoomIn,
												onClick: () => stageRef.current?.zoomIn(),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-5" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetIcon, {
												label: "Fit card",
												disabled: view.fitted,
												onClick: () => stageRef.current?.fit(),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "size-5" })
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-mono text-sm text-muted tabular-nums",
										children: [view.zoom.toFixed(1), "×"]
									})]
								}) : null,
								tool === "guides" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuidedEdge, {
									edge,
									band,
									locked: sideLocked,
									outer: current.outer,
									inner: current.inner,
									onEdge: (next) => {
										setEdge(next);
										setBand("outer");
									},
									onBand: setBand,
									onMove: (nextBand, nextEdge, value) => moveGuide(side, nextBand, nextEdge, value),
									onLockNext: () => {
										setLocked((currentLocks) => {
											const list = currentLocks[side];
											return list.includes(edge) ? currentLocks : {
												...currentLocks,
												[side]: [...list, edge]
											};
										});
										const index = GUIDE_EDGES.indexOf(edge);
										if (index < GUIDE_EDGES.length - 1) {
											setEdge(GUIDE_EDGES[index + 1]);
											setBand("outer");
										}
									},
									onFree: () => setTool(null)
								}) : null,
								tool === "help" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted",
										children: "Straighten the photo, then drag solid lines to the card edge and dashed lines to the print."
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "flex h-11 items-center justify-center gap-2 rounded-xl border border-border text-sm font-semibold",
										onClick: reset,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
											className: "size-4",
											"aria-hidden": true
										}), "Reset guides and rotation"]
									})]
								}) : null
							]
						})
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pointer-events-auto safe-bottom bg-bg/60 backdrop-blur-md",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto flex h-14 w-full max-w-lg items-center gap-1 px-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolButton, {
									label: "Rotate",
									pressed: tool === "rotate",
									onClick: () => toggle("rotate"),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolButton, {
									label: "Zoom",
									pressed: tool === "zoom",
									onClick: () => toggle("zoom"),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomIn, { className: "size-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolButton, {
									label: "Perspective",
									pressed: false,
									onClick: () => {
										setTool(null);
										setPerspective(true);
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crop, { className: "size-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolButton, {
									label: "Guide edges",
									pressed: tool === "guides",
									onClick: () => toggle("guides"),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ruler, { className: "size-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ml-1 h-11 min-w-0 flex-1 rounded-xl bg-primary px-3 text-sm font-semibold text-bg disabled:opacity-40",
									disabled: !hasFront,
									"aria-label": inspecting ? "Done inspecting" : hasFront ? "Rate condition" : "Add a front photo first",
									onClick: () => setScreen("condition"),
									children: inspecting ? "Done" : "Rate condition"
								})
							]
						})
					})
				]
			}),
			perspective && current.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PerspectiveTool, {
				url: current.url,
				width: current.width,
				height: current.height,
				initial: current.outer,
				onCancel: () => setPerspective(false),
				onApply: (image) => {
					replaceImage(side, image);
					setLocked((currentLocks) => ({
						...currentLocks,
						[side]: []
					}));
					setEdge("top");
					setBand("outer");
					setPerspective(false);
				}
			}) : null
		]
	});
}
function ToolButton({ label, pressed, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": label,
		"aria-pressed": pressed,
		onClick,
		className: cn("grid size-11 shrink-0 place-items-center rounded-xl", pressed ? "bg-primary text-bg" : "text-fg"),
		children
	});
}
function SheetIcon({ label, disabled, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": label,
		disabled,
		onClick,
		className: "grid size-11 place-items-center rounded-lg border border-border bg-surface-2 text-fg disabled:opacity-40",
		children
	});
}
var CHIP$1 = {
	PSA: "bg-psa text-on-solid",
	BGS: "bg-warn text-bg",
	SGC: "border border-border bg-bg text-fg",
	CGC: "bg-cgc text-on-solid",
	TAG: "bg-primary text-bg"
};
function VerdictBanner({ title, tone, harsh }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: cn("rounded-xl border px-4 py-3 text-base font-semibold leading-snug", tone === "submit" ? "border-[#3dbe7a] bg-[#10241a] text-[#b6f0d0]" : tone === "borderline" ? "border-warn bg-warn/15 text-warn" : harsh ? "border-cgc bg-cgc/15 text-cgc" : "border-border bg-surface-2 text-muted"),
		role: "status",
		children: title
	});
}
function CutoffTable({ frontWorst, backWorst }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-hidden rounded-xl border border-border",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full text-left text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("caption", {
					className: "px-3 py-2 text-left text-sm text-muted",
					children: [
						"Grade 10 centering. Your worst axis is front ",
						formatPct(frontWorst),
						"%",
						backWorst == null ? ". Back wasn’t framed." : `, back ${formatPct(backWorst)}%.`
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "bg-surface-2 text-xs tracking-wide text-muted uppercase",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: "px-3 py-2 font-semibold",
							children: "Grader"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: "px-2 py-2 font-semibold",
							children: "Front 10"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: "px-2 py-2 font-semibold",
							children: "Back 10"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: "px-3 py-2 text-right font-semibold",
							children: "10"
						})
					] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: GEM_CENTERING.map((row) => {
					const pass = passesGem(frontWorst, backWorst, row.front, row.back);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								className: "px-3 py-2 font-semibold",
								children: row.id
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-2 py-2 font-mono tabular-nums",
								children: cutoffLabel(row.front)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-2 py-2 font-mono tabular-nums",
								children: cutoffLabel(row.back)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: cn("px-3 py-2 text-right font-semibold", pass ? "text-[#7dcea0]" : "text-cgc"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-label": pass ? "Pass" : "Fail",
									children: pass ? "✓" : "✗"
								})
							})
						]
					}, row.id);
				}) })
			]
		})
	});
}
function Chip({ id }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("grid h-9 min-w-14 place-items-center rounded-lg px-2 text-xs font-bold tracking-widest", CHIP$1[id]),
		children: id
	});
}
function CompanyCard({ card }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-2xl border border-border bg-surface p-4",
		"aria-label": `${card.id} ${formatGrade(card.grade)} ${card.label}. ${card.limitedBy}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, { id: card.id }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "min-w-0 flex-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg font-semibold leading-tight",
							children: card.label
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-5xl font-medium tabular-nums leading-none",
						children: formatGrade(card.grade)
					})
				]
			}),
			card.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm font-medium text-warn",
				children: card.note
			}) : null,
			card.subgrades ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
				className: "mt-4 grid grid-cols-4 gap-2",
				children: card.subgrades.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg bg-bg px-1 py-2 text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-xs text-muted",
						children: item.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "mt-1 font-mono text-lg tabular-nums",
						children: formatGrade(item.value)
					})]
				}, item.name))
			}) : null,
			card.score != null && card.band != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 font-mono text-sm text-fg tabular-nums",
				children: [
					card.score,
					" / 1000",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted",
						children: [" · score band ", formatGrade(card.band)]
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: card.limitedBy
			})
		]
	});
}
function GradeScreen() {
	const front = useCardStore((s) => s.front);
	const back = useCardStore((s) => s.back);
	const corners = useCardStore((s) => s.corners);
	const edges = useCardStore((s) => s.edges);
	const flaws = useCardStore((s) => s.flaws);
	const setScreen = useCardStore((s) => s.setScreen);
	const startOver = useCardStore((s) => s.startOver);
	const report = front.url ? estimateGrades({
		frontOuter: front.outer,
		frontInner: front.inner,
		backOuter: back.url ? back.outer : null,
		backInner: back.url ? back.inner : null,
		corners,
		edges,
		flaws
	}) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "safe-top safe-bottom h-full overflow-y-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex w-full max-w-md flex-col gap-4 px-5 py-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Back to condition",
						className: "grid size-11 shrink-0 place-items-center rounded-lg text-fg",
						onClick: () => setScreen("condition"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-6" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold tracking-widest text-primary",
						children: "ESTIMATE"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold leading-none",
						children: "Grade estimate"
					})] })]
				}),
				report ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerdictBanner, { ...psaVerdict(report.cards.find((item) => item.id === "PSA")?.grade ?? 5, report.front.worst, report.back?.worst ?? null) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CutoffTable, {
					frontWorst: report.front.worst,
					backWorst: report.back?.worst ?? null
				})] }) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-warn bg-surface-2 px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base font-semibold",
						children: "Estimate only, not an official grade."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "A real grade is given in hand. This only reads your guides and sliders."
					})]
				}),
				!report ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-border bg-surface p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: "The front guides need a border on every side."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "mt-4 h-12 w-full rounded-xl bg-primary font-semibold text-bg",
						onClick: () => setScreen("frame"),
						children: "Fix the guides"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-border bg-surface px-4 py-3 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold",
							children: "Front worst side "
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono tabular-nums",
							children: [formatPct(report.front.worst), "%"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted",
							children: [
								" ",
								"· L/R ",
								formatPct(report.front.split.left),
								"/",
								formatPct(report.front.split.right),
								" · T/B",
								" ",
								formatPct(report.front.split.top),
								"/",
								formatPct(report.front.split.bottom)
							]
						})
					] }), report.back ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold",
								children: "Back worst side "
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono tabular-nums",
								children: [formatPct(report.back.worst), "%"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted",
								children: [
									" ",
									"· L/R ",
									formatPct(report.back.split.left),
									"/",
									formatPct(report.back.split.right),
									" · T/B",
									" ",
									formatPct(report.back.split.top),
									"/",
									formatPct(report.back.split.bottom)
								]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-muted",
						children: "Back wasn’t framed, so back centering is not used."
					})]
				}), report.cards.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompanyCard, { card: item }, item.id))] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-12 rounded-xl bg-primary text-base font-semibold text-bg disabled:opacity-40",
					disabled: !report,
					onClick: () => setScreen("report"),
					children: "View report"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-12 rounded-xl border border-border bg-surface-2 text-base font-semibold",
					onClick: startOver,
					children: "Start over"
				})
			]
		})
	});
}
var W = 840;
var PAD = 36;
async function renderReportPng(input) {
	const front = await loadImage(input.frontUrl);
	const back = input.backUrl ? await loadImage(input.backUrl).catch(() => null) : null;
	const logo = await loadImage("/acman-sportscard.png?v=2").catch(() => null);
	const scratch = document.createElement("canvas");
	scratch.width = W * 2;
	scratch.height = 4400;
	const ctx = scratch.getContext("2d");
	if (!ctx) throw new Error("Couldn't save the report.");
	ctx.scale(2, 2);
	const height = paint(ctx, input, front, back, logo);
	const canvas = document.createElement("canvas");
	canvas.width = W * 2;
	canvas.height = height * 2;
	const out = canvas.getContext("2d");
	if (!out) throw new Error("Couldn't save the report.");
	out.drawImage(scratch, 0, 0, W * 2, height * 2, 0, 0, W * 2, height * 2);
	const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
	if (!blob) throw new Error("Couldn't save the report.");
	return blob;
}
function downloadBlob(blob, filename) {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	link.click();
	URL.revokeObjectURL(url);
}
function paint(ctx, input, front, back, logo) {
	ctx.fillStyle = "#080b0d";
	ctx.fillRect(0, 0, W, 2200);
	let y = 36;
	ctx.fillStyle = "#e8eef0";
	ctx.font = "700 28px sans-serif";
	ctx.fillText("Card report", PAD, y + 24);
	y += 40;
	ctx.fillStyle = "#93a1aa";
	ctx.font = "16px sans-serif";
	ctx.fillText("Estimate only, not an official grade.", PAD, y + 12);
	y += 36;
	y = photoRow(ctx, front, input.frontRotation, "Front", input.front, y);
	if (back && input.back) y = photoRow(ctx, back, input.backRotation, "Back", input.back, y);
	y += 8;
	const cellW = 752 / 3;
	[
		["Corners", input.corners],
		["Edges", input.edges],
		["Flaws", input.flaws]
	].forEach(([label, value], index) => {
		const x = PAD + index * 258.66666666666663;
		round(ctx, x, y, cellW, 84, 14);
		ctx.fillStyle = "#12181c";
		ctx.fill();
		ctx.fillStyle = "#93a1aa";
		ctx.font = "14px sans-serif";
		ctx.fillText(label, x + 14, y + 28);
		ctx.fillStyle = "#e8eef0";
		ctx.font = "700 28px sans-serif";
		ctx.fillText(value.toFixed(1), x + 14, y + 64);
	});
	y += 100;
	const tone = verdictColors(input.tone, input.harsh);
	ctx.font = "700 20px sans-serif";
	const lines = wrap(ctx, input.verdict, 736);
	const boxH = 24 + lines.length * 28;
	round(ctx, PAD, y, 768, boxH, 14);
	ctx.fillStyle = tone.bg;
	ctx.fill();
	ctx.strokeStyle = tone.border;
	ctx.lineWidth = 2;
	ctx.stroke();
	ctx.fillStyle = tone.fg;
	lines.forEach((line, index) => ctx.fillText(line, 52, y + 28 + index * 28));
	y += boxH + 16;
	input.grades.forEach((grade) => {
		round(ctx, PAD, y, 768, 56, 12);
		ctx.fillStyle = "#12181c";
		ctx.fill();
		chip(ctx, 48, y + 12, grade.id);
		ctx.fillStyle = "#e8eef0";
		ctx.font = "600 18px sans-serif";
		ctx.fillText(grade.label, 132, y + 36);
		ctx.font = "700 28px sans-serif";
		const text = grade.grade;
		ctx.fillText(text, 788 - ctx.measureText(text).width, y + 38);
		y += 64;
	});
	y += 8;
	if (logo) {
		const logoH = 56;
		const logoW = logo.naturalWidth / logo.naturalHeight * logoH;
		ctx.drawImage(logo, (W - logoW) / 2, y, logoW, logoH);
		y += logoH;
	}
	return y + 28;
}
function photoRow(ctx, img, rotation, title, split, y) {
	const boxW = 120;
	const boxH = 156;
	round(ctx, PAD, y, boxW, boxH, 12);
	ctx.save();
	ctx.clip();
	ctx.translate(96, y + boxH / 2);
	ctx.rotate(rotation * Math.PI / 180);
	const scale = Math.max(boxW / img.naturalWidth, boxH / img.naturalHeight);
	ctx.drawImage(img, -img.naturalWidth * scale / 2, -img.naturalHeight * scale / 2, img.naturalWidth * scale, img.naturalHeight * scale);
	ctx.restore();
	const x = 176;
	ctx.fillStyle = "#2dd4bf";
	ctx.font = "700 13px sans-serif";
	ctx.fillText(title.toUpperCase(), x, y + 28);
	ctx.fillStyle = "#e8eef0";
	ctx.font = "600 22px sans-serif";
	ctx.fillText(`L/R  ${formatPct(split.left)} / ${formatPct(split.right)}`, x, y + 68);
	ctx.fillText(`T/B  ${formatPct(split.top)} / ${formatPct(split.bottom)}`, x, y + 104);
	return y + boxH + 12;
}
function chip(ctx, x, y, id) {
	round(ctx, x, y, 68, 32, 8);
	const [bg, fg] = {
		PSA: ["#2f62e6", "#f5f8f8"],
		BGS: ["#e4b36a", "#080b0d"],
		SGC: ["#080b0d", "#e8eef0"],
		CGC: ["#d6253c", "#f5f8f8"],
		TAG: ["#2dd4bf", "#080b0d"]
	}[id] ?? ["#1c252b", "#e8eef0"];
	ctx.fillStyle = bg;
	ctx.fill();
	if (id === "SGC") {
		ctx.strokeStyle = "#2a363c";
		ctx.lineWidth = 2;
		ctx.stroke();
	}
	ctx.fillStyle = fg;
	ctx.font = "700 13px sans-serif";
	const width = ctx.measureText(id).width;
	ctx.fillText(id, x + (68 - width) / 2, y + 21);
}
function verdictColors(tone, harsh) {
	if (tone === "submit") return {
		bg: "#10241a",
		border: "#3dbe7a",
		fg: "#b6f0d0"
	};
	if (tone === "borderline") return {
		bg: "#2a2416",
		border: "#e4b36a",
		fg: "#e4b36a"
	};
	if (harsh) return {
		bg: "#2a1216",
		border: "#d6253c",
		fg: "#ff8d98"
	};
	return {
		bg: "#1c252b",
		border: "#2a363c",
		fg: "#93a1aa"
	};
}
function wrap(ctx, text, max) {
	const words = text.split(" ");
	const lines = [];
	let line = "";
	for (const word of words) {
		const next = line ? `${line} ${word}` : word;
		if (ctx.measureText(next).width > max && line) {
			lines.push(line);
			line = word;
		} else line = next;
	}
	if (line) lines.push(line);
	return lines;
}
function round(ctx, x, y, w, h, r) {
	ctx.beginPath();
	ctx.roundRect(x, y, w, h, r);
}
function loadImage(src) {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => reject(/* @__PURE__ */ new Error("Couldn't read a report photo."));
		img.src = src;
	});
}
var CHIP = {
	PSA: "bg-psa text-on-solid",
	BGS: "bg-warn text-bg",
	SGC: "border border-border bg-bg text-fg",
	CGC: "bg-cgc text-on-solid",
	TAG: "bg-primary text-bg"
};
function ReportScreen() {
	const front = useCardStore((s) => s.front);
	const back = useCardStore((s) => s.back);
	const corners = useCardStore((s) => s.corners);
	const edges = useCardStore((s) => s.edges);
	const flaws = useCardStore((s) => s.flaws);
	const setScreen = useCardStore((s) => s.setScreen);
	const startOver = useCardStore((s) => s.startOver);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const report = front.url ? estimateGrades({
		frontOuter: front.outer,
		frontInner: front.inner,
		backOuter: back.url ? back.outer : null,
		backInner: back.url ? back.inner : null,
		corners,
		edges,
		flaws
	}) : null;
	const verdict = report ? psaVerdict(report.cards.find((item) => item.id === "PSA")?.grade ?? 5, report.front.worst, report.back?.worst ?? null) : null;
	async function save() {
		if (!report || !front.url || !verdict) return;
		setSaving(true);
		setError("");
		try {
			downloadBlob(await renderReportPng({
				frontUrl: front.url,
				frontRotation: front.rotation,
				front: report.front.split,
				backUrl: back.url,
				backRotation: back.rotation,
				back: report.back?.split ?? null,
				corners,
				edges,
				flaws,
				verdict: verdict.title,
				tone: verdict.tone,
				harsh: verdict.harsh,
				grades: report.cards.map((card) => ({
					id: card.id,
					grade: formatGrade(card.grade),
					label: card.label
				}))
			}), "card-grade-report.png");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Couldn't save the report.");
		} finally {
			setSaving(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "safe-top safe-bottom h-full overflow-y-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex w-full max-w-md flex-col gap-4 px-5 py-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Back to grade estimate",
					className: "grid size-11 shrink-0 place-items-center rounded-lg text-fg",
					onClick: () => setScreen("grade"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-6" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold tracking-widest text-primary",
					children: "REPORT"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-semibold leading-none",
					children: "Card report"
				})] })]
			}), !report || !verdict ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-border bg-surface p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold",
					children: "Frame a front photo before making a report."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "mt-4 h-12 w-full rounded-xl bg-primary font-semibold text-bg",
					onClick: startOver,
					children: "Start over"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-2xl border border-border bg-surface p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Estimate only, not an official grade."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoLine, {
							url: front.url,
							rotation: front.rotation,
							title: "Front",
							split: report.front.split
						}),
						report.back && back.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoLine, {
							url: back.url,
							rotation: back.rotation,
							title: "Back",
							split: report.back.split
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-muted",
							children: "Back wasn’t framed."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
							className: "mt-4 grid grid-cols-3 gap-2",
							children: [
								["Corners", corners],
								["Edges", edges],
								["Flaws", flaws]
							].map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-bg px-2 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs text-muted",
									children: label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "font-mono text-2xl font-medium tabular-nums",
									children: Number(value).toFixed(1)
								})]
							}, label))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: cn("mt-4 rounded-xl border px-3 py-3 text-sm font-semibold leading-snug", verdict.tone === "submit" && "border-[#3dbe7a] bg-[#10241a] text-[#b6f0d0]", verdict.tone === "borderline" && "border-warn bg-warn/15 text-warn", verdict.tone === "hold" && verdict.harsh && "border-cgc bg-cgc/15 text-cgc", verdict.tone === "hold" && !verdict.harsh && "border-border bg-surface-2 text-muted"),
							children: verdict.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 flex flex-col gap-2",
							children: report.cards.map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-3 rounded-xl bg-bg px-3 py-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("grid h-8 min-w-12 place-items-center rounded-md px-1.5 text-xs font-bold tracking-widest", CHIP[card.id]),
										children: card.id
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "min-w-0 flex-1 text-sm font-semibold",
										children: card.label
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-2xl font-medium tabular-nums",
										children: formatGrade(card.grade)
									})
								]
							}, card.id))
						})
					]
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-warn",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "flex h-12 items-center justify-center gap-2 rounded-xl bg-primary text-base font-semibold text-bg disabled:opacity-40",
					disabled: saving,
					onClick: () => void save(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
						className: "size-5",
						"aria-hidden": true
					}), saving ? "Saving…" : "Save as image"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "h-12 rounded-xl border border-border bg-surface-2 text-base font-semibold",
					onClick: startOver,
					children: "Start over"
				})
			] })]
		})
	});
}
function PhotoLine({ url, rotation, title, split }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 flex items-center gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-24 w-16 shrink-0 overflow-hidden rounded-lg bg-bg",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: url,
				alt: "",
				className: "h-full w-full object-cover",
				style: { transform: `rotate(${rotation}deg)` },
				draggable: false
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold tracking-widest text-primary",
				children: title.toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 font-mono text-sm tabular-nums",
				children: [
					"L/R ",
					formatPct(split.left),
					" / ",
					formatPct(split.right)
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-mono text-sm tabular-nums",
				children: [
					"T/B ",
					formatPct(split.top),
					" / ",
					formatPct(split.bottom)
				]
			})
		] })]
	});
}
/** Prefer the rear camera with the most pixels, and skip ultra-wide, depth, and tele lenses when a main one exists. */
function rankCamera(option) {
	const label = option.label.toLowerCase();
	const facing = (option.facing ?? "").toLowerCase();
	const rear = facing === "environment" || /back|rear|environment|world/.test(label);
	const front = facing === "user" || /front|user|face/.test(label);
	const secondary = /ultra|wide angle|depth|infrared|\bir\b|telephoto|\btele\b/.test(label);
	let score = Math.max(0, option.maxWidth) * Math.max(0, option.maxHeight);
	if (rear) score += 1e9;
	if (front && !rear) score -= 5e8;
	if (secondary) score -= 2e8;
	return score;
}
/** Center-crop a photo to the on-screen aspect. Sides are trimmed equally so the framed subject stays centered. */
function coverCrop(imgW, imgH, viewAspect) {
	if (!imgW || !imgH || !viewAspect) return {
		sx: 0,
		sy: 0,
		sw: imgW,
		sh: imgH
	};
	if (imgW / imgH > viewAspect) {
		const sw = imgH * viewAspect;
		return {
			sx: (imgW - sw) / 2,
			sy: 0,
			sw,
			sh: imgH
		};
	}
	const sh = imgW / viewAspect;
	return {
		sx: 0,
		sy: (imgH - sh) / 2,
		sw: imgW,
		sh
	};
}
var MAX_PIXELS = 24e6;
var ATTEMPTS = [
	{
		facingMode: { exact: "environment" },
		width: { ideal: 4032 },
		height: { ideal: 3024 }
	},
	{
		facingMode: { exact: "environment" },
		width: { ideal: 3840 },
		height: { ideal: 2160 }
	},
	{
		facingMode: { ideal: "environment" },
		width: { ideal: 4032 },
		height: { ideal: 3024 }
	},
	{
		facingMode: { ideal: "environment" },
		width: { ideal: 3840 },
		height: { ideal: 2160 }
	},
	{
		width: { ideal: 4032 },
		height: { ideal: 3024 }
	},
	{}
];
async function openBestCamera() {
	if (!navigator.mediaDevices?.getUserMedia) throw new Error("Couldn't open the camera. Use the photo library instead.");
	const stream = await promoteToBestDevice(await requestRearStream());
	await applySharpest(stream);
	return stream;
}
async function captureStill(video) {
	const aspect = viewAspect(video);
	const track = videoStream(video)?.getVideoTracks()[0];
	if (track) {
		const photo = await takePhoto(track);
		if (photo) {
			const cropped = await cropFile(photo, aspect);
			if (cropped) return cropped;
		}
	}
	return frameGrab(video, aspect);
}
async function requestRearStream() {
	let last;
	for (const video of ATTEMPTS) try {
		return await navigator.mediaDevices.getUserMedia({
			audio: false,
			video
		});
	} catch (err) {
		last = err;
	}
	throw last instanceof Error ? last : /* @__PURE__ */ new Error("Couldn't open the camera.");
}
async function promoteToBestDevice(stream) {
	const inputs = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter((device) => device.kind === "videoinput");
	if (inputs.length < 2) return stream;
	const currentId = stream.getVideoTracks()[0]?.getSettings().deviceId ?? "";
	let best = stream;
	let bestScore = scoreStream(stream);
	for (const device of inputs) {
		if (!device.deviceId || device.deviceId === currentId) continue;
		let probe = null;
		try {
			probe = await navigator.mediaDevices.getUserMedia({
				audio: false,
				video: {
					deviceId: { exact: device.deviceId },
					width: { ideal: 4032 },
					height: { ideal: 3024 }
				}
			});
			const score = scoreStream(probe, device.label);
			if (score > bestScore) {
				best.getTracks().forEach((track) => track.stop());
				best = probe;
				bestScore = score;
				probe = null;
			}
		} catch {} finally {
			probe?.getTracks().forEach((track) => track.stop());
		}
	}
	return best;
}
function scoreStream(stream, label = "") {
	const track = stream.getVideoTracks()[0];
	const caps = track?.getCapabilities?.() ?? {};
	const settings = track?.getSettings?.() ?? {};
	return rankCamera({
		deviceId: settings.deviceId ?? "",
		label: label || track?.label || "",
		maxWidth: caps.width?.max ?? settings.width ?? 0,
		maxHeight: caps.height?.max ?? settings.height ?? 0,
		facing: settings.facingMode
	});
}
async function applySharpest(stream) {
	const track = stream.getVideoTracks()[0];
	if (!track?.getCapabilities || !track.applyConstraints) return;
	const caps = track.getCapabilities();
	const maxW = caps.width?.max ?? 0;
	const maxH = caps.height?.max ?? 0;
	const focus = focusConstraints(caps);
	const tries = [];
	if (maxW >= 1280 && maxH >= 720) {
		tries.push({
			width: { exact: maxW },
			height: { exact: maxH },
			...focus
		});
		tries.push({
			width: {
				min: Math.min(maxW, 2560),
				ideal: maxW
			},
			height: {
				min: Math.min(maxH, 1440),
				ideal: maxH
			},
			...focus
		});
	}
	tries.push({
		width: { ideal: maxW || 4032 },
		height: { ideal: maxH || 3024 },
		...focus
	});
	for (const constraints of tries) try {
		await track.applyConstraints(constraints);
		const settings = track.getSettings();
		if (Math.max(settings.width ?? 0, settings.height ?? 0) > 1080) return;
	} catch {}
}
function focusConstraints(caps) {
	const advanced = {};
	if (caps.focusMode?.includes("continuous")) advanced.focusMode = "continuous";
	if (caps.exposureMode?.includes("continuous")) advanced.exposureMode = "continuous";
	if (caps.whiteBalanceMode?.includes("continuous")) advanced.whiteBalanceMode = "continuous";
	return Object.keys(advanced).length ? { advanced: [advanced] } : {};
}
async function takePhoto(track) {
	const Ctor = window.ImageCapture;
	if (!Ctor) return null;
	try {
		const blob = await new Ctor(track).takePhoto();
		const type = blob.type || "image/jpeg";
		return new File([blob], type === "image/png" ? "card.png" : "card.jpg", { type });
	} catch {
		return null;
	}
}
async function cropFile(file, aspect) {
	const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null);
	if (!bitmap) return null;
	try {
		return await paintCrop(bitmap, coverCrop(bitmap.width, bitmap.height, aspect));
	} finally {
		bitmap.close();
	}
}
function frameGrab(video, aspect) {
	if (!video.videoWidth || !video.videoHeight) return Promise.reject(/* @__PURE__ */ new Error("Camera isn't ready yet."));
	const scratch = document.createElement("canvas");
	scratch.width = video.videoWidth;
	scratch.height = video.videoHeight;
	const ctx = scratch.getContext("2d");
	if (!ctx) return Promise.reject(/* @__PURE__ */ new Error("Couldn't take that photo."));
	ctx.imageSmoothingEnabled = false;
	ctx.drawImage(video, 0, 0, scratch.width, scratch.height);
	return paintCrop(scratch, coverCrop(scratch.width, scratch.height, aspect));
}
function paintCrop(source, crop) {
	const fitted = fitPixels(crop.sw, crop.sh);
	const canvas = document.createElement("canvas");
	canvas.width = fitted.w;
	canvas.height = fitted.h;
	const ctx = canvas.getContext("2d");
	if (!ctx) return Promise.reject(/* @__PURE__ */ new Error("Couldn't take that photo."));
	ctx.imageSmoothingEnabled = fitted.w !== Math.round(crop.sw) || fitted.h !== Math.round(crop.sh);
	ctx.imageSmoothingQuality = "high";
	ctx.drawImage(source, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, fitted.w, fitted.h);
	return new Promise((resolve, reject) => {
		canvas.toBlob((blob) => {
			if (!blob) {
				reject(/* @__PURE__ */ new Error("Couldn't take that photo."));
				return;
			}
			resolve(new File([blob], "card.jpg", { type: "image/jpeg" }));
		}, "image/jpeg", .95);
	});
}
function fitPixels(sw, sh) {
	let w = Math.max(1, Math.round(sw));
	let h = Math.max(1, Math.round(sh));
	if (w * h <= MAX_PIXELS) return {
		w,
		h
	};
	const scale = Math.sqrt(MAX_PIXELS / (w * h));
	return {
		w: Math.max(1, Math.round(w * scale)),
		h: Math.max(1, Math.round(h * scale))
	};
}
function viewAspect(video) {
	const rect = video.getBoundingClientRect();
	if (rect.width >= 2 && rect.height >= 2) return rect.width / rect.height;
	if (video.videoWidth && video.videoHeight) return video.videoWidth / video.videoHeight;
	return 3 / 4;
}
function videoStream(video) {
	return video.srcObject instanceof MediaStream ? video.srcObject : null;
}
function readLevel(beta, gamma) {
	if (beta == null || gamma == null || !Number.isFinite(beta) || !Number.isFinite(gamma)) return null;
	const pitch = round1(wrap180(beta));
	const roll = round1(wrap180(gamma));
	const tilt = round1(Math.hypot(pitch, roll));
	return {
		pitch,
		roll,
		tilt,
		straight: tilt <= 3
	};
}
/** Bubble position as percentages inside the level dial. */
function bubbleOffset(pitch, roll) {
	const range = 18;
	return {
		x: clamp(50 + roll / range * 38, 14, 86),
		y: clamp(50 + pitch / range * 38, 14, 86)
	};
}
async function requestLevelPermission() {
	const orientation = DeviceOrientationEvent;
	if (typeof orientation.requestPermission !== "function") return true;
	try {
		return await orientation.requestPermission() === "granted";
	} catch {
		return false;
	}
}
function wrap180(degrees) {
	return ((degrees + 180) % 360 + 360) % 360 - 180;
}
function round1(value) {
	return Math.round(value * 10) / 10;
}
function clamp(value, min, max) {
	return Math.min(max, Math.max(min, value));
}
function CameraCapture({ stream, demo = null, onClose, onCapture }) {
	const videoRef = (0, import_react.useRef)(null);
	const [level, setLevel] = (0, import_react.useState)(demo);
	const [sensor, setSensor] = (0, import_react.useState)(demo != null);
	const [message, setMessage] = (0, import_react.useState)(null);
	const [capturing, setCapturing] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const video = videoRef.current;
		if (!video || !stream) return;
		video.srcObject = stream;
		video.play().catch(() => {});
		return () => {
			video.srcObject = null;
		};
	}, [stream]);
	(0, import_react.useEffect)(() => {
		if (demo) return;
		const onOrientation = (event) => {
			const next = readLevel(event.beta, event.gamma);
			if (!next) return;
			setSensor(true);
			setLevel(next);
			if (next.straight) setMessage(null);
		};
		window.addEventListener("deviceorientation", onOrientation);
		return () => window.removeEventListener("deviceorientation", onOrientation);
	}, [demo]);
	const straight = level?.straight === true;
	const bubble = level ? bubbleOffset(level.pitch, level.roll) : {
		x: 50,
		y: 50
	};
	const status = !sensor ? "No level sensor. Line the card up with the frame." : straight ? `Straight · ${level.tilt.toFixed(1)}°` : `Tilted · ${level?.tilt.toFixed(1)}°`;
	async function capture() {
		if (capturing) return;
		if (sensor && level && !level.straight) {
			setMessage("Not straight. Hold the phone flat above the card.");
			return;
		}
		const video = videoRef.current;
		if (!video) {
			setMessage("Camera isn't ready yet.");
			return;
		}
		setCapturing(true);
		setMessage(null);
		try {
			onCapture(await captureStill(video));
		} catch (err) {
			setMessage(err instanceof Error ? err.message : "Couldn't take that photo.");
			setCapturing(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 bg-black text-white",
		children: [
			stream ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
				ref: videoRef,
				className: "absolute inset-0 h-full w-full object-cover object-center",
				playsInline: true,
				muted: true,
				autoPlay: true
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[radial-gradient(circle_at_center,#1c252b,#080b0d)]" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute inset-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute top-[40%] left-1/2 w-[70%] max-w-sm -translate-x-1/2 -translate-y-1/2",
					style: { aspectRatio: "5 / 7" },
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "guide-line absolute top-0 left-0 h-1 w-[46%]" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "guide-line absolute top-0 left-0 h-[28%] w-1" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "guide-line absolute top-0 right-0 h-1 w-[46%]" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "guide-line absolute top-0 right-0 h-[28%] w-1" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "guide-line absolute bottom-0 left-0 h-1 w-[46%]" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "guide-line absolute bottom-0 left-0 h-[28%] w-1" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "guide-line absolute right-0 bottom-0 h-1 w-[46%]" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "guide-line absolute right-0 bottom-0 h-[28%] w-1" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: cn("absolute top-1/2 left-[-12%] h-px w-[124%] origin-center", straight ? "bg-primary" : "bg-white/80"),
							style: { transform: `rotate(${-(level?.roll ?? 0)}deg)` }
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white" })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "safe-top absolute inset-x-0 top-0 flex items-center gap-3 px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Close camera",
					className: "grid size-11 place-items-center rounded-full bg-black/70",
					onClick: onClose,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-6" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					"aria-live": "polite",
					className: cn("rounded-full bg-black/70 px-3 py-2 text-sm font-semibold", straight ? "text-primary" : sensor ? "text-warn" : "text-white"),
					children: status
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "safe-bottom absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-5 pt-3 pb-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4 rounded-full bg-black/70 px-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: cn("relative size-20 rounded-full border-2", straight ? "border-primary" : "border-white/50"),
							"aria-hidden": true,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-5 rounded-full border border-white/40" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-1/2 left-0 h-px w-full bg-white/30" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-0 left-1/2 h-full w-px bg-white/30" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: cn("absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full", straight ? "bg-primary" : "bg-warn"),
									style: {
										left: `${bubble.x}%`,
										top: `${bubble.y}%`
									}
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "max-w-44 text-sm leading-snug",
							children: sensor && level ? `Pitch ${level.pitch.toFixed(1)}° · Roll ${level.roll.toFixed(1)}°` : "Line the card edges up with the frame."
						})]
					}),
					message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-full bg-black/70 px-3 py-1 text-sm text-warn",
						children: message
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": capturing ? "Saving photo" : sensor && !straight ? "Phone is not straight" : "Take photo",
						className: cn("grid size-16 place-items-center rounded-full border-4 border-white", capturing || sensor && !straight ? "bg-white/30" : "bg-white"),
						disabled: capturing,
						onClick: () => void capture(),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("size-12 rounded-full", straight || !sensor ? "bg-primary" : "bg-warn") })
					})
				]
			})
		]
	});
}
function toneClass(tone) {
	if (tone === "good") return "text-primary";
	if (tone === "off") return "text-warn";
	return "text-fg";
}
function markerClass(tone) {
	if (tone === "off") return "bg-warn";
	return "bg-primary";
}
function SplitRow({ start, end, a, b }) {
	const tone = a !== null && b !== null ? splitTone(a, b) : "ok";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "w-4 text-xs font-semibold tracking-widest text-muted",
				children: start
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("w-20 font-mono text-2xl font-medium tabular-nums", toneClass(tone)),
				children: a === null ? "—" : formatPct(a)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative h-2 flex-1 rounded-full bg-bg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-y-0 left-1/2 w-px bg-muted" }), a !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: cn("absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-sm", markerClass(tone)),
					style: { left: `${a}%` }
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("w-20 text-right font-mono text-2xl font-medium tabular-nums", toneClass(tone)),
				children: b === null ? "—" : formatPct(b)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "w-4 text-right text-xs font-semibold tracking-widest text-muted",
				children: end
			})
		]
	});
}
function CenteringReadout({ outer, inner }) {
	const split = centeringSplit(outer, inner);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-2",
		"aria-label": "Centering split",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SplitRow, {
			start: "L",
			end: "R",
			a: split?.left ?? null,
			b: split?.right ?? null
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SplitRow, {
			start: "T",
			end: "B",
			a: split?.top ?? null,
			b: split?.bottom ?? null
		})]
	});
}
function GuideOverlay({ outer, inner }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 100 100",
		preserveAspectRatio: "none",
		className: "pointer-events-none absolute inset-0 h-full w-full",
		"aria-hidden": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				fill: "var(--color-primary)",
				fillOpacity: .14,
				fillRule: "evenodd",
				d: `M ${outer.left} ${outer.top} H ${outer.right} V ${outer.bottom} H ${outer.left} Z M ${inner.left} ${inner.top} H ${inner.right} V ${inner.bottom} H ${inner.left} Z`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: outer.left,
				y: outer.top,
				width: outer.right - outer.left,
				height: outer.bottom - outer.top,
				fill: "none",
				stroke: "var(--color-primary)",
				strokeWidth: 1.4,
				vectorEffect: "non-scaling-stroke"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: inner.left,
				y: inner.top,
				width: inner.right - inner.left,
				height: inner.bottom - inner.top,
				fill: "none",
				stroke: "var(--color-primary)",
				strokeWidth: 1.4,
				strokeDasharray: "5 4",
				vectorEffect: "non-scaling-stroke"
			})
		]
	});
}
function UploadScreen() {
	const side = useCardStore((s) => s.side);
	const current = useCardStore((s) => s[side]);
	const chooseSide = useCardStore((s) => s.chooseSide);
	const setScreen = useCardStore((s) => s.setScreen);
	const setImage = useCardStore((s) => s.setImage);
	const loadSample = useCardStore((s) => s.loadSample);
	const clearSide = useCardStore((s) => s.clearSide);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [stream, setStream] = (0, import_react.useState)(null);
	const [demo, setDemo] = (0, import_react.useState)(void 0);
	(0, import_react.useEffect)(() => {}, []);
	(0, import_react.useEffect)(() => {
		return () => {
			stream?.getTracks().forEach((track) => track.stop());
		};
	}, [stream]);
	function closeCamera() {
		stream?.getTracks().forEach((track) => track.stop());
		setStream(null);
		setDemo(void 0);
	}
	async function openCamera() {
		setError(null);
		try {
			await requestLevelPermission();
			const next = await openBestCamera();
			setStream(next);
		} catch {
			setError("Couldn't open the camera. Use the photo library instead.");
		}
	}
	function openPicker() {
		const input = document.createElement("input");
		input.type = "file";
		input.accept = "image/*";
		input.addEventListener("change", () => {
			const file = input.files?.[0];
			onFile(file);
		});
		input.click();
	}
	async function onFile(file) {
		if (!file) return;
		setError(null);
		setBusy(true);
		try {
			await setImage(side, file);
			setScreen("frame");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Couldn't read that photo.");
		} finally {
			setBusy(false);
		}
	}
	async function onSample() {
		setError(null);
		setBusy(true);
		try {
			await loadSample(side);
			setScreen("frame");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Couldn't load the sample.");
		} finally {
			setBusy(false);
		}
	}
	const hasPhoto = Boolean(current.url);
	const copy = side === "front" ? "Bare card, whole card in frame, camera straight overhead." : "Back is optional. Same rules: bare, flat, and shot from above.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "safe-top safe-bottom h-full overflow-y-auto",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex w-full max-w-md flex-col gap-5 px-5 py-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "relative mt-1 inline-block h-9 w-6 shrink-0 rounded-sm border-2 border-primary",
						"aria-hidden": true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-x-0.5 top-1.5 bottom-1.5 border border-dashed border-primary" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold tracking-widest text-primary",
							children: "POKÉMON · SPORTS"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-1 text-4xl font-semibold leading-none",
							children: "Card Centering"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-lg font-medium text-muted",
							children: "Grade estimator"
						})
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-base text-muted",
					children: "Line up the card edge and the print border. Photos stay on this device."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-border bg-surface px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: "How to photo the card"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-2 flex flex-col gap-1.5 text-sm text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "The camera level turns teal when the phone is flat and straight." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Flatten the card. No sleeve, no toploader, and no glare." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Shoot straight down from above, so the card isn't skewed." })
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SideTabs, {
					side,
					onChange: (next) => {
						setError(null);
						chooseSide(next);
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: cn("relative mx-auto w-full max-w-xs overflow-hidden rounded-2xl border border-border bg-surface", !hasPhoto && "card-ratio"),
					style: hasPhoto ? { aspectRatio: `${current.width} / ${current.height}` } : void 0,
					children: hasPhoto && current.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: current.url,
						alt: side === "front" ? "Card front" : "Card back",
						className: "absolute inset-0 h-full w-full object-fill",
						draggable: false
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuideOverlay, {
						outer: current.outer,
						inner: current.inner
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-3 left-3 size-5 border-t-2 border-l-2 border-primary" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-3 right-3 size-5 border-t-2 border-r-2 border-primary" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute bottom-3 left-3 size-5 border-b-2 border-l-2 border-primary" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute right-3 bottom-3 size-5 border-r-2 border-b-2 border-primary" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex h-full flex-col items-center justify-center gap-3 px-6 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanLine, {
								className: "size-8 text-primary",
								"aria-hidden": true
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: copy
							})]
						})
					] })
				}),
				hasPhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenteringReadout, {
					outer: current.outer,
					inner: current.inner
				}) : null,
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "text-sm text-warn",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3",
					children: [
						hasPhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-12 rounded-xl bg-primary text-base font-semibold text-bg disabled:opacity-40",
							onClick: () => setScreen("frame"),
							disabled: busy,
							children: "Adjust guides"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: cn("flex h-12 items-center justify-center gap-2 rounded-xl text-base font-semibold disabled:opacity-40", hasPhoto ? "border border-border bg-surface-2 text-fg" : "bg-primary text-bg"),
							onClick: () => void openCamera(),
							disabled: busy,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {
								className: "size-5",
								"aria-hidden": true
							}), busy ? "Reading photo…" : "Take photo"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 text-base font-semibold text-fg disabled:opacity-40",
							onClick: openPicker,
							disabled: busy,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Images, {
								className: "size-5",
								"aria-hidden": true
							}), "Photo library"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
							className: "group rounded-xl border border-border bg-surface",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
								className: "flex h-12 cursor-pointer list-none items-center justify-between px-4 text-sm font-semibold [&::-webkit-details-marker]:hidden",
								children: ["Photo tips", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
									className: "size-4 text-muted transition-transform group-open:rotate-180",
									"aria-hidden": true
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "flex flex-col gap-1.5 px-4 pb-3 text-sm text-muted",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Dark, plain background." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Card fills 70% or more of the frame." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Even light, no glare." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Hold the camera parallel to the card." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Take the sleeve off if you can." })
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-11 text-sm font-semibold text-primary disabled:opacity-40",
							onClick: () => void onSample(),
							disabled: busy,
							children: "Use a sample card"
						}),
						hasPhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-11 text-sm font-semibold text-muted",
							onClick: () => clearSide(side),
							children: "Remove this photo"
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center text-xs text-muted",
					children: "Front and back are measured separately."
				})
			]
		}), stream || demo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CameraCapture, {
			stream,
			demo: demo ?? null,
			onClose: closeCamera,
			onCapture: (file) => {
				closeCamera();
				onFile(file);
			}
		}) : null]
	});
}
function Home() {
	const screen = useCardStore((s) => s.screen);
	const mainRef = (0, import_react.useRef)(null);
	const lastScroll = (0, import_react.useRef)(0);
	const [footerHidden, setFooterHidden] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		lastScroll.current = 0;
		setFooterHidden(false);
	}, [screen]);
	(0, import_react.useEffect)(() => {
		const root = mainRef.current;
		if (!root) return;
		const onScroll = (event) => {
			const el = event.target;
			if (!(el instanceof HTMLElement) || el === root) return;
			const top = el.scrollTop;
			const delta = top - lastScroll.current;
			if (top < 12) setFooterHidden(false);
			else if (delta > 8) setFooterHidden(true);
			else if (delta < -8) setFooterHidden(false);
			lastScroll.current = top;
		};
		root.addEventListener("scroll", onScroll, {
			capture: true,
			passive: true
		});
		return () => root.removeEventListener("scroll", onScroll, { capture: true });
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		ref: mainRef,
		className: "flex h-dvh flex-col overflow-hidden bg-bg text-fg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h-0 flex-1",
			children: screen === "frame" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FrameScreen, {}) : screen === "condition" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConditionScreen, {}) : screen === "grade" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GradeScreen, {}) : screen === "report" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportScreen, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UploadScreen, {})
		}), screen === "frame" ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BroughtBy, { hidden: footerHidden })]
	});
}
//#endregion
export { Home as component };
