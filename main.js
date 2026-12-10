var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  DEFAULT_COLORS: () => DEFAULT_COLORS,
  DEFAULT_SETTINGS: () => DEFAULT_SETTINGS,
  default: () => KanbanPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian4 = require("obsidian");

// src/KanbanView.ts
var import_obsidian2 = require("obsidian");

// src/kanban.ts
var import_obsidian = require("obsidian");
var SPECIFIC_HUE_FIELD = {
  doneColumn: "hueDoneColumn",
  dueColumn: "hueDueColumn",
  laterColumn: "hueLaterColumn",
  recurrentColumn: "hueRecurrentColumn",
  startColumn: "hueStartColumn",
  projectColumns: "hueProjectColumns"
};
function classifySpecificColumnType(norm, settings, normProject) {
  if (norm === normalizeTag(settings.doneColumn))
    return "doneColumn";
  if (norm === normalizeTag(settings.dueColumn))
    return "dueColumn";
  if (norm === normalizeTag(settings.laterColumn))
    return "laterColumn";
  if (norm === normalizeTag(settings.recurrentColumn || "#recurrent"))
    return "recurrentColumn";
  if (norm === normalizeTag(settings.startColumn))
    return "startColumn";
  if (normProject.includes(norm))
    return "projectColumns";
  return null;
}
function resolveColumnColorHex(norm, settings, normProject, normMaybeSomeday, normActive, generalHex, hueHex, baseL) {
  const specific = classifySpecificColumnType(norm, settings, normProject);
  if (specific) {
    const hue = settings[SPECIFIC_HUE_FIELD[specific]];
    if (hue !== null && hue !== void 0)
      return generalHex(hue);
  }
  if (normMaybeSomeday.includes(norm)) {
    return hueHex(settings.hueColumnBg, clamp(baseL + (settings.maybeSomedayLightnessDelta ?? 0), 0, 100));
  }
  const isActive = normActive.includes(norm);
  const light = isActive ? baseL : clamp(baseL + (settings.nonActiveLightnessDelta ?? 0), 0, 100);
  return hueHex(settings.hueColumnBg, light);
}
function buildConfig(settings) {
  const normKanban = settings.kanban.map(normalizeTag);
  const normLeftOpen = normalizeLeftOpenName(settings.leftOpenTag);
  setLeftOpenName(normLeftOpen);
  const normMaybeSomeday = (settings.maybeSomedayColumns || []).map(normalizeTag);
  const normActive = (settings.activeColumns && settings.activeColumns.length ? settings.activeColumns : ["#next", "#important", "#today"]).map(normalizeTag).filter((t) => !normMaybeSomeday.includes(t));
  const normProject = (settings.projectColumns || []).map(normalizeTag);
  const satC = clamp(settings.colorSaturation ?? 55, 0, 100);
  const baseL = clamp(settings.colorLightness ?? 80, 0, 100);
  const textSatC = clamp(settings.textSaturation ?? 55, 0, 100);
  const textL = clamp(settings.textLightness ?? 30, 0, 100);
  const hueHex = (hue, light) => hue === null || hue === void 0 ? "" : hslToHex((hue % 360 + 360) % 360, satC, light);
  const generalHex = (hue) => hueHex(hue, baseL);
  const textHueHex = (hue, light) => hue === null || hue === void 0 ? "" : hslToHex((hue % 360 + 360) % 360, textSatC, light);
  const textHex = (hue) => textHueHex(hue, textL);
  const chartSatC = clamp(settings.chartSaturation ?? 70, 0, 100);
  const chartL = clamp(settings.chartLightness ?? 48, 0, 100);
  const chartHex = (hue, themeFallback) => hue === null || hue === void 0 ? themeFallback : hslToHex((hue % 360 + 360) % 360, chartSatC, chartL);
  const colorColumnTitleDark = textHex(settings.hueColumnTitle ?? settings.hueText ?? 225);
  const colorTextContrastThreshold = clamp(settings.textContrastThreshold ?? 45, 0, 108);
  const columnMinWidth = clamp(settings.columnMinWidth ?? 180, 100, 400);
  const columnMaxWidth = clamp(settings.columnMaxWidth ?? 260, columnMinWidth, 600);
  const expandedColumnWidthMultiplier = clamp(settings.expandedColumnWidthMultiplier ?? 3, 1, 5);
  const boldL = clamp(textL + (settings.boldLightnessDelta ?? 0), 0, 100);
  const italicStarL = clamp(textL + (settings.italicStarLightnessDelta ?? 0), 0, 100);
  const italicUnderscoreL = clamp(textL + (settings.italicUnderscoreLightnessDelta ?? 0), 0, 100);
  return {
    kanban: settings.kanban,
    parentPages: settings.parentPages,
    allVaultNotes: settings.allVaultNotes,
    doneColumn: settings.doneColumn,
    startColumn: settings.startColumn,
    dueColumn: settings.dueColumn,
    laterColumn: settings.laterColumn,
    newTaskInsert: settings.newTaskInsert,
    normKanban,
    normDone: normalizeTag(settings.doneColumn),
    normStart: normalizeTag(settings.startColumn),
    normDue: normalizeTag(settings.dueColumn),
    normLater: normalizeTag(settings.laterColumn),
    recurrentColumn: settings.recurrentColumn || "#recurrent",
    normRecurrent: normalizeTag(settings.recurrentColumn || "#recurrent"),
    normLeftOpen,
    maybeSomedayColumns: settings.maybeSomedayColumns || [],
    normMaybeSomeday,
    normProject,
    normActive,
    allChildrenDoneColor: generalHex(settings.hueAllChildrenDone) || "#e03e3e",
    columnColors: Object.fromEntries(
      (settings.kanban || []).map((tag) => {
        const norm = normalizeTag(tag);
        return [norm, resolveColumnColorHex(norm, settings, normProject, normMaybeSomeday, normActive, generalHex, hueHex, baseL)];
      })
    ),
    columnMaxCards: Object.fromEntries(
      (settings.kanban || []).map((tag, i) => [normalizeTag(tag), (settings.columnMaxCards || [])[i] || 0])
    ),
    colorColumnOverLimit: generalHex(settings.hueColumnOverLimit) || "#5c1a1a",
    colorColumnBg: generalHex(settings.hueColumnBg),
    colorAccent: generalHex(settings.hueAccent),
    colorFamilySelf: generalHex(settings.hueFamilySelf) || "#e03e3e",
    colorFamilyParent: generalHex(settings.hueFamilyParent) || "#2db55d",
    colorFamilySibling: generalHex(settings.hueFamilySibling) || "#4a90d9",
    fontDate: settings.fontDate || "monospace",
    colorText: textHex(settings.hueText),
    colorColumnTitleDark,
    colorTextContrastThreshold,
    columnTitleShadowLength: clamp(settings.columnTitleShadowLength ?? 2, 0, 10),
    columnMinWidth,
    columnMaxWidth,
    expandedColumnWidthMultiplier,
    colorLink: textHex(settings.hueLink),
    colorDate: textHex(settings.hueDate) || "#7ab8e8",
    colorBold: textHueHex(settings.hueBold, boldL),
    colorItalicStar: textHueHex(settings.hueItalicStar, italicStarL),
    colorItalicUnderscore: textHueHex(settings.hueItalicUnderscore, italicUnderscoreL),
    colorChartOpened: chartHex(settings.hueChartOpened, "var(--color-blue)"),
    colorChartDone: chartHex(settings.hueChartDone, "var(--color-green)"),
    colorChartDeleted: chartHex(settings.hueChartDeleted, "var(--color-red)"),
    colorChartOpenTotal: chartHex(settings.hueChartOpenTotal, "var(--color-purple)"),
    colorChartZeroAxis: chartHex(settings.hueChartZeroAxis, "var(--color-orange)"),
    fontSizeColumnTitle: (import_obsidian.Platform.isMobile ? settings.fontSizeColumnTitleMobile : settings.fontSizeColumnTitle) || "",
    fontSizeCardTitle: (import_obsidian.Platform.isMobile ? settings.fontSizeCardTitleMobile : settings.fontSizeCardTitle) || "",
    fontSizeSubtask: (import_obsidian.Platform.isMobile ? settings.fontSizeSubtaskMobile : settings.fontSizeSubtask) || ""
  };
}
function validateConfig(settings) {
  const normKanban = settings.kanban.map(normalizeTag);
  const normDone = normalizeTag(settings.doneColumn);
  const normStart = normalizeTag(settings.startColumn);
  const normDue = normalizeTag(settings.dueColumn);
  const normLater = normalizeTag(settings.laterColumn);
  if (!settings.kanban.length)
    return "Missing/empty 'Kanban columns' setting.";
  if (!settings.doneColumn || !normKanban.includes(normDone))
    return "'Done column' must match one of the Kanban columns.";
  if (!settings.startColumn || !normKanban.includes(normStart))
    return "'Start column in single row view' must match one of the Kanban columns.";
  if (!settings.dueColumn || !normKanban.includes(normDue))
    return "'Target column for due later and recurrent tasks' must match one of the Kanban columns.";
  if (!settings.laterColumn || !normKanban.includes(normLater))
    return "'Later column' must match one of the Kanban columns.";
  if (normDue === normLater)
    return "'Target column for due later and recurrent tasks' and 'Later column' must be different.";
  if (!settings.allVaultNotes && !settings.parentPages.length)
    return "Add at least one 'Parent page', or enable 'Scan all vault notes'.";
  if (!settings.newTaskInsert)
    return "Missing 'New task insert location' \u2014 set a note name in settings.";
  return null;
}
var normalizeTag = (tag) => (tag || "").trim().replace(/^#/, "").replace(/_$/, "").toLowerCase();
var matchesKanbanTag = (raw, normList) => normList.includes(normalizeTag(raw));
function extractTags(text) {
  const cleaned = text.replace(/`[^`]*`/g, "").replace(/["'""][^"'""]*["'""]/g, "");
  return cleaned.match(/(?<!\w)#\w+/g) || [];
}
var DELETED_TAG = "#deleted";
var isDeletedTag = (t) => normalizeTag(t) === normalizeTag(DELETED_TAG);
var ARCHIVED_TAG = "#archived";
var DEFAULT_LEFT_OPEN_NAME = "left_open";
var leftOpenName = DEFAULT_LEFT_OPEN_NAME;
var leftOpenRe = /%%\s*@left_open\s*%%/i;
function normalizeLeftOpenName(raw) {
  const name = (raw || "").replace(/%%/g, "").trim().replace(/^[@#]+/, "").toLowerCase();
  return /^[a-z_][\w-]*$/.test(name) ? name : DEFAULT_LEFT_OPEN_NAME;
}
function setLeftOpenName(name) {
  if (name === leftOpenName)
    return;
  leftOpenName = name;
  leftOpenRe = new RegExp(`%%\\s*@${name}\\s*%%`, "i");
}
function isLeftOpenText(text) {
  return leftOpenRe.test(text ?? "");
}
var UNCOUNTED_RE = /%%\s*@uncounted\s*%%/;
var UNCOUNTED_CHILDREN_RE = /%%\s*@(?:uncounted_children|ucc)\s*%%/;
function isUncountedText(text) {
  return UNCOUNTED_RE.test(text ?? "");
}
function isUncountedChildrenText(text) {
  return UNCOUNTED_CHILDREN_RE.test(text ?? "");
}
function parseOrderComment(text) {
  const m = text.match(/%% @(-?\d+)\w? %%/);
  if (!m)
    return null;
  const mag = m[1].replace(/^-/, "");
  return /[1-9]/.test(mag) ? { digits: m[1], len: mag.length } : null;
}
function parseTaskLine(raw) {
  const indent = (raw.match(/^(\s*)/) || ["", ""])[1];
  let rest = raw.slice(indent.length);
  let orderDigits = null;
  const om = rest.match(/%% @(-?\d+)\w? %%/);
  if (om) {
    orderDigits = om[1];
  }
  let skipDate = null;
  const sm = rest.match(/%% @skip:(\d{4}-\d{2}-\d{2}) %%/);
  if (sm)
    skipDate = sm[1];
  let color = null;
  const clm = rest.match(/%% @color:(#[0-9a-fA-F]{6}) %%/);
  if (clm)
    color = clm[1];
  let createdDate = null;
  const crm = rest.match(/%% @created:(\d{4}-\d{2}-\d{2}) %%/);
  if (crm)
    createdDate = crm[1];
  let deletedDate = null;
  const dlm = rest.match(/%% @deleted:(\d{4}-\d{2}-\d{2}) %%/);
  if (dlm)
    deletedDate = dlm[1];
  const uncounted = UNCOUNTED_RE.test(rest);
  const uncountedChildren = UNCOUNTED_CHILDREN_RE.test(rest);
  const leftOpen = leftOpenRe.test(rest);
  rest = rest.replace(/\s*%%[\s\S]*?%%\s*/g, " ").trim();
  let date = null;
  const dm = rest.match(/(^|\s)(@\d{4}-\d{2}-\d{2})\b/);
  if (dm)
    date = dm[2];
  rest = rest.replace(/\s*(?:^|\s)@\d{4}-\d{2}-\d{2}\b/g, "").trim();
  let doneDate = null;
  const ddm = rest.match(/✅(\d{4}-\d{2}-\d{2})/);
  if (ddm)
    doneDate = ddm[1];
  rest = rest.replace(/\s*✅\d{4}-\d{2}-\d{2}/, "").trim();
  let bullet = "";
  let checked = null;
  const cbm = rest.match(/^([-*+])\s+\[([^\]]*)\]\s*/);
  if (cbm) {
    bullet = cbm[1];
    checked = cbm[2].trim().toLowerCase() === "x";
    rest = rest.slice(cbm[0].length);
  } else {
    const bm = rest.match(/^([-*+])\s+/);
    if (bm) {
      bullet = bm[1];
      rest = rest.slice(bm[0].length);
    }
  }
  let dependsOn = null;
  const gm = rest.match(/^([>^])\s+/);
  if (gm) {
    dependsOn = gm[1];
    rest = rest.slice(gm[0].length);
  }
  const tags = rest.match(/(?<!\w)#\w+/g) || [];
  const text = rest.replace(/\s*(?<!\w)#\w+/g, "").trim();
  return { indent, bullet, checked, text, tags, date, doneDate, createdDate, deletedDate, orderDigits, skipDate, color, dependsOn, uncounted, uncountedChildren, leftOpen };
}
function serializeTaskLine(t) {
  const parts = [];
  if (t.bullet) {
    parts.push(t.checked !== null ? `${t.bullet} [${t.checked ? "x" : " "}]` : t.bullet);
  }
  if (t.dependsOn && t.text) {
    parts.push(`${t.dependsOn} ${t.text}`);
  } else if (t.text) {
    parts.push(t.text);
  }
  parts.push(...t.tags);
  if (t.date)
    parts.push(t.date);
  if (t.doneDate)
    parts.push(`\u2705${t.doneDate}`);
  if (t.createdDate)
    parts.push(`%% @created:${t.createdDate} %%`);
  if (t.deletedDate)
    parts.push(`%% @deleted:${t.deletedDate} %%`);
  if (t.orderDigits) {
    parts.push(`%% @${t.orderDigits} %%`);
  }
  if (t.skipDate) {
    parts.push(`%% @skip:${t.skipDate} %%`);
  }
  if (t.color) {
    parts.push(`%% @color:${t.color} %%`);
  }
  if (t.uncounted) {
    parts.push("%% @uncounted %%");
  }
  if (t.uncountedChildren) {
    parts.push("%% @uncounted_children %%");
  }
  if (t.leftOpen) {
    parts.push(`%% @${leftOpenName} %%`);
  }
  return t.indent + parts.join(" ");
}
async function updateFileOrderComment(app, filePath, lineNum, newDigits) {
  try {
    const { tFile, lines } = await readFileLines(app, filePath);
    if (lineNum < 1 || lineNum > lines.length)
      return false;
    const parsed = parseTaskLine(lines[lineNum - 1]);
    const digits = newDigits ?? parsed.orderDigits;
    if (!digits)
      return false;
    if (parsed.orderDigits === digits)
      return true;
    parsed.orderDigits = digits;
    lines[lineNum - 1] = serializeTaskLine(parsed);
    await vaultModify(app, tFile, lines.join("\n"));
    return true;
  } catch (e) {
    console.error("updateFileOrderComment failed:", e);
    return false;
  }
}
function splitSigned(s) {
  return s.startsWith("-") ? { neg: true, mag: s.slice(1) } : { neg: false, mag: s };
}
function magLen(s) {
  return s.startsWith("-") ? s.length - 1 : s.length;
}
function bigFloorDiv(a, b) {
  const q = a / b;
  return a < 0n && q * b !== a ? q - 1n : q;
}
function compareDigits(a, b) {
  const A = splitSigned(a), B = splitSigned(b);
  const aZero = !/[1-9]/.test(A.mag), bZero = !/[1-9]/.test(B.mag);
  const aSign = aZero ? 0 : A.neg ? -1 : 1;
  const bSign = bZero ? 0 : B.neg ? -1 : 1;
  if (aSign !== bSign)
    return aSign - bSign;
  if (aSign === 0)
    return 0;
  const l = Math.max(A.mag.length, B.mag.length);
  const pa = A.mag.padEnd(l, "0"), pb = B.mag.padEnd(l, "0");
  const cmp = pa < pb ? -1 : pa > pb ? 1 : 0;
  return aSign < 0 ? -cmp : cmp;
}
function compareCardsByDigits(a, b) {
  if (a.digits == null && b.digits == null)
    return (a.discoveryIndex || 0) - (b.discoveryIndex || 0);
  if (a.digits == null)
    return 1;
  if (b.digits == null)
    return -1;
  const c = compareDigits(a.digits, b.digits);
  return c !== 0 ? c : (a.discoveryIndex || 0) - (b.discoveryIndex || 0);
}
function calcMidDigits(prev, next) {
  if (!prev && !next)
    return { digits: "5", len: 1 };
  const L = Math.max(prev?.len || 0, next?.len || 0, 1);
  const scaleAt = (s) => {
    const { neg, mag } = splitSigned(s.digits);
    const v = BigInt(mag.padEnd(L, "0") + "0");
    return neg ? -v : v;
  };
  const OPEN = 10n ** BigInt(L + 1);
  const lowBound = prev ? scaleAt(prev) : -OPEN;
  const highBound = next ? scaleAt(next) : OPEN;
  for (let d = 1; d <= L + 1; d++) {
    const scale = 10n ** BigInt(L + 1 - d);
    const nMin = bigFloorDiv(lowBound, scale) + 1n;
    const nMax = -bigFloorDiv(-highBound, scale) - 1n;
    if (nMin > nMax || nMin === 0n && nMax === 0n)
      continue;
    let pick;
    if (!prev) {
      pick = nMax !== 0n ? nMax : nMax - 1n;
    } else if (!next) {
      pick = nMin !== 0n ? nMin : nMin + 1n;
    } else {
      pick = bigFloorDiv(nMin + nMax, 2n);
      if (pick === 0n)
        pick = nMax >= 1n ? 1n : -1n;
    }
    if (pick < nMin || pick > nMax || pick === 0n)
      continue;
    const neg = pick < 0n;
    const mag = (neg ? -pick : pick).toString().padStart(d, "0");
    return { digits: neg ? `-${mag}` : mag, len: d };
  }
  return { digits: "5", len: 1 };
}
function calcInsertOrder(siblingData, insertIndex, isMulti = false) {
  const n = siblingData.length;
  if (insertIndex === 0 || isMulti) {
    return n === 0 ? { digits: "5", len: 1 } : calcMidDigits(null, siblingData[0]);
  }
  if (insertIndex >= n)
    return calcMidDigits(siblingData[n - 1], null);
  return calcMidDigits(siblingData[insertIndex - 1], siblingData[insertIndex]);
}
function parseCardDate(text) {
  const m = text.match(/@(\d{4}-\d{2}-\d{2})/);
  if (!m)
    return null;
  const d = new Date(m[1] + "T00:00:00");
  return isNaN(d.getTime()) ? null : d;
}
var TRIGGER_WEEKDAYS_SHORT = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
var TRIGGER_WEEKDAYS_FULL = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
var TRIGGER_MONTHS_SHORT = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
var TRIGGER_MONTHS_FULL = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
function hasRecurrentAnnotation(text, normRecurrent) {
  return new RegExp(`@${normRecurrent}\\b`, "i").test(text);
}
function extractTriggerAnnotations(text, normRecurrent) {
  const cleaned = text.replace(/%%[\s\S]*?%%/g, "").replace(/@repeat:\d+(?:day|week|month|year)s?\b/gi, "");
  const matches = cleaned.match(/@([a-zA-Z][a-zA-Z_]*(?:[+-]\d+)?|\d{1,2})\b/g) || [];
  return matches.map((m) => m.slice(1).toLowerCase()).filter((m) => m !== normRecurrent);
}
function extractRepeatSpec(text) {
  const m = text.match(/@repeat:(\d+)(day|week|month|year)s?\b/i);
  if (!m)
    return null;
  return { count: parseInt(m[1], 10), unit: m[2].toLowerCase() };
}
function formatRepeatAnnotation(spec) {
  return `@repeat:${spec.count}${spec.unit}`;
}
function formatRepeatLabel(spec) {
  const plural = spec.count === 1 ? spec.unit : `${spec.unit}s`;
  return `every ${spec.count} ${plural}`;
}
function formatDateAnnotation(d) {
  return `@${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function addRepeatInterval(base, spec) {
  const d = new Date(base);
  switch (spec.unit) {
    case "day":
      d.setDate(d.getDate() + spec.count);
      break;
    case "week":
      d.setDate(d.getDate() + spec.count * 7);
      break;
    case "month":
      d.setMonth(d.getMonth() + spec.count);
      break;
    case "year":
      d.setFullYear(d.getFullYear() + spec.count);
      break;
  }
  return d;
}
function nextRepeatDate(base, spec) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let d = addRepeatInterval(base, spec);
  while (d <= today)
    d = addRepeatInterval(d, spec);
  return d;
}
function lastDayOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}
function matchesTriggerAnnotations(triggers, today) {
  if (!triggers.length)
    return false;
  const todayWeekday = today.getDay();
  const todayDate = today.getDate();
  const todayMonth = today.getMonth();
  const lastDay = lastDayOfMonth(today);
  for (const t of triggers) {
    if (t === "last_day") {
      if (todayDate === lastDay)
        return true;
      continue;
    }
    const wdShort = TRIGGER_WEEKDAYS_SHORT.indexOf(t);
    if (wdShort !== -1) {
      if (wdShort === todayWeekday)
        return true;
      continue;
    }
    const wdFull = TRIGGER_WEEKDAYS_FULL.indexOf(t);
    if (wdFull !== -1) {
      if (wdFull === todayWeekday)
        return true;
      continue;
    }
    const mShort = TRIGGER_MONTHS_SHORT.indexOf(t);
    if (mShort !== -1) {
      if (mShort === todayMonth && todayDate === 1)
        return true;
      continue;
    }
    const mFull = TRIGGER_MONTHS_FULL.indexOf(t);
    if (mFull !== -1) {
      if (mFull === todayMonth && todayDate === 1)
        return true;
      continue;
    }
    if (/^\d{1,2}$/.test(t)) {
      const dayNum = parseInt(t, 10);
      if (dayNum >= 1 && dayNum <= 31) {
        const effectiveDay = Math.min(dayNum, lastDay);
        if (effectiveDay === todayDate)
          return true;
      }
    }
  }
  return false;
}
function isValidTriggerToken(t) {
  if (t === "last_day")
    return true;
  return TRIGGER_WEEKDAYS_SHORT.includes(t) || TRIGGER_WEEKDAYS_FULL.includes(t) || TRIGGER_MONTHS_SHORT.includes(t) || TRIGGER_MONTHS_FULL.includes(t) || /^\d{1,2}$/.test(t) && parseInt(t, 10) >= 1 && parseInt(t, 10) <= 31;
}
function hasValidTriggers(text, normRecurrent) {
  return extractRepeatSpec(text) !== null || extractTriggerAnnotations(text, normRecurrent).some(isValidTriggerToken);
}
function extractSkipDate(rawLine) {
  const m = rawLine.match(/%% @skip:(\d{4}-\d{2}-\d{2}) %%/);
  return m ? m[1] : null;
}
function extractCardColor(rawLine) {
  const m = rawLine.match(/%% @color:(#[0-9a-fA-F]{6}) %%/);
  return m ? m[1] : null;
}
function setSkipDate(line, dateStr) {
  const cleaned = line.replace(/\s*%% @skip:\d{4}-\d{2}-\d{2} %%/g, "").trimEnd();
  return `${cleaned} %% @skip:${dateStr} %%`;
}
async function addTagAndSkipDate(app, filePath, lineNum, tag, dateStr) {
  try {
    const { tFile, lines } = await readFileLines(app, filePath);
    const idx = lineNum - 1;
    if (idx < 0 || idx >= lines.length)
      return;
    const parsed = parseTaskLine(lines[idx]);
    if (!parsed.tags.includes(tag))
      parsed.tags.push(tag);
    lines[idx] = serializeTaskLine(parsed);
    lines[idx] = setSkipDate(lines[idx], dateStr);
    await writeFileLines(app, tFile, lines);
  } catch {
  }
}
async function addTagAndClearDate(app, filePath, lineNum, tag) {
  try {
    const { tFile, lines } = await readFileLines(app, filePath);
    const idx = lineNum - 1;
    if (idx < 0 || idx >= lines.length)
      return;
    const parsed = parseTaskLine(lines[idx]);
    if (!parsed.tags.includes(tag))
      parsed.tags.push(tag);
    parsed.date = null;
    lines[idx] = serializeTaskLine(parsed);
    await writeFileLines(app, tFile, lines);
  } catch {
  }
}
async function addTagToLine(app, filePath, lineNum, tag) {
  try {
    const { tFile, lines } = await readFileLines(app, filePath);
    const idx = lineNum - 1;
    if (idx < 0 || idx >= lines.length)
      return;
    const parsed = parseTaskLine(lines[idx]);
    if (!parsed.tags.some((t) => normalizeTag(t) === normalizeTag(tag)))
      parsed.tags.push(tag);
    lines[idx] = serializeTaskLine(parsed);
    await writeFileLines(app, tFile, lines);
  } catch {
  }
}
async function toggleDependencyMarker(app, filePath, lineNum, newMarker) {
  try {
    const { tFile, lines } = await readFileLines(app, filePath);
    const idx = lineNum - 1;
    if (idx < 0 || idx >= lines.length)
      return;
    const parsed = parseTaskLine(lines[idx]);
    if (!parsed.dependsOn)
      return;
    parsed.dependsOn = newMarker;
    lines[idx] = serializeTaskLine(parsed);
    await writeFileLines(app, tFile, lines);
  } catch {
  }
}
async function triggerDatedLaterSubs(app, subs, filePath, config, today) {
  if (!subs || !subs.length)
    return false;
  let changed = false;
  for (const sub of subs) {
    if (!sub.tags.some((t) => config.normKanban.includes(normalizeTag(t)))) {
      const d = parseCardDate(sub.text);
      if (d && d <= today) {
        await addTagAndClearDate(app, filePath, sub.line, config.dueColumn);
        changed = true;
      }
    }
    if (sub.subs?.length) {
      if (await triggerDatedLaterSubs(app, sub.subs, filePath, config, today))
        changed = true;
    }
  }
  return changed;
}
async function triggerRecurrentSubs(app, subs, filePath, config, today, todayStr2) {
  if (!subs || !subs.length)
    return false;
  let changed = false;
  for (const sub of subs) {
    if (!sub.tags.some((t) => config.normKanban.includes(normalizeTag(t)))) {
      const repeatDate = parseCardDate(sub.text);
      const fires = repeatDate ? repeatDate <= today : matchesTriggerAnnotations(extractTriggerAnnotations(sub.text, config.normRecurrent), today);
      if (hasRecurrentAnnotation(sub.text, config.normRecurrent) && fires && extractSkipDate(sub.text) !== todayStr2) {
        await addTagAndSkipDate(app, filePath, sub.line, config.dueColumn, todayStr2);
        changed = true;
      }
    }
    if (sub.subs?.length) {
      if (await triggerRecurrentSubs(app, sub.subs, filePath, config, today, todayStr2))
        changed = true;
    }
  }
  return changed;
}
function hasChildWithTrigger(subs, normRecurrent) {
  for (const sub of subs || []) {
    if (hasRecurrentAnnotation(sub.text, normRecurrent) && hasValidTriggers(sub.text, normRecurrent))
      return true;
    if (hasChildWithTrigger(sub.subs, normRecurrent))
      return true;
  }
  return false;
}
async function popOrphanedRecurrentSubs(app, items, config) {
  if (!config.normRecurrent)
    return false;
  let changed = false;
  const isNoTrigger = (text) => !hasRecurrentAnnotation(text, config.normRecurrent) || !hasValidTriggers(text, config.normRecurrent);
  const popIfOrphaned = async (subs, filePath) => {
    for (const sub of subs || []) {
      if (isCheckboxItem(sub) && !isCheckedItem(sub) && !isDeletedItem(sub) && !hasValidTriggers(sub.text, config.normRecurrent) && !sub.tags.some((t) => config.normKanban.includes(normalizeTag(t)))) {
        await addTagToLine(app, filePath, sub.line, config.dueColumn);
        changed = true;
      }
      if (sub.subs?.length)
        await popIfOrphaned(sub.subs, filePath);
    }
  };
  for (const i of items) {
    if (!i.item.tags.some((t) => normalizeTag(t) === config.normRecurrent))
      continue;
    if (!isNoTrigger(i.item.text))
      continue;
    await popIfOrphaned(i.item.subs, i.filePath);
  }
  return changed;
}
function isDependedOn(node, subs, index) {
  const next = subs[index + 1];
  if (next && parseTaskLine(next.text).dependsOn === ">")
    return true;
  return (node.subs || []).some((c) => parseTaskLine(c.text).dependsOn === "^");
}
function findSiblingArrayContaining(subs, line) {
  if (subs.some((s) => s.line === line))
    return subs;
  for (const s of subs) {
    const found = findSiblingArrayContaining(s.subs || [], line);
    if (found)
      return found;
  }
  return null;
}
async function promoteDependentSubtasks(app, items, config) {
  let changed = false;
  const tryPromote = async (sub, filePath) => {
    if (!isCheckboxItem(sub) || isCheckedItem(sub) || isDeletedItem(sub))
      return false;
    if (sub.tags.some((t) => config.normKanban.includes(normalizeTag(t))))
      return false;
    await addTagToLine(app, filePath, sub.line, config.dueColumn);
    return true;
  };
  const evaluate = async (subs, parent, filePath) => {
    for (let i = 0; i < subs.length; i++) {
      const sub = subs[i];
      const parsed = parseTaskLine(sub.text);
      if (parsed.dependsOn) {
        if (parsed.dependsOn === ">" && i === 0) {
          await toggleDependencyMarker(app, filePath, sub.line, "^");
          changed = true;
          parsed.dependsOn = "^";
        }
        const target = parsed.dependsOn === ">" ? subs[i - 1] : parent;
        const satisfied = isDeletedItem(target) || isCheckedItem(target);
        if (satisfied && await tryPromote(sub, filePath))
          changed = true;
      }
      if (sub.subs?.length)
        await evaluate(sub.subs, sub, filePath);
    }
  };
  for (const i of items) {
    await evaluate(i.item.subs, i.item, i.filePath);
  }
  return changed;
}
function hasDatedSub(subs) {
  if (!subs?.length)
    return false;
  for (const sub of subs) {
    if (parseCardDate(sub.text))
      return true;
    if (hasDatedSub(sub.subs))
      return true;
  }
  return false;
}
function isLaterDueToday(text, today, normRecurrent) {
  const d = parseCardDate(text);
  if (d)
    return d <= today;
  const triggers = extractTriggerAnnotations(text, normRecurrent).filter(isValidTriggerToken);
  if (triggers.length)
    return matchesTriggerAnnotations(triggers, today);
  return true;
}
function toDateInputValue(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function getNextMonday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const diff = (8 - d.getDay()) % 7 || 7;
  d.setDate(d.getDate() + diff);
  return d;
}
function getTomorrow() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  return d;
}
function getNextWeekend() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const diff = (6 - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + diff);
  return d;
}
function getInSevenDays() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 7);
  return d;
}
function getInThirtyDays() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 30);
  return d;
}
function getNextMonth() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() + 1, 1);
}
var DATE_PRESETS = [
  ["tomorrow", "Tomorrow", getTomorrow],
  ["weekend", "Next weekend", getNextWeekend],
  ["monday", "Next monday", getNextMonday],
  ["sevendays", "In 7 days", getInSevenDays],
  ["month", "Next month", getNextMonth],
  ["thirtydays", "In 30 days", getInThirtyDays]
];
function getDefaultDate(existing = null) {
  if (!(existing instanceof Date) || isNaN(existing.getTime()))
    return getNextMonday();
  const c = new Date(existing);
  c.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return c <= today ? getNextMonday() : c;
}
var TRIGGER_LINE_STYLE = `display:block;font-size:.8em;color:var(--kb-date-color);font-family:var(--kb-date-font);margin-top:2px;`;
var TITLE_FONT_WEIGHT = 600;
function collapseWeekdayLabels(triggers) {
  const weekdayIndex = (label) => {
    const s = TRIGGER_WEEKDAYS_SHORT.indexOf(label);
    return s !== -1 ? s : TRIGGER_WEEKDAYS_FULL.indexOf(label);
  };
  let firstPos = -1;
  const present = /* @__PURE__ */ new Set();
  triggers.forEach((label, i) => {
    const idx = weekdayIndex(label);
    if (idx !== -1) {
      present.add(idx);
      if (firstPos === -1)
        firstPos = i;
    }
  });
  const hasAllWeekdays = [1, 2, 3, 4, 5].every((i) => present.has(i));
  if (!hasAllWeekdays)
    return;
  let combined;
  if (present.has(0) && present.has(6))
    combined = "every day";
  else if (present.has(6))
    combined = "week day+sat";
  else if (present.has(0))
    combined = "week day+sun";
  else
    combined = "week day";
  for (let i = triggers.length - 1; i >= 0; i--) {
    if (weekdayIndex(triggers[i]) !== -1)
      triggers.splice(i, 1);
  }
  triggers.splice(firstPos, 0, combined);
}
function formatTriggerAnnotations(text, normRecurrent, clickable = true) {
  if (!normRecurrent)
    return text;
  let hasRecurrent = false;
  const triggers = [];
  text = text.replace(new RegExp(`@${normRecurrent}\\b`, "gi"), () => {
    hasRecurrent = true;
    return "";
  });
  text = text.replace(/@repeat:(\d+)(day|week|month|year)s?\b/gi, (_match, count, unit) => {
    triggers.push(formatRepeatLabel({ count: parseInt(count, 10), unit: unit.toLowerCase() }));
    return "";
  });
  text = text.replace(/@([a-zA-Z][a-zA-Z_]*(?:[+-]\d+)?|\d{1,2})\b/g, (match, token) => {
    const t = token.toLowerCase();
    if (!isValidTriggerToken(t))
      return match;
    const label = t === "last_day" ? "last day" : t;
    triggers.push(label);
    return "";
  });
  text = text.replace(/\s{2,}/g, " ").trim();
  collapseWeekdayLabels(triggers);
  if (triggers.length) {
    const label = `\u21BB ${triggers.join("\xB7")}`;
    const spanStyle = clickable ? `${TRIGGER_LINE_STYLE}cursor:pointer;text-decoration:underline dotted;` : TRIGGER_LINE_STYLE.replace("display:block", "display:inline");
    const spanClass = clickable ? `class="kb-trigger-label" ` : "";
    text += `<span ${spanClass}style="${spanStyle}">${label}</span>`;
  }
  return text;
}
function formatCardDateAnnotation(text, inline = false) {
  return text.replace(/@(\d{4})-(\d{2})-(\d{2})\b/g, (_, y, m, d) => {
    const dateVal = new Date(Number(y), Number(m) - 1, Number(d));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.round((dateVal.getTime() - today.getTime()) / 864e5);
    let label;
    if (diffDays === 0)
      label = "today";
    else if (diffDays === 1)
      label = "tomorrow";
    else if (diffDays > 1 && diffDays <= 7) {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      label = `next ${days[dateVal.getDay()]}`;
    } else {
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const yearSuffix = Number(y) !== today.getFullYear() ? `, ${y}` : "";
      label = `${months[Number(m) - 1]} ${Number(d)}${yearSuffix}`;
    }
    const display = inline ? "inline" : "block";
    return `<span class="kb-date-label" data-date="${y}-${m}-${d}" style="display:${display};font-size:.8em;color:var(--kb-date-color);font-family:var(--kb-date-font);cursor:pointer;text-decoration:underline dotted;">${label}</span>`;
  });
}
function formatInlineEmphasis(text, baseWeight = 400) {
  const boldWeight = Math.min(baseWeight * 2, 1e3);
  const strokeWidth = (boldWeight - baseWeight) / 800;
  text = text.replace(/\*\*([^\n<]+?)\*\*/g, (_, inner) => `<strong style="font-weight:${boldWeight};-webkit-text-stroke:${strokeWidth}px currentColor;color:var(--kb-bold-color);">${inner}</strong>`);
  text = text.replace(/\*([^\n<]+?)\*/g, (_, inner) => `<em style="color:var(--kb-italic-star-color);">${inner}</em>`);
  text = text.replace(/(?<![\w_])_([^_\n<]+?)_(?![\w_])/g, (_, inner) => `<em style="color:var(--kb-italic-underscore-color);">${inner}</em>`);
  return text;
}
var TEXT_LINK_STYLE = "color:var(--kb-link);text-decoration:underline dotted;text-underline-offset:2px;";
var BADGE_LINK_STYLE = "display:inline-block;padding:0 5px;border-radius:4px;border:1px solid var(--kb-link);color:var(--kb-link);text-decoration:none;font-size:.8em;line-height:1.6;vertical-align:middle;";
var EXTERNAL_URL_RE = /^(?:https?|shortcuts):\/\//i;
var SCHEMELESS_HOST_RE = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?::\d+)?(?:[/?#]|$)/i;
function markdownLinkUrl(target) {
  if (EXTERNAL_URL_RE.test(target))
    return target;
  if (SCHEMELESS_HOST_RE.test(target) && !/\.md(?:[?#]|$)/i.test(target))
    return `https://${target}`;
  return null;
}
function escapeAttr(s) {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\*/g, "&#42;").replace(/_/g, "&#95;");
}
function escapeText(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function safeDecode(s) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}
function obsidianOpenHref(vaultName, filePath, section) {
  let href = `obsidian://open?vault=${encodeURIComponent(vaultName)}&file=${encodeURIComponent(filePath)}`;
  if (section)
    href += `&section=${encodeURIComponent(section)}`;
  return href;
}
function shortcutLabel(url) {
  const m = url.match(/[?&]name=([^&#]*)/);
  const name = m ? safeDecode(m[1].replace(/\+/g, " ")).trim() : "";
  return name || url;
}
function linksToHtml(text, vaultName) {
  const parked = [];
  const park = (html) => `\0${parked.push(html) - 1}\0`;
  text = text.replace(
    /\[([^\]]+)\]\((?:<([^<>\n]+)>|([^()\s]+))\)/g,
    (match, label, bracketed, plain) => {
      const target = markdownLinkUrl((bracketed ?? plain ?? "").trim());
      if (!target)
        return match;
      const url = escapeAttr(target);
      return park(`<a href="${url}" target="_blank" rel="noopener" title="${url}" style="${TEXT_LINK_STYLE}">${label}</a>`);
    }
  );
  text = text.replace(
    /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,
    (_, path, alias) => {
      let filePath = path.includes("#") ? path.split("#")[0] : path;
      if (!filePath.endsWith(".md"))
        filePath += ".md";
      const section = path.includes("#") ? path.split("#")[1] : "";
      const href = escapeAttr(obsidianOpenHref(vaultName, filePath, section));
      const noteName = filePath.split("/").pop().replace(/\.md$/, "");
      return park(`<a href="${href}" style="${TEXT_LINK_STYLE}">${escapeText(alias || noteName)}</a>`);
    }
  );
  text = text.replace(
    /<((?:https?|shortcuts):\/\/[^\s<>"\u0000]+)>|((?:https?|shortcuts):\/\/[^\s<>"\u0000]+)/gi,
    (_, bracketed, bare) => {
      const url = bracketed ?? bare;
      const attr = escapeAttr(url);
      if (/^shortcuts:/i.test(url)) {
        return park(`<a href="${attr}" target="_blank" rel="noopener" title="${attr}" style="${TEXT_LINK_STYLE}">${escapeText(shortcutLabel(url))}</a>`);
      }
      return park(`<a href="${attr}" target="_blank" rel="noopener" title="${attr}" style="${BADGE_LINK_STYLE}">\u{1F517}</a>`);
    }
  );
  return text.replace(/\u0000(\d+)\u0000/g, (_, i) => parked[Number(i)]);
}
function renderCheckbox(text, opts = {}) {
  const {
    isSub = false,
    showCheckbox = true,
    vaultName = null,
    enablePromotion = false,
    promoted = false,
    subLine = null,
    parentTag = null,
    parentDigits = null,
    depToggle,
    leftOpen = false
  } = opts;
  let content = text.trim();
  let cbHtml = "";
  if (/^- \[[ xX]\] /.test(content)) {
    const checked = content[3] !== " ";
    content = content.slice(6);
    if (showCheckbox) {
      if (isSub && subLine != null) {
        cbHtml = `<input type="checkbox" class="kb-sub-check" data-sub-line="${subLine}"${checked ? " checked" : ""} style="width:1em;height:1em;margin-right:5px;vertical-align:middle;cursor:pointer;pointer-events:auto;">`;
      } else {
        cbHtml = `<input type="checkbox" disabled${checked ? " checked" : ""} style="width:1em;height:1em;margin-right:5px;vertical-align:middle;">`;
      }
    }
  } else if (/^[-*+]\s+/.test(content)) {
    content = content.replace(/^[-*+]\s+/, "");
    cbHtml = showCheckbox ? `<input type="checkbox" disabled style="width:1em;height:1em;margin-right:5px;vertical-align:middle;">` : "\u2022 ";
  }
  let toggleHtml = "";
  if (depToggle) {
    const mm = content.match(/^([>^])\s+/);
    const marker = mm ? mm[1] : null;
    if (mm)
      content = content.slice(mm[0].length);
    toggleHtml = `<span class="kb-dep-toggle" data-line="${subLine ?? ""}" data-marker="${marker ?? ""}" data-has-predecessor="${depToggle.hasPredecessor}" style="cursor:pointer;font-weight:bold;pointer-events:auto;" title="Click to cycle predecessor/parent dependency">${marker ?? "_"}</span> `;
  }
  if (vaultName)
    content = linksToHtml(content, vaultName);
  content = formatInlineEmphasis(content);
  const promoteHtml = leftOpen && isSub && subLine ? `<span class="kb-left-open-icon" title="Left open \u2014 click to remove the mark" style="margin-left:6px;font-size:1.2em;cursor:pointer;color:var(--kb-accent);"
           data-line="${subLine}">&#8856;</span>` : enablePromotion && isSub && subLine && parentTag && parentDigits !== null ? `<span class="promote-icon" style="margin-left:6px;font-size:1.2em;cursor:pointer;color:var(--kb-accent);"
           data-line="${subLine}" data-parent-tag="${parentTag}" data-parent-digits="${parentDigits}">&#9655</span>` : promoted && isSub ? `<span class="promoted-icon" title="Already its own card" style="margin-left:6px;font-size:1.2em;color:var(--kb-accent);">&#9679;</span>` : "";
  return `${cbHtml}${toggleHtml}${content}${promoteHtml}`;
}
var fileLineCache = /* @__PURE__ */ new Map();
var fileEntryCache = /* @__PURE__ */ new Map();
var pendingForceExpand = /* @__PURE__ */ new Set();
function forceExpandKey(filePath, line) {
  return `${filePath}:${line}`;
}
var leaveOpenMarks = /* @__PURE__ */ new Set();
function leaveOpenKey(filePath, cardText) {
  return `${filePath}
${cardText.replace(/\s*%%[\s\S]*?%%\s*/g, " ").trim()}`;
}
function clearLeaveOpenMarks() {
  leaveOpenMarks.clear();
}
var currentlyExpandedKey = null;
var leftBoardAt = null;
function noteBoardLeft() {
  leftBoardAt = Date.now();
}
function expireLastExpandedIfStale(graceMs) {
  if (leftBoardAt !== null && Date.now() - leftBoardAt >= graceMs) {
    currentlyExpandedKey = null;
  }
}
function collapseAllCards(boardEl) {
  boardEl.querySelectorAll(".kanban-card details[open]").forEach((details) => {
    details.removeAttribute("open");
    const arrow = details.closest(".kanban-card")?.querySelector(".kb-expand-arrow");
    if (arrow)
      arrow.textContent = "\u25BC";
  });
  currentlyExpandedKey = null;
}
function clearAllFiltering(boardEl) {
  const searchInput = boardEl.querySelector("#kb-search-input");
  const hadIsolation = !!boardEl.dataset.familyIsolate;
  const hadQuery = !!searchInput?.value;
  if (!hadIsolation && !hadQuery)
    return;
  delete boardEl.dataset.familyIsolate;
  if (searchInput)
    searchInput.value = "";
  boardEl.querySelectorAll(".kanban-card").forEach((c) => {
    c.style.display = "";
  });
  if (boardEl.dataset.narrow === "1") {
    const activeNorm = boardEl.querySelector(
      '[data-col-norm][data-col-active="1"]'
    )?.dataset.colNorm;
    boardEl.querySelectorAll("[data-col-container]").forEach((colDiv) => {
      colDiv.style.display = colDiv.dataset.colContainer === activeNorm ? "block" : "none";
    });
  }
}
async function getCachedFileLines(app, filePath) {
  const tFile = app.vault.getAbstractFileByPath(filePath);
  if (!tFile)
    return [];
  const cached = fileLineCache.get(filePath);
  if (cached && cached.mtime === tFile.stat.mtime)
    return cached.lines;
  const gen = getGeneration(filePath);
  const mtimeBefore = tFile.stat.mtime;
  let raw;
  try {
    raw = await app.vault.read(tFile);
  } catch {
    return [];
  }
  if (!raw || typeof raw !== "string")
    return [];
  const lines = raw.split("\n");
  if (getGeneration(filePath) === gen) {
    fileLineCache.set(filePath, { mtime: mtimeBefore, lines });
  }
  return lines;
}
var fileGeneration = /* @__PURE__ */ new Map();
var globalEpoch = 0;
function getGeneration(path) {
  return `${globalEpoch}:${fileGeneration.get(path) ?? 0}`;
}
function bumpGeneration(path) {
  fileGeneration.set(path, (fileGeneration.get(path) ?? 0) + 1);
}
function invalidateCachedFile(path) {
  bumpGeneration(path);
  fileLineCache.delete(path);
  fileEntryCache.delete(path);
}
function renameCachedFile(oldPath, newPath) {
  bumpGeneration(oldPath);
  bumpGeneration(newPath);
  const lines = fileLineCache.get(oldPath);
  const entries = fileEntryCache.get(oldPath);
  fileLineCache.delete(oldPath);
  fileEntryCache.delete(oldPath);
  if (lines)
    fileLineCache.set(newPath, lines);
  if (entries)
    fileEntryCache.set(newPath, entries);
}
async function readFileLines(app, filePath) {
  const tFile = app.vault.getAbstractFileByPath(filePath);
  if (!tFile)
    throw new Error(`File not found: ${filePath}`);
  return { tFile, lines: (await app.vault.read(tFile)).split("\n") };
}
async function vaultModify(app, tFile, content) {
  await app.vault.modify(tFile, content);
  invalidateCachedFile(tFile.path);
}
async function writeFileLines(app, tFile, lines) {
  await vaultModify(app, tFile, lines.join("\n"));
}
async function updateCardDate(app, filePath, lineNum, newDateStr) {
  const { tFile, lines } = await readFileLines(app, filePath);
  if (lineNum < 1 || lineNum > lines.length)
    return;
  const parsed = parseTaskLine(lines[lineNum - 1]);
  parsed.date = newDateStr;
  lines[lineNum - 1] = serializeTaskLine(parsed);
  await writeFileLines(app, tFile, lines);
}
async function updateCardColor(app, filePath, lineNum, color) {
  const { tFile, lines } = await readFileLines(app, filePath);
  if (lineNum < 1 || lineNum > lines.length)
    return;
  const parsed = parseTaskLine(lines[lineNum - 1]);
  parsed.color = color;
  lines[lineNum - 1] = serializeTaskLine(parsed);
  await writeFileLines(app, tFile, lines);
}
async function setLineUncountedFlags(app, filePath, lineNum, opts) {
  const { tFile, lines } = await readFileLines(app, filePath);
  if (lineNum < 1 || lineNum > lines.length)
    return;
  const parsed = parseTaskLine(lines[lineNum - 1]);
  if (parsed.uncounted === opts.uncounted && parsed.uncountedChildren === opts.uncountedChildren)
    return;
  parsed.uncounted = opts.uncounted;
  parsed.uncountedChildren = opts.uncountedChildren;
  lines[lineNum - 1] = serializeTaskLine(parsed);
  await writeFileLines(app, tFile, lines);
}
async function updateCardTriggers(app, filePath, lineNum, normRecurrent, newTriggerStr) {
  const { tFile, lines } = await readFileLines(app, filePath);
  if (lineNum < 1 || lineNum > lines.length)
    return;
  const parsed = parseTaskLine(lines[lineNum - 1]);
  parsed.text = parsed.text.replace(/@repeat:\d+(?:day|week|month|year)s?\b/gi, "").replace(/@([a-zA-Z][a-zA-Z_]*(?:[+-]\d+)?|\d{1,2})\b/g, (match, token) => {
    const t = token.toLowerCase();
    if (t === normRecurrent)
      return match;
    return isValidTriggerToken(t) ? "" : match;
  }).replace(/\s{2,}/g, " ").trim();
  parsed.date = null;
  for (const tok of newTriggerStr.trim().split(/\s+/)) {
    if (!tok)
      continue;
    if (/^@\d{4}-\d{2}-\d{2}$/.test(tok)) {
      parsed.date = tok;
      continue;
    }
    const key = tok.replace(/^@/, "");
    if (!new RegExp(`@${key}\\b`, "i").test(parsed.text))
      parsed.text = parsed.text.trimEnd() + " " + tok;
  }
  lines[lineNum - 1] = serializeTaskLine(parsed);
  const n = new Date();
  const skipStr = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
  lines[lineNum - 1] = setSkipDate(lines[lineNum - 1], skipStr);
  await writeFileLines(app, tFile, lines);
}
function parseLineMarker(line) {
  const m = line.match(/^(-\s*\[[ xX]\]|[-*+])\s*(.*)$/);
  if (!m)
    return { hasCheckbox: false, text: line };
  return { hasCheckbox: /\[[ xX]\]/.test(m[1]), text: m[2] };
}
async function editCardText(app, filePath, lineNum, newText) {
  try {
    const { tFile, lines } = await readFileLines(app, filePath);
    if (lineNum < 1 || lineNum > lines.length)
      return false;
    const original = lines[lineNum - 1];
    const indent = (original.match(/^(\s*)/) || [""])[0];
    const markerMatch = original.match(
      /^\s*(-\s*\[[ xX]\]\s*|-\s*|[*+]\s*|\d+\.\s*)/
    );
    const marker = markerMatch ? markerMatch[1] : "- ";
    const tags = extractTags(original).join(" ");
    const createdMatch = original.match(/%% @created:\d{4}-\d{2}-\d{2} %%/);
    const createdComment = createdMatch ? createdMatch[0] : "";
    const orderMatch = original.match(/%% @-?\d+\w? %%/);
    const orderComment = orderMatch ? orderMatch[0] : "";
    const colorMatch = original.match(/%% @color:#[0-9a-fA-F]{6} %%/);
    const colorComment = colorMatch ? colorMatch[0] : "";
    const uncountedComment = UNCOUNTED_RE.test(original) ? "%% @uncounted %%" : "";
    const uncountedChildrenComment = UNCOUNTED_CHILDREN_RE.test(original) ? "%% @uncounted_children %%" : "";
    const rawLines = newText.replace(/\r\n/g, "\n").split("\n").map((l) => l.trim()).filter((l) => l.length > 0);
    const firstText = rawLines.length ? rawLines[0] : newText.trim();
    const childIndent = indent + "	";
    const childLines = rawLines.slice(1).map((l) => {
      const { hasCheckbox, text } = parseLineMarker(l);
      return `${childIndent}${hasCheckbox ? "- [ ] " : "- "}${text}`;
    });
    const parts = [indent + marker + firstText];
    if (tags)
      parts.push(tags);
    if (createdComment)
      parts.push(createdComment);
    if (orderComment)
      parts.push(orderComment);
    if (colorComment)
      parts.push(colorComment);
    if (uncountedComment)
      parts.push(uncountedComment);
    if (uncountedChildrenComment)
      parts.push(uncountedChildrenComment);
    lines.splice(lineNum - 1, 1, parts.join(" "), ...childLines);
    await writeFileLines(app, tFile, lines);
    return true;
  } catch (e) {
    console.error("editCardText failed:", e);
    return false;
  }
}
async function markLineDeleted(app, filePath, lineNum, config) {
  try {
    const { tFile, lines } = await readFileLines(app, filePath);
    if (lineNum < 1 || lineNum > lines.length)
      return false;
    const parsed = parseTaskLine(lines[lineNum - 1]);
    if (isInMaybeSomeday(entryAtLine(lines, filePath, config, lineNum), config))
      parsed.createdDate = todayStr();
    parsed.tags = parsed.tags.filter((t) => !config.normKanban.includes(normalizeTag(t)));
    if (!parsed.tags.some(isDeletedTag)) {
      parsed.tags.push(DELETED_TAG);
      const n = new Date();
      parsed.deletedDate = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
    }
    if (parsed.checked !== null)
      parsed.checked = false;
    lines[lineNum - 1] = serializeTaskLine(parsed);
    await writeFileLines(app, tFile, lines);
    return true;
  } catch (e) {
    console.error("markLineDeleted failed:", e);
    return false;
  }
}
async function deleteLineRange(app, filePath, startLine, endLine) {
  try {
    const { tFile, lines } = await readFileLines(app, filePath);
    if (startLine < 1 || startLine > lines.length)
      return false;
    const end = Math.min(endLine, lines.length);
    lines.splice(startLine - 1, end - startLine + 1);
    await writeFileLines(app, tFile, lines);
    return true;
  } catch (e) {
    console.error("deleteLineRange failed:", e);
    return false;
  }
}
function applyRecurrentTrigger(parsed, normRecurrent, triggerAnnotation) {
  if (triggerAnnotation === null)
    return;
  if (triggerAnnotation === "") {
    const n = new Date();
    parsed.skipDate = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
    return;
  }
  const annRe = new RegExp(`@${normRecurrent}\\b`, "i");
  if (!annRe.test(parsed.text))
    parsed.text += ` @${normRecurrent}`;
  for (const tok of triggerAnnotation.trim().split(/\s+/)) {
    if (!tok)
      continue;
    const tokRe = new RegExp(`@${tok.replace(/^@/, "")}\\b`, "i");
    if (!tokRe.test(parsed.text))
      parsed.text += ` ${tok}`;
  }
}
async function moveToColumn(app, filePath, lineNum, originalTags, targetTag, isDone, config, dateStrToAppend = null, newDigits = null, triggerAnnotation = null, clearDate = false) {
  try {
    const { tFile, lines } = await readFileLines(app, filePath);
    const sortedOrig = originalTags.slice().sort().join(",");
    let idx = -1;
    const lineCandidate = lines[lineNum - 1];
    if (lineCandidate && extractTags(lineCandidate).slice().sort().join(",") === sortedOrig) {
      idx = lineNum - 1;
    } else {
      idx = lines.findIndex(
        (l) => extractTags(l).slice().sort().join(",") === sortedOrig
      );
    }
    if (idx === -1)
      throw new Error("Line not found by tag fingerprint");
    const parsed = parseTaskLine(lines[idx]);
    parsed.tags = parsed.tags.filter((t) => !config.normKanban.includes(normalizeTag(t)));
    parsed.tags.push(targetTag);
    if (config.normRecurrent && normalizeTag(targetTag) === config.normRecurrent) {
      applyRecurrentTrigger(parsed, config.normRecurrent, triggerAnnotation);
      parsed.createdDate = null;
    }
    if (parsed.checked !== null)
      parsed.checked = isDone;
    if (clearDate)
      parsed.date = null;
    if (dateStrToAppend)
      parsed.date = dateStrToAppend;
    if (config.normRecurrent && normalizeTag(targetTag) === config.normRecurrent && !originalTags.some((t) => normalizeTag(t) === config.normRecurrent)) {
      const repeatSpec = extractRepeatSpec(lines[idx]);
      if (repeatSpec) {
        const completedOn = parsed.doneDate ? new Date(parsed.doneDate + "T00:00:00") : new Date();
        parsed.date = formatDateAnnotation(nextRepeatDate(completedOn, repeatSpec));
      }
    }
    if (isDone) {
      const n2 = new Date();
      const todayStr2 = `${n2.getFullYear()}-${String(n2.getMonth() + 1).padStart(2, "0")}-${String(n2.getDate()).padStart(2, "0")}`;
      parsed.doneDate = todayStr2;
      parsed.leftOpen = false;
      if (!parsed.createdDate || hasMaybeSomedayTag(originalTags, config))
        parsed.createdDate = todayStr2;
    } else if (!(config.normRecurrent && normalizeTag(targetTag) === config.normRecurrent)) {
      parsed.doneDate = null;
    }
    if (newDigits !== null) {
      parsed.orderDigits = newDigits;
    }
    lines[idx] = serializeTaskLine(parsed);
    const n = new Date();
    const skipStr = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
    if (config.normRecurrent && normalizeTag(targetTag) === config.normDue && hasRecurrentAnnotation(parsed.text, config.normRecurrent)) {
      lines[idx] = setSkipDate(lines[idx], skipStr);
    }
    if (normalizeTag(targetTag) === config.normLater && !parsed.date) {
      lines[idx] = setSkipDate(lines[idx], skipStr);
    }
    await writeFileLines(app, tFile, lines);
    return true;
  } catch (e) {
    console.error("moveToColumn failed:", e);
    return false;
  }
}
async function setTaskChecked(app, filePath, lineNum, expectedText, checked, config, reopenColumn = null) {
  const fail = { ok: false, fromColumn: null };
  try {
    const { tFile, lines } = await readFileLines(app, filePath);
    if (lineNum < 1 || lineNum > lines.length)
      return fail;
    const raw = lines[lineNum - 1];
    if (raw.trim() !== expectedText.trim())
      return fail;
    const parsed = parseTaskLine(raw);
    const norms = parsed.tags.map(normalizeTag);
    const isCard = parsed.tags.some((t) => matchesKanbanTag(t, config.normKanban));
    const reopenTarget = () => {
      const reopenNorm = reopenColumn ? normalizeTag(reopenColumn) : null;
      return reopenNorm && reopenNorm !== config.normDone && reopenNorm !== config.normLater && reopenNorm !== config.normRecurrent && config.kanban.find((k) => normalizeTag(k) === reopenNorm) || config.dueColumn;
    };
    if (checked && isCard) {
      const wasLater = norms.includes(config.normLater);
      const fromNorm = norms.find((t) => config.normKanban.includes(t) && t !== config.normDone);
      const fromColumn = fromNorm ? config.kanban.find((k) => normalizeTag(k) === fromNorm) ?? null : null;
      const ok = await moveToColumn(app, filePath, lineNum, extractTags(raw), config.doneColumn, true, config, null, null, null, wasLater);
      return { ok, fromColumn: ok ? fromColumn : null };
    }
    let unarchived = false;
    if (!checked && parsed.tags.some(isArchivedTag)) {
      parsed.tags = parsed.tags.filter((t) => !isArchivedTag(t));
      unarchived = true;
      if (!isCard && !/^\s/.test(raw)) {
        lines[lineNum - 1] = serializeTaskLine(parsed);
        await writeFileLines(app, tFile, lines);
        const ok = await moveToColumn(app, filePath, lineNum, extractTags(lines[lineNum - 1]), reopenTarget(), false, config);
        return { ok, fromColumn: null };
      }
    }
    if (!checked && isCard && norms.includes(config.normDone)) {
      const ok = await moveToColumn(app, filePath, lineNum, extractTags(raw), reopenTarget(), false, config);
      return { ok, fromColumn: null };
    }
    if (parsed.checked === null)
      return fail;
    if (checked) {
      if (parsed.checked)
        return fail;
      parsed.checked = true;
      parsed.doneDate = todayStr();
      parsed.leftOpen = false;
      if (isInMaybeSomeday(entryAtLine(lines, filePath, config, lineNum), config))
        parsed.createdDate = parsed.doneDate;
    } else {
      if (!parsed.checked && !parsed.doneDate && !unarchived)
        return fail;
      parsed.checked = false;
      parsed.doneDate = null;
    }
    lines[lineNum - 1] = serializeTaskLine(parsed);
    await writeFileLines(app, tFile, lines);
    return { ok: true, fromColumn: null };
  } catch (e) {
    console.error("setTaskChecked failed:", e);
    return fail;
  }
}
async function clearLeftOpen(app, filePath, lineNum, expectedText) {
  try {
    const { tFile, lines } = await readFileLines(app, filePath);
    if (lineNum < 1 || lineNum > lines.length)
      return false;
    const raw = lines[lineNum - 1];
    if (raw.trim() !== expectedText.trim())
      return false;
    const parsed = parseTaskLine(raw);
    if (!parsed.leftOpen)
      return false;
    parsed.leftOpen = false;
    if (parsed.checked === false) {
      parsed.doneDate = null;
      parsed.tags = parsed.tags.filter((t) => !isArchivedTag(t));
    }
    lines[lineNum - 1] = serializeTaskLine(parsed);
    await writeFileLines(app, tFile, lines);
    return true;
  } catch (e) {
    console.error("clearLeftOpen failed:", e);
    return false;
  }
}
function resetSubLineForRecurrence(parsed, rawLine, config) {
  let changed = false;
  let droppedDoneTag = false;
  if (parsed.checked === true) {
    const repeatSpec = extractRepeatSpec(rawLine);
    if (repeatSpec) {
      const completedOn = parsed.doneDate ? new Date(parsed.doneDate + "T00:00:00") : new Date();
      parsed.date = formatDateAnnotation(nextRepeatDate(completedOn, repeatSpec));
    }
    parsed.checked = false;
    parsed.doneDate = null;
    const before = parsed.tags.length;
    parsed.tags = parsed.tags.filter((t) => normalizeTag(t) !== config.normDone);
    droppedDoneTag = parsed.tags.length !== before;
    changed = true;
  }
  const hasOwnKanbanTag = parsed.tags.some((t) => config.normKanban.includes(normalizeTag(t)));
  if (droppedDoneTag && !hasOwnKanbanTag && parsed.orderDigits !== null) {
    parsed.orderDigits = null;
  }
  if (!hasOwnKanbanTag && parsed.createdDate) {
    parsed.createdDate = null;
    changed = true;
  }
  if (parsed.leftOpen) {
    parsed.leftOpen = false;
    changed = true;
  }
  return changed;
}
function resetSubtreeForRecurrence(lines, subs, config) {
  let changed = false;
  const walk = (list) => {
    for (const sub of list ?? []) {
      const idx = sub.line - 1;
      if (idx >= 0 && idx < lines.length) {
        const parsed = parseTaskLine(lines[idx]);
        if (parsed.tags.some(isArchivedTag))
          continue;
        if (resetSubLineForRecurrence(parsed, lines[idx], config)) {
          lines[idx] = serializeTaskLine(parsed);
          changed = true;
        }
      }
      if (sub.subs?.length)
        walk(sub.subs);
    }
  };
  walk(subs);
  return changed;
}
function entryAtLine(lines, filePath, config, lineNum) {
  return parseFileEntries(lines, filePath, config, (e) => e.item.line === lineNum)[0] ?? null;
}
function todayStr() {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}
function hasMaybeSomedayTag(tags, config) {
  return tags.some((t) => config.normMaybeSomeday.includes(normalizeTag(t)));
}
function isInMaybeSomeday(entry, config) {
  if (!entry || !config.normMaybeSomeday.length)
    return false;
  const ownTags = entry.item.tags ?? [];
  if (ownTags.some((t) => matchesKanbanTag(t, config.normKanban)))
    return hasMaybeSomedayTag(ownTags, config);
  return !!entry.parentRef && hasMaybeSomedayTag(entry.parentRef.item.tags ?? [], config);
}
function returnsUnderRecurringCard(lineText, parentRef, config) {
  if (!config.normRecurrent || !parentRef)
    return false;
  if (!parentRef.item.tags.some((t) => normalizeTag(t) === config.normRecurrent))
    return false;
  const hasWorkingTrigger = (text) => hasRecurrentAnnotation(text, config.normRecurrent) && hasValidTriggers(text, config.normRecurrent);
  return hasWorkingTrigger(lineText) || hasWorkingTrigger(parentRef.item.text);
}
async function uncheckSubtasks(app, filePath, subs, config) {
  if (!subs || !subs.length)
    return false;
  try {
    const { tFile, lines } = await readFileLines(app, filePath);
    const changed = resetSubtreeForRecurrence(lines, subs, config);
    if (changed)
      await writeFileLines(app, tFile, lines);
    return changed;
  } catch (e) {
    console.error("uncheckSubtasks failed:", e);
    return false;
  }
}
function computeDefaultDocName(rawInsertTarget, columnTag, config) {
  const baseName = rawInsertTarget.trim().split("#")[0].replace(/\.md$/, "").trim();
  const normColumn = normalizeTag(columnTag);
  const isLater = normColumn === config.normLater;
  const isRecurrent = !!config.normRecurrent && normColumn === config.normRecurrent;
  let targetFileName;
  if (isLater)
    targetFileName = "Later";
  else if (isRecurrent)
    targetFileName = "Recurrent";
  else {
    const now = new Date();
    const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    targetFileName = `${baseName}-${monthStr}`;
  }
  return `${baseName}/${targetFileName}`;
}
async function ensureParentFolder(app, path) {
  const idx = path.lastIndexOf("/");
  if (idx === -1)
    return;
  const dir = path.slice(0, idx);
  if (!(app.vault.getAbstractFileByPath(dir) instanceof import_obsidian.TFolder)) {
    await app.vault.createFolder(dir);
  }
}
function findParentCandidates(lines, filePath, config) {
  return parseFileEntries(lines, filePath, config).filter((e) => {
    if (e.hierarchy_level !== 0)
      return false;
    const raw = lines[e.item.line - 1] ?? "";
    if (!/^\s*[-*+]\s/.test(raw))
      return false;
    if (parseTaskLine(raw).checked)
      return false;
    const norms = e.item.tags.map(normalizeTag);
    if (norms.includes(config.normDone))
      return false;
    return e.item.subs.some((s) => !isDeletedItem(s) && !isArchivedItem(s)) || norms.some((t) => config.normProject.includes(t));
  });
}
function docPathFor(docName) {
  return `${sanitizeDocTitle(docName).replace(/\.md$/i, "")}.md`;
}
function findExistingDoc(app, docName) {
  const wantedPath = docPathFor(docName);
  const exact = app.vault.getAbstractFileByPath(wantedPath);
  if (exact instanceof import_obsidian.TFile)
    return exact;
  const wantedLower = wantedPath.toLowerCase();
  return app.vault.getMarkdownFiles().find((f) => f.path.toLowerCase() === wantedLower) ?? null;
}
async function addNewItem(app, columnTag, userText, dateStr, config, notesText = "", docName = "", defaultDocName = "", uncounted = false) {
  try {
    if (!userText?.trim())
      return false;
    let cardText = userText.trim();
    const docTitle = sanitizeDocTitle(docName.trim() || cardText);
    const wantedPath = docPathFor(docTitle);
    let projFile = findExistingDoc(app, docTitle);
    const wasNew = !projFile;
    if (!projFile) {
      await ensureParentFolder(app, wantedPath);
      projFile = await app.vault.create(wantedPath, "");
      new import_obsidian.Notice(`Created new note "${projFile.path}".`);
    }
    let newLine = `- [ ] ${cardText} ${columnTag}`;
    if (dateStr)
      newLine += ` ${dateStr}`;
    {
      const n = new Date();
      const skipStr = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
      if (config.normRecurrent && normalizeTag(columnTag) === config.normRecurrent && !hasValidTriggers(newLine, config.normRecurrent) && !extractSkipDate(newLine)) {
        newLine = setSkipDate(newLine, skipStr);
      }
      if (normalizeTag(columnTag) === config.normLater && !dateStr) {
        newLine = setSkipDate(newLine, skipStr);
      }
    }
    if (uncounted)
      newLine += " %% @uncounted %%";
    const isCustomTarget = docTitle.toLowerCase() !== sanitizeDocTitle(defaultDocName).toLowerCase();
    let chosen = null;
    if (!wasNew && isCustomTarget) {
      const before = (await app.vault.read(projFile)).split("\n");
      const candidates = findParentCandidates(before, projFile.path, config);
      if (candidates.length) {
        const choice = await showParentChoiceDialog(
          app,
          projFile.basename,
          parseTaskLine(newLine).text,
          candidates.map((e) => ({
            text: parseTaskLine(before[e.item.line - 1]).text,
            tag: e.item.tags.find((t) => matchesKanbanTag(t, config.normKanban)) ?? ""
          }))
        );
        if (choice === null)
          return false;
        if (choice !== "new")
          chosen = { line: candidates[choice].item.line, text: candidates[choice].item.text };
      }
    }
    const projLines = (await app.vault.read(projFile)).split("\n");
    let insertAt;
    let indent = "";
    let parentLabel = "";
    if (chosen) {
      const current = findParentCandidates(projLines, projFile.path, config);
      const parent = current.find((e) => e.item.line === chosen.line && e.item.text === chosen.text) ?? current.find((e) => e.item.text === chosen.text);
      if (!parent) {
        new import_obsidian.Notice(`The chosen parent card is no longer in ${projFile.path}; "${userText}" was not added.`);
        return false;
      }
      const parentRaw = projLines[parent.item.line - 1];
      indent = (parentRaw.match(/^(\s*)/) ?? ["", ""])[1] + "	";
      insertAt = maxSubLine(parent.item.subs) || parent.item.line;
      parentLabel = parseTaskLine(parentRaw).text;
    } else {
      insertAt = afterLeadingHeading(projLines, afterFrontMatter(projLines));
    }
    projLines.splice(insertAt, 0, indent + newLine, ...formatNoteLines(indent, notesText));
    await vaultModify(app, projFile, projLines.join("\n"));
    new import_obsidian.Notice(parentLabel ? `Added "${userText}" under "${parentLabel}" in ${projFile.path}.` : `Added "${userText}" to ${projFile.path}.`);
    return true;
  } catch (e) {
    console.error("addNewItem failed:", e);
    new import_obsidian.Notice(`Failed to add item: ${e.message}`);
    return false;
  }
}
async function addDueColumnExplanationCard(app, config) {
  if (!config.dueColumn)
    return false;
  const text = "This column only shows up while it has cards in it \u2014 it disappears automatically when it's empty, and reappears once the board moves a due-later or recurrent card into it.";
  const docName = computeDefaultDocName(config.newTaskInsert, config.dueColumn, config);
  return addNewItem(app, config.dueColumn, text, null, config, "", docName, docName);
}
async function moveCardToNewDoc(app, filePath, lineNum, plainTitle, targetTag, config) {
  const safeTitle = plainTitle.replace(/[\\/:*?"<>|#\[\]]/g, " ").replace(/\s+/g, " ").trim();
  const docPath = `${safeTitle}.md`;
  const { tFile, lines } = await readFileLines(app, filePath);
  const parsed = parseTaskLine(lines[lineNum - 1]);
  const wasLater = parsed.tags.some((t) => normalizeTag(t) === config.normLater);
  parsed.tags = parsed.tags.filter((t) => !config.normKanban.includes(normalizeTag(t)));
  parsed.tags.push(targetTag);
  if (wasLater)
    parsed.date = null;
  parsed.orderDigits = null;
  const newTaskLine = serializeTaskLine(parsed);
  let projFile = app.vault.getAbstractFileByPath(docPath);
  const isNew = !projFile;
  if (!projFile)
    projFile = await app.vault.create(docPath, "");
  const projLines = (await app.vault.read(projFile)).split("\n");
  projLines.splice(afterFrontMatter(projLines), 0, newTaskLine);
  await vaultModify(app, projFile, projLines.join("\n"));
  const nd = new Date();
  const movedDate = `${nd.getFullYear()}-${String(nd.getMonth() + 1).padStart(2, "0")}-${String(nd.getDate()).padStart(2, "0")}`;
  lines.splice(lineNum - 1, 1, `[[${safeTitle}]] (moved: ${movedDate})`);
  await writeFileLines(app, tFile, lines);
  new import_obsidian.Notice(isNew ? `Created "${safeTitle}.md" and moved task.` : `Moved task to existing "${safeTitle}.md".`);
}
var ARCHIVE_CALLOUT_HEADER = "> [!note]- Archived";
function findArchivedTitleLine(lines, calloutIdx, plainTitle, indent) {
  if (calloutIdx < 0 || !plainTitle)
    return -1;
  for (let i = calloutIdx + 1; i < lines.length; i++) {
    const l = lines[i];
    if (!l.startsWith("> "))
      continue;
    const parsed = parseTaskLine(l.slice(2));
    if (parsed.indent === indent && parsed.text.trim() === plainTitle)
      return i;
  }
  return -1;
}
async function archiveToSection(app, filePath, mainLineNum, subLines, config, _isTopLevel = true, tickMain = true, keepRecurring = true) {
  try {
    let archiveLine = function(idx, tickBox, underArchived = false) {
      if (idx < 0 || idx >= lines.length)
        return;
      const parsed = parseTaskLine(lines[idx]);
      const isMain = idx === mainLineNum - 1;
      const hadOwnKanbanTag = parsed.tags.some((t) => config.normKanban.includes(normalizeTag(t)));
      const isRecurringLine = !!config.normRecurrent && hasRecurrentAnnotation(lines[idx], config.normRecurrent);
      const keepOwnTag = !isMain && hadOwnKanbanTag && (hasRecurrentInBlock ? !isRecurringLine : parsed.checked !== true);
      if (!keepOwnTag) {
        parsed.tags = parsed.tags.filter((t) => !config.normKanban.includes(normalizeTag(t)));
        parsed.orderDigits = null;
      }
      const repeatSpec = extractRepeatSpec(lines[idx]);
      if (keepRecurring && config.normRecurrent && !underArchived && hasRecurrentAnnotation(lines[idx], config.normRecurrent) && (_isTopLevel || repeatSpec !== null || isMain && returnsToRecurrent)) {
        hasRecurrentInBlock = true;
        const completedOn = parsed.doneDate ? new Date(parsed.doneDate + "T00:00:00") : new Date();
        if (parsed.checked !== null)
          parsed.checked = false;
        if (_isTopLevel && isMain)
          parsed.tags.push(config.recurrentColumn);
        parsed.date = repeatSpec ? formatDateAnnotation(nextRepeatDate(completedOn, repeatSpec)) : null;
        parsed.createdDate = null;
        lines[idx] = serializeTaskLine(parsed);
      } else if (isMain && returnsToRecurrent) {
        hasRecurrentInBlock = true;
        resetSubLineForRecurrence(parsed, lines[idx], config);
        lines[idx] = serializeTaskLine(parsed);
      } else if (tickBox && parsed.checked !== null) {
        parsed.checked = true;
        lines[idx] = serializeTaskLine(parsed);
      } else {
        if (!tickBox && hasRecurrentInBlock && !underArchived) {
          resetSubLineForRecurrence(parsed, lines[idx], config);
        }
        lines[idx] = serializeTaskLine(parsed);
      }
    };
    const { tFile, lines } = await readFileLines(app, filePath);
    let hasRecurrentInBlock = false;
    const returnsToRecurrent = !_isTopLevel && keepRecurring && returnsUnderRecurringCard(
      lines[mainLineNum - 1] ?? "",
      entryAtLine(lines, filePath, config, mainLineNum)?.parentRef ?? null,
      config
    );
    const mainIdx = mainLineNum - 1;
    const endIdx = (maxSubLine(subLines) || mainLineNum) - 1;
    archiveLine(mainIdx, tickMain);
    const recurse = (subs, underArchived) => {
      for (const sub of subs) {
        const idx = sub.line - 1;
        const archived = underArchived || idx >= 0 && idx < lines.length && parseTaskLine(lines[idx]).tags.some(isArchivedTag);
        archiveLine(idx, false, archived);
        if (sub.subs?.length)
          recurse(sub.subs, archived);
      }
    };
    recurse(subLines, false);
    if (_isTopLevel && !hasRecurrentInBlock && tickMain && hasUnchecked(subLines)) {
      const mainParsed = parseTaskLine(lines[mainIdx]);
      const archivedNorm = normalizeTag(ARCHIVED_TAG);
      const doneIdx = mainParsed.tags.findIndex((t) => normalizeTag(t) === config.normDone);
      if (doneIdx >= 0)
        mainParsed.tags[doneIdx] = ARCHIVED_TAG;
      else if (!mainParsed.tags.some((t) => normalizeTag(t) === archivedNorm))
        mainParsed.tags.push(ARCHIVED_TAG);
      lines[mainIdx] = serializeTaskLine(mainParsed);
      const archiveSubtasks = (subs) => {
        for (const sub of subs ?? []) {
          const idx = sub.line - 1;
          if (idx < 0 || idx >= lines.length)
            continue;
          const parsed = parseTaskLine(lines[idx]);
          if (parsed.tags.some(isDeletedTag) || parsed.tags.some(isArchivedTag))
            continue;
          if (parsed.tags.some((t) => matchesKanbanTag(t, config.normKanban)))
            continue;
          if (parsed.checked !== null) {
            parsed.tags.push(ARCHIVED_TAG);
            lines[idx] = serializeTaskLine(parsed);
          }
          archiveSubtasks(sub.subs);
        }
      };
      archiveSubtasks(subLines);
    } else if (_isTopLevel && !hasRecurrentInBlock) {
      const mainParsedForMatch = parseTaskLine(lines[mainIdx]);
      const blockLines = lines.slice(mainIdx, endIdx + 1).map((l) => `> ${l}`);
      lines.splice(mainIdx, endIdx - mainIdx + 1);
      const calloutIdx = lines.findIndex((l) => l.trim() === ARCHIVE_CALLOUT_HEADER);
      const existingTitleIdx = calloutIdx >= 0 ? findArchivedTitleLine(lines, calloutIdx, mainParsedForMatch.text.trim(), mainParsedForMatch.indent) : -1;
      if (existingTitleIdx >= 0) {
        lines.splice(existingTitleIdx, 1, ...blockLines);
      } else if (calloutIdx >= 0) {
        lines.splice(calloutIdx + 1, 0, ...blockLines);
      } else {
        while (lines.length && lines[lines.length - 1].trim() === "")
          lines.pop();
        lines.push("", ARCHIVE_CALLOUT_HEADER, ...blockLines);
      }
    }
    await writeFileLines(app, tFile, lines);
    return true;
  } catch (e) {
    console.error("archiveToSection failed:", e);
    return false;
  }
}
async function deleteCardOrSubtask(app, filePath, lineNum, lastLine, config, isCard, hasSubtasks, subs, isPromoted, hasDependents = false) {
  const markDeleted = async () => {
    await markLineDeleted(app, filePath, lineNum, config);
    if (isCard) {
      await archiveToSection(app, filePath, lineNum, subs, config, !isPromoted, false, false);
    }
  };
  if (isCard && hasSubtasks || hasDependents) {
    await markDeleted();
    return true;
  }
  const choice = await showDeleteChoiceDialog(app);
  if (choice === "mark") {
    await markDeleted();
    return true;
  }
  if (choice === "remove") {
    await deleteLineRange(app, filePath, lineNum, lastLine);
    return true;
  }
  return false;
}
async function promoteSubToChild(app, filePath, subLineNum, parentTag, parentDigits, config, refresh) {
  try {
    const normParent = normalizeTag(parentTag);
    const targetPaths = await getTargetFilePaths(app, config);
    const allItems = await collectItems(app, targetPaths, config);
    const columns = groupByColumns(allItems, config);
    const parentCard = (columns[normParent]?.cards || []).find((c) => c.digits != null && c.digits === parentDigits);
    const prevSibling = parentCard ? { digits: parentCard.digits || "0", len: parentCard.len || magLen(parentCard.digits || "0") } : { digits: parentDigits || "0", len: magLen(parentDigits || "0") };
    const higher = (columns[normParent]?.cards || []).filter((c) => c.digits != null && compareDigits(c.digits, parentDigits) > 0).sort((a, b) => compareDigits(a.digits, b.digits));
    const newCalc = calcMidDigits(prevSibling, higher.length ? higher[0] : null);
    const expandOnPromote = ![config.normDone, config.normLater].includes(normParent);
    const { tFile, lines } = await readFileLines(app, filePath);
    if (subLineNum < 1 || subLineNum > lines.length)
      return false;
    const parsed = parseTaskLine(lines[subLineNum - 1]);
    const finish = async (triggerAnnotation) => {
      if (!parsed.tags.some((t) => normalizeTag(t) === normParent)) {
        parsed.tags.push(parentTag);
      }
      if (normParent === config.normRecurrent) {
        applyRecurrentTrigger(parsed, config.normRecurrent, triggerAnnotation);
        if (parsed.checked === true)
          parsed.checked = false;
      }
      if (parentCard && !parsed.date) {
        const dm = parentCard.item.text.match(/@\d{4}-\d{2}-\d{2}/);
        if (dm)
          parsed.date = dm[0];
      }
      parsed.orderDigits = newCalc.digits;
      lines[subLineNum - 1] = serializeTaskLine(parsed);
      if (normParent === config.normRecurrent) {
        resetSubtreeForRecurrence(lines, entryAtLine(lines, filePath, config, subLineNum)?.item.subs ?? [], config);
      }
      await writeFileLines(app, tFile, lines);
      if (expandOnPromote)
        pendingForceExpand.add(forceExpandKey(filePath, subLineNum));
      new import_obsidian.Notice(`Tagged subtask with ${parentTag.replace(/^#/, "").toUpperCase()}.`);
    };
    if (normParent === config.normRecurrent && !(hasRecurrentAnnotation(parsed.text, config.normRecurrent) && hasValidTriggers(parsed.text, config.normRecurrent))) {
      showRecurrentTriggerDialog(app, async (trigger) => {
        await finish(trigger);
        refresh();
      }, extractTriggerAnnotations(parsed.text, config.normRecurrent), extractRepeatSpec(parsed.text));
      return true;
    }
    await finish(null);
    refresh();
    return true;
  } catch (e) {
    console.error("promoteSubToChild failed:", e);
    return false;
  }
}
async function getTargetFilePaths(app, config) {
  if (config.allVaultNotes) {
    return app.vault.getMarkdownFiles().map((f) => f.path);
  }
  async function getDescendants(start, visited = /* @__PURE__ */ new Set()) {
    if (visited.has(start))
      return [];
    visited.add(start);
    const cache = app.metadataCache.getCache(start);
    const links = cache?.links || [];
    const children = await Promise.all(
      links.map(async (l) => {
        const resolved = app.metadataCache.getFirstLinkpathDest(l.link, start);
        return resolved ? getDescendants(resolved.path, visited) : [];
      })
    );
    return [start, ...children.flat()];
  }
  const allFiles = app.vault.getMarkdownFiles();
  const allPaths = [];
  for (const name of config.parentPages) {
    const file = allFiles.find(
      (f) => f.basename === name || f.path.endsWith(`${name}.md`)
    );
    if (file)
      allPaths.push(...await getDescendants(file.path));
  }
  return [...new Set(allPaths)];
}
function setLevels(node, level = 0) {
  node.hierarchy_level = level;
  node.subs?.forEach((s) => setLevels(s, level + 1));
}
var INDENT_TAB_WIDTH = 4;
function indentColumns(ws) {
  let col = 0;
  for (const ch of ws) {
    col += ch === "	" ? INDENT_TAB_WIDTH - col % INDENT_TAB_WIDTH : 1;
  }
  return col;
}
function normalizeIndentWhitespace(ws) {
  if (!ws.includes(" "))
    return null;
  const tabs = Math.ceil(indentColumns(ws) / INDENT_TAB_WIDTH);
  return "	".repeat(tabs);
}
function collectSubLineNumbers(subs, out) {
  for (const s of subs ?? []) {
    out.add(s.line);
    collectSubLineNumbers(s.subs, out);
  }
}
function normalizeKanbanIndentation(lines, fileItems) {
  const kanbanLines = /* @__PURE__ */ new Set();
  for (const e of fileItems) {
    kanbanLines.add(e.item.line);
    collectSubLineNumbers(e.item.subs, kanbanLines);
  }
  let changed = false;
  const newLines = lines.slice();
  for (const lineNum of kanbanLines) {
    const raw = newLines[lineNum - 1];
    if (typeof raw !== "string")
      continue;
    const ws = (raw.match(/^(\s*)/) || [""])[0];
    const normalized = normalizeIndentWhitespace(ws);
    if (normalized !== null) {
      newLines[lineNum - 1] = normalized + raw.slice(ws.length);
      changed = true;
    }
  }
  return changed ? newLines : null;
}
function nearestTaggedAncestor(stack, config) {
  for (let i = stack.length - 1; i >= 0; i--) {
    if (stack[i].item.tags.some((t) => matchesKanbanTag(t, config.normKanban)))
      return stack[i];
  }
  return null;
}
function parseFileEntries(lines, filePath, config, isEntry = (e) => e.item.tags.some((t) => matchesKanbanTag(t, config.normKanban))) {
  const fileItems = [];
  const LIST_RE = /^(\s*)(?:[-*+]|\d+[\.\)]|-\s*\[\s*\])\s+/;
  const CODE_RE = /^[\s]*```/;
  const EMBED_RE = /^[\s]*!\[\[/;
  const LINK_RE = /^[\s]*\[\[/;
  let start = 0;
  if (lines[0]?.trim() === "---") {
    for (let i = 1; i < lines.length; i++) {
      if (lines[i]?.trim() === "---") {
        start = i + 1;
        break;
      }
    }
  }
  const body = lines.slice(start);
  let inCode = false;
  const stack = [];
  for (let i = 0; i < body.length; i++) {
    const line = body[i];
    if (typeof line !== "string")
      continue;
    const trim = line.trim();
    if (!trim || trim.toLowerCase().includes("#exclude"))
      continue;
    if (CODE_RE.test(line)) {
      inCode = !inCode;
      continue;
    }
    if (inCode || EMBED_RE.test(line) || LINK_RE.test(line))
      continue;
    const col = indentColumns((line.match(/^(\s*)/) || [""])[0]);
    const hMatch = line.match(/^\s*(#{1,6})\s+(.+)$/);
    if (hMatch) {
      const tags = extractTags(hMatch[2]);
      while (stack.length && stack[stack.length - 1].col >= col) {
        const p = stack.pop();
        if (isEntry(p))
          fileItems.push(p);
      }
      if (tags.some((t) => matchesKanbanTag(t, config.normKanban))) {
        const parsed2 = parseOrderComment(hMatch[2]);
        stack.push({
          item: { text: hMatch[2].trim(), tags, line: i + 1 + start, subs: [] },
          source: { path: filePath },
          filePath,
          digits: parsed2?.digits ?? null,
          len: parsed2?.len ?? null,
          isPromoted: stack.length > 0,
          indent: stack.length ? col : 0,
          col,
          hierarchy_level: stack.length,
          inheritedColor: stack.length ? extractCardColor(stack[stack.length - 1].item.text) || stack[stack.length - 1].inheritedColor || null : null,
          parentRef: nearestTaggedAncestor(stack, config)
        });
      }
      continue;
    }
    if (!LIST_RE.test(line))
      continue;
    const ownTags = extractTags(line);
    const parsed = parseOrderComment(trim);
    while (stack.length && stack[stack.length - 1].col >= col) {
      const p = stack.pop();
      if (isEntry(p))
        fileItems.push(p);
    }
    const entry = {
      item: { text: trim, tags: ownTags, line: i + 1 + start, subs: [] },
      source: { path: filePath },
      filePath,
      digits: parsed?.digits ?? null,
      len: parsed?.len ?? null,
      isPromoted: stack.length > 0 && ownTags.some(
        (t) => matchesKanbanTag(t, config.normKanban)
      ),
      // 0 when this line has no parent on the stack (i.e. it's not really
      // anyone's child) — matches isPromoted rather than echoing the source
      // line's raw indentation regardless of whether it actually nested.
      indent: stack.length ? col : 0,
      col,
      hierarchy_level: stack.length,
      // Nearest ancestor's own (or itself-inherited) color — used as this
      // item's card color only when it has no "%% @color %%" of its own,
      // and only once this item is itself rendered as a card (a promoted
      // sub-task getting its own top-level card). Nested/unpromoted display
      // (renderSub) never uses this — see createCardHTML.
      inheritedColor: stack.length ? extractCardColor(stack[stack.length - 1].item.text) || stack[stack.length - 1].inheritedColor || null : null,
      // The nearest ancestor that itself gets its own card — used to show a
      // "belongs to <parent>" link on this card's badge row (createCardHTML)
      // instead of "from: <file>" when this item is a promoted sub-task.
      parentRef: nearestTaggedAncestor(stack, config)
    };
    if (stack.length) {
      stack[stack.length - 1].item.subs.push(entry.item);
    }
    stack.push(entry);
  }
  while (stack.length) {
    const e = stack.pop();
    if (isEntry(e))
      fileItems.push(e);
  }
  return fileItems.map((e) => {
    setLevels(e.item);
    return {
      ...e,
      multiTag: e.item.tags.map(normalizeTag).filter((t) => config.normKanban.includes(t)).length > 1
    };
  });
}
var cachedKanbanSignature = null;
async function getCachedFileEntries(app, filePath, config) {
  const signature = config.normKanban.join(",");
  if (signature !== cachedKanbanSignature) {
    fileEntryCache.clear();
    globalEpoch++;
    cachedKanbanSignature = signature;
  }
  const tFile = app.vault.getAbstractFileByPath(filePath);
  if (!tFile)
    return [];
  const cached = fileEntryCache.get(filePath);
  if (cached && cached.mtime === tFile.stat.mtime)
    return cached.entries;
  const gen = getGeneration(filePath);
  const mtimeBefore = tFile.stat.mtime;
  const lines = await getCachedFileLines(app, filePath);
  const entries = parseFileEntries(lines, filePath, config);
  const normalizedLines = normalizeKanbanIndentation(lines, entries);
  if (normalizedLines) {
    await writeFileLines(app, tFile, normalizedLines);
    invalidateCachedFile(filePath);
    return parseFileEntries(normalizedLines, filePath, config);
  }
  if (getGeneration(filePath) === gen) {
    fileEntryCache.set(filePath, { mtime: mtimeBefore, entries });
  }
  return entries;
}
async function collectItems(app, targetFilePaths, config) {
  const allItems = [];
  let discoveryIdx = 0;
  for (const filePath of targetFilePaths) {
    const fileItems = await getCachedFileEntries(app, filePath, config);
    for (const e of fileItems) {
      const key = forceExpandKey(filePath, e.item.line);
      const state = pendingForceExpand.has(key) || currentlyExpandedKey === key ? "expanded" : "collapsed";
      allItems.push({ ...e, state, discoveryIndex: discoveryIdx++ });
    }
  }
  return allItems;
}
async function collectArchivedItems(app, targetFilePaths, config) {
  const archivedNorm = normalizeTag(ARCHIVED_TAG);
  const result = [];
  for (const filePath of targetFilePaths) {
    const lines = await getCachedFileLines(app, filePath);
    const calloutIdx = lines.findIndex((l) => l.trim() === ARCHIVE_CALLOUT_HEADER);
    const hasArchivedTag = lines.some((l) => extractTags(l).some((t) => normalizeTag(t) === archivedNorm));
    if (calloutIdx < 0 && !hasArchivedTag)
      continue;
    const calloutLines = /* @__PURE__ */ new Set();
    const view = lines.slice();
    if (calloutIdx >= 0) {
      view[calloutIdx] = "";
      for (let i = calloutIdx + 1; i < lines.length && /^\s*>/.test(lines[i]); i++) {
        view[i] = lines[i].replace(/^\s*>\s?/, "");
        calloutLines.add(i + 1);
      }
    }
    const isArchivedRoot = (e) => e.hierarchy_level === 0 && !e.item.tags.some((t) => matchesKanbanTag(t, config.normKanban)) && (calloutLines.has(e.item.line) || e.item.tags.some((t) => normalizeTag(t) === archivedNorm));
    for (const e of parseFileEntries(view, filePath, config, isArchivedRoot)) {
      result.push({ ...e, archived: true, inCallout: calloutLines.has(e.item.line), state: "collapsed" });
    }
  }
  return result;
}
function groupByColumns(items, config) {
  const columns = Object.fromEntries(
    config.kanban.map((tag) => [
      normalizeTag(tag),
      { rawTag: tag, cards: [] }
    ])
  );
  for (const item of items) {
    const norms = item.item.tags.map(normalizeTag).filter((t) => config.normKanban.includes(t));
    for (const norm of norms) {
      columns[norm].cards.push({ ...item });
    }
  }
  Object.values(columns).forEach((col) => col.cards.sort(compareCardsByDigits));
  return columns;
}
async function assignInitialOrders(app, columns, _config) {
  const multiKeys = /* @__PURE__ */ new Set();
  for (const col of Object.values(columns)) {
    for (const card of col.cards) {
      if (card.multiTag)
        multiKeys.add(`${card.filePath}:${card.item.line}`);
    }
  }
  for (const key of multiKeys) {
    const [fp, ln] = key.split(":");
    const lineNum = parseInt(ln, 10);
    const { lines } = await readFileLines(app, fp);
    const existing = parseOrderComment(lines[lineNum - 1] || "");
    if (!existing || existing.digits !== "0") {
      await updateFileOrderComment(app, fp, lineNum, "0");
      console.warn("Multi-tag card set to 0.0; adjust manually if needed.");
    }
    for (const col of Object.values(columns)) {
      col.cards = col.cards.map(
        (c) => `${c.filePath}:${c.item.line}` === key ? { ...c, digits: "0" } : c
      );
    }
  }
  for (const col of Object.values(columns)) {
    const ordered = col.cards.filter(
      (c) => c.digits != null && !c.multiTag
    );
    const unordered = col.cards.filter((c) => c.digits == null && !c.multiTag).sort((a, b) => a.discoveryIndex - b.discoveryIndex);
    if (!unordered.length)
      continue;
    const anchor = ordered.length ? { digits: ordered[0].digits, len: ordered[0].len || magLen(ordered[0].digits) } : { digits: "9", len: 1 };
    const slots = new Array(unordered.length);
    let bound = anchor;
    for (let i = unordered.length - 1; i >= 0; i--) {
      bound = calcMidDigits(null, bound);
      slots[i] = bound;
    }
    for (let i = 0; i < unordered.length; i++) {
      const { digits, len } = slots[i];
      await updateFileOrderComment(
        app,
        unordered[i].filePath,
        unordered[i].item.line,
        digits
      );
      Object.assign(unordered[i], { digits, len });
    }
    col.cards.sort(compareCardsByDigits);
  }
}
var _dialogDoc = document;
function makeOverlay(id, app) {
  const doc = _dialogDoc;
  doc.getElementById(id)?.remove();
  const overlay = doc.createElement("div");
  overlay.id = id;
  overlay.classList.add("kb-overlay");
  overlay.style.cssText = "position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,.5);z-index:10000;display:flex;align-items:center;justify-content:center;";
  doc.body.appendChild(overlay);
  const dialog = doc.createElement("div");
  dialog.style.cssText = "background:var(--background-primary);color:var(--kb-dialog-text,var(--text-normal));padding:20px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,.15);min-width:300px;max-width:400px;max-height:90vh;overflow-y:auto;text-align:center;";
  overlay.appendChild(dialog);
  const scope = new import_obsidian.Scope();
  let onEscape = () => close();
  scope.register([], "Escape", () => {
    onEscape();
    return false;
  });
  app.keymap.pushScope(scope);
  const close = () => {
    app.keymap.popScope(scope);
    overlay.remove();
  };
  return {
    overlay,
    dialog,
    close,
    setEscapeHandler: (fn) => {
      onEscape = fn;
    }
  };
}
function withNewlineOnModEnter(app, input, autoResize, onEscape) {
  const scope = new import_obsidian.Scope();
  scope.register(["Mod"], "Enter", () => {
    const value = input.value;
    const start = input.selectionStart ?? value.length;
    const end = input.selectionEnd ?? value.length;
    input.value = value.slice(0, start) + "\n" + value.slice(end);
    const pos = start + 1;
    input.setSelectionRange(pos, pos);
    autoResize();
    return false;
  });
  if (onEscape) {
    scope.register([], "Escape", () => {
      onEscape();
      return false;
    });
  }
  app.keymap.pushScope(scope);
  return () => app.keymap.popScope(scope);
}
function inputStyle() {
  return "width:100%;padding:8px;margin-bottom:10px;border:1px solid var(--background-modifier-border);border-radius:4px;box-sizing:border-box;background:var(--background-secondary);color:var(--text-normal);";
}
function dateInputStyle() {
  return "width:auto;max-width:160px;padding:8px;margin:0 auto 10px;display:block;border:1px solid var(--background-modifier-border);border-radius:4px;box-sizing:border-box;background:var(--background-secondary);color:var(--text-normal);";
}
function textareaStyle() {
  return inputStyle() + "min-height:70px;resize:vertical;font-family:inherit;white-space:pre-wrap;overflow-wrap:break-word;";
}
var CHECKLIST_MARK = "\u2610";
var CHECKLIST_PREFIX = CHECKLIST_MARK + " ";
function formatNoteLines(cardIndent, notesText) {
  if (!notesText || !notesText.trim())
    return [];
  const expanded = notesText.replace(/☐[ \t]*/g, "- [ ] ");
  const rawLines = expanded.replace(/\r\n/g, "\n").split("\n");
  while (rawLines.length && rawLines[0].trim() === "")
    rawLines.shift();
  while (rawLines.length && rawLines[rawLines.length - 1].trim() === "")
    rawLines.pop();
  if (!rawLines.length)
    return [];
  let minIndent = Infinity;
  for (const line of rawLines) {
    if (line.trim() === "")
      continue;
    minIndent = Math.min(minIndent, (line.match(/^(\s*)/) || [""])[0].length);
  }
  if (!isFinite(minIndent))
    minIndent = 0;
  const stack = [];
  return rawLines.map((line) => {
    if (line.trim() === "")
      return "";
    const stripped = line.slice(minIndent);
    const rawIndentLen = (stripped.match(/^(\s*)/) || [""])[0].length;
    const content = stripped.slice(rawIndentLen);
    while (stack.length && stack[stack.length - 1] >= rawIndentLen)
      stack.pop();
    stack.push(rawIndentLen);
    const level = stack.length;
    const bulleted = /^-\s/.test(content) ? content : `- ${content}`;
    return `${cardIndent}${"	".repeat(level)}${bulleted}`;
  });
}
function appendToFirstLine(text, suffix) {
  const idx = text.indexOf("\n");
  if (idx === -1)
    return `${text} ${suffix}`;
  return `${text.slice(0, idx)} ${suffix}${text.slice(idx)}`;
}
function checklistButtonHtml(id, title) {
  const style = "padding:3px 10px;border-radius:12px;border:1px solid var(--background-modifier-border);background:none;cursor:pointer;font-size:1em;line-height:1;display:inline-flex;align-items:center;gap:6px;color:inherit;margin-bottom:10px;";
  return `<button type="button" id="${id}" title="${title}" style="${style}">Insert &#9744;</button>`;
}
function uncountedCheckboxHtml(id, label, checked) {
  const style = "display:flex;align-items:center;gap:6px;font-size:.9em;color:var(--text-muted);margin-bottom:10px;cursor:pointer;";
  return `<label style="${style}"><input type="checkbox" id="${id}"${checked ? " checked" : ""}> ${label}</label>`;
}
function docBrowseBtnStyle() {
  return "padding:0 10px;border:1px solid var(--background-modifier-border);border-radius:4px;background:var(--background-secondary);color:var(--text-normal);cursor:pointer;font-size:1em;line-height:1;";
}
function docNameFieldHtml() {
  return `<div style="text-align:left;margin-bottom:12px;">
    <label style="display:block;margin-bottom:4px;color:var(--text-muted);font-size:.85em;">Insert into document</label>
    <div style="display:flex;gap:6px;">
      <input id="k-doc-name" type="text" style="${inputStyle()}margin-bottom:0;flex:1;">
      <button type="button" id="k-doc-browse" title="Browse notes" style="${docBrowseBtnStyle()}">&#9662;</button>
      <button type="button" id="k-doc-new" style="${docBrowseBtnStyle()}white-space:nowrap;">+ New</button>
    </div>
    <div id="k-doc-spacer" style="height:0;"></div>
  </div>`;
}
function insertChecklistPrefix(textarea) {
  const value = textarea.value;
  const pos = textarea.selectionStart ?? value.length;
  const lineStart = value.lastIndexOf("\n", pos - 1) + 1;
  const lineEnd = (() => {
    const i = value.indexOf("\n", lineStart);
    return i === -1 ? value.length : i;
  })();
  const leadingWs = (value.slice(lineStart, lineEnd).match(/^[ \t]*/) || [""])[0];
  const insertPos = lineStart + leadingWs.length;
  const prefix = CHECKLIST_PREFIX;
  textarea.value = value.slice(0, insertPos) + prefix + value.slice(insertPos);
  const newPos = Math.max(pos, insertPos) + prefix.length;
  textarea.focus();
  textarea.setSelectionRange(newPos, newPos);
}
function listContinuation(line) {
  const m = line.match(/^([ \t]*)(?:☐[ \t]*|-[ \t]+\[[ xX]\](?:[ \t]+|$)|-[ \t]+)/);
  if (!m)
    return null;
  const marker = m[0].slice(m[1].length);
  const next = marker.startsWith(CHECKLIST_MARK) ? CHECKLIST_PREFIX : marker.includes("[") ? "- [ ] " : "- ";
  return { prefixLen: m[0].length, next: m[1] + next };
}
function insertTextUndoable(textarea, text) {
  textarea.focus();
  if (!textarea.ownerDocument.execCommand("insertText", false, text)) {
    textarea.setRangeText(text, textarea.selectionStart, textarea.selectionEnd, "end");
  }
}
function wireSubtaskTextarea(textarea, details) {
  textarea.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || e.isComposing)
      return;
    const value = textarea.value;
    const start = textarea.selectionStart ?? value.length;
    const lineStart = start === 0 ? 0 : value.lastIndexOf("\n", start - 1) + 1;
    const lineEndIdx = value.indexOf("\n", lineStart);
    const line = value.slice(lineStart, lineEndIdx === -1 ? value.length : lineEndIdx);
    const cont = listContinuation(line);
    if (!cont || start < lineStart + cont.prefixLen)
      return;
    e.preventDefault();
    insertTextUndoable(textarea, "\n" + cont.next);
  });
  const caretToEnd = () => {
    const end = textarea.value.length;
    textarea.setSelectionRange(end, end);
  };
  details.addEventListener("toggle", () => {
    if (!details.open)
      return;
    textarea.focus();
    caretToEnd();
  });
  textarea.addEventListener("focus", () => {
    if (textarea.value === CHECKLIST_PREFIX && textarea.selectionStart < CHECKLIST_PREFIX.length)
      caretToEnd();
  });
}
var EMPTY_MARKER_LINE = /^[ \t]*(?:☐|-(?:[ \t]+\[[ xX]\])?)[ \t]*$/;
function dropEmptyMarkerLines(text) {
  return text.replace(/\r\n/g, "\n").split("\n").filter((l) => !EMPTY_MARKER_LINE.test(l)).join("\n");
}
function buttonHtml(label, accent) {
  const bg = accent ? "var(--kb-dialog-text, var(--text-normal))" : "var(--background-modifier-border)";
  const color = accent ? "#fff" : "var(--text-normal)";
  return `<button style="padding:8px 16px;background:${bg};color:${color};border:none;border-radius:4px;cursor:pointer;">${label}</button>`;
}
function stackedButtonStyle(accent) {
  const bg = accent ? "var(--kb-dialog-text, var(--text-normal))" : "var(--background-modifier-border)";
  const color = accent ? "#fff" : "var(--text-normal)";
  return `display:block;width:100%;height:auto;padding:8px 12px;text-align:left;white-space:normal;line-height:1.35;background:${bg};color:${color};border:none;border-radius:4px;cursor:pointer;`;
}
function afterFrontMatter(lines) {
  if (lines[0]?.trim() === "---") {
    for (let i = 1; i < lines.length; i++) {
      if (lines[i]?.trim() === "---")
        return i + 1;
    }
  }
  return 0;
}
function sanitizeDocTitle(text) {
  return text.replace(/\s*%%[\s\S]*?%%\s*/g, " ").replace(/@\S+/g, "").replace(/[\\:*?"<>|#\[\]]/g, " ").replace(/\s+/g, " ").trim();
}
function afterLeadingHeading(lines, insertAt) {
  return lines[insertAt]?.match(/^#\s/) ? insertAt + 1 : insertAt;
}
function showConfirmDialog(app, message) {
  return new Promise((resolve) => {
    const { dialog, close, setEscapeHandler } = makeOverlay("kanban-confirm-dialog", app);
    dialog.innerHTML = `
      <p style="margin:0 0 16px;font-size:.95em;">${message}</p>
      <div style="display:flex;gap:10px;justify-content:center;">${buttonHtml("Yes", true)}${buttonHtml("No", false)}</div>`;
    const [yesBtn, noBtn] = dialog.querySelectorAll("button");
    yesBtn.onclick = () => {
      close();
      resolve(true);
    };
    noBtn.onclick = () => {
      close();
      resolve(false);
    };
    setEscapeHandler(() => {
      close();
      resolve(false);
    });
  });
}
function showDeleteChoiceDialog(app) {
  return new Promise((resolve) => {
    const { dialog, close, setEscapeHandler } = makeOverlay("kanban-delete-choice-dialog", app);
    dialog.innerHTML = `
      <p style="margin:0 0 16px;font-size:.95em;">Delete this task?</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">${buttonHtml("Mark as deleted", true)}${buttonHtml("Delete permanently", false)}${buttonHtml("Cancel", false)}</div>`;
    const [markBtn, removeBtn, cancelBtn] = dialog.querySelectorAll("button");
    markBtn.onclick = () => {
      close();
      resolve("mark");
    };
    removeBtn.onclick = () => {
      close();
      resolve("remove");
    };
    cancelBtn.onclick = () => {
      close();
      resolve(null);
    };
    setEscapeHandler(() => {
      close();
      resolve(null);
    });
  });
}
function showParentChoiceDialog(app, docLabel, taskText, candidates) {
  return new Promise((resolve) => {
    const { dialog, close, setEscapeHandler } = makeOverlay("kanban-parent-choice-dialog", app);
    const doc = dialog.ownerDocument;
    const finish = (v) => {
      close();
      resolve(v);
    };
    const heading = doc.createElement("h3");
    heading.style.cssText = "margin:0 0 12px;font-size:1.1em;";
    heading.textContent = `Add "${taskText}" to ${docLabel}`;
    dialog.appendChild(heading);
    const stack = doc.createElement("div");
    stack.style.cssText = "display:flex;flex-direction:column;gap:8px;text-align:left;";
    dialog.appendChild(stack);
    const label = doc.createElement("div");
    label.style.cssText = "color:var(--text-muted);font-size:.85em;";
    label.textContent = "Add it as a subtask of:";
    stack.appendChild(label);
    candidates.forEach((c, i) => {
      const btn = doc.createElement("button");
      btn.type = "button";
      btn.style.cssText = stackedButtonStyle(false);
      btn.textContent = c.text || "(untitled card)";
      if (c.tag) {
        const tagEl = doc.createElement("span");
        tagEl.style.cssText = "color:var(--text-muted);font-size:.85em;margin-left:6px;";
        tagEl.textContent = c.tag;
        btn.appendChild(tagEl);
      }
      btn.onclick = () => finish(i);
      stack.appendChild(btn);
    });
    const keepBtn = doc.createElement("button");
    keepBtn.type = "button";
    keepBtn.style.cssText = stackedButtonStyle(true) + "margin-top:6px;";
    keepBtn.textContent = "Keep as a top-level card";
    keepBtn.onclick = () => finish("new");
    stack.appendChild(keepBtn);
    const actions = doc.createElement("div");
    actions.style.cssText = "margin-top:14px;display:flex;justify-content:center;";
    actions.innerHTML = buttonHtml("Cancel", false);
    actions.querySelector("button").onclick = () => finish(null);
    dialog.appendChild(actions);
    setEscapeHandler(() => finish(null));
    keepBtn.focus();
  });
}
var DocSuggest = class extends import_obsidian.AbstractInputSuggest {
  constructor(app, inputEl) {
    super(app, inputEl);
    this.inputEl = inputEl;
    // Fires whenever `enabled` changes, from any code path (wireDocNameField's
    // reveal/Escape/Enter handling, or selectSuggestion below) — lets the
    // dialog reserve/collapse layout space for the popover in lockstep with it
    // actually opening or closing, rather than guessing at its real height.
    this.onEnabledChange = null;
    this._enabled = false;
    this.matches = /* @__PURE__ */ new Map();
    this.limit = 7;
  }
  // Suppresses Obsidian's automatic open-on-focus behavior; the popover only
  // actually renders once something explicitly flips this (typing, arrow
  // keys, Tab, or the browse button — see wireDocNameField) and calls open().
  get enabled() {
    return this._enabled;
  }
  set enabled(v) {
    this._enabled = v;
    this.onEnabledChange?.(v);
  }
  open() {
    if (this.enabled)
      super.open();
  }
  getSuggestions(query) {
    this.matches.clear();
    if (!query.trim())
      return this.app.vault.getMarkdownFiles().slice(0, this.limit || 100);
    const search = (0, import_obsidian.prepareFuzzySearch)(query);
    const scored = [];
    for (const file of this.app.vault.getMarkdownFiles()) {
      const result = search(file.path);
      if (result) {
        this.matches.set(file, result);
        scored.push({ file, score: result.score });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.map((s) => s.file);
  }
  renderSuggestion(file, el) {
    el.createDiv({ text: file.basename });
    const match = this.matches.get(file);
    if (file.parent && !file.parent.isRoot()) {
      const pathEl = el.createDiv();
      pathEl.style.cssText = "font-size:.8em;color:var(--text-muted);";
      if (match)
        (0, import_obsidian.renderResults)(pathEl, file.path, match);
      else
        pathEl.setText(file.parent.path);
    }
  }
  selectSuggestion(file) {
    this.setValue(file.parent && !file.parent.isRoot() ? file.path.replace(/\.md$/, "") : file.basename);
    this.enabled = false;
    this.close();
    this.inputEl.dispatchEvent(new Event("input"));
  }
};
function wireDocNameField(app, dialog, defaultDocName, onEnter, close, setEscapeHandler) {
  const docNameInput = dialog.querySelector("#k-doc-name");
  const browseBtn = dialog.querySelector("#k-doc-browse");
  const newBtn = dialog.querySelector("#k-doc-new");
  const spacer = dialog.querySelector("#k-doc-spacer");
  const docSuggest = new DocSuggest(app, docNameInput);
  docNameInput.value = defaultDocName;
  const updateNewBtn = () => {
    const name = docNameInput.value.trim();
    const blank = !sanitizeDocTitle(name);
    const exists = !blank && !!findExistingDoc(app, name);
    newBtn.disabled = blank || exists;
    newBtn.style.opacity = newBtn.disabled ? ".4" : "";
    newBtn.style.cursor = newBtn.disabled ? "default" : "pointer";
    newBtn.title = blank ? "Type a document name" : exists ? "A note with this name already exists" : "Create a new note with this name and add the card to it";
  };
  updateNewBtn();
  newBtn.addEventListener("click", () => {
    if (newBtn.disabled)
      return;
    docSuggest.enabled = false;
    docSuggest.close();
    onEnter();
  });
  docSuggest.onEnabledChange = (open) => {
    spacer.style.height = open ? "300px" : "0";
  };
  let navigated = false;
  let forwardingEnter = false;
  const reveal = () => {
    docSuggest.enabled = true;
    docSuggest.open();
  };
  let firstFocus = true;
  docNameInput.addEventListener("focus", () => {
    if (firstFocus) {
      firstFocus = false;
      docNameInput.select();
    }
  });
  browseBtn.addEventListener("click", () => {
    docNameInput.focus();
    reveal();
  });
  docNameInput.addEventListener("blur", () => {
    docSuggest.enabled = false;
  });
  docNameInput.addEventListener("input", (e) => {
    navigated = false;
    updateNewBtn();
    if (!e.isTrusted)
      return;
    if (docNameInput.value.trim()) {
      reveal();
    } else {
      docSuggest.enabled = false;
      docSuggest.close();
    }
  });
  docNameInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      navigated = true;
      reveal();
    } else if (e.key === "Tab") {
      e.preventDefault();
      if (!docSuggest.enabled) {
        reveal();
      } else {
        forwardingEnter = true;
        docNameInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
        forwardingEnter = false;
      }
    } else if (e.key === "Enter" && !navigated && !forwardingEnter) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      docSuggest.enabled = false;
      docSuggest.close();
      onEnter();
    }
  }, true);
  setEscapeHandler(() => {
    if (docSuggest.enabled) {
      docSuggest.enabled = false;
      docSuggest.close();
    } else {
      close();
    }
  });
  return () => docNameInput.value.trim();
}
function showInputDialog(title, app, defaultDocName, onSubmit) {
  const { dialog, close, setEscapeHandler } = makeOverlay("kanban-input-dialog", app);
  dialog.innerHTML = `<h3 style="margin:0 0 10px;font-size:1.1em;">${title}</h3>
    <input id="k-text" type="text" placeholder="Enter new item text..." style="${inputStyle()}" autofocus>
    <details id="k-notes-details" style="text-align:left;margin-bottom:10px;">
      <summary style="cursor:pointer;color:var(--text-muted);">Add subtasks</summary>
      <textarea id="k-notes" placeholder="Subtasks..." style="${textareaStyle()}margin-top:10px;">${CHECKLIST_PREFIX}</textarea>
      <div style="text-align:left;">${checklistButtonHtml("k-notes-checklist", "Insert checklist item")}</div>
    </details>
    <div style="text-align:left;">${uncountedCheckboxHtml("k-uncounted", "Don't count this card in statistics", false)}</div>
    ${docNameFieldHtml()}
    <div id="k-actions" style="display:flex;gap:10px;justify-content:center;">${buttonHtml("Add", true)}${buttonHtml("Cancel", false)}</div>`;
  const [addBtn, cancelBtn] = dialog.querySelectorAll("#k-actions button");
  const input = dialog.querySelector("#k-text");
  const notesInput = dialog.querySelector("#k-notes");
  const checklistBtn = dialog.querySelector("#k-notes-checklist");
  const uncountedInput = dialog.querySelector("#k-uncounted");
  let submit;
  const getDocName = wireDocNameField(app, dialog, defaultDocName, () => submit(), close, setEscapeHandler);
  submit = () => {
    const v = input.value.trim();
    const notes = dropEmptyMarkerLines(notesInput.value);
    const docName = getDocName();
    const uncounted = uncountedInput.checked;
    close();
    if (v)
      onSubmit(v, notes, docName, uncounted);
  };
  addBtn.onclick = submit;
  cancelBtn.onclick = close;
  checklistBtn.onclick = () => insertChecklistPrefix(notesInput);
  wireSubtaskTextarea(notesInput, dialog.querySelector("#k-notes-details"));
  input.onkeydown = (e) => {
    if (e.key === "Enter")
      submit();
  };
  input.focus();
}
function showDateDialog(title, defaultDate, app, onSubmit, opts = {}) {
  const { withText, defaultDocName } = opts;
  const isTablet = import_obsidian.Platform.isTablet;
  const { dialog, close, setEscapeHandler } = makeOverlay(withText ? "kanban-later-add-dialog" : "kanban-date-dialog", app);
  const presetBtnStyle = (active) => `padding:4px 10px;border:none;border-radius:12px;cursor:pointer;font-size:.75em;` + (active ? `background:var(--kb-dialog-text, var(--text-normal));color:#fff;` : `background:var(--background-modifier-border);color:var(--text-normal);`);
  let selectedPreset = DATE_PRESETS.find(([, , fn]) => toDateInputValue(fn()) === defaultDate)?.[0] ?? null;
  const presetBtnsHtml = DATE_PRESETS.map(
    ([key, label]) => `<button type="button" class="kb-date-preset" data-preset="${key}" style="${presetBtnStyle(key === selectedPreset)}">${label}</button>`
  ).join("");
  dialog.innerHTML = `<h3 style="margin:0 0 10px;font-size:1.1em;">${title}</h3>
    ${withText ? `<input id="k-text" type="text" placeholder="Enter new item text..." style="${inputStyle()}" autofocus>` : ""}
    ${withText ? `<details id="k-notes-details" style="text-align:left;margin-bottom:10px;">
      <summary style="cursor:pointer;color:var(--text-muted);">Add subtasks</summary>
      <textarea id="k-notes" placeholder="Subtasks..." style="${textareaStyle()}margin-top:10px;">${CHECKLIST_PREFIX}</textarea>
      <div style="text-align:left;">${checklistButtonHtml("k-notes-checklist", "Insert checklist item")}</div>
    </details>
    <div style="text-align:left;">${uncountedCheckboxHtml("k-uncounted", "Don't count this card in statistics", false)}</div>` : ""}
    <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:8px;">${presetBtnsHtml}</div>
    ${isTablet ? `<button type="button" id="k-date-trigger" style="${dateInputStyle()}cursor:pointer;" ${withText ? "" : "autofocus"}>${defaultDate}</button>` : ""}
    <input id="k-date" type="date" value="${defaultDate}" style="${dateInputStyle()}${isTablet ? "display:none;" : ""}" ${!isTablet && !withText ? "autofocus" : ""}>
    ${withText ? docNameFieldHtml() : ""}
    <div id="k-date-actions" style="display:flex;gap:10px;justify-content:center;">${buttonHtml(withText ? "Add" : "Set", true)}${buttonHtml("No date", false)}${buttonHtml("Cancel", false)}</div>`;
  const [actionBtn, noDateBtn, cancelBtn] = dialog.querySelectorAll("#k-date-actions button");
  const textInput = withText ? dialog.querySelector("#k-text") : null;
  const notesInput = withText ? dialog.querySelector("#k-notes") : null;
  const checklistBtn = withText ? dialog.querySelector("#k-notes-checklist") : null;
  const uncountedInput = withText ? dialog.querySelector("#k-uncounted") : null;
  const dateInput = dialog.querySelector("#k-date");
  const dateTrigger = isTablet ? dialog.querySelector("#k-date-trigger") : null;
  if (dateTrigger) {
    dateTrigger.onclick = () => {
      dateTrigger.style.display = "none";
      dateInput.style.cssText = dateInputStyle();
      dateInput.focus();
      dateInput.showPicker?.();
    };
  }
  let submit;
  const getDocName = withText ? wireDocNameField(app, dialog, defaultDocName ?? "", () => submit(true), close, setEscapeHandler) : null;
  if (checklistBtn && notesInput) {
    checklistBtn.onclick = () => insertChecklistPrefix(notesInput);
    wireSubtaskTextarea(notesInput, dialog.querySelector("#k-notes-details"));
  }
  const presetBtns = dialog.querySelectorAll(".kb-date-preset");
  presetBtns.forEach((btn) => {
    const preset = DATE_PRESETS.find(([key]) => key === btn.dataset.preset);
    btn.onclick = () => {
      dateInput.value = toDateInputValue(preset[2]());
      if (dateTrigger)
        dateTrigger.textContent = dateInput.value;
      selectedPreset = preset[0];
      presetBtns.forEach((b) => {
        b.style.cssText = presetBtnStyle(b.dataset.preset === selectedPreset);
      });
    };
  });
  submit = (useDate) => {
    const t = textInput?.value.trim() ?? "";
    if (withText && !t)
      return;
    const d = useDate ? dateInput.value : "";
    const notes = notesInput ? dropEmptyMarkerLines(notesInput.value) : "";
    const docName = getDocName?.();
    const uncounted = uncountedInput?.checked ?? false;
    close();
    onSubmit(d ? "@" + d : null, withText ? t : void 0, withText ? notes : void 0, docName, withText ? uncounted : void 0);
  };
  actionBtn.onclick = () => submit(true);
  noDateBtn.onclick = () => submit(false);
  cancelBtn.onclick = close;
  [textInput, dateInput].forEach((el) => {
    el?.addEventListener("keydown", (e) => {
      if (e.key === "Enter")
        submit(true);
    });
  });
  (textInput ?? dateTrigger ?? dateInput).focus();
}
function showRecurrentTriggerDialog(app, onSubmit, existingTriggers = [], existingRepeatSpec = null, opts = {}) {
  const { allowNoTrigger = true } = opts;
  const { dialog, close } = makeOverlay("kanban-recurrent-trigger-dialog", app);
  const WD_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const WD_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MO_KEYS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const MO_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const activeWD = new Set(existingTriggers.filter((t) => WD_KEYS.includes(t)));
  const selectedDays = existingTriggers.filter((t) => /^\d{1,2}$/.test(t));
  const selectedMonths = existingTriggers.filter((t) => MO_KEYS.includes(t));
  const YEAR_SENTINEL = "year1";
  let initRepeatUnit = existingRepeatSpec?.unit === "year" ? "month" : existingRepeatSpec?.unit ?? "week";
  let initRepeatCountVal = existingRepeatSpec === null ? "" : existingRepeatSpec.unit === "year" || existingRepeatSpec.unit === "month" && existingRepeatSpec.count === 12 ? YEAR_SENTINEL : String(existingRepeatSpec.count);
  const wdStyle = (active) => `height:24px;padding:0 8px;border-radius:12px;border:1px solid var(--background-modifier-border);cursor:pointer;font-size:.75em;display:inline-flex;align-items:center;justify-content:center;` + (active ? `background:var(--kb-dialog-text, var(--text-normal));color:#fff;` : `background:none;color:inherit;`);
  const selectedChipStyle = wdStyle(true);
  const wdBtns = WD_KEYS.map(
    (d, i) => `<button type="button" class="kb-wd-btn" data-day="${d}" style="${wdStyle(activeWD.has(d))}">${WD_LABELS[i]}</button>`
  ).join("");
  const dayOpts = `<option value="">Add day\u2026</option>` + Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("") + `<option value="last_day" disabled>Last day</option>`;
  const moOpts = `<option value="">Add month\u2026</option>` + MO_KEYS.map((m, i) => `<option value="${m}">${MO_LABELS[i]}</option>`).join("");
  const selStyle = `padding:4px 8px;border:1px solid var(--background-modifier-border);border-radius:4px;background:var(--background-secondary);color:inherit;font-size:.8em;`;
  const lblStyle = `font-size:.8em;color:inherit;opacity:.75;`;
  dialog.innerHTML = `
    <h3 style="margin:0 0 12px;font-size:1.1em;">Set recurrence trigger</h3>
    <div style="margin-bottom:12px;">
      <span style="${lblStyle}display:block;margin-bottom:4px;">Repeat after</span>
      <div id="k-repeat-controls" style="display:flex;gap:6px;align-items:center;">
        <select id="k-repeat-count" style="${selStyle}"></select>
        <select id="k-repeat-unit" style="${selStyle}">
          <option value="day">Days</option>
          <option value="week">Weeks</option>
          <option value="month">Months</option>
        </select>
      </div>
    </div>
    <div style="margin-bottom:12px;">
      <span style="${lblStyle}display:block;margin-bottom:4px;">Weekday</span>
      <div id="k-wd-wrap" style="display:flex;gap:4px;flex-wrap:wrap;">${wdBtns}</div>
    </div>
    <div style="display:flex;gap:10px;margin-bottom:6px;">
      <div style="display:flex;align-items:center;gap:6px;">
        <span style="${lblStyle}white-space:nowrap;">Day of month</span>
        <select id="k-dom" style="${selStyle}">${dayOpts}</select>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <span style="${lblStyle}white-space:nowrap;">Month</span>
        <select id="k-month" style="${selStyle}">${moOpts}</select>
      </div>
    </div>
    <div id="k-dom-rows" style="display:flex;flex-wrap:wrap;gap:4px;min-height:4px;margin-bottom:10px;"></div>
    <div id="k-month-rows" style="display:flex;flex-wrap:wrap;gap:4px;min-height:4px;margin-bottom:10px;"></div>
    <p id="k-trigger-err" style="margin:2px 0 8px;font-size:.82em;color:#e03e3e;min-height:1.2em;"></p>
    <div id="k-recur-actions" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">${buttonHtml("Set", true)}${allowNoTrigger ? buttonHtml("No trigger", false) : ""}${buttonHtml("Cancel", false)}</div>`;
  const repeatCountSel = dialog.querySelector("#k-repeat-count");
  const repeatUnitSel = dialog.querySelector("#k-repeat-unit");
  const wdWrap = dialog.querySelector("#k-wd-wrap");
  const domSel = dialog.querySelector("#k-dom");
  const moSel = dialog.querySelector("#k-month");
  const domRows = dialog.querySelector("#k-dom-rows");
  const moRows = dialog.querySelector("#k-month-rows");
  const errEl = dialog.querySelector("#k-trigger-err");
  const actionBtns = dialog.querySelectorAll("#k-recur-actions button");
  const setBtn = actionBtns[0];
  const noTriggerBtn = allowNoTrigger ? actionBtns[1] : null;
  const cancelBtn = allowNoTrigger ? actionBtns[2] : actionBtns[1];
  const renderDomRows = () => {
    domRows.innerHTML = selectedDays.map(
      (d, i) => `<button type="button" class="kb-rm-day" data-idx="${i}" style="${selectedChipStyle}">${d}</button>`
    ).join("");
  };
  const renderMoRows = () => {
    moRows.innerHTML = selectedMonths.map(
      (m, i) => `<button type="button" class="kb-rm-month" data-idx="${i}" style="${selectedChipStyle}">${MO_LABELS[MO_KEYS.indexOf(m)]}</button>`
    ).join("");
  };
  renderDomRows();
  renderMoRows();
  const populateRepeatCountOptions = (unit, selectValue) => {
    let opts2 = [["", "-"]];
    if (unit === "day") {
      opts2.push(...Array.from({ length: 30 }, (_, i) => [String(i + 1), `${i + 1} day${i > 0 ? "s" : ""}`]));
    } else if (unit === "week") {
      opts2.push(...Array.from({ length: 8 }, (_, i) => [String(i + 1), `${i + 1} week${i > 0 ? "s" : ""}`]));
    } else {
      opts2.push(...Array.from({ length: 11 }, (_, i) => [String(i + 1), `${i + 1} month${i > 0 ? "s" : ""}`]));
      opts2.push([YEAR_SENTINEL, "1 year"]);
    }
    repeatCountSel.innerHTML = opts2.map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
    if (selectValue !== void 0 && opts2.some(([v]) => v === selectValue))
      repeatCountSel.value = selectValue;
  };
  repeatUnitSel.value = initRepeatUnit;
  populateRepeatCountOptions(initRepeatUnit, initRepeatCountVal);
  const readRepeatSpec = () => {
    const val = repeatCountSel.value;
    if (val === YEAR_SENTINEL)
      return { count: 1, unit: "year" };
    return { count: parseInt(val, 10), unit: repeatUnitSel.value };
  };
  const clearCalendarTriggers = () => {
    activeWD.clear();
    wdWrap.querySelectorAll(".kb-wd-btn").forEach((b) => b.style.cssText = wdStyle(false));
    selectedDays.length = 0;
    renderDomRows();
    selectedMonths.length = 0;
    renderMoRows();
  };
  const clearRepeatSelection = () => {
    repeatCountSel.value = "";
  };
  repeatCountSel.addEventListener("change", () => {
    if (repeatCountSel.value !== "")
      clearCalendarTriggers();
  });
  repeatUnitSel.addEventListener("change", () => populateRepeatCountOptions(repeatUnitSel.value, repeatCountSel.value));
  wdWrap.addEventListener("click", (e) => {
    const btn = e.target.closest(".kb-wd-btn");
    if (!btn)
      return;
    clearRepeatSelection();
    const day = btn.dataset.day;
    if (activeWD.has(day)) {
      activeWD.delete(day);
      btn.style.cssText = wdStyle(false);
    } else {
      activeWD.add(day);
      btn.style.cssText = wdStyle(true);
    }
  });
  domSel.addEventListener("change", () => {
    const val = domSel.value;
    domSel.value = "";
    if (!val || val === "last_day" || selectedDays.includes(val))
      return;
    clearRepeatSelection();
    selectedDays.push(val);
    selectedDays.sort((a, b) => parseInt(a) - parseInt(b));
    renderDomRows();
  });
  moSel.addEventListener("change", () => {
    const val = moSel.value;
    moSel.value = "";
    if (!val || selectedMonths.includes(val))
      return;
    clearRepeatSelection();
    selectedMonths.push(val);
    selectedMonths.sort((a, b) => MO_KEYS.indexOf(a) - MO_KEYS.indexOf(b));
    renderMoRows();
  });
  domRows.addEventListener("click", (e) => {
    const btn = e.target.closest(".kb-rm-day");
    if (!btn)
      return;
    selectedDays.splice(parseInt(btn.dataset.idx, 10), 1);
    renderDomRows();
  });
  moRows.addEventListener("click", (e) => {
    const btn = e.target.closest(".kb-rm-month");
    if (!btn)
      return;
    selectedMonths.splice(parseInt(btn.dataset.idx, 10), 1);
    renderMoRows();
  });
  const submit = () => {
    if (repeatCountSel.value !== "") {
      close();
      const spec = readRepeatSpec();
      const nextDate = formatDateAnnotation(addRepeatInterval(new Date(), spec));
      onSubmit(`${formatRepeatAnnotation(spec)} ${nextDate}`);
      return;
    }
    const tokens = [...activeWD, ...selectedDays, ...selectedMonths];
    if (!tokens.length) {
      errEl.textContent = "Select at least one trigger.";
      return;
    }
    close();
    onSubmit(tokens.map((t) => `@${t}`).join(" "));
  };
  setBtn.onclick = submit;
  if (noTriggerBtn)
    noTriggerBtn.onclick = () => {
      close();
      onSubmit("");
    };
  cancelBtn.onclick = close;
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "Enter")
      submit();
  });
}
function showSubtaskDialog(app, onSubmit) {
  const { dialog, close } = makeOverlay("kanban-subtask-dialog", app);
  const prefill = CHECKLIST_PREFIX;
  dialog.innerHTML = `<h3 style="margin:0 0 10px;font-size:1.1em;">Add subtask</h3>
    <input id="k-task" type="text" placeholder="Enter subtask text..." style="${inputStyle()}" value="${prefill}">
    <details id="k-subs-details" style="text-align:left;margin-bottom:10px;">
      <summary style="cursor:pointer;color:var(--text-muted);">Add nested subtasks</summary>
      <textarea id="k-subs" placeholder="Subtasks of this subtask..." style="${textareaStyle()}margin-top:10px;">${CHECKLIST_PREFIX}</textarea>
      <div style="text-align:left;">${checklistButtonHtml("k-subs-checklist", "Insert checklist item")}</div>
    </details>
    <div id="k-actions" style="display:flex;gap:10px;justify-content:center;">${buttonHtml("Add", true)}${buttonHtml("Cancel", false)}</div>`;
  const [addBtn, cancelBtn] = dialog.querySelectorAll("#k-actions button");
  const taskInput = dialog.querySelector("#k-task");
  const subsInput = dialog.querySelector("#k-subs");
  const checklistBtn = dialog.querySelector("#k-subs-checklist");
  const submit = () => {
    const taskLine = taskInput.value;
    const subsText = dropEmptyMarkerLines(subsInput.value);
    close();
    if (!taskLine.trim() && !subsText.trim())
      return;
    const indentedSubs = subsText.trim() ? "\n" + subsText.replace(/\r\n/g, "\n").split("\n").map((l) => l.trim() ? `	${l}` : l).join("\n") : "";
    onSubmit(taskLine + indentedSubs);
  };
  addBtn.onclick = submit;
  cancelBtn.onclick = close;
  checklistBtn.onclick = () => insertChecklistPrefix(subsInput);
  wireSubtaskTextarea(subsInput, dialog.querySelector("#k-subs-details"));
  taskInput.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  };
  taskInput.focus();
  taskInput.setSelectionRange(taskInput.value.length, taskInput.value.length);
}
var CARD_COLOR_HUES = [
  ["Red", 0],
  ["Orange", 28],
  ["Yellow", 48],
  ["Green", 130],
  ["Teal", 175],
  ["Blue", 212],
  ["Purple", 265],
  ["Pink", 325]
];
var CARD_COLOR_GRAY = "#888888";
var CARD_COLOR_SATURATION = 65;
var CARD_COLOR_LIGHTNESS = 55;
var CARD_COLOR_NONE_SWATCH_BG = "repeating-linear-gradient(45deg, var(--background-modifier-border), var(--background-modifier-border) 3px, transparent 3px, transparent 7px)";
function computeTrailingMap(lines, subs) {
  const allLines = /* @__PURE__ */ new Set();
  collectSubLineNumbers(subs, allLines);
  const sorted = Array.from(allLines).sort((a, b) => a - b);
  const endLine = maxSubLine(subs) || 0;
  const map = /* @__PURE__ */ new Map();
  for (let i = 0; i < sorted.length; i++) {
    const line = sorted[i];
    const nextLine = i + 1 < sorted.length ? sorted[i + 1] : endLine + 1;
    map.set(line, lines.slice(line, nextLine - 1));
  }
  return map;
}
function buildDialogTree(lines, subs) {
  const trailingMap = computeTrailingMap(lines, subs);
  const build = (s) => ({
    id: s.line,
    raw: s.text,
    trailingRaw: trailingMap.get(s.line) || [],
    children: (s.subs || []).map(build)
  });
  return subs.map(build);
}
function groupChainDependents(siblings) {
  const groups = [];
  let attachTo = null;
  for (const s of siblings) {
    const parsed = parseTaskLine(s.raw);
    const deleted = parsed.tags.some(isDeletedTag);
    const isChainDependent = !deleted && parsed.dependsOn === ">";
    if (isChainDependent && attachTo) {
      attachTo.chain.push(s);
    } else {
      const group = { head: s, chain: [], deleted };
      groups.push(group);
      if (!deleted)
        attachTo = group;
    }
  }
  return groups;
}
function findNode(root, id) {
  if (root.id === id)
    return root;
  for (const c of root.children) {
    const found = findNode(c, id);
    if (found)
      return found;
  }
  return null;
}
function findParentOf(root, id) {
  for (const c of root.children) {
    if (c.id === id)
      return root;
    const found = findParentOf(c, id);
    if (found)
      return found;
  }
  return null;
}
function isSelfOrDescendant(node, id) {
  if (node.id === id)
    return true;
  return node.children.some((c) => isSelfOrDescendant(c, id));
}
function moveGroup(root, headId, newParentId, newGroupIndex) {
  const oldParent = findParentOf(root, headId);
  if (!oldParent)
    return false;
  const oldGroups = groupChainDependents(oldParent.children);
  const group = oldGroups.find((g) => g.head.id === headId);
  if (!group || group.deleted)
    return false;
  const unit = [group.head, ...group.chain];
  const newParent = findNode(root, newParentId);
  if (!newParent)
    return false;
  if (unit.some((n) => isSelfOrDescendant(n, newParentId)))
    return false;
  const unitIds = new Set(unit.map((n) => n.id));
  oldParent.children = oldParent.children.filter((c) => !unitIds.has(c.id));
  const parsed = parseTaskLine(group.head.raw);
  if (parsed.dependsOn === ">") {
    parsed.dependsOn = "^";
    group.head.raw = serializeTaskLine(parsed);
  }
  const newGroups = groupChainDependents(newParent.children).filter((g) => !g.deleted);
  const rawInsertIdx = newGroupIndex >= newGroups.length ? newParent.children.length : newParent.children.findIndex((c) => c.id === newGroups[newGroupIndex].head.id);
  newParent.children.splice(rawInsertIdx, 0, ...unit);
  return true;
}
function sortTopLevelOpenDone(root) {
  const groups = groupChainDependents(root.children);
  const real = groups.filter((g) => !g.deleted);
  const deletedNodes = root.children.filter((c) => parseTaskLine(c.raw).tags.some(isDeletedTag));
  const plain = real.filter((g) => parseTaskLine(g.head.raw).checked === null);
  const open = real.filter((g) => parseTaskLine(g.head.raw).checked === false);
  const done = real.filter((g) => parseTaskLine(g.head.raw).checked === true);
  const flatten = (gs) => gs.flatMap((g) => [g.head, ...g.chain]);
  root.children = [...flatten(plain), ...flatten(open), ...flatten(done), ...deletedNodes];
}
function dialogHasUnchecked(node) {
  for (const child of node.children) {
    const parsed = parseTaskLine(child.raw);
    if (parsed.tags.some(isDeletedTag))
      continue;
    if (parsed.checked === false)
      return true;
    if (dialogHasUnchecked(child))
      return true;
  }
  return false;
}
function computeDependentBlockedIds(siblings) {
  const blocked = /* @__PURE__ */ new Set();
  for (const g of groupChainDependents(siblings)) {
    if (g.deleted)
      continue;
    const members = [g.head, ...g.chain];
    const hasOpenMember = members.some((m) => {
      const p = parseTaskLine(m.raw);
      return !p.tags.some(isDeletedTag) && p.checked === false;
    });
    if (hasOpenMember) {
      for (const m of members)
        blocked.add(m.id);
    }
  }
  return blocked;
}
function archiveCheckedSubtasks(root, config) {
  let archived = 0;
  let blocked = 0;
  const visit = (node) => {
    const dependentBlocked = computeDependentBlockedIds(node.children);
    for (const child of node.children) {
      const parsed = parseTaskLine(child.raw);
      const isDeleted = parsed.tags.some(isDeletedTag);
      if (parsed.checked === true && !isDeleted) {
        if (dialogHasUnchecked(child) || dependentBlocked.has(child.id)) {
          blocked++;
        } else {
          const doneIdx = parsed.tags.findIndex((t) => normalizeTag(t) === config.normDone);
          const alreadyArchived = parsed.tags.some((t) => normalizeTag(t) === normalizeTag(ARCHIVED_TAG));
          if (doneIdx >= 0) {
            parsed.tags[doneIdx] = ARCHIVED_TAG;
            child.raw = serializeTaskLine(parsed);
            archived++;
          } else if (!alreadyArchived) {
            parsed.tags.push(ARCHIVED_TAG);
            child.raw = serializeTaskLine(parsed);
            archived++;
          }
        }
      }
      visit(child);
    }
  };
  visit(root);
  return { archived, blocked };
}
function serializeDialogTree(root, depth = 1) {
  const out = [];
  for (const node of root.children) {
    out.push("	".repeat(depth) + node.raw);
    out.push(...node.trailingRaw);
    out.push(...serializeDialogTree(node, depth + 1));
  }
  return out;
}
async function applySubtaskTree(app, filePath, cardLineNum, root, config) {
  const { tFile, lines } = await readFileLines(app, filePath);
  const fileItems = parseFileEntries(lines, filePath, config);
  const card = fileItems.find((f) => f.item.line === cardLineNum);
  if (!card)
    return;
  const newBlock = serializeDialogTree(root);
  if (card.item.subs.length) {
    const startLine = card.item.subs[0].line;
    const endLine = maxSubLine(card.item.subs) || cardLineNum;
    lines.splice(startLine - 1, endLine - startLine + 1, ...newBlock);
  } else {
    if (!newBlock.length)
      return;
    lines.splice(cardLineNum, 0, ...newBlock);
  }
  await writeFileLines(app, tFile, lines);
}
function wireSubtaskTree(app, containerEl, titleEl, root, config, onEditSubtask, onDeleteSubtask, onChange, setEscapeHandler, dialogEscapeDefault, cardInMaybe = false) {
  const doc = containerEl.ownerDocument;
  const DRAG_DELAY = 200, MOVE_THRESHOLD = 6;
  let dirty = false;
  let showArchived = false;
  const nodeIsArchived = (n) => parseTaskLine(n.raw).tags.some(isArchivedTag);
  const rowEls = /* @__PURE__ */ new Map();
  let slots = [];
  let nextNewId = -1;
  const makeSlot = (parentId, index) => {
    const s = doc.createElement("div");
    s.className = "kb-subtask-slot";
    s.style.cssText = "height:12px;margin:-6px 0;border-top:2px dashed transparent;width:100%;";
    slots.push({ el: s, parentId, index });
    return s;
  };
  const GROUP_GAP = "14px";
  const CHAIN_INDENT_STEP = 12;
  const buildRow = (node, draggable, hasPredecessor, chainDepth) => {
    const row = doc.createElement("div");
    row.className = "kb-subtask-row";
    row.dataset.id = String(node.id);
    if (draggable)
      row.dataset.draggable = "1";
    row.style.cssText = `display:flex;flex-direction:column;gap:8px;padding:14px 16px;background:var(--kb-card-bg,var(--background-primary));border:1px solid var(--background-modifier-border);border-radius:10px;cursor:${draggable ? "grab" : "default"};text-align:left;box-shadow:0 1px 3px rgba(0,0,0,.08);margin-top:${draggable ? GROUP_GAP : "0"};margin-left:${chainDepth * CHAIN_INDENT_STEP}px;`;
    const mainLine = doc.createElement("div");
    mainLine.style.cssText = "display:flex;align-items:center;gap:10px;";
    if (draggable) {
      const handle = doc.createElement("span");
      handle.textContent = "\u283F";
      handle.setAttribute("aria-hidden", "true");
      handle.style.cssText = "color:var(--text-faint);font-size:1.2em;line-height:1;flex-shrink:0;user-select:none;";
      mainLine.appendChild(handle);
    }
    const label = doc.createElement("span");
    label.className = "kb-subtask-label";
    label.style.cssText = `flex:1;min-width:0;pointer-events:none;overflow-wrap:anywhere;font-weight:${TITLE_FONT_WEIGHT};line-height:1.4;`;
    label.innerHTML = renderSubtaskPreviewHTML({ text: node.raw, line: node.id }, config, hasPredecessor);
    mainLine.appendChild(label);
    row.appendChild(mainLine);
    rowEls.set(node.id, row);
    return row;
  };
  const renderInto = (container, parent) => {
    container.innerHTML = "";
    const groups = groupChainDependents(parent.children).filter((g) => !g.deleted);
    container.appendChild(makeSlot(parent.id, 0));
    groups.forEach((g, i) => {
      if (showArchived || !nodeIsArchived(g.head)) {
        appendUnit(container, parent, g.head, true, 0);
      }
      g.chain.forEach((chainNode, ci) => {
        if (showArchived || !nodeIsArchived(chainNode)) {
          appendUnit(container, parent, chainNode, false, ci + 1);
        }
      });
      container.appendChild(makeSlot(parent.id, i + 1));
    });
  };
  const appendUnit = (container, parent, node, draggable, chainDepth) => {
    const hasPredecessor = parent.children.findIndex((c) => c.id === node.id) > 0;
    const row = buildRow(node, draggable, hasPredecessor, chainDepth);
    container.appendChild(row);
    const childWrap = doc.createElement("div");
    childWrap.style.cssText = "display:flex;flex-direction:column;padding-left:26px;margin-top:8px;";
    row.appendChild(childWrap);
    renderInto(childWrap, node);
  };
  const render = () => {
    rowEls.clear();
    slots = [];
    renderInto(containerEl, root);
    adjustClamping();
    onChange(dirty);
  };
  const setClamp = (n) => {
    rowEls.forEach((row) => {
      const label = row.querySelector(":scope > div > .kb-subtask-label");
      if (!label)
        return;
      if (n === 0) {
        label.style.removeProperty("display");
        label.style.removeProperty("-webkit-box-orient");
        label.style.removeProperty("-webkit-line-clamp");
        label.style.removeProperty("overflow");
      } else {
        label.style.setProperty("display", "-webkit-box");
        label.style.setProperty("-webkit-box-orient", "vertical");
        label.style.setProperty("-webkit-line-clamp", String(n));
        label.style.setProperty("overflow", "hidden");
      }
    });
  };
  const fitsWithoutScroll = () => containerEl.scrollHeight <= containerEl.clientHeight + 1;
  const adjustClamping = () => {
    if (containerEl.clientHeight === 0)
      return;
    setClamp(0);
    if (fitsWithoutScroll())
      return;
    setClamp(2);
    if (fitsWithoutScroll())
      return;
    setClamp(1);
  };
  render();
  const onRowDblClick = async (e) => {
    const row = e.target.closest(".kb-subtask-row");
    if (!row)
      return;
    if (row.querySelector(".card-edit-input"))
      return;
    const label = row.querySelector(":scope > div > .kb-subtask-label");
    if (!label)
      return;
    const line = parseInt(row.dataset.id, 10);
    const node = findNode(root, line);
    if (!node)
      return;
    const raw = cleanSubtaskText(node.raw, config).raw;
    const savedHTML = label.innerHTML;
    const input = doc.createElement("textarea");
    input.value = raw;
    input.className = "card-edit-input";
    input.rows = 1;
    input.style.cssText = `
      width:100%;box-sizing:border-box;
      background:var(--background-primary);
      color:var(--text-normal);
      border:none;border-bottom:2px solid var(--kb-accent);
      outline:none;padding:2px 0;font-size:inherit;font-weight:inherit;
      font-family:inherit;border-radius:0;
      resize:none;overflow:hidden;line-height:inherit;display:block;`;
    const autoResize = () => {
      input.style.height = "0px";
      input.style.height = input.scrollHeight + "px";
    };
    label.innerHTML = "";
    label.style.pointerEvents = "auto";
    label.appendChild(input);
    let finished = false;
    const popModEnterScope = withNewlineOnModEnter(app, input, autoResize, () => finishEdit(false));
    const finishEdit = async (save) => {
      if (finished || !label.contains(input))
        return;
      finished = true;
      popModEnterScope();
      setEscapeHandler(dialogEscapeDefault);
      label.style.pointerEvents = "none";
      const newText = input.value.trim();
      if (save && !newText) {
        const ok = await onDeleteSubtask(line);
        if (ok)
          dialogEscapeDefault();
        else
          label.innerHTML = savedHTML;
      } else if (save && newText !== raw) {
        const newLabelHtml = await onEditSubtask(line, newText);
        if (newLabelHtml !== null)
          dialogEscapeDefault();
        else
          label.innerHTML = savedHTML;
      } else {
        label.innerHTML = savedHTML;
      }
    };
    input.addEventListener("keydown", async (ev) => {
      if (ev.key === "Enter" && !ev.ctrlKey && !ev.metaKey) {
        ev.preventDefault();
        await finishEdit(true);
      }
    });
    input.addEventListener("input", autoResize);
    input.addEventListener("blur", () => finishEdit(true));
    input.addEventListener("dblclick", (ev) => ev.stopPropagation());
    input.win.requestAnimationFrame(() => input.win.requestAnimationFrame(() => {
      autoResize();
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }));
  };
  containerEl.addEventListener("dblclick", onRowDblClick);
  const startNewNodeEdit = (node, isCheckboxNode) => {
    const row = rowEls.get(node.id);
    const label = row?.querySelector(":scope > div > .kb-subtask-label");
    if (!row || !label)
      return;
    const input = doc.createElement("textarea");
    input.className = "card-edit-input";
    input.rows = 1;
    input.style.cssText = `
      width:100%;box-sizing:border-box;
      background:var(--background-primary);
      color:var(--text-normal);
      border:none;border-bottom:2px solid var(--kb-accent);
      outline:none;padding:2px 0;font-size:inherit;font-weight:inherit;
      font-family:inherit;border-radius:0;
      resize:none;overflow:hidden;line-height:inherit;display:block;`;
    const autoResize = () => {
      input.style.height = "0px";
      input.style.height = input.scrollHeight + "px";
    };
    label.innerHTML = "";
    label.style.pointerEvents = "auto";
    label.appendChild(input);
    let finished = false;
    const popModEnterScope = withNewlineOnModEnter(app, input, autoResize, () => finish());
    const finish = () => {
      if (finished)
        return;
      finished = true;
      popModEnterScope();
      setEscapeHandler(dialogEscapeDefault);
      const rawLines = input.value.replace(/\r\n/g, "\n").split("\n").map((l) => l.trim()).filter((l) => l.length > 0);
      const parent = findParentOf(root, node.id);
      if (!rawLines.length) {
        if (parent)
          parent.children = parent.children.filter((c) => c.id !== node.id);
      } else {
        node.raw = `${isCheckboxNode ? "- [ ] " : "- "}${rawLines[0]}`;
        for (const l of rawLines.slice(1)) {
          const { hasCheckbox, text } = parseLineMarker(l);
          node.children.push({ id: nextNewId--, raw: `${hasCheckbox ? "- [ ] " : "- "}${text}`, trailingRaw: [], children: [] });
        }
      }
      dirty = true;
      render();
    };
    input.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" && !ev.ctrlKey && !ev.metaKey) {
        ev.preventDefault();
        finish();
      }
    });
    input.addEventListener("input", autoResize);
    input.addEventListener("blur", finish);
    input.addEventListener("dblclick", (ev) => ev.stopPropagation());
    input.win.requestAnimationFrame(() => input.win.requestAnimationFrame(() => {
      autoResize();
      input.focus();
    }));
  };
  const addNode = (isCheckboxNode) => {
    const node = { id: nextNewId--, raw: isCheckboxNode ? "- [ ] " : "- ", trailingRaw: [], children: [] };
    root.children.push(node);
    dirty = true;
    render();
    startNewNodeEdit(node, isCheckboxNode);
  };
  let suppressToggleClick = false;
  const onContainerClick = (e) => {
    if (suppressToggleClick) {
      suppressToggleClick = false;
      return;
    }
    const target = e.target;
    const toggle = target.closest(".kb-dep-toggle");
    if (toggle) {
      const line = parseInt(toggle.dataset.line, 10);
      if (isNaN(line))
        return;
      const node = findNode(root, line);
      if (!node)
        return;
      const marker = toggle.dataset.marker || null;
      const hasPredecessor = toggle.dataset.hasPredecessor === "true";
      const cycle = hasPredecessor ? [">", "^", null] : ["^", null];
      const idx = cycle.indexOf(marker);
      const newMarker = cycle[idx === -1 ? 0 : (idx + 1) % cycle.length];
      const parsed = parseTaskLine(node.raw);
      parsed.dependsOn = newMarker;
      node.raw = serializeTaskLine(parsed);
      dirty = true;
      render();
      return;
    }
    const cb = target.closest(".kb-sub-check");
    if (cb) {
      const line = parseInt(cb.dataset.subLine, 10);
      if (isNaN(line))
        return;
      const node = findNode(root, line);
      if (!node)
        return;
      const parsed = parseTaskLine(node.raw);
      if (parsed.checked === null)
        return;
      parsed.checked = cb.checked;
      if (parsed.checked) {
        const n = new Date();
        parsed.doneDate = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
        parsed.leftOpen = false;
        const nodeInMaybe = () => {
          for (let n2 = node; n2 && n2 !== root; n2 = findParentOf(root, n2.id)) {
            const tags = parseTaskLine(n2.raw).tags;
            if (tags.some((t) => matchesKanbanTag(t, config.normKanban)))
              return hasMaybeSomedayTag(tags, config);
          }
          return cardInMaybe;
        };
        if (nodeInMaybe())
          parsed.createdDate = parsed.doneDate;
      } else {
        parsed.doneDate = null;
      }
      node.raw = serializeTaskLine(parsed);
      dirty = true;
      render();
    }
  };
  containerEl.addEventListener("click", onContainerClick);
  let dragId = null;
  let ghost = null;
  let hoverSlot = null;
  let hoverTargetEl = null;
  let activeMove = null;
  let activeUp = null;
  const clearSlotHighlight = () => slots.forEach((s) => s.el.style.borderTopColor = "transparent");
  const clearTargetHighlight = () => {
    if (!hoverTargetEl)
      return;
    hoverTargetEl.style.outline = "";
    hoverTargetEl.style.outlineOffset = "";
    hoverTargetEl = null;
  };
  const updateHover = (clientX, clientY) => {
    clearSlotHighlight();
    clearTargetHighlight();
    hoverSlot = null;
    if (dragId === null)
      return;
    const oldParent = findParentOf(root, dragId);
    if (!oldParent)
      return;
    const group = groupChainDependents(oldParent.children).find((g) => g.head.id === dragId);
    if (!group)
      return;
    const unit = [group.head, ...group.chain];
    let nearestSlot = null, minDist = Infinity;
    for (const s of slots) {
      if (unit.some((n) => isSelfOrDescendant(n, s.parentId)))
        continue;
      const r = s.el.getBoundingClientRect();
      const dist = Math.abs(r.top + r.height / 2 - clientY);
      if (dist < minDist) {
        minDist = dist;
        nearestSlot = s;
      }
    }
    const titleRect = titleEl.getBoundingClientRect();
    const titleDist = Math.abs(titleRect.top + titleRect.height / 2 - clientY);
    if (titleDist < minDist) {
      hoverSlot = { parentId: root.id, index: 0 };
      hoverTargetEl = titleEl;
      titleEl.style.outline = "2px solid var(--kb-accent)";
      titleEl.style.outlineOffset = "2px";
      return;
    }
    if (nearestSlot) {
      nearestSlot.el.style.borderTopColor = "var(--kb-accent)";
      hoverSlot = { parentId: nearestSlot.parentId, index: nearestSlot.index };
      if (nearestSlot.parentId !== oldParent.id && nearestSlot.parentId !== root.id) {
        const ownerRow = rowEls.get(nearestSlot.parentId);
        if (ownerRow) {
          hoverTargetEl = ownerRow;
          ownerRow.style.outline = "2px solid var(--kb-accent)";
          ownerRow.style.outlineOffset = "2px";
        }
      }
    }
  };
  const makeGhost = (row) => {
    const r = row.getBoundingClientRect();
    const mainLine = row.querySelector(":scope > div");
    const g = doc.createElement("div");
    g.style.cssText = row.style.cssText;
    Object.assign(g.style, {
      position: "fixed",
      left: `${r.left}px`,
      top: `${r.top}px`,
      width: `${r.width}px`,
      height: "auto",
      opacity: ".9",
      pointerEvents: "none",
      zIndex: "10002",
      boxShadow: "0 8px 24px rgba(0,0,0,.25)",
      cursor: "grabbing"
    });
    if (mainLine)
      g.appendChild(mainLine.cloneNode(true));
    doc.body.appendChild(g);
    return g;
  };
  const moveGhost = (clientX, clientY) => {
    if (!ghost)
      return;
    ghost.style.left = `${clientX - ghost.offsetWidth / 2}px`;
    ghost.style.top = `${clientY - ghost.offsetHeight / 2}px`;
  };
  const startDrag = (row, clientX, clientY) => {
    dragId = parseInt(row.dataset.id, 10);
    ghost = makeGhost(row);
    row.style.opacity = ".3";
    moveGhost(clientX, clientY);
  };
  const endDrag = () => {
    const draggedRowEl = dragId !== null ? rowEls.get(dragId) ?? null : null;
    let moved = false;
    if (dragId !== null && hoverSlot) {
      if (moveGroup(root, dragId, hoverSlot.parentId, hoverSlot.index)) {
        dirty = true;
        moved = true;
        render();
      }
    }
    if (ghost) {
      ghost.remove();
      ghost = null;
    }
    if (!moved)
      draggedRowEl?.style.removeProperty("opacity");
    clearSlotHighlight();
    clearTargetHighlight();
    dragId = null;
    hoverSlot = null;
  };
  const onMouseDown = (e) => {
    if (e.target.closest(".card-edit-input"))
      return;
    const row = e.target.closest(".kb-subtask-row[data-draggable='1']");
    if (!row)
      return;
    const startX = e.clientX, startY = e.clientY;
    let dragging = false;
    const onMove = (me) => {
      if (!dragging) {
        if (Math.abs(me.clientX - startX) <= MOVE_THRESHOLD && Math.abs(me.clientY - startY) <= MOVE_THRESHOLD)
          return;
        dragging = true;
        startDrag(row, me.clientX, me.clientY);
      }
      moveGhost(me.clientX, me.clientY);
      updateHover(me.clientX, me.clientY);
    };
    const onUp = () => {
      doc.removeEventListener("mousemove", onMove);
      doc.removeEventListener("mouseup", onUp);
      activeMove = null;
      activeUp = null;
      if (dragging) {
        suppressToggleClick = true;
        endDrag();
      }
    };
    activeMove = onMove;
    activeUp = onUp;
    doc.addEventListener("mousemove", onMove);
    doc.addEventListener("mouseup", onUp);
  };
  let touchRow = null;
  let touchStartX = 0, touchStartY = 0, touchDragging = false;
  let touchTimer = null;
  const onTouchStart = (e) => {
    if (e.touches.length !== 1)
      return;
    if (containerEl.querySelector(".card-edit-input"))
      return;
    const row = e.target.closest(".kb-subtask-row[data-draggable='1']");
    if (!row)
      return;
    touchRow = row;
    touchDragging = false;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchTimer = setTimeout(() => {
      if (touchRow) {
        touchDragging = true;
        startDrag(touchRow, touchStartX, touchStartY);
      }
    }, DRAG_DELAY);
  };
  const onTouchMove = (e) => {
    if (!touchRow || e.touches.length !== 1)
      return;
    const t = e.touches[0];
    if (!touchDragging) {
      if (Math.abs(t.clientX - touchStartX) > MOVE_THRESHOLD || Math.abs(t.clientY - touchStartY) > MOVE_THRESHOLD) {
        if (touchTimer)
          clearTimeout(touchTimer);
        touchDragging = true;
        startDrag(touchRow, t.clientX, t.clientY);
      } else {
        return;
      }
    }
    moveGhost(t.clientX, t.clientY);
    updateHover(t.clientX, t.clientY);
    e.preventDefault();
  };
  const onTouchEnd = () => {
    if (touchTimer)
      clearTimeout(touchTimer);
    if (touchDragging) {
      suppressToggleClick = true;
      endDrag();
    }
    touchRow = null;
    touchDragging = false;
  };
  containerEl.addEventListener("mousedown", onMouseDown);
  containerEl.addEventListener("touchstart", onTouchStart, { passive: true });
  containerEl.addEventListener("touchmove", onTouchMove, { passive: false });
  containerEl.addEventListener("touchend", onTouchEnd);
  containerEl.addEventListener("touchcancel", onTouchEnd);
  return {
    sortOpenDone: () => {
      sortTopLevelOpenDone(root);
      dirty = true;
      render();
    },
    archiveDone: () => {
      const result = archiveCheckedSubtasks(root, config);
      if (result.archived) {
        dirty = true;
        render();
      }
      return result;
    },
    addNode,
    setShowArchived: (show) => {
      if (show === showArchived)
        return;
      showArchived = show;
      render();
    },
    refreshClamping: () => adjustClamping(),
    destroy: () => {
      containerEl.removeEventListener("mousedown", onMouseDown);
      containerEl.removeEventListener("click", onContainerClick);
      containerEl.removeEventListener("touchstart", onTouchStart);
      containerEl.removeEventListener("touchmove", onTouchMove);
      containerEl.removeEventListener("touchend", onTouchEnd);
      containerEl.removeEventListener("touchcancel", onTouchEnd);
      containerEl.removeEventListener("dblclick", onRowDblClick);
      if (activeMove)
        doc.removeEventListener("mousemove", activeMove);
      if (activeUp)
        doc.removeEventListener("mouseup", activeUp);
      if (touchTimer)
        clearTimeout(touchTimer);
      if (ghost)
        ghost.remove();
    }
  };
}
function showCardColorDialog(app, existingColor, title, cardLineNum, subtaskTree, config, existingUncounted, existingUncountedChildren, onApply, onSetUncountedFlags, onReorder, onDelete, onEditSubtask, onDeleteSubtask, cardInMaybe = false) {
  const { dialog, close, setEscapeHandler } = makeOverlay("kanban-card-color-dialog", app);
  dialog.style.maxWidth = "720px";
  const root = { id: cardLineNum, raw: "", trailingRaw: [], children: subtaskTree };
  const validExisting = existingColor && /^#[0-9a-fA-F]{6}$/.test(existingColor) ? existingColor : null;
  const existingHsl = validExisting ? hexToHsl(validExisting) : null;
  let selectedHue = !existingHsl ? -2 : existingHsl.l > 90 ? -2 : existingHsl.s < 10 ? -1 : CARD_COLOR_HUES.reduce((best, [, h]) => Math.abs(h - existingHsl.h) < Math.abs(best - existingHsl.h) ? h : best, CARD_COLOR_HUES[0][1]);
  const swatchBtnStyle = (h, active) => `width:32px;height:32px;border-radius:50%;cursor:pointer;border:2px solid ${active ? "var(--kb-accent)" : h === -2 ? "var(--background-modifier-border)" : "transparent"};background:${h === -2 ? CARD_COLOR_NONE_SWATCH_BG : h === -1 ? CARD_COLOR_GRAY : hslToHex(h, CARD_COLOR_SATURATION, CARD_COLOR_LIGHTNESS)};`;
  const swatchesHtml = CARD_COLOR_HUES.map(([name, h]) => `<button type="button" class="kb-color-swatch" data-hue="${h}" title="${name}" style="${swatchBtnStyle(h, h === selectedHue)}"></button>`).join("") + `<button type="button" class="kb-color-swatch" data-hue="-1" title="Gray" style="${swatchBtnStyle(-1, selectedHue === -1)}"></button><button type="button" class="kb-color-swatch" data-hue="-2" title="Default (no color)" style="${swatchBtnStyle(-2, selectedHue === -2)}"></button>`;
  const deleteBtnStyle = "padding:8px 16px;background:var(--text-error, #e03e3e);border:none;border-radius:4px;cursor:pointer;color:#fff;";
  const sortBtnStyle = "align-self:flex-start;flex-shrink:0;margin-bottom:8px;padding:5px 12px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-secondary);color:var(--text-normal);cursor:pointer;font-size:.85em;";
  const subtaskSectionHtml = `
    <div id="k-subtask-section" style="margin-top:14px;text-align:left;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;">
      <div style="font-size:.8em;color:var(--text-muted);text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px;flex-shrink:0;">Order subtasks</div>
      <div id="k-subtask-btnrow" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;flex-shrink:0;">
        <button id="k-subtask-add-task" type="button" style="${sortBtnStyle}" title="Add a new subtask below all others">Add \u2610</button>
        <button id="k-subtask-add-comment" type="button" style="${sortBtnStyle}" title="Add a new plain (non-checkbox) note below all others">Add \u2022</button>
        <button id="k-subtask-sort" type="button" style="${sortBtnStyle}" title="Move all done subtasks below the open ones">Open \u2192 Done</button>
        <button id="k-subtask-archive-done" type="button" style="${sortBtnStyle}" title="Tag every checked subtask #archived (replacing #done if present)">Archive done</button>
        <label id="k-subtask-show-archived-label" style="display:flex;align-items:center;gap:8px;margin-left:auto;font-size:.85em;color:var(--text-muted);cursor:pointer;user-select:none;">
          <span style="position:relative;display:inline-block;width:32px;height:18px;flex-shrink:0;">
            <input type="checkbox" id="k-subtask-show-archived" style="position:absolute;inset:0;opacity:0;margin:0;cursor:pointer;">
            <span id="k-subtask-show-archived-track" style="position:absolute;inset:0;background:var(--background-modifier-border);border-radius:9px;transition:background .15s;"></span>
            <span id="k-subtask-show-archived-thumb" style="position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--background-primary);box-shadow:0 1px 2px rgba(0,0,0,.3);transition:transform .15s;"></span>
          </span>
          Show archived
        </label>
      </div>
      <div id="k-subtask-col" style="flex:1;min-height:0;overflow-y:auto;padding:8px;border:1px solid var(--background-modifier-border);border-radius:8px;background:var(--background-secondary);display:flex;flex-direction:column;"></div>
    </div>`;
  const hasSubtasks = subtaskTree.length > 0 || existingUncountedChildren;
  dialog.innerHTML = `
    <div style="flex-shrink:0;">
      <h3 id="k-card-title-row" style="margin:0 0 12px;font-size:1.1em;overflow-wrap:anywhere;border-radius:6px;">${title || "Card"}</h3>
      <div id="k-color-swatches" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">${swatchesHtml}</div>
      <div style="display:flex;flex-direction:column;align-items:flex-start;margin-top:10px;">
        ${uncountedCheckboxHtml("k-card-uncounted", "Don't count this card in statistics", existingUncounted)}
        ${hasSubtasks ? uncountedCheckboxHtml("k-card-uncounted-children", "Don't count its subtasks in statistics", existingUncountedChildren) : ""}
      </div>
    </div>
    ${subtaskSectionHtml}
    <div id="k-color-actions" style="flex-shrink:0;margin-top:14px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;align-items:center;">${buttonHtml("Apply", true)}${buttonHtml("Cancel", false)}<button id="k-color-delete" type="button" style="${deleteBtnStyle}">Delete</button></div>`;
  const titleRowEl = dialog.querySelector("#k-card-title-row");
  const subtaskColEl = dialog.querySelector("#k-subtask-col");
  const subtaskAddTaskBtn = dialog.querySelector("#k-subtask-add-task");
  const subtaskAddCommentBtn = dialog.querySelector("#k-subtask-add-comment");
  const subtaskSortBtn = dialog.querySelector("#k-subtask-sort");
  const subtaskArchiveDoneBtn = dialog.querySelector("#k-subtask-archive-done");
  const showArchivedCheckbox = dialog.querySelector("#k-subtask-show-archived");
  const showArchivedTrack = dialog.querySelector("#k-subtask-show-archived-track");
  const showArchivedThumb = dialog.querySelector("#k-subtask-show-archived-thumb");
  const deleteBtn = dialog.querySelector("#k-color-delete");
  dialog.style.height = "90vh";
  dialog.style.display = "flex";
  dialog.style.flexDirection = "column";
  dialog.style.overflow = "hidden";
  let dirty = false;
  const refreshDeleteVisibility = () => {
    deleteBtn.style.display = dirty ? "none" : "";
  };
  const onTreeChange = (d) => {
    dirty = d;
    refreshDeleteVisibility();
  };
  const treeCtl = subtaskColEl ? wireSubtaskTree(app, subtaskColEl, titleRowEl, root, config, onEditSubtask, onDeleteSubtask, onTreeChange, setEscapeHandler, () => closeAndCleanup(), cardInMaybe) : null;
  treeCtl?.refreshClamping();
  subtaskAddTaskBtn?.addEventListener("click", () => treeCtl?.addNode(true));
  subtaskAddCommentBtn?.addEventListener("click", () => treeCtl?.addNode(false));
  subtaskSortBtn?.addEventListener("click", () => treeCtl?.sortOpenDone());
  const applyShowArchivedVisual = () => {
    if (!showArchivedCheckbox || !showArchivedTrack || !showArchivedThumb)
      return;
    const on = showArchivedCheckbox.checked;
    showArchivedTrack.style.background = on ? "var(--kb-accent)" : "var(--background-modifier-border)";
    showArchivedThumb.style.transform = on ? "translateX(14px)" : "translateX(0)";
  };
  applyShowArchivedVisual();
  showArchivedCheckbox?.addEventListener("change", () => {
    applyShowArchivedVisual();
    treeCtl?.setShowArchived(showArchivedCheckbox.checked);
  });
  subtaskArchiveDoneBtn?.addEventListener("click", () => {
    const result = treeCtl?.archiveDone();
    if (!result)
      return;
    if (result.blocked > 0) {
      const archivedPart = result.archived ? `Archived ${result.archived} subtask${result.archived === 1 ? "" : "s"}. ` : "Nothing archived. ";
      new import_obsidian.Notice(`${archivedPart}${result.blocked} left unarchived \u2014 still ${result.blocked === 1 ? "has" : "have"} open work underneath.`);
    } else if (result.archived > 0) {
      new import_obsidian.Notice(`Archived ${result.archived} subtask${result.archived === 1 ? "" : "s"}.`);
    }
  });
  const dialogWindow = dialog.ownerDocument.defaultView;
  const onWindowResize = () => treeCtl?.refreshClamping();
  dialogWindow?.addEventListener("resize", onWindowResize);
  const swatchWrap = dialog.querySelector("#k-color-swatches");
  const [applyBtn, cancelBtn] = dialog.querySelectorAll("#k-color-actions button");
  const uncountedCheckbox = dialog.querySelector("#k-card-uncounted");
  const uncountedChildrenCheckbox = dialog.querySelector("#k-card-uncounted-children");
  const currentHex = () => selectedHue === -2 ? null : selectedHue === -1 ? CARD_COLOR_GRAY : hslToHex(selectedHue, CARD_COLOR_SATURATION, CARD_COLOR_LIGHTNESS);
  swatchWrap.addEventListener("click", (e) => {
    const btn = e.target.closest(".kb-color-swatch");
    if (!btn)
      return;
    selectedHue = parseInt(btn.dataset.hue, 10);
    swatchWrap.querySelectorAll(".kb-color-swatch").forEach((b) => {
      b.style.cssText = swatchBtnStyle(parseInt(b.dataset.hue, 10), parseInt(b.dataset.hue, 10) === selectedHue);
    });
  });
  const closeAndCleanup = () => {
    treeCtl?.destroy();
    dialogWindow?.removeEventListener("resize", onWindowResize);
    close();
  };
  applyBtn.onclick = () => {
    const finalTree = root.children;
    const wasDirty = dirty;
    const newUncounted = uncountedCheckbox.checked;
    const newUncountedChildren = uncountedChildrenCheckbox?.checked ?? existingUncountedChildren;
    closeAndCleanup();
    onApply(currentHex());
    if (wasDirty)
      onReorder(finalTree);
    if (newUncounted !== existingUncounted || newUncountedChildren !== existingUncountedChildren) {
      onSetUncountedFlags(newUncounted, newUncountedChildren);
    }
  };
  cancelBtn.onclick = closeAndCleanup;
  deleteBtn.onclick = () => {
    closeAndCleanup();
    onDelete();
  };
  setEscapeHandler(closeAndCleanup);
}
async function addSubtaskToCard(app, filePath, afterLine, cardLine, text) {
  try {
    const { tFile, lines } = await readFileLines(app, filePath);
    const cardIndent = (lines[cardLine - 1]?.match(/^(\s*)/) ?? ["", ""])[1];
    const subLines = formatNoteLines(cardIndent, text);
    if (!subLines.length)
      return false;
    lines.splice(afterLine, 0, ...subLines);
    await writeFileLines(app, tFile, lines);
    return true;
  } catch {
    return false;
  }
}
function maxSubLine(subs) {
  let max = 0;
  for (const s of subs ?? []) {
    if (s.line > max)
      max = s.line;
    const m = maxSubLine(s.subs);
    if (m > max)
      max = m;
  }
  return max;
}
function isCheckboxItem(s) {
  return /^[-*+]\s+\[[ xX]\]/.test((s.text ?? "").trim());
}
function isCheckedItem(s) {
  return /^[-*+]\s+\[[xX]\]/.test((s.text ?? "").trim());
}
function isDeletedItem(s) {
  return (s.tags ?? []).some(isDeletedTag);
}
var isArchivedTag = (t) => normalizeTag(t) === normalizeTag(ARCHIVED_TAG);
function isArchivedItem(s) {
  return (s.tags ?? []).some(isArchivedTag);
}
function hasUnchecked(subs) {
  for (const s of subs ?? []) {
    if (isDeletedItem(s) || isArchivedItem(s))
      continue;
    if (isCheckboxItem(s) && !isCheckedItem(s))
      return true;
    if (s.subs?.length && hasUnchecked(s.subs))
      return true;
  }
  return false;
}
function untrackedOpenSubtasks(subs, config) {
  const found = [];
  const walk = (list) => {
    for (const s of list ?? []) {
      if (isDeletedItem(s) || isArchivedItem(s))
        continue;
      if ((s.tags ?? []).some((t) => matchesKanbanTag(t, config.normKanban)))
        continue;
      if (isCheckboxItem(s) && !isCheckedItem(s) && !leftOpenRe.test(s.text ?? ""))
        found.push(s);
      if (s.subs?.length)
        walk(s.subs);
    }
  };
  walk(subs);
  return found;
}
function isArchiveBlocked(item, config) {
  return item.item.tags.some((t) => normalizeTag(t) === config.normDone) && untrackedOpenSubtasks(item.item.subs, config).length > 0;
}
var SOURCE_DOC_ICON = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><polyline points="14 2 14 8 20 8"/></svg>`;
function buildParentPreviewHTML(parentRawText, config, vaultName) {
  let display = parentRawText.replace(/\s*%%[\s\S]*?%%\s*/g, " ").replace(/\s*✅\d{4}-\d{2}-\d{2}/, "").trim();
  display = display.split(/\s+/).filter((w) => !(w.startsWith("#") && config.normKanban.includes(normalizeTag(w)))).join(" ").trim();
  let raw = display.replace(/^- \[[ xX]\] /, "").replace(/^[-*+]\s+/, "").replace(/^#{1,6}\s+/, "").trim();
  raw = raw.replace(/@(\d{4})-(\d{2})-(\d{2})\b/g, "").trim();
  if (config.normRecurrent) {
    raw = raw.replace(new RegExp(`@${config.normRecurrent}\\b`, "gi"), "");
    raw = raw.replace(/@repeat:(\d+)(day|week|month|year)s?\b/gi, "");
    raw = raw.replace(
      /@([a-zA-Z][a-zA-Z_]*(?:[+-]\d+)?|\d{1,2})\b/g,
      (match, token) => isValidTriggerToken(token.toLowerCase()) ? "" : match
    );
  }
  raw = raw.replace(/\s{2,}/g, " ").trim();
  return formatInlineEmphasis(linksToHtml(raw, vaultName));
}
function cleanSubtaskText(subText, config) {
  const hasCheckbox = /^- \[[ xX]\] /.test(subText || "");
  const formatted = (subText || "").replace(/\s*%%[\s\S]*?%%\s*/g, " ").replace(/\s*✅\d{4}-\d{2}-\d{2}/, "").trim().split(/\s+/).filter((w) => !(w.startsWith("#") && config.normKanban.includes(normalizeTag(w)))).join(" ").trim();
  const raw = formatted.replace(/^- \[[ xX]\] /, "").replace(/^[-*+]\s+/, "").trim();
  return { hasCheckbox, formatted, raw };
}
function renderSubtaskPreviewHTML(sub, config, hasPredecessor = true) {
  const { hasCheckbox, formatted } = cleanSubtaskText(sub.text, config);
  const subText = formatCardDateAnnotation(formatTriggerAnnotations(formatted, config.normRecurrent, false), true);
  return renderCheckbox(subText, { isSub: true, showCheckbox: hasCheckbox, subLine: sub.line, depToggle: { hasPredecessor } });
}
function createCardHTML(item, isMulti, currentNorm, config, vaultName) {
  let display = item.item.text;
  display = display.replace(/\s*%%[\s\S]*?%%\s*/g, " ").replace(/\s*✅\d{4}-\d{2}-\d{2}/, "").trim();
  const tagToRemove = extractTags(display).find(
    (t) => normalizeTag(t) === currentNorm
  );
  if (tagToRemove)
    display = display.split(/\s+/).filter((w) => w !== tagToRemove).join(" ").trim();
  const rawText = display.replace(/^- \[[ xX]\] /, "").replace(/^[-*+]\s+/, "").replace(/^[>^]\s+/, "").trim();
  const mainContent = formatInlineEmphasis(linksToHtml(formatCardDateAnnotation(formatTriggerAnnotations(rawText, config.normRecurrent)), vaultName), TITLE_FONT_WEIGHT);
  const hasSubs = item.item.subs.length > 0;
  const isExpanded = item.state === "expanded";
  function hasActiveKanban(subs) {
    for (const s of subs ?? []) {
      if (isDeletedItem(s) || isArchivedItem(s))
        continue;
      if (isCheckboxItem(s) && !isCheckedItem(s)) {
        const tags = s.tags ?? [];
        if (tags.some((t) => config.normActive.includes(normalizeTag(t))))
          return true;
      }
      if (s.subs?.length && hasActiveKanban(s.subs))
        return true;
    }
    return false;
  }
  function allUncheckedInLaterOrRecurrent(subs, inheritedCovered = false) {
    for (const s of subs ?? []) {
      if (isDeletedItem(s) || isArchivedItem(s))
        continue;
      const tags = s.tags ?? [];
      const selfCovered = tags.some((t) => {
        const norm = normalizeTag(t);
        return norm === config.normLater || norm === config.normRecurrent;
      });
      const covered = inheritedCovered || selfCovered;
      if (isCheckboxItem(s) && !isCheckedItem(s) && !covered)
        return false;
      if (s.subs?.length && !allUncheckedInLaterOrRecurrent(s.subs, covered))
        return false;
    }
    return true;
  }
  const isProjectColumn = config.normProject.includes(currentNorm);
  const isDoneColumn = currentNorm === config.normDone;
  const archiveBlocked = isDoneColumn && untrackedOpenSubtasks(item.item.subs, config).length > 0;
  const hasUnmanagedWork = isProjectColumn && hasUnchecked(item.item.subs) && !hasActiveKanban(item.item.subs) && !allUncheckedInLaterOrRecurrent(item.item.subs) || archiveBlocked;
  const showLeaveOpen = archiveBlocked && leaveOpenMarks.has(leaveOpenKey(item.filePath, item.item.text));
  function renderSub(sub, depth) {
    const parentTag = item.item.tags.find((t) => normalizeTag(t) === currentNorm) || "";
    const hasCheckbox = /^- \[[ xX]\] /.test(sub.text);
    const isChecked = /^- \[[xX]\] /.test(sub.text);
    const alreadyTagged = extractTags(sub.text).some(
      (t) => config.normKanban.includes(normalizeTag(t))
    );
    let subText = sub.text.replace(/\s*%%[\s\S]*?%%\s*/g, " ").replace(/\s*✅\d{4}-\d{2}-\d{2}/, "").trim().split(/\s+/).filter((w) => !(w.startsWith("#") && config.normKanban.includes(normalizeTag(w)))).join(" ").trim();
    const subEditRaw = subText.replace(/^- \[[ xX]\] /, "").replace(/^[-*+]\s+/, "").trim();
    subText = formatCardDateAnnotation(formatTriggerAnnotations(subText, config.normRecurrent, false), true);
    const indent = "&nbsp;".repeat(depth * 3);
    const rendered = renderCheckbox(subText, {
      isSub: true,
      showCheckbox: hasCheckbox,
      vaultName,
      enablePromotion: hasCheckbox && !isChecked && !alreadyTagged,
      promoted: alreadyTagged,
      subLine: sub.line,
      parentTag,
      parentDigits: item.digits,
      leftOpen: hasCheckbox && !isChecked && !alreadyTagged && leftOpenRe.test(sub.text)
    });
    const subLastLine = maxSubLine(sub.subs) || sub.line;
    const subStyle = `margin:4px 0;line-height:1.5;${config.fontSizeSubtask ? `font-size:${config.fontSizeSubtask};` : ""}`;
    return `<div class="kb-sub-row" data-sub-line="${sub.line}" data-sub-last-line="${subLastLine}" data-sub-raw="${subEditRaw.replace(/"/g, "&quot;")}" style="${subStyle}">${indent}${rendered}</div>`;
  }
  function renderSubTree(subs, depth = 0) {
    return (subs || []).filter((sub) => !isDeletedItem(sub) && !isArchivedItem(sub)).map((sub) => renderSub(sub, depth) + renderSubTree(sub.subs, depth + 1)).join("");
  }
  const addSubBtnStyle = `width:24px;height:24px;border-radius:50%;border:1px solid var(--background-modifier-border);background:none;cursor:pointer;font-size:1.1em;line-height:1;display:inline-flex;align-items:center;justify-content:center;color:inherit;`;
  const addSubBtn = `<button class="kb-add-sub" style="${addSubBtnStyle}">+</button>`;
  const TITLE_LINE_H = 1.5;
  const iconSpacer = (width) => `<span aria-hidden="true" style="float:right;width:${width}px;height:${TITLE_LINE_H}em;"></span>`;
  const cardColor = extractCardColor(item.item.text) || item.inheritedColor || null;
  const textColor = "var(--kb-text)";
  let colorStyle = "";
  if (cardColor) {
    const columnBg = config.columnColors[currentNorm] || "";
    const needsSeparator = columnBg && sameColorFamily(cardColor, columnBg);
    colorStyle = needsSeparator ? `border:6px solid ${cardColor}!important;outline:3px solid #fff!important;` : `border:6px solid ${cardColor}!important;`;
  }
  const titleStyle = `padding:6px 0;font-weight:${TITLE_FONT_WEIGHT};color:${textColor};text-align:left;line-height:${TITLE_LINE_H};${config.fontSizeCardTitle ? `font-size:${config.fontSizeCardTitle};` : ""}`;
  const leaveOpenBtn = `<button class="kb-leave-open" title="Mark the open subtasks as left open, so this card can be archived" style="position:absolute;top:4px;right:24px;height:24px;padding:0 8px;border-radius:12px;border:1px solid var(--background-modifier-border);background:none;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:0.75em;white-space:nowrap;color:inherit;">leave open</button>`;
  const titleSpacer = showLeaveOpen ? `<span aria-hidden="true" class="kb-leave-open-spacer" style="float:right;width:18px;height:${TITLE_LINE_H}em;"></span>` : iconSpacer(18);
  const bodyHTML = hasSubs ? `<div style="position:relative;">
         <div class="card-title" style="${titleStyle}cursor:pointer;"
              onclick="if(event.target.closest('a'))return;this.closest('.kanban-card').querySelector('details').toggleAttribute('open')">
           ${titleSpacer}${mainContent}
           <span class="kb-expand-arrow" style="position:absolute;top:6px;right:2px;font-size:1.1em;line-height:1;color:var(--kb-accent);user-select:none;">${isExpanded ? "\u25B2" : "\u25BC"}</span>
         </div>
         ${showLeaveOpen ? leaveOpenBtn : ""}
         <details ${isExpanded ? "open" : ""} style="margin:4px 0 0 0;">
           <summary style="display:none;"></summary>
           <div style="padding-left:8px;">${renderSubTree(item.item.subs)}</div>
           <div style="display:flex;justify-content:flex-end;margin-top:4px;">${addSubBtn}</div>
         </details>
       </div>` : `<div style="position:relative;">
         <div class="card-title" style="${titleStyle}">${iconSpacer(26)}${mainContent}</div>
         <button class="kb-add-sub" style="${addSubBtnStyle}position:absolute;top:4px;right:0;">+</button>
       </div>`;
  const border = isMulti ? "background:var(--background-modifier-error-hover);border:1px solid var(--background-modifier-error);" : hasUnmanagedWork ? `border:2px solid var(--kb-children-done);background:color-mix(in srgb,var(--kb-children-done) 20%,var(--kb-card-bg));` : "border:1px solid var(--background-modifier-border);";
  const src = item.source.path.split("/").pop().replace(/\.md$/, "");
  const href = `obsidian://open?vault=${encodeURIComponent(vaultName)}&file=${encodeURIComponent(item.filePath)}`;
  const sourceIcon = `<a href="${href}" class="kb-source-icon" title="Open source document" style="flex-shrink:0;display:inline-flex;color:${textColor};">${SOURCE_DOC_ICON}</a>`;
  const parentEntry = item.parentRef || null;
  const badge = parentEntry ? `<div class="kb-parent-row" data-parent-file="${item.filePath}" data-parent-line="${parentEntry.item.line}" style="margin-top:8px;font-size:.8em;color:${textColor};display:flex;align-items:center;gap:5px;">
         <span class="kb-parent-link" title="Open parent card" style="cursor:pointer;color:var(--kb-link);text-decoration:underline dotted;text-underline-offset:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;contain:inline-size;">${buildParentPreviewHTML(parentEntry.item.text, config, vaultName)}</span>
         ${sourceIcon}
       </div>` : `<div style="margin-top:8px;font-size:.8em;color:${textColor};display:flex;align-items:center;gap:5px;">
         <span>from: <a href="${href}" style="color:var(--kb-link);text-decoration:none;">${src}</a></span>
       </div>`;
  const lastSubLn = maxSubLine(item.item.subs) || item.item.line;
  return `<div class="kanban-card"
    data-file="${item.filePath}"
    data-line="${item.item.line}"
    data-last-sub-line="${lastSubLn}"
    data-raw="${rawText.replace(/"/g, "&quot;")}"
    data-digits="${item.digits || ""}"
    data-tags='${JSON.stringify(item.item.tags).replace(/'/g, "&#39;")}'
    data-subs='${JSON.stringify(item.item.subs.map((s) => ({ line: s.line, text: s.text, tags: s.tags || [], subs: s.subs || [] }))).replace(/'/g, "&#39;")}'
    data-is-promoted="${item.isPromoted || false}"
    data-color="${cardColor || ""}"
    style="padding:10px 14px;margin:8px 0;border-radius:10px;background:var(--kb-card-bg);color:var(--kb-text);
           box-shadow:0 2px 8px rgba(0,0,0,.12);${border};${colorStyle}cursor:move;position:relative;text-align:left;">
    ${item.indent > 0 ? '<span class="demote-btn" style="position:absolute;top:4px;left:6px;font-size:0.75em;color:var(--kb-accent);line-height:1;cursor:pointer;">&#x25B6;</span>' : ""}
    ${bodyHTML}
    ${badge}
  </div>`;
}
function createCardNode(item, isMulti, currentNorm, config, vaultName, doc) {
  const wrap = doc.createElement("div");
  wrap.innerHTML = createCardHTML(item, isMulti, currentNorm, config, vaultName);
  return wrap.firstElementChild;
}
function hexLuminance(hex) {
  const clean = hex.replace(/^#/, "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (full.length !== 6)
    return 0.5;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const lin = (c) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function textOnBg(bgHex, lightText, darkText) {
  return hexLuminance(bgHex) > 0.179 ? darkText : lightText;
}
var APCA = {
  sRco: 0.2126729,
  sGco: 0.7151522,
  sBco: 0.072175,
  normBG: 0.56,
  normTXT: 0.57,
  revBG: 0.65,
  revTXT: 0.62,
  blkThrs: 0.022,
  blkClmp: 1.414,
  scale: 1.14,
  loBoWoffset: 0.027,
  loWoBoffset: 0.027,
  deltaYmin: 5e-4,
  loClip: 0.1
};
function sRGBtoY(hex) {
  const clean = hex.replace(/^#/, "");
  const chan = (h) => Math.pow(parseInt(h, 16) / 255, 2.4);
  return APCA.sRco * chan(clean.slice(0, 2)) + APCA.sGco * chan(clean.slice(2, 4)) + APCA.sBco * chan(clean.slice(4, 6));
}
function apcaLc(txtY, bgY) {
  const soften = (y) => y > APCA.blkThrs ? y : y + Math.pow(APCA.blkThrs - y, APCA.blkClmp);
  txtY = soften(txtY);
  bgY = soften(bgY);
  if (Math.abs(bgY - txtY) < APCA.deltaYmin)
    return 0;
  if (bgY > txtY) {
    const sapc2 = (Math.pow(bgY, APCA.normBG) - Math.pow(txtY, APCA.normTXT)) * APCA.scale;
    return (sapc2 < APCA.loClip ? 0 : sapc2 - APCA.loBoWoffset) * 100;
  }
  const sapc = (Math.pow(bgY, APCA.revBG) - Math.pow(txtY, APCA.revTXT)) * APCA.scale;
  return (sapc > -APCA.loClip ? 0 : sapc + APCA.loWoBoffset) * 100;
}
function columnTitleTextColor(bgHex, fallback, darkColor, thresholdPct) {
  if (!bgHex)
    return fallback;
  const lc = apcaLc(sRGBtoY(darkColor), sRGBtoY(bgHex));
  return Math.abs(lc) < clamp(thresholdPct, 0, 108) ? "#ffffff" : darkColor;
}
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
function hslToHex(h, s, l) {
  const sN = s / 100, lN = l / 100;
  const k = (n) => (n + h / 30) % 12;
  const a = sN * Math.min(lN, 1 - lN);
  const f = (n) => lN - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x) => Math.round(255 * x).toString(16).padStart(2, "0");
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}
function hexToHsl(hex) {
  const clean = hex.replace(/^#/, "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }
  return { h, s: s * 100, l: l * 100 };
}
function sameColorFamily(hexA, hexB) {
  const a = hexToHsl(hexA);
  const b = hexToHsl(hexB);
  const grayA = a.s < 12;
  const grayB = b.s < 12;
  if (grayA || grayB)
    return grayA === grayB;
  const d = Math.abs(a.h - b.h) % 360;
  return (d > 180 ? 360 - d : d) <= 25;
}
function buildColorCSS(config) {
  const cv = (val, fb) => val && val.trim() ? val.trim() : fb;
  const configuredDarkText = config.colorText && config.colorText.trim() ? config.colorText.trim() : "#1a1a1a";
  const overLimit = cv(config.colorColumnOverLimit, "#5c1a1a");
  const overText = textOnBg(overLimit, "#ffffff", configuredDarkText);
  const perColRules = Object.entries(config.columnColors).filter(([, c]) => c).map(([norm, color]) => {
    const text = columnTitleTextColor(color, configuredDarkText, config.colorColumnTitleDark, config.colorTextContrastThreshold);
    return `
      #kanban-wrapper [data-col-container="${norm}"]{background:${color};}
      #kanban-wrapper [data-col-norm="${norm}"]{background:${color};color:${text};}
    `;
  }).join("");
  return `
    :root{--kb-dialog-text:${cv(config.colorText, "var(--text-normal)")};--kb-dialog-muted:${cv(config.colorText, "var(--text-muted)")}}
    #kanban-wrapper{
      --kb-card-bg:#ffffff;
      --kb-col-bg:${cv(config.colorColumnBg, "var(--background-secondary)")};
      --kb-text:${cv(config.colorText, "var(--text-normal)")};
      --kb-accent:${cv(config.colorAccent, "var(--interactive-accent)")};
      --kb-link:${cv(config.colorLink, "var(--text-accent)")};
      --kb-family-self:${config.colorFamilySelf};
      --kb-family-parent:${config.colorFamilyParent};
      --kb-family-sibling:${config.colorFamilySibling};
      --kb-children-done:${config.allChildrenDoneColor};
      --kb-date-color:${config.colorDate};
      --kb-date-font:${config.fontDate};
      --kb-bold-color:${cv(config.colorBold, "color-mix(in srgb, var(--kb-text) 75%, black)")};
      --kb-italic-star-color:${cv(config.colorItalicStar, "color-mix(in srgb, var(--kb-text) 85%, white)")};
      --kb-italic-underscore-color:${cv(config.colorItalicUnderscore, "color-mix(in srgb, var(--kb-text) 55%, teal)")};
      color:var(--kb-text);
    }
    #kanban-wrapper [data-col-container]{background:var(--kb-col-bg);}
    #kanban-wrapper [data-col-norm]{background:var(--kb-col-bg);color:var(--kb-text);}
    #kanban-wrapper [data-col-norm][data-col-active="1"]{background:var(--kb-accent);color:var(--text-on-accent);font-weight:600;}
    #kanban-wrapper .kanban-card,.card-title{color:var(--kb-text);}
    #kanban-wrapper .kanban-card .kb-leave-open{display:none!important;}
    #kanban-wrapper .kanban-card:has(details[open]) .kb-leave-open{display:flex!important;}
    #kanban-wrapper .kanban-card:has(details[open]) .kb-leave-open-spacer{width:106px!important;}
    ${perColRules}
    #kanban-wrapper [data-col-container][data-col-overlimit="1"]{background:${overLimit}!important;}
    #kanban-wrapper [data-col-container][data-col-overlimit="1"] h4,
    #kanban-wrapper [data-col-container][data-col-overlimit="1"] .kb-col-count,
    #kanban-wrapper [data-col-container][data-col-overlimit="1"] .kb-col-add-btn{color:${overText}!important;}
    #kanban-wrapper [data-col-norm][data-col-overlimit="1"]{background:${overLimit}!important;color:${overText}!important;}`;
}
async function tagUntaggedRecurrentCards(app, paths, config) {
  const annotationRe = new RegExp(`@${config.normRecurrent}\\b`, "i");
  for (const filePath of paths) {
    const tFile = app.vault.getAbstractFileByPath(filePath);
    if (!tFile)
      continue;
    const lines = (await getCachedFileLines(app, filePath)).slice();
    let changed = false;
    const calloutIdx = lines.findIndex((l) => l.trim() === ARCHIVE_CALLOUT_HEADER);
    const scanLimit = calloutIdx >= 0 ? calloutIdx : lines.length;
    for (let i = 0; i < scanLimit; i++) {
      if (!annotationRe.test(lines[i]))
        continue;
      const myIndent = (lines[i].match(/^(\s*)/) || [""])[0].length;
      if (myIndent > 0)
        continue;
      const tags = extractTags(lines[i]);
      if (tags.some((t) => config.normKanban.includes(normalizeTag(t))))
        continue;
      const parsed = parseTaskLine(lines[i]);
      parsed.tags.push(config.recurrentColumn);
      if (parsed.checked === true)
        parsed.checked = false;
      lines[i] = serializeTaskLine(parsed);
      resetSubtreeForRecurrence(lines, entryAtLine(lines, filePath, config, i + 1)?.item.subs ?? [], config);
      if (!hasValidTriggers(lines[i], config.normRecurrent)) {
        const n = new Date();
        const skipStr = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
        lines[i] = setSkipDate(lines[i], skipStr);
      }
      changed = true;
    }
    if (changed)
      await vaultModify(app, tFile, lines.join("\n"));
  }
}
async function moveCheckedCardsToDone(app, paths, config) {
  if (!config.normDone)
    return;
  for (const filePath of paths) {
    const tFile = app.vault.getAbstractFileByPath(filePath);
    if (!tFile)
      continue;
    const lines = (await getCachedFileLines(app, filePath)).slice();
    let changed = false;
    for (let i = 0; i < lines.length; i++) {
      const parsed = parseTaskLine(lines[i]);
      const alreadyDone = parsed.tags.some((t) => normalizeTag(t) === config.normDone);
      if (parsed.checked === false && alreadyDone && parsed.leftOpen) {
        parsed.leftOpen = false;
        lines[i] = serializeTaskLine(parsed);
        changed = true;
        continue;
      }
      if (parsed.checked !== true)
        continue;
      let lineChanged = false;
      if (parsed.leftOpen) {
        parsed.leftOpen = false;
        lineChanged = true;
      }
      const hasOwnKanbanTag = parsed.tags.some((t) => matchesKanbanTag(t, config.normKanban));
      if (hasOwnKanbanTag && !alreadyDone) {
        const leavingMaybe = hasMaybeSomedayTag(parsed.tags, config);
        parsed.tags = parsed.tags.filter((t) => !matchesKanbanTag(t, config.normKanban));
        parsed.tags.push(config.doneColumn);
        if (!parsed.createdDate || leavingMaybe)
          parsed.createdDate = todayStr();
        lineChanged = true;
      } else if (!hasOwnKanbanTag && !parsed.doneDate && isInMaybeSomeday(entryAtLine(lines, filePath, config, i + 1), config)) {
        parsed.createdDate = todayStr();
        lineChanged = true;
      }
      if (!parsed.doneDate) {
        const n = new Date();
        parsed.doneDate = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
        lineChanged = true;
      }
      if (lineChanged) {
        lines[i] = serializeTaskLine(parsed);
        changed = true;
      }
    }
    if (changed)
      await vaultModify(app, tFile, lines.join("\n"));
  }
}
async function stampHandDeletedLines(app, paths, config) {
  for (const filePath of paths) {
    const tFile = app.vault.getAbstractFileByPath(filePath);
    if (!tFile)
      continue;
    const lines = (await getCachedFileLines(app, filePath)).slice();
    let changed = false;
    for (let i = 0; i < lines.length; i++) {
      const parsed = parseTaskLine(lines[i]);
      if (parsed.checked === null || parsed.deletedDate || !parsed.tags.some(isDeletedTag))
        continue;
      const today = todayStr();
      parsed.deletedDate = today;
      if (isInMaybeSomeday(entryAtLine(lines, filePath, config, i + 1), config))
        parsed.createdDate = today;
      lines[i] = serializeTaskLine(parsed);
      changed = true;
    }
    if (changed)
      await vaultModify(app, tFile, lines.join("\n"));
  }
}
async function stampMissingCreatedDates(app, paths, config) {
  const items = await collectItems(app, paths, config);
  const n = new Date();
  const todayStr2 = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
  const CREATED_RE = /%% @created:\d{4}-\d{2}-\d{2} %%/;
  const isDeleted = (node) => (node.tags ?? []).some((t) => normalizeTag(t) === "deleted");
  const isMaybeSomeday = (node) => (node.tags ?? []).some((t) => config.normMaybeSomeday.includes(normalizeTag(t)));
  const isRecurrent = (node) => !!config.normRecurrent && (node.tags ?? []).some((t) => normalizeTag(t) === config.normRecurrent);
  const byFile = /* @__PURE__ */ new Map();
  const visit = (filePath, node, isSubtask) => {
    if (isDeleted(node) || isMaybeSomeday(node) || isRecurrent(node))
      return;
    if ((!isSubtask || isCheckboxItem(node)) && !CREATED_RE.test(node.text)) {
      if (!byFile.has(filePath))
        byFile.set(filePath, []);
      byFile.get(filePath).push(node.line);
    }
    for (const sub of node.subs ?? [])
      visit(filePath, sub, true);
  };
  for (const card of items)
    visit(card.filePath, card.item, false);
  for (const [filePath, lineNums] of byFile) {
    const tFile = app.vault.getAbstractFileByPath(filePath);
    if (!tFile)
      continue;
    const lines = (await getCachedFileLines(app, filePath)).slice();
    let changed = false;
    for (const lineNum of lineNums) {
      const idx = lineNum - 1;
      if (idx < 0 || idx >= lines.length)
        continue;
      const parsed = parseTaskLine(lines[idx]);
      if (parsed.createdDate)
        continue;
      parsed.createdDate = todayStr2;
      lines[idx] = serializeTaskLine(parsed);
      changed = true;
    }
    if (changed)
      await vaultModify(app, tFile, lines.join("\n"));
  }
}
async function expandUncountedShorthand(app, paths) {
  for (const filePath of paths) {
    const tFile = app.vault.getAbstractFileByPath(filePath);
    if (!tFile)
      continue;
    const lines = (await getCachedFileLines(app, filePath)).slice();
    let changed = false;
    for (let i = 0; i < lines.length; i++) {
      const next = lines[i].replace(/%%\s*@ucc\s*%%/g, "%% @uncounted_children %%");
      if (next !== lines[i]) {
        lines[i] = next;
        changed = true;
      }
    }
    if (changed)
      await vaultModify(app, tFile, lines.join("\n"));
  }
}
var KANBAN_NARROW_BREAKPOINT = 700;
function isNarrowLayout(width) {
  const isPhone = /iPhone|iPod|(Android.*Mobile)/i.test(navigator.userAgent);
  return isPhone || width < KANBAN_NARROW_BREAKPOINT;
}
function buildColumnHeader(norm, col, config, doc) {
  const header = doc.createElement("div");
  header.className = "kb-col-header";
  header.style.cssText = "display:flex;align-items:center;margin-bottom:10px;padding:0 4px;";
  const titleColor = columnTitleTextColor(config.columnColors[norm] || "", "var(--kb-text)", config.colorColumnTitleDark, config.colorTextContrastThreshold);
  const shadowLen = config.columnTitleShadowLength;
  const titleShadow = shadowLen > 0 && titleColor.toLowerCase() !== "#ffffff" ? `text-shadow:${shadowLen}px ${shadowLen}px ${shadowLen / 2}px rgba(255,255,255,0.9);` : "";
  const h4 = doc.createElement("h4");
  h4.textContent = col.rawTag.replace(/^#/, "").toUpperCase();
  h4.style.cssText = `margin:0;flex-grow:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:bold;color:${titleColor};${titleShadow}${config.fontSizeColumnTitle ? `font-size:${config.fontSizeColumnTitle};` : ""}`;
  header.appendChild(h4);
  const countSpan = doc.createElement("span");
  countSpan.className = "kb-col-count";
  countSpan.textContent = String(col.cards.length);
  countSpan.style.cssText = `margin-right:6px;font-size:.75em;color:${titleColor};background:transparent;border:1px solid var(--background-modifier-border);border-radius:50%;width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;`;
  header.appendChild(countSpan);
  const btn = doc.createElement("button");
  btn.className = "kb-col-add-btn";
  btn.dataset.column = norm;
  if (norm !== config.normDone) {
    btn.textContent = "+";
    btn.style.cssText = `width:24px;height:24px;border-radius:50%;border:1px solid var(--background-modifier-border);background:none;cursor:pointer;display:flex;align-items:center;justify-content:center;color:${titleColor};flex-shrink:0;`;
    btn.dataset.tag = col.rawTag;
  } else {
    btn.textContent = "Archive";
    btn.style.cssText = `height:24px;padding:0 8px;border-radius:12px;border:1px solid var(--background-modifier-border);background:none;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:0.75em;color:${titleColor};flex-shrink:0;`;
  }
  header.appendChild(btn);
  return header;
}
function buildColumnShell(scroll, norm, col, doc) {
  const colDiv = doc.createElement("div");
  colDiv.dataset.colContainer = norm;
  scroll.appendChild(colDiv);
  const headerPlaceholder = doc.createElement("div");
  headerPlaceholder.className = "kb-col-header";
  colDiv.appendChild(headerPlaceholder);
  const zone = doc.createElement("div");
  zone.className = `drop-zone drop-zone-${norm}`;
  zone.style.cssText = "min-height:200px;border:2px dashed var(--background-modifier-border);border-right:none;border-radius:0;padding:5px;flex-grow:1;display:flex;flex-direction:column;";
  colDiv.appendChild(zone);
  return { colDiv, zone };
}
function updateColumnChrome(colDiv, norm, col, config, isNarrow, activeNorm, doc) {
  const colStyle = isNarrow ? `width:calc(100% - 16px);margin:0 8px 20px;padding:10px;` : `flex:0 1 var(--kb-col-w);min-width:${config.columnMinWidth}px;max-width:${config.columnMaxWidth}px;padding:10px 0 10px 0;margin:0;display:flex;flex-direction:column;`;
  colDiv.style.cssText = colStyle + (isNarrow ? `display:${norm === activeNorm ? "block" : "none"};` : "");
  const colMax = config.columnMaxCards[norm] || 0;
  if (colMax > 0 && col.cards.length > colMax)
    colDiv.dataset.colOverlimit = "1";
  else
    delete colDiv.dataset.colOverlimit;
  const oldHeader = colDiv.querySelector(":scope > .kb-col-header");
  const newHeader = buildColumnHeader(norm, col, config, doc);
  if (oldHeader)
    oldHeader.replaceWith(newHeader);
  else
    colDiv.insertBefore(newHeader, colDiv.firstChild);
}
function reconcileZoneCards(zone, cards, norm, config, vaultName, doc) {
  const existing = /* @__PURE__ */ new Map();
  zone.querySelectorAll(":scope > .kanban-card").forEach((el) => {
    existing.set(`${el.dataset.file}:${el.dataset.line}`, el);
  });
  const seen = /* @__PURE__ */ new Set();
  for (const card of cards) {
    const key = `${card.filePath}:${card.item.line}`;
    seen.add(key);
    const current = existing.get(key);
    const fresh = createCardNode(card, card.multiTag, norm, config, vaultName, doc);
    let node;
    if (current && current.outerHTML === fresh.outerHTML) {
      node = current;
    } else {
      if (current)
        current.replaceWith(fresh);
      node = fresh;
    }
    zone.appendChild(node);
  }
  for (const [key, el] of existing) {
    if (!seen.has(key))
      el.remove();
  }
  zone.querySelectorAll(".insert-slot").forEach((s) => s.remove());
  const insertSlot = (idx) => {
    const s = doc.createElement("div");
    s.className = "insert-slot";
    s.style.cssText = "height:0;border-top:2px dashed transparent;width:100%";
    s.dataset.index = String(idx);
    return s;
  };
  const cardEls = Array.from(zone.querySelectorAll(":scope > .kanban-card"));
  if (cardEls.length > 0)
    zone.insertBefore(insertSlot(0), cardEls[0]);
  cardEls.forEach((el, i) => {
    if (i < cardEls.length - 1)
      zone.insertBefore(insertSlot(i + 1), cardEls[i + 1]);
  });
  zone.appendChild(insertSlot(cardEls.length));
}
function reconcileColumns(scroll, columns, allNorms, activeNorm, isNarrow, config, vaultName, doc) {
  let tabBar = scroll.querySelector(":scope > .kb-tab-bar");
  if (isNarrow) {
    if (!tabBar) {
      tabBar = doc.createElement("div");
      tabBar.className = "kb-tab-bar";
      scroll.insertBefore(tabBar, scroll.firstChild);
    } else {
      tabBar.innerHTML = "";
      scroll.insertBefore(tabBar, scroll.firstChild);
    }
    tabBar.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;padding:4px 8px 14px;width:100%;box-sizing:border-box;touch-action:none;";
    for (const norm of allNorms) {
      const col = columns[norm];
      const tab = doc.createElement("button");
      tab.textContent = col.rawTag.replace(/^#/, "").toUpperCase();
      tab.style.cssText = `min-height:44px;padding:8px 18px;border-radius:22px;
        border:1px solid var(--background-modifier-border);
        font-size:.9em;cursor:pointer;
        transition:transform .1s,outline .1s;touch-action:none;`;
      tab.dataset.colNorm = norm;
      tab.dataset.colActive = norm === activeNorm ? "1" : "0";
      const tabMax = config.columnMaxCards[norm] || 0;
      if (tabMax > 0 && col.cards.length > tabMax)
        tab.dataset.colOverlimit = "1";
      tabBar.appendChild(tab);
    }
  } else if (tabBar) {
    tabBar.remove();
  }
  const existingCols = /* @__PURE__ */ new Map();
  scroll.querySelectorAll(":scope > [data-col-container]").forEach((el) => {
    existingCols.set(el.dataset.colContainer, el);
  });
  for (const [norm, el] of existingCols) {
    if (!allNorms.includes(norm))
      el.remove();
  }
  for (const norm of allNorms) {
    const col = columns[norm];
    let colDiv = existingCols.get(norm) ?? null;
    let zone;
    if (!colDiv) {
      const built = buildColumnShell(scroll, norm, col, doc);
      colDiv = built.colDiv;
      zone = built.zone;
    } else {
      zone = colDiv.querySelector(".drop-zone");
    }
    scroll.appendChild(colDiv);
    updateColumnChrome(colDiv, norm, col, config, isNarrow, activeNorm, doc);
    reconcileZoneCards(zone, col.cards, norm, config, vaultName, doc);
  }
}
function syncSearchBarWidth(wrapper) {
  const searchBar = wrapper.querySelector("#kb-search-bar");
  if (!searchBar)
    return;
  if (wrapper.dataset.narrow === "1") {
    searchBar.style.maxWidth = "";
    return;
  }
  const boardContentWidth = Array.from(
    wrapper.querySelectorAll("#kanban-scroll > [data-col-container]")
  ).reduce((sum, el) => sum + el.getBoundingClientRect().width, 0);
  searchBar.style.maxWidth = boardContentWidth > 0 ? `${boardContentWidth}px` : "";
}
async function buildBoard(app, containerEl, config, savedActiveCol) {
  _dialogDoc = containerEl.ownerDocument;
  const vaultName = app.vault.getName();
  const paths = await getTargetFilePaths(app, config);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (config.normRecurrent) {
    await tagUntaggedRecurrentCards(app, paths, config);
  }
  await moveCheckedCardsToDone(app, paths, config);
  await stampHandDeletedLines(app, paths, config);
  await stampMissingCreatedDates(app, paths, config);
  await expandUncountedShorthand(app, paths);
  let items = await collectItems(app, paths, config);
  const todayStrLater = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const laterToMove = items.filter((i) => {
    if (!i.item.tags.some((t) => normalizeTag(t) === config.normLater))
      return false;
    if (extractSkipDate(i.item.text) === todayStrLater)
      return false;
    if (!isLaterDueToday(i.item.text, today, config.normRecurrent))
      return false;
    const hasDate = !!parseCardDate(i.item.text);
    const hasTriggers = extractTriggerAnnotations(i.item.text, config.normRecurrent).some(isValidTriggerToken);
    if (!hasDate && !hasTriggers && hasDatedSub(i.item.subs))
      return false;
    return true;
  });
  if (laterToMove.length) {
    for (const item of laterToMove)
      await moveToColumn(app, item.filePath, item.item.line, item.item.tags, config.dueColumn, false, config, null, null, null, true);
    items = await collectItems(app, paths, config);
  }
  {
    const remainingLater = items.filter(
      (i) => i.item.tags.some((t) => normalizeTag(t) === config.normLater)
    );
    let anyLaterSubTriggered = false;
    for (const i of remainingLater) {
      if (await triggerDatedLaterSubs(app, i.item.subs, i.filePath, config, today))
        anyLaterSubTriggered = true;
    }
    if (anyLaterSubTriggered)
      items = await collectItems(app, paths, config);
  }
  if (config.normRecurrent) {
    const todayStr2 = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    const recurrentToMove = items.filter((i) => {
      if (!i.item.tags.some((t) => normalizeTag(t) === config.normRecurrent))
        return false;
      if (extractSkipDate(i.item.text) === todayStr2)
        return false;
      if (!hasRecurrentAnnotation(i.item.text, config.normRecurrent) || !hasValidTriggers(i.item.text, config.normRecurrent)) {
        return !hasChildWithTrigger(i.item.subs, config.normRecurrent);
      }
      const repeatDate = parseCardDate(i.item.text);
      if (repeatDate)
        return repeatDate <= today;
      const triggers = extractTriggerAnnotations(i.item.text, config.normRecurrent);
      return matchesTriggerAnnotations(triggers, today);
    });
    if (recurrentToMove.length) {
      for (const item of recurrentToMove)
        await moveToColumn(app, item.filePath, item.item.line, item.item.tags, config.dueColumn, false, config, null, null, null, true);
      items = await collectItems(app, paths, config);
    }
    let anySubTriggered = false;
    for (const i of items) {
      if (!i.item.tags.some((t) => normalizeTag(t) === config.normRecurrent))
        continue;
      if (await triggerRecurrentSubs(app, i.item.subs, i.filePath, config, today, todayStr2))
        anySubTriggered = true;
    }
    if (anySubTriggered)
      items = await collectItems(app, paths, config);
    if (await popOrphanedRecurrentSubs(app, items, config))
      items = await collectItems(app, paths, config);
  }
  if (await promoteDependentSubtasks(app, items, config))
    items = await collectItems(app, paths, config);
  for (const i of items)
    pendingForceExpand.delete(forceExpandKey(i.filePath, i.item.line));
  if (leaveOpenMarks.size) {
    const stillBlocked = new Set(
      items.filter((i) => isArchiveBlocked(i, config)).map((i) => leaveOpenKey(i.filePath, i.item.text))
    );
    for (const key of Array.from(leaveOpenMarks)) {
      if (!stillBlocked.has(key))
        leaveOpenMarks.delete(key);
    }
  }
  const columns = groupByColumns(items, config);
  await assignInitialOrders(app, columns, config);
  const laterColData = columns[config.normLater];
  if (laterColData) {
    laterColData.cards.sort((a, b) => {
      const da = parseCardDate(a.item.text);
      const db = parseCardDate(b.item.text);
      if (!da && !db)
        return 0;
      if (!da)
        return 1;
      if (!db)
        return -1;
      return da.getTime() - db.getTime();
    });
  }
  const boardDoc = containerEl.ownerDocument;
  let _colorCss = boardDoc.getElementById("kanban-color-vars");
  if (!_colorCss) {
    _colorCss = boardDoc.createElement("style");
    _colorCss.id = "kanban-color-vars";
    boardDoc.head.appendChild(_colorCss);
  }
  _colorCss.textContent = buildColorCSS(config);
  const openCardSel = `.kanban-card:not([style*="display: none"]) details[open]`;
  let _css = boardDoc.getElementById("kanban-board-styles");
  if (!_css) {
    _css = boardDoc.createElement("style");
    _css.id = "kanban-board-styles";
    boardDoc.head.appendChild(_css);
  }
  _css.textContent = `
      #kanban-scroll::-webkit-scrollbar{height:8px}
      .kanban-card{-webkit-user-select:none;user-select:none;touch-action:none;}
      .drop-zone{touch-action:none;}
      #kanban-wrapper [data-col-container]:last-child .drop-zone{border-right:2px dashed var(--background-modifier-border);}
      .kanban-card.kh-self{outline:4px solid var(--kb-family-self)!important;background:color-mix(in srgb,var(--kb-family-self) 20%,var(--kb-card-bg))!important;}
      .kanban-card.kh-parent{outline:4px solid var(--kb-family-parent)!important;background:color-mix(in srgb,var(--kb-family-parent) 20%,var(--kb-card-bg))!important;}
      .kanban-card.kh-sibling{outline:4px solid var(--kb-family-sibling)!important;background:color-mix(in srgb,var(--kb-family-sibling) 20%,var(--kb-card-bg))!important;}
      #kanban-wrapper[data-narrow="0"] #kanban-scroll>[data-col-container]:has(${openCardSel}){flex:1 0 calc(${config.expandedColumnWidthMultiplier} * var(--kb-col-w))!important;min-width:var(--kb-col-w)!important;max-width:max-content!important;}
      @media(max-width:700px){
        #kanban-scroll{flex-direction:column;overflow-x:hidden;}
        #kanban-scroll>div{flex:none!important;width:calc(100% - 16px)!important;max-width:none!important;margin:0 8px 16px!important;}
      }`;
  let wrapper = containerEl.querySelector("#kanban-wrapper");
  let scroll;
  if (!wrapper) {
    wrapper = containerEl.createEl("div", { attr: { id: "kanban-wrapper" } });
    scroll = wrapper.createEl("div", {
      attr: {
        id: "kanban-scroll",
        style: "display:flex;overflow-x:auto;gap:0;padding:12px 0;-webkit-overflow-scrolling:touch;"
      }
    });
  } else {
    scroll = wrapper.querySelector("#kanban-scroll");
  }
  if (!wrapper.querySelector("#kb-search-bar")) {
    const searchBar = boardDoc.createElement("div");
    searchBar.id = "kb-search-bar";
    searchBar.style.cssText = "display:flex;gap:8px;align-items:center;padding:10px 6px 0;box-sizing:border-box;";
    searchBar.innerHTML = `
      <input id="kb-search-input" type="text" placeholder="Filter cards\u2026 (supports * and ?)"
        style="flex:1;padding:7px 10px;border:1px solid var(--background-modifier-border);
               border-radius:6px;background:var(--background-primary);color:var(--kb-text);
               font-size:.9em;box-sizing:border-box;">
      <button id="kb-search-clear" type="button"
        style="padding:7px 14px;border:1px solid var(--background-modifier-border);
               border-radius:6px;background:var(--background-secondary);color:var(--kb-text);
               cursor:pointer;font-size:.9em;white-space:nowrap;">Clear</button>`;
    wrapper.insertBefore(searchBar, wrapper.firstChild);
  }
  const isNarrow = isNarrowLayout(
    wrapper.clientWidth > 0 ? wrapper.clientWidth : window.innerWidth
  );
  wrapper.dataset.narrow = isNarrow ? "1" : "0";
  const allNorms = Object.keys(columns).filter(
    (norm) => norm !== config.normDue || columns[norm].cards.length > 0
  );
  let activeNorm = savedActiveCol && allNorms.includes(savedActiveCol) ? savedActiveCol : config.normStart;
  if (!allNorms.includes(activeNorm))
    activeNorm = allNorms[0];
  const colCount = Math.max(1, allNorms.length);
  wrapper.style.setProperty(
    "--kb-col-w",
    `clamp(${config.columnMinWidth}px, calc(100% / ${colCount}), ${config.columnMaxWidth}px)`
  );
  reconcileColumns(scroll, columns, allNorms, activeNorm, isNarrow, config, vaultName, boardDoc);
  syncSearchBarWidth(wrapper);
  let statusEl = wrapper.querySelector("#kanban-status");
  if (!statusEl) {
    statusEl = wrapper.createEl("p", {
      attr: {
        id: "kanban-status",
        style: "margin-top:20px;text-align:center;color:var(--text-muted);font-size:.9em;"
      }
    });
  }
  statusEl.textContent = `Found: ${items.length} items`;
}
var LETTER_SPELLINGS = {
  "\xE4": ["a", "ae", "e"],
  "\xF6": ["o", "oe"],
  "\xFC": ["u", "ue"],
  "\xDF": ["ss", "s"],
  "\xE5": ["a", "aa"],
  "\xE6": ["ae", "a", "e"],
  "\xF8": ["o", "oe"],
  "\u0153": ["oe", "o"],
  "\u0142": ["l"],
  "\u0111": ["d"],
  "\xF0": ["d"],
  "\xFE": ["th"],
  "\u0131": ["i"]
};
function letterSpellings(ch) {
  return LETTER_SPELLINGS[ch] ?? [ch.normalize("NFD").replace(/[̀-ͯ]/g, "")];
}
function foldFilterQuery(query) {
  let folded = "";
  for (const ch of query.toLowerCase().replace(/\s+/g, "").normalize("NFC"))
    folded += letterSpellings(ch)[0];
  return folded;
}
function spellingGraph(text) {
  const edges = [[]];
  let from = 0;
  for (const ch of text.normalize("NFC")) {
    const spellings = letterSpellings(ch).filter((s) => s !== "");
    if (spellings.length === 0)
      continue;
    const lastSteps = [];
    for (const spelling of spellings) {
      const chars = Array.from(spelling);
      let at = from;
      for (const c of chars.slice(0, -1)) {
        const next = edges.push([]) - 1;
        edges[at].push([c, next]);
        at = next;
      }
      lastSteps.push([at, chars[chars.length - 1]]);
    }
    const to = edges.push([]) - 1;
    for (const [at, c] of lastSteps)
      edges[at].push([c, to]);
    from = to;
  }
  return edges;
}
function matchesFilter(edges, pattern) {
  const m = pattern.length;
  const reached = new Uint8Array(edges.length * (m + 1));
  for (let node = 0; node < edges.length; node++) {
    const base = node * (m + 1);
    reached[base] = 1;
    for (let j = 0; j < m; j++) {
      if (reached[base + j] && pattern[j] === "*")
        reached[base + j + 1] = 1;
    }
    if (reached[base + m])
      return true;
    for (const [ch, to] of edges[node]) {
      const toBase = to * (m + 1);
      for (let j = 0; j < m; j++) {
        if (!reached[base + j])
          continue;
        const p = pattern[j];
        if (p === "*")
          reached[toBase + j] = 1;
        else if (p === "?" || p === ch)
          reached[toBase + j + 1] = 1;
      }
    }
  }
  return false;
}
function attachListeners(boardEl, config, app, refresh) {
  const ownerDoc = () => boardEl.ownerDocument;
  const refreshSoon = () => {
    boardEl.win.setTimeout(refresh, 50);
  };
  let draggedCard = null;
  let currentInsertIndex = -1;
  let familyIsolateTimer = null;
  const cardKey = (card) => `${card.dataset.file}:${card.dataset.line}`;
  const cardDataFrom = (el) => {
    const c = el?.closest(".kanban-card");
    if (!c)
      return null;
    return {
      filePath: c.dataset.file,
      lineNum: parseInt(c.dataset.line, 10),
      originalTags: JSON.parse(c.dataset.tags),
      isPromoted: c.dataset.isPromoted === "true",
      subs: c.dataset.subs ? JSON.parse(c.dataset.subs) : [],
      rawText: c.dataset.raw || ""
    };
  };
  const siblingDataFrom = (zone) => Array.from(zone.querySelectorAll(".kanban-card")).map((c) => {
    const digits = c.dataset.digits || "99999";
    return { digits, len: magLen(digits) };
  }).sort((a, b) => compareDigits(a.digits, b.digits));
  const highlightNearestSlot = (zone, clientY) => {
    const rect = zone.getBoundingClientRect();
    const y = clientY - rect.top;
    let nearest = null, minDist = Infinity;
    zone.querySelectorAll(".insert-slot").forEach((slot) => {
      const sr = slot.getBoundingClientRect();
      const dist = Math.abs(sr.top + sr.height / 2 - rect.top - y);
      if (dist < minDist) {
        minDist = dist;
        nearest = slot;
      }
    });
    ownerDoc().querySelectorAll(".insert-slot").forEach(
      (s) => s.style.borderTopColor = "transparent"
    );
    if (nearest) {
      nearest.style.borderTopColor = "var(--kb-accent)";
      currentInsertIndex = parseInt(nearest.dataset.index, 10);
    }
  };
  const resolveTargetNorm = (zone) => {
    const m = zone.className.match(/drop-zone-([\w-]+)/);
    return m ? m[1] : null;
  };
  const clearHighlights = () => {
    boardEl.querySelectorAll(".kanban-card").forEach(
      (c) => c.classList.remove("kh-self", "kh-parent", "kh-sibling")
    );
  };
  const subsHasLine = (subs, line) => subs.some((s) => s.line === line);
  const subsHasLineDeep = (subs, line) => subs.some((s) => s.line === line || subsHasLineDeep(s.subs || [], line));
  const topParentOf = (card, allCards) => {
    const file = card.dataset.file;
    let topParent = card;
    for (let safety = 0; safety < 20; safety++) {
      const tpLine = parseInt(topParent.dataset.line, 10);
      const parent = allCards.find(
        (o) => o !== topParent && o.dataset.file === file && subsHasLineDeep(JSON.parse(o.dataset.subs || "[]"), tpLine)
      );
      if (!parent)
        break;
      topParent = parent;
    }
    return topParent;
  };
  const familyFromRoot = (topParent, allCards) => {
    const file = topParent.dataset.file;
    const family = /* @__PURE__ */ new Set([topParent]);
    const queue = [topParent];
    while (queue.length) {
      const curr = queue.shift();
      const subs = JSON.parse(curr.dataset.subs || "[]");
      for (const other of allCards) {
        if (family.has(other) || other.dataset.file !== file)
          continue;
        if (subsHasLineDeep(subs, parseInt(other.dataset.line, 10))) {
          family.add(other);
          queue.push(other);
        }
      }
    }
    return family;
  };
  const applyHighlights = (card) => {
    clearHighlights();
    const file = card.dataset.file;
    const allCards = Array.from(boardEl.querySelectorAll(".kanban-card"));
    const topParent = topParentOf(card, allCards);
    const family = familyFromRoot(topParent, allCards);
    const ownSubs = JSON.parse(card.dataset.subs || "[]");
    const children = new Set(
      allCards.filter(
        (o) => o !== card && o.dataset.file === file && subsHasLine(ownSubs, parseInt(o.dataset.line, 10))
      )
    );
    if (family.size === 1 && topParent === card)
      return;
    topParent.classList.add("kh-self");
    for (const member of family) {
      if (member === topParent)
        continue;
      member.classList.add(children.has(member) ? "kh-sibling" : "kh-parent");
    }
  };
  function onMouseOver(e) {
    const card = e.target.closest(".kanban-card");
    if (!card)
      return;
    if (!card.classList.contains("kh-self"))
      applyHighlights(card);
  }
  function onMouseOut(e) {
    const toEl = e.relatedTarget;
    if (!toEl?.closest(".kanban-card"))
      clearHighlights();
  }
  const isNarrowNow = () => boardEl.dataset.narrow === "1";
  const normalizeHaystack = (s) => s.toLowerCase().replace(/[*_`]/g, "").replace(/\s+/g, "");
  const subsSearchText = (subs) => (subs || []).map((s) => (s.text || "") + subsSearchText(s.subs || [])).join("");
  const cardSearchText = (card) => {
    let subs = [];
    try {
      subs = JSON.parse(card.dataset.subs || "[]");
    } catch {
    }
    return normalizeHaystack((card.dataset.raw || "") + subsSearchText(subs));
  };
  const searchGraphs = /* @__PURE__ */ new WeakMap();
  const cardSearchGraph = (card) => {
    const text = cardSearchText(card);
    let entry = searchGraphs.get(card);
    if (!entry || entry.text !== text) {
      entry = { text, graph: spellingGraph(text) };
      searchGraphs.set(card, entry);
    }
    return entry.graph;
  };
  const restoreNarrowActiveColumn = () => {
    if (!isNarrowNow())
      return;
    const activeNorm = boardEl.querySelector(
      '[data-col-norm][data-col-active="1"]'
    )?.dataset.colNorm;
    boardEl.querySelectorAll("[data-col-container]").forEach((colDiv) => {
      colDiv.style.display = colDiv.dataset.colContainer === activeNorm ? "block" : "none";
    });
  };
  const showNarrowColumnsWithMatches = () => {
    if (!isNarrowNow())
      return;
    boardEl.querySelectorAll("[data-col-container]").forEach((colDiv) => {
      const anyVisible = Array.from(colDiv.querySelectorAll(".kanban-card")).some(
        (c) => c.style.display !== "none"
      );
      colDiv.style.display = anyVisible ? "block" : "none";
    });
  };
  const applyFilterInner = () => {
    const allCards = Array.from(boardEl.querySelectorAll(".kanban-card"));
    const isolatedRootKey = boardEl.dataset.familyIsolate;
    if (isolatedRootKey) {
      const root = allCards.find((c) => cardKey(c) === isolatedRootKey);
      if (root) {
        const family = familyFromRoot(root, allCards);
        allCards.forEach((c) => {
          c.style.display = family.has(c) ? "" : "none";
        });
        showNarrowColumnsWithMatches();
        return;
      }
      delete boardEl.dataset.familyIsolate;
    }
    const searchInput = boardEl.querySelector("#kb-search-input");
    const query = foldFilterQuery(searchInput?.value ?? "");
    if (!query) {
      allCards.forEach((c) => {
        c.style.display = "";
      });
      restoreNarrowActiveColumn();
      return;
    }
    const pattern = Array.from(query);
    const matches = /* @__PURE__ */ new Map();
    for (const card of allCards)
      matches.set(card, matchesFilter(cardSearchGraph(card), pattern));
    const rootOf = /* @__PURE__ */ new Map();
    const familyMatches = /* @__PURE__ */ new Set();
    for (const card of allCards) {
      const root = topParentOf(card, allCards);
      rootOf.set(card, root);
      if (matches.get(card))
        familyMatches.add(root);
    }
    for (const card of allCards) {
      const show = matches.get(card) || familyMatches.has(rootOf.get(card));
      card.style.display = show ? "" : "none";
    }
    showNarrowColumnsWithMatches();
  };
  const applyFilter = () => {
    const viewContent = boardEl.closest(".view-content");
    const prevScrollTop = viewContent?.scrollTop;
    applyFilterInner();
    if (viewContent && prevScrollTop !== void 0) {
      viewContent.scrollTop = prevScrollTop;
      viewContent.win.requestAnimationFrame(() => {
        viewContent.scrollTop = prevScrollTop;
      });
    }
  };
  const resetFilters = () => {
    const hadIsolation = !!boardEl.dataset.familyIsolate;
    const hadQuery = !!searchInputEl?.value;
    if (!hadIsolation && !hadQuery)
      return;
    delete boardEl.dataset.familyIsolate;
    if (searchInputEl)
      searchInputEl.value = "";
    applyFilter();
  };
  const searchInputEl = boardEl.querySelector("#kb-search-input");
  const searchClearEl = boardEl.querySelector("#kb-search-clear");
  const toggleFamilyIsolation = (card) => {
    const allCards = Array.from(boardEl.querySelectorAll(".kanban-card"));
    const topParent = topParentOf(card, allCards);
    if (topParent === card && familyFromRoot(topParent, allCards).size === 1)
      return;
    const rootKey = cardKey(topParent);
    if (boardEl.dataset.familyIsolate === rootKey) {
      delete boardEl.dataset.familyIsolate;
    } else {
      boardEl.dataset.familyIsolate = rootKey;
      if (searchInputEl)
        searchInputEl.value = "";
    }
    applyFilter();
  };
  const onSearchInput = () => {
    if (familyIsolateTimer) {
      clearTimeout(familyIsolateTimer);
      familyIsolateTimer = null;
    }
    delete boardEl.dataset.familyIsolate;
    applyFilter();
  };
  const onSearchClear = () => {
    resetFilters();
    searchInputEl?.focus();
  };
  searchInputEl?.addEventListener("input", onSearchInput);
  searchClearEl?.addEventListener("click", onSearchClear);
  applyFilter();
  async function openCardColorDialog(card) {
    const filePath = card.dataset.file;
    const lineNum = parseInt(card.dataset.line, 10);
    const existing = card.dataset.color || null;
    const vaultName = app.vault.getName();
    const title = buildParentPreviewHTML(card.dataset.raw || "", config, vaultName);
    let subs = [];
    let tree = [];
    let uncounted = false;
    let uncountedChildren = false;
    try {
      const { lines } = await readFileLines(app, filePath);
      const fileItems = parseFileEntries(lines, filePath, config);
      const cardEntry = fileItems.find((f) => f.item.line === lineNum);
      subs = cardEntry?.item.subs || [];
      tree = buildDialogTree(lines, subs);
      uncounted = isUncountedText(cardEntry?.item.text ?? "");
      uncountedChildren = isUncountedChildrenText(cardEntry?.item.text ?? "");
    } catch {
    }
    showCardColorDialog(
      app,
      existing,
      title,
      lineNum,
      tree,
      config,
      uncounted,
      uncountedChildren,
      async (hex) => {
        await updateCardColor(app, filePath, lineNum, hex);
        refreshSoon();
      },
      async (newUncounted, newUncountedChildren) => {
        await setLineUncountedFlags(app, filePath, lineNum, { uncounted: newUncounted, uncountedChildren: newUncountedChildren });
        refreshSoon();
      },
      // The whole session's pending reorders/reparents, already folded into
      // `finalTree` — applySubtaskTree re-derives the card's current line
      // range fresh and replaces it in one splice (see its own doc comment
      // for why re-deriving beats trusting this dialog's open-time lines).
      async (finalTree) => {
        await applySubtaskTree(app, filePath, lineNum, { id: lineNum, raw: "", trailingRaw: [], children: finalTree }, config);
        refreshSoon();
      },
      async () => {
        const lastLine = parseInt(card.dataset.lastSubLine || `${lineNum}`, 10);
        const changed = await deleteCardOrSubtask(
          app,
          filePath,
          lineNum,
          lastLine,
          config,
          true,
          subs.length > 0,
          subs,
          card.dataset.isPromoted === "true"
        );
        if (changed)
          refreshSoon();
      },
      // Same immediate-save semantics as the board's own inline subtask
      // editor (onSubDblClick): commits right away, independent of this
      // dialog's Apply/Cancel gate for color/reorder.
      async (subLine, newText) => {
        await editCardText(app, filePath, subLine, newText);
        refreshSoon();
        try {
          const { lines } = await readFileLines(app, filePath);
          const rawLine = (lines[subLine - 1] || "").replace(/^\s+/, "");
          return renderSubtaskPreviewHTML({ text: rawLine, line: subLine }, config);
        } catch {
          return null;
        }
      },
      // Same soft-delete protection as the board's own subtask editor
      // (onSubDblClick): a subtask something else depends on is always just
      // marked deleted, never physically removed (see deleteCardOrSubtask).
      async (subLine) => {
        const siblingArr = findSiblingArrayContaining(subs, subLine);
        const idx = siblingArr?.findIndex((s) => s.line === subLine) ?? -1;
        const node = idx >= 0 ? siblingArr[idx] : null;
        const hasDependents = !!(node && siblingArr && isDependedOn(node, siblingArr, idx));
        const lastLine = maxSubLine(node?.subs || []) || subLine;
        const ok = await deleteCardOrSubtask(app, filePath, subLine, lastLine, config, false, false, [], false, hasDependents);
        if (ok)
          refreshSoon();
        return ok;
      },
      hasMaybeSomedayTag(JSON.parse(card.dataset.tags || "[]"), config)
    );
  }
  const hasOwnClickEffect = (target) => {
    if (target.closest("a,button,.promote-icon,.kb-left-open-icon,.demote-btn,.kb-date-label,.kb-trigger-label,.kb-sub-check,.kb-add-sub")) {
      return true;
    }
    const titleDiv = target.closest(".card-title");
    return !!titleDiv?.hasAttribute("onclick");
  };
  function onCardClick(e) {
    const card = e.target.closest(".kanban-card");
    if (!card) {
      if (familyIsolateTimer) {
        clearTimeout(familyIsolateTimer);
        familyIsolateTimer = null;
      }
      resetFilters();
      return;
    }
    applyHighlights(card);
    if (familyIsolateTimer)
      clearTimeout(familyIsolateTimer);
    if (hasOwnClickEffect(e.target)) {
      familyIsolateTimer = null;
      return;
    }
    if (e.detail > 1) {
      familyIsolateTimer = null;
    } else {
      familyIsolateTimer = setTimeout(() => {
        familyIsolateTimer = null;
        toggleFamilyIsolation(card);
      }, 300);
    }
  }
  function onParentLinkClick(e) {
    const link = e.target.closest(".kb-parent-link");
    if (!link)
      return;
    if (e.target.closest("a"))
      return;
    e.stopImmediatePropagation();
    const row = link.closest(".kb-parent-row");
    if (!row)
      return;
    const file = row.dataset.parentFile;
    const line = row.dataset.parentLine;
    const findParentCard = () => Array.from(boardEl.querySelectorAll(".kanban-card")).find((c) => c.dataset.file === file && c.dataset.line === line) ?? null;
    const jumpToParent = () => {
      const parentCard = findParentCard();
      if (!parentCard)
        return;
      parentCard.querySelector("details")?.setAttribute("open", "");
      parentCard.scrollIntoView({ behavior: "smooth", block: "center" });
      applyHighlights(parentCard);
    };
    if (isNarrowNow()) {
      const parentCol = findParentCard()?.closest("[data-col-container]")?.dataset.colContainer;
      const wrapper = ownerDoc().getElementById("kanban-wrapper");
      if (parentCol && wrapper && wrapper.dataset.activeCol !== parentCol) {
        wrapper.dataset.activeCol = parentCol;
        refresh();
        boardEl.win.requestAnimationFrame(() => boardEl.win.setTimeout(jumpToParent, 50));
        return;
      }
    }
    jumpToParent();
  }
  async function doMove(card, targetNorm, zone) {
    if (!card)
      return;
    const targetTag = config.kanban.find(
      (t) => normalizeTag(t) === targetNorm
    );
    if (!targetTag)
      return;
    if (config.normProject.includes(targetNorm) && card.subs.length === 0 && !card.isPromoted) {
      const plainTitle = card.rawText.replace(/#[\w-]+/g, "").replace(/\s+/g, " ").trim();
      const confirmed = await showConfirmDialog(app, `Create a project document for "${plainTitle}"?`);
      if (confirmed) {
        await moveCardToNewDoc(app, card.filePath, card.lineNum, plainTitle, targetTag, config);
        refreshSoon();
        currentInsertIndex = -1;
        return;
      }
    }
    const isDone = targetNorm === config.normDone;
    const siblings = zone ? siblingDataFrom(zone) : [];
    const insertIdx = zone && currentInsertIndex >= 0 ? currentInsertIndex : siblings.length;
    const isMulti = card.originalTags.map(normalizeTag).filter((t) => config.normKanban.includes(t)).length > 1;
    const newCalc = calcInsertOrder(siblings, insertIdx, isMulti);
    const colTitle = targetTag.replace(/^#/, "").replace(/\b\w/g, (l) => l.toUpperCase());
    const wasLater = card.originalTags.some((t) => normalizeTag(t) === config.normLater);
    if (config.normRecurrent && targetNorm === config.normRecurrent) {
      const { lines } = await readFileLines(app, card.filePath);
      const lineTxt = lines[card.lineNum - 1] || "";
      if (!hasValidTriggers(lineTxt, config.normRecurrent) && !hasChildWithTrigger(card.subs, config.normRecurrent)) {
        showRecurrentTriggerDialog(app, async (trigger) => {
          await moveToColumn(app, card.filePath, card.lineNum, card.originalTags, targetTag, false, config, null, newCalc.digits, trigger, wasLater);
          await uncheckSubtasks(app, card.filePath, card.subs, config);
          refreshSoon();
        }, [], extractRepeatSpec(lineTxt));
        return;
      }
      const ok = await moveToColumn(app, card.filePath, card.lineNum, card.originalTags, targetTag, false, config, null, newCalc.digits, null, wasLater);
      if (ok)
        await uncheckSubtasks(app, card.filePath, card.subs, config);
      if (ok)
        refreshSoon();
    } else if (targetNorm === config.normLater) {
      const { lines } = await readFileLines(app, card.filePath);
      const lineTxt = lines[card.lineNum - 1] || "";
      const dateMatch = lineTxt.replace(/%%[\s\S]*?@\s*\d+\s*[cx]?\s*%%/g, "").trim().match(/@(\d{4}-\d{2}-\d{2})/);
      const existing = dateMatch ? new Date(dateMatch[1] + "T00:00:00") : null;
      const defDate = toDateInputValue(getDefaultDate(existing));
      showDateDialog(
        `Set date for ${colTitle}`,
        defDate,
        app,
        async (dateStr) => {
          await moveToColumn(
            app,
            card.filePath,
            card.lineNum,
            card.originalTags,
            targetTag,
            false,
            config,
            dateStr,
            newCalc.digits,
            null,
            dateStr === null
          );
          refreshSoon();
        }
      );
    } else {
      const ok = await moveToColumn(
        app,
        card.filePath,
        card.lineNum,
        card.originalTags,
        targetTag,
        isDone,
        config,
        null,
        newCalc.digits,
        null,
        wasLater
      );
      if (ok)
        refreshSoon();
    }
    currentInsertIndex = -1;
  }
  async function onSubCheckClick(e) {
    const cb = e.target.closest(".kb-sub-check");
    if (!cb)
      return;
    e.stopPropagation();
    const card = cb.closest(".kanban-card");
    if (!card)
      return;
    const filePath = card.dataset.file;
    const subLineNum = parseInt(cb.dataset.subLine, 10);
    if (!filePath || isNaN(subLineNum) || subLineNum < 1)
      return;
    const { tFile, lines } = await readFileLines(app, filePath);
    if (subLineNum > lines.length)
      return;
    const parsed = parseTaskLine(lines[subLineNum - 1]);
    if (parsed.checked === null)
      return;
    parsed.checked = !parsed.checked;
    if (parsed.checked) {
      const n = new Date();
      parsed.doneDate = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
      parsed.leftOpen = false;
      if (isInMaybeSomeday(entryAtLine(lines, filePath, config, subLineNum), config))
        parsed.createdDate = parsed.doneDate;
    } else {
      parsed.doneDate = null;
    }
    lines[subLineNum - 1] = serializeTaskLine(parsed);
    await writeFileLines(app, tFile, lines);
    refresh();
  }
  async function onAddSubClick(e) {
    const btn = e.target.closest(".kb-add-sub");
    if (!btn)
      return;
    e.stopPropagation();
    const card = btn.closest(".kanban-card");
    if (!card)
      return;
    const filePath = card.dataset.file;
    const cardLine = parseInt(card.dataset.line, 10);
    const afterLine = parseInt(card.dataset.lastSubLine, 10);
    const tags = JSON.parse(card.dataset.tags || "[]");
    const normTags = tags.map(normalizeTag);
    const isLater = normTags.some((t) => t === config.normLater);
    const isRecurrent = !!(config.normRecurrent && normTags.some((t) => t === config.normRecurrent));
    const parentRaw = card.dataset.raw || "";
    const parentHasWorkingTrigger = !!config.normRecurrent && hasRecurrentAnnotation(parentRaw, config.normRecurrent) && hasValidTriggers(parentRaw, config.normRecurrent);
    const doAdd = async (text) => {
      if (await addSubtaskToCard(app, filePath, afterLine, cardLine, text))
        refreshSoon();
    };
    showSubtaskDialog(app, async (text) => {
      if (isLater) {
        const defDate = toDateInputValue(getDefaultDate());
        showDateDialog("Set date for subtask", defDate, app, async (dateStr) => {
          await doAdd(dateStr ? appendToFirstLine(text, dateStr) : text);
        });
      } else if (isRecurrent) {
        showRecurrentTriggerDialog(app, async (triggerStr) => {
          const n = new Date();
          const skipStr = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
          const triggerPart = triggerStr ? ` ${triggerStr}` : "";
          await doAdd(appendToFirstLine(text, `@${config.normRecurrent}${triggerPart} %% @skip:${skipStr} %%`));
        }, [], null, { allowNoTrigger: parentHasWorkingTrigger });
      } else {
        await doAdd(text);
      }
    });
  }
  async function onPromoteClick(e) {
    const icon = e.target.closest(".promote-icon");
    if (!icon)
      return;
    e.stopPropagation();
    const card = icon.closest(".kanban-card");
    if (!card)
      return;
    await promoteSubToChild(
      app,
      card.dataset.file,
      parseInt(icon.dataset.line, 10),
      icon.dataset.parentTag,
      icon.dataset.parentDigits || "0",
      config,
      refreshSoon
    );
  }
  async function onLeftOpenIconClick(e) {
    const icon = e.target.closest(".kb-left-open-icon");
    if (!icon)
      return;
    e.stopPropagation();
    const card = icon.closest(".kanban-card");
    if (!card)
      return;
    const filePath = card.dataset.file;
    const lineNum = parseInt(icon.dataset.line, 10);
    if (!filePath || isNaN(lineNum) || lineNum < 1)
      return;
    try {
      const { tFile, lines } = await readFileLines(app, filePath);
      if (lineNum > lines.length)
        return;
      const parsed = parseTaskLine(lines[lineNum - 1]);
      if (!parsed.leftOpen)
        return;
      parsed.leftOpen = false;
      lines[lineNum - 1] = serializeTaskLine(parsed);
      await writeFileLines(app, tFile, lines);
    } catch (err) {
      console.error("onLeftOpenIconClick failed:", err);
      return;
    }
    refresh();
  }
  async function onDemoteClick(e) {
    const btn = e.target.closest(".demote-btn");
    if (!btn)
      return;
    e.stopPropagation();
    const card = btn.closest(".kanban-card");
    if (!card)
      return;
    const filePath = card.dataset.file;
    const lineNum = parseInt(card.dataset.line, 10);
    const { tFile, lines } = await readFileLines(app, filePath);
    if (lineNum < 1 || lineNum > lines.length)
      return;
    const entry = entryAtLine(lines, filePath, config, lineNum);
    const returnsToRecurrent = returnsUnderRecurringCard(lines[lineNum - 1], entry?.parentRef ?? null, config);
    const parsed = parseTaskLine(lines[lineNum - 1]);
    parsed.tags = parsed.tags.filter((t) => !config.normKanban.includes(normalizeTag(t)));
    if (returnsToRecurrent)
      resetSubLineForRecurrence(parsed, lines[lineNum - 1], config);
    lines[lineNum - 1] = serializeTaskLine(parsed);
    if (returnsToRecurrent)
      resetSubtreeForRecurrence(lines, entry?.item.subs ?? [], config);
    if (config.normRecurrent && hasRecurrentAnnotation(lines[lineNum - 1], config.normRecurrent)) {
      const n = new Date();
      const skipStr = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
      lines[lineNum - 1] = setSkipDate(lines[lineNum - 1], skipStr);
    }
    await writeFileLines(app, tFile, lines);
    refresh();
  }
  async function onDateLabelClick(e) {
    const span = e.target.closest(".kb-date-label");
    if (!span)
      return;
    e.stopPropagation();
    const card = span.closest(".kanban-card");
    if (!card)
      return;
    const currentDateStr = span.dataset.date || "";
    const existing = currentDateStr ? new Date(currentDateStr + "T00:00:00") : null;
    const defDate = toDateInputValue(existing && !isNaN(existing.getTime()) ? existing : getDefaultDate());
    showDateDialog("Change date", defDate, app, async (dateStr) => {
      await updateCardDate(app, card.dataset.file, parseInt(card.dataset.line, 10), dateStr);
      refreshSoon();
    });
  }
  async function onTriggerLabelClick(e) {
    const span = e.target.closest(".kb-trigger-label");
    if (!span)
      return;
    e.stopPropagation();
    const card = span.closest(".kanban-card");
    if (!card)
      return;
    const rawText = card.dataset.raw || "";
    const existing = extractTriggerAnnotations(rawText, config.normRecurrent);
    showRecurrentTriggerDialog(app, async (newTriggerStr) => {
      await updateCardTriggers(app, card.dataset.file, parseInt(card.dataset.line, 10), config.normRecurrent, newTriggerStr);
      refreshSoon();
    }, existing, extractRepeatSpec(rawText));
  }
  async function onDblClick(e) {
    const card = e.target.closest(".kanban-card");
    if (!card)
      return;
    if (e.target.closest("a,button,.promote-icon,.kb-left-open-icon,.demote-btn,.kb-date-label,.kb-trigger-label"))
      return;
    const titleDiv = e.target.closest(".card-title");
    if (titleDiv) {
      if (isNarrowNow()) {
        showCardMenu(card);
        return;
      }
      await startTitleEdit(card, titleDiv);
      return;
    }
    if (e.target !== card)
      return;
    if (isNarrowNow()) {
      showCardMenu(card);
      return;
    }
    openCardColorDialog(card);
  }
  async function startTitleEdit(card, titleDivArg) {
    const titleDiv = titleDivArg ?? card.querySelector(".card-title");
    if (!titleDiv)
      return;
    if (titleDiv.querySelector(".card-edit-input"))
      return;
    const raw = card.dataset.raw || "";
    const filePath = card.dataset.file;
    const lineNum = parseInt(card.dataset.line, 10);
    const savedHTML = titleDiv.innerHTML;
    const input = ownerDoc().createElement("textarea");
    input.value = raw;
    input.className = "card-edit-input";
    input.rows = 1;
    input.style.cssText = `
      width:100%;box-sizing:border-box;
      background:var(--background-primary);
      color:var(--text-normal);
      border:none;border-bottom:2px solid var(--kb-accent);
      outline:none;padding:2px 0;font-size:inherit;font-weight:600;
      font-family:inherit;border-radius:0;
      resize:none;overflow:hidden;line-height:inherit;display:block;`;
    const autoResize = () => {
      input.style.height = "0px";
      input.style.height = input.scrollHeight + "px";
    };
    const arrow = titleDiv.querySelector("span[style*='position:absolute']");
    titleDiv.innerHTML = "";
    titleDiv.appendChild(input);
    if (arrow)
      titleDiv.appendChild(arrow);
    titleDiv.onclick = null;
    let finished = false;
    const popModEnterScope = withNewlineOnModEnter(app, input, autoResize, () => finishEdit(false));
    const finishEdit = async (save) => {
      if (finished || !titleDiv.contains(input))
        return;
      finished = true;
      popModEnterScope();
      const newText = input.value.trim();
      if (card.querySelector("details")) {
        titleDiv.onclick = function() {
          this.closest(".kanban-card")?.querySelector("details")?.toggleAttribute("open");
        };
      }
      if (save && !newText) {
        let subs = [];
        try {
          subs = JSON.parse(card.dataset.subs || "[]");
        } catch {
        }
        const lastLine = parseInt(card.dataset.lastSubLine || `${lineNum}`, 10);
        const changed = await deleteCardOrSubtask(
          app,
          filePath,
          lineNum,
          lastLine,
          config,
          true,
          subs.length > 0,
          subs,
          card.dataset.isPromoted === "true"
        );
        if (changed)
          refreshSoon();
        else
          titleDiv.innerHTML = savedHTML;
      } else if (save && newText !== raw) {
        card.dataset.raw = newText;
        await editCardText(app, filePath, lineNum, newText);
        refreshSoon();
      } else {
        titleDiv.innerHTML = savedHTML;
      }
    };
    input.addEventListener("keydown", async (e) => {
      if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        await finishEdit(true);
      }
    });
    input.addEventListener("input", autoResize);
    input.addEventListener("blur", () => finishEdit(true));
    input.addEventListener("dblclick", (e) => e.stopPropagation());
    input.win.requestAnimationFrame(() => input.win.requestAnimationFrame(() => {
      autoResize();
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }));
  }
  async function onSubDblClick(e) {
    if (e.target.closest("a,button,.promote-icon,.kb-left-open-icon,.demote-btn,.kb-date-label,.kb-trigger-label,.kb-sub-check"))
      return;
    const subRow = e.target.closest(".kb-sub-row");
    if (!subRow)
      return;
    const card = subRow.closest(".kanban-card");
    if (!card)
      return;
    if (subRow.querySelector(".card-edit-input"))
      return;
    const raw = subRow.dataset.subRaw || "";
    const filePath = card.dataset.file;
    const lineNum = parseInt(subRow.dataset.subLine, 10);
    if (isNaN(lineNum))
      return;
    const savedHTML = subRow.innerHTML;
    const input = ownerDoc().createElement("textarea");
    input.value = raw;
    input.className = "card-edit-input";
    input.rows = 1;
    input.style.cssText = `
      width:100%;box-sizing:border-box;
      background:var(--background-primary);
      color:var(--text-normal);
      border:none;border-bottom:2px solid var(--kb-accent);
      outline:none;padding:2px 0;font-size:inherit;font-weight:inherit;
      font-family:inherit;border-radius:0;
      resize:none;overflow:hidden;line-height:inherit;display:block;`;
    const autoResize = () => {
      input.style.height = "0px";
      input.style.height = input.scrollHeight + "px";
    };
    subRow.innerHTML = "";
    subRow.appendChild(input);
    let finished = false;
    const popModEnterScope = withNewlineOnModEnter(app, input, autoResize, () => finishEdit(false));
    const finishEdit = async (save) => {
      if (finished || !subRow.contains(input))
        return;
      finished = true;
      popModEnterScope();
      const newText = input.value.trim();
      if (save && !newText) {
        const lastLine = parseInt(subRow.dataset.subLastLine || `${lineNum}`, 10);
        let hasDependents = false;
        try {
          const cardSubs = JSON.parse(card.dataset.subs || "[]");
          const siblingArr = findSiblingArrayContaining(cardSubs, lineNum);
          if (siblingArr) {
            const idx = siblingArr.findIndex((s) => s.line === lineNum);
            hasDependents = idx >= 0 && isDependedOn(siblingArr[idx], siblingArr, idx);
          }
        } catch {
        }
        const changed = await deleteCardOrSubtask(
          app,
          filePath,
          lineNum,
          lastLine,
          config,
          false,
          false,
          [],
          false,
          hasDependents
        );
        if (changed)
          refreshSoon();
        else
          subRow.innerHTML = savedHTML;
      } else if (save && newText !== raw) {
        subRow.dataset.subRaw = newText;
        await editCardText(app, filePath, lineNum, newText);
        refreshSoon();
      } else {
        subRow.innerHTML = savedHTML;
      }
    };
    input.addEventListener("keydown", async (e2) => {
      if (e2.key === "Enter" && !e2.ctrlKey && !e2.metaKey) {
        e2.preventDefault();
        await finishEdit(true);
      }
    });
    input.addEventListener("input", autoResize);
    input.addEventListener("blur", () => finishEdit(true));
    input.addEventListener("dblclick", (e2) => e2.stopPropagation());
    input.win.requestAnimationFrame(() => input.win.requestAnimationFrame(() => {
      autoResize();
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }));
  }
  function onToggle(e) {
    const details = e.target;
    if (details.tagName !== "DETAILS")
      return;
    const card = details.closest(".kanban-card");
    if (!card)
      return;
    const key = forceExpandKey(card.dataset.file, parseInt(card.dataset.line, 10));
    if (details.open) {
      currentlyExpandedKey = key;
    } else if (currentlyExpandedKey === key) {
      currentlyExpandedKey = null;
    }
  }
  let touchCard = null;
  let ghost = null;
  let isTouchDrag = false;
  let touchTimer = null;
  let selectedCard = null;
  let colPickerOverlay = null;
  let colPickerScope = null;
  const DRAG_DELAY = 450, MOVE_THRESHOLD = 8;
  let touchStartX = 0, touchStartY = 0;
  let isPanning = false;
  let panStartX = 0;
  let panStartY = 0;
  let panScrollStart = 0;
  let panScrollTopStart = 0;
  const closeColPicker = () => {
    if (colPickerScope) {
      app.keymap.popScope(colPickerScope);
      colPickerScope = null;
    }
    colPickerOverlay?.remove();
    colPickerOverlay = null;
  };
  const clearSelection = () => {
    closeColPicker();
    if (selectedCard) {
      selectedCard.style.outline = "";
      selectedCard.style.transform = "";
      selectedCard = null;
      draggedCard = null;
    }
    boardEl.querySelectorAll("[data-col-norm]").forEach((t) => {
      t.style.outline = "";
      t.style.transform = "";
      t.style.background = "";
    });
  };
  const showCardMenu = (card) => {
    closeColPicker();
    const savedCard = cardDataFrom(card);
    selectedCard = card;
    card.style.outline = "2px solid var(--kb-accent)";
    card.style.transform = "scale(1.02)";
    const doc = ownerDoc();
    const overlay = doc.createElement("div");
    overlay.id = "kanban-col-picker";
    overlay.classList.add("kb-overlay");
    overlay.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.5);z-index:10000;display:flex;align-items:flex-end;justify-content:center;";
    doc.body.appendChild(overlay);
    colPickerOverlay = overlay;
    const scope = new import_obsidian.Scope();
    scope.register([], "Escape", () => {
      clearSelection();
      touchCard = null;
      return false;
    });
    app.keymap.pushScope(scope);
    colPickerScope = scope;
    const sheet = doc.createElement("div");
    sheet.style.cssText = "background:var(--background-primary);color:var(--text-normal);padding:16px 16px 32px;border-radius:16px 16px 0 0;width:100%;max-width:480px;box-shadow:0 -4px 24px rgba(0,0,0,.2);";
    overlay.appendChild(sheet);
    const title = doc.createElement("p");
    title.textContent = "Move to column";
    title.style.cssText = "margin:0 0 14px;font-size:.9em;font-weight:600;text-align:center;color:var(--text-muted);text-transform:uppercase;letter-spacing:.05em;";
    sheet.appendChild(title);
    const list = doc.createElement("div");
    list.style.cssText = "display:flex;flex-direction:column;gap:8px;";
    sheet.appendChild(list);
    const tabs = Array.from(boardEl.querySelectorAll("[data-col-norm]"));
    for (const tab of tabs) {
      const norm = tab.dataset.colNorm;
      const label = tab.textContent || norm.toUpperCase();
      const cc = config.columnColors?.[norm] || "";
      const btn = doc.createElement("button");
      btn.textContent = label;
      btn.style.cssText = `padding:14px 16px;border-radius:10px;border:1px solid var(--background-modifier-border);background:${cc ? `color-mix(in srgb,${cc} 20%,var(--background-secondary))` : "var(--background-secondary)"};color:var(--text-normal);font-size:1em;cursor:pointer;text-align:left;font-weight:500;`;
      btn.addEventListener("click", async () => {
        closeColPicker();
        clearSelection();
        touchCard = null;
        currentInsertIndex = -1;
        await doMove(savedCard, norm, null);
      });
      list.appendChild(btn);
    }
    const editBtn = doc.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.style.cssText = "margin-top:12px;padding:14px;border-radius:10px;border:1px solid var(--background-modifier-border);background:var(--background-secondary);color:var(--text-normal);width:100%;cursor:pointer;font-size:1em;font-weight:500;";
    editBtn.addEventListener("click", () => {
      closeColPicker();
      clearSelection();
      touchCard = null;
      startTitleEdit(card);
    });
    sheet.appendChild(editBtn);
    const bottomRow = doc.createElement("div");
    bottomRow.style.cssText = "display:flex;gap:8px;margin-top:8px;";
    sheet.appendChild(bottomRow);
    const colorBtn = doc.createElement("button");
    colorBtn.textContent = "Color";
    colorBtn.style.cssText = "flex:1;padding:14px;border-radius:10px;border:1px solid var(--background-modifier-border);background:var(--background-secondary);color:var(--text-normal);cursor:pointer;font-size:1em;font-weight:500;";
    colorBtn.addEventListener("click", () => {
      closeColPicker();
      clearSelection();
      touchCard = null;
      openCardColorDialog(card);
    });
    bottomRow.appendChild(colorBtn);
    const deleteBtn = doc.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.style.cssText = "flex:1;padding:14px;border-radius:10px;border:none;background:var(--text-error, #e03e3e);color:#fff;cursor:pointer;font-size:1em;font-weight:500;";
    deleteBtn.addEventListener("click", async () => {
      closeColPicker();
      clearSelection();
      touchCard = null;
      const confirmed = await showConfirmDialog(app, "Delete this card?");
      if (!confirmed)
        return;
      const filePath = card.dataset.file;
      const lineNum = parseInt(card.dataset.line, 10);
      const lastLine = parseInt(card.dataset.lastSubLine || `${lineNum}`, 10);
      await deleteLineRange(app, filePath, lineNum, lastLine);
      refreshSoon();
    });
    bottomRow.appendChild(deleteBtn);
    const cancelBtn = doc.createElement("button");
    cancelBtn.textContent = "Cancel";
    cancelBtn.style.cssText = "margin-top:12px;padding:14px;border-radius:10px;border:1px solid var(--background-modifier-border);background:none;color:var(--text-muted);width:100%;cursor:pointer;font-size:1em;";
    cancelBtn.addEventListener("click", () => {
      clearSelection();
      touchCard = null;
    });
    sheet.appendChild(cancelBtn);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        clearSelection();
        touchCard = null;
      }
    });
  };
  const clearTouch = () => {
    if (touchTimer)
      clearTimeout(touchTimer);
    isTouchDrag = false;
    isPanning = false;
    if (ghost) {
      ghost.remove();
      ghost = null;
    }
    boardEl.querySelectorAll(".kanban-card").forEach(
      (c) => c.style.opacity = "1"
    );
    boardEl.querySelectorAll(".drop-zone").forEach(
      (z) => z.style.borderColor = "var(--background-modifier-border)"
    );
    boardEl.querySelectorAll(".insert-slot").forEach(
      (s) => s.style.borderTopColor = "transparent"
    );
    clearSelection();
    touchCard = null;
    draggedCard = null;
    currentInsertIndex = -1;
  };
  const collapseCardEl = (el) => {
    el.querySelector("details")?.removeAttribute("open");
    const arrow = el.querySelector(".kb-expand-arrow");
    if (arrow)
      arrow.textContent = "\u25BC";
  };
  const makeGhost = (card) => {
    const rect = card.getBoundingClientRect();
    const g = card.cloneNode(true);
    collapseCardEl(g);
    Object.assign(g.style, {
      position: "fixed",
      left: rect.left + "px",
      top: rect.top + "px",
      width: rect.width + "px",
      opacity: ".75",
      pointerEvents: "none",
      zIndex: "10001",
      borderRadius: "10px",
      boxShadow: "0 8px 24px rgba(0,0,0,.25)",
      transition: "none"
    });
    ownerDoc().body.appendChild(g);
    return g;
  };
  const targetFromPoint = (x, y) => {
    if (ghost)
      ghost.style.display = "none";
    const el = ownerDoc().elementFromPoint(x, y);
    if (ghost)
      ghost.style.display = "";
    return {
      zone: el?.closest(".drop-zone"),
      tabNorm: el?.closest("[data-col-norm]")?.dataset.colNorm ?? null
    };
  };
  function onTouchStart(e) {
    if (e.touches.length !== 1) {
      clearTouch();
      return;
    }
    if (boardEl.querySelector(".card-edit-input"))
      return;
    if (e.target.closest("button,a,input,textarea,.promote-icon,.kb-left-open-icon,.demote-btn"))
      return;
    const card = e.target.closest(".kanban-card");
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    if (!card) {
      if (isNarrowNow())
        return;
      isPanning = true;
      panStartX = e.touches[0].clientX;
      panStartY = e.touches[0].clientY;
      const scrollEl = ownerDoc().getElementById("kanban-scroll");
      panScrollStart = scrollEl ? scrollEl.scrollLeft : 0;
      const vertEl = boardEl.closest(".view-content") ?? ownerDoc().documentElement;
      panScrollTopStart = vertEl.scrollTop;
      return;
    }
    touchCard = card;
    draggedCard = cardDataFrom(card);
    touchTimer = setTimeout(() => {
      if (!isTouchDrag) {
        isTouchDrag = true;
        ghost = makeGhost(card);
        collapseCardEl(card);
        card.style.opacity = ".35";
      }
    }, DRAG_DELAY);
  }
  function onTouchMove(e) {
    if (isPanning && e.touches.length === 1) {
      const t = e.touches[0];
      const scrollEl = ownerDoc().getElementById("kanban-scroll");
      if (scrollEl)
        scrollEl.scrollLeft = panScrollStart - (t.clientX - panStartX);
      const vertEl = boardEl.closest(".view-content") ?? ownerDoc().documentElement;
      vertEl.scrollTop = panScrollTopStart - (t.clientY - panStartY);
      e.preventDefault();
      return;
    }
    if (!touchCard || e.touches.length !== 1)
      return;
    const { clientX, clientY } = e.touches[0];
    const dx = Math.abs(clientX - touchStartX);
    const dy = Math.abs(clientY - touchStartY);
    if (!isTouchDrag) {
      if (dy > dx * 2 && dy > MOVE_THRESHOLD) {
        clearTouch();
        return;
      }
      if (dx > MOVE_THRESHOLD || dy > MOVE_THRESHOLD) {
        if (touchTimer)
          clearTimeout(touchTimer);
        isTouchDrag = true;
        if (!ghost)
          ghost = makeGhost(touchCard);
        collapseCardEl(touchCard);
        touchCard.style.opacity = ".35";
      }
    }
    if (!isTouchDrag)
      return;
    ghost.style.left = clientX - ghost.offsetWidth / 2 + "px";
    ghost.style.top = clientY - ghost.offsetHeight / 2 - 20 + "px";
    const { zone, tabNorm } = targetFromPoint(clientX, clientY);
    boardEl.querySelectorAll(".drop-zone").forEach(
      (z) => z.style.borderColor = "var(--background-modifier-border)"
    );
    boardEl.querySelectorAll("[data-col-norm]").forEach((t) => {
      t.style.outline = "";
      t.style.transform = "";
    });
    if (zone) {
      zone.style.borderColor = "var(--kb-accent)";
      highlightNearestSlot(zone, clientY);
    } else if (tabNorm) {
      const tab = boardEl.querySelector(
        `[data-col-norm="${tabNorm}"]`
      );
      if (tab) {
        tab.style.outline = "2px solid var(--kb-accent)";
        tab.style.transform = "scale(1.08)";
      }
    }
    e.preventDefault();
  }
  async function onTouchEnd(e) {
    if (touchTimer)
      clearTimeout(touchTimer);
    if (isPanning) {
      isPanning = false;
      return;
    }
    const { clientX, clientY } = e.changedTouches[0];
    if (!isTouchDrag || !draggedCard) {
      clearTouch();
      return;
    }
    const { zone, tabNorm } = targetFromPoint(clientX, clientY);
    const savedCard = draggedCard;
    const savedInsertIdx = currentInsertIndex;
    clearTouch();
    if (zone) {
      const norm = resolveTargetNorm(zone);
      if (norm) {
        currentInsertIndex = savedInsertIdx;
        await doMove(savedCard, norm, zone);
        currentInsertIndex = -1;
      }
    } else if (tabNorm) {
      await doMove(savedCard, tabNorm, null);
    }
    e.preventDefault();
  }
  let mouseCard = null;
  let isMouseDrag = false;
  let mouseStartX = 0, mouseStartY = 0;
  const clearMouseDrag = () => {
    isMouseDrag = false;
    if (ghost) {
      ghost.remove();
      ghost = null;
    }
    if (mouseCard) {
      mouseCard.style.opacity = "1";
      mouseCard = null;
    }
    draggedCard = null;
    ownerDoc().body.style.userSelect = "";
    boardEl.querySelectorAll(".drop-zone").forEach(
      (z) => z.style.borderColor = "var(--background-modifier-border)"
    );
    boardEl.querySelectorAll(".insert-slot").forEach(
      (s) => s.style.borderTopColor = "transparent"
    );
    currentInsertIndex = -1;
    ownerDoc().removeEventListener("mousemove", onMouseMove);
    ownerDoc().removeEventListener("mouseup", onMouseUp);
  };
  function onMouseDown(e) {
    if (e.button !== 0)
      return;
    if (boardEl.querySelector(".card-edit-input"))
      return;
    if (e.target.closest("button,a,input,.promote-icon,.kb-left-open-icon,.demote-btn"))
      return;
    const card = e.target.closest(".kanban-card");
    if (!card)
      return;
    mouseCard = card;
    draggedCard = cardDataFrom(card);
    mouseStartX = e.clientX;
    mouseStartY = e.clientY;
    ownerDoc().addEventListener("mousemove", onMouseMove);
    ownerDoc().addEventListener("mouseup", onMouseUp);
  }
  function onMouseMove(e) {
    if (!mouseCard)
      return;
    const dx = Math.abs(e.clientX - mouseStartX);
    const dy = Math.abs(e.clientY - mouseStartY);
    if (!isMouseDrag) {
      if (dx < MOVE_THRESHOLD && dy < MOVE_THRESHOLD)
        return;
      isMouseDrag = true;
      ghost = makeGhost(mouseCard);
      collapseCardEl(mouseCard);
      mouseCard.style.opacity = ".35";
      ownerDoc().body.style.userSelect = "none";
    }
    ghost.style.left = e.clientX - ghost.offsetWidth / 2 + "px";
    ghost.style.top = e.clientY - ghost.offsetHeight / 2 - 20 + "px";
    const { zone, tabNorm } = targetFromPoint(e.clientX, e.clientY);
    boardEl.querySelectorAll(".drop-zone").forEach(
      (z) => z.style.borderColor = "var(--background-modifier-border)"
    );
    boardEl.querySelectorAll("[data-col-norm]").forEach((t) => {
      t.style.outline = "";
      t.style.transform = "";
    });
    if (zone) {
      zone.style.borderColor = "var(--kb-accent)";
      highlightNearestSlot(zone, e.clientY);
    } else if (tabNorm) {
      const tab = boardEl.querySelector(`[data-col-norm="${tabNorm}"]`);
      if (tab) {
        tab.style.outline = "2px solid var(--kb-accent)";
        tab.style.transform = "scale(1.08)";
      }
    }
  }
  async function onMouseUp(e) {
    ownerDoc().removeEventListener("mousemove", onMouseMove);
    ownerDoc().removeEventListener("mouseup", onMouseUp);
    if (!isMouseDrag || !draggedCard) {
      clearMouseDrag();
      return;
    }
    const { zone, tabNorm } = targetFromPoint(e.clientX, e.clientY);
    const savedCard = draggedCard;
    const savedInsertIdx = currentInsertIndex;
    clearMouseDrag();
    if (zone) {
      const norm = resolveTargetNorm(zone);
      if (norm) {
        currentInsertIndex = savedInsertIdx;
        await doMove(savedCard, norm, zone);
        currentInsertIndex = -1;
      }
    } else if (tabNorm) {
      await doMove(savedCard, tabNorm, null);
    }
  }
  let isMidPan = false;
  let midPanStartX = 0;
  let midPanStartY = 0;
  let midPanScrollLeft = 0;
  let midPanScrollTop = 0;
  function onMidMouseDown(e) {
    if (e.button !== 1)
      return;
    e.preventDefault();
    isMidPan = true;
    midPanStartX = e.clientX;
    midPanStartY = e.clientY;
    const scrollEl = ownerDoc().getElementById("kanban-scroll");
    midPanScrollLeft = scrollEl ? scrollEl.scrollLeft : 0;
    const vertEl = boardEl.closest(".view-content") ?? ownerDoc().documentElement;
    midPanScrollTop = vertEl.scrollTop;
    ownerDoc().body.style.cursor = "grabbing";
    ownerDoc().addEventListener("mousemove", onMidMouseMove);
    ownerDoc().addEventListener("mouseup", onMidMouseUp);
  }
  function onMidMouseMove(e) {
    if (!isMidPan)
      return;
    const scrollEl = ownerDoc().getElementById("kanban-scroll");
    if (scrollEl)
      scrollEl.scrollLeft = midPanScrollLeft - (e.clientX - midPanStartX);
    const vertEl = boardEl.closest(".view-content") ?? ownerDoc().documentElement;
    vertEl.scrollTop = midPanScrollTop - (e.clientY - midPanStartY);
  }
  function onMidMouseUp(e) {
    if (e.button !== 1)
      return;
    isMidPan = false;
    ownerDoc().body.style.cursor = "";
    ownerDoc().removeEventListener("mousemove", onMidMouseMove);
    ownerDoc().removeEventListener("mouseup", onMidMouseUp);
  }
  function onTabClick(e) {
    if (selectedCard)
      return;
    const tab = e.target.closest("button[data-col-norm]");
    if (!tab)
      return;
    const wrapper = ownerDoc().getElementById("kanban-wrapper");
    if (wrapper)
      wrapper.dataset.activeCol = tab.dataset.colNorm;
    refresh();
  }
  async function onAddClick(e) {
    const btn = e.target.closest("button[data-column]");
    if (!btn)
      return;
    if (btn.dataset.column === config.normDone)
      return;
    const tag = btn.dataset.tag;
    const norm = btn.dataset.column;
    const title = `Add to ${tag.replace(/^#/, "").toUpperCase()} Column`;
    const defaultDocName = computeDefaultDocName(config.newTaskInsert, tag, config);
    if (norm === config.normLater) {
      const defDate = toDateInputValue(getDefaultDate());
      showDateDialog(title, defDate, app, async (dateStr, text, notes, docName, uncounted) => {
        if (text && await addNewItem(app, tag, text, dateStr, config, notes, docName, defaultDocName, uncounted))
          refreshSoon();
      }, { withText: true, defaultDocName });
    } else if (config.normRecurrent && norm === config.normRecurrent) {
      showInputDialog(title, app, defaultDocName, (text, notes, docName, uncounted) => {
        showRecurrentTriggerDialog(app, async (triggerStr) => {
          const n = new Date();
          const skipStr = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
          const recurrentPart = triggerStr ? ` @${config.normRecurrent} ${triggerStr}` : "";
          const annotated = `${text}${recurrentPart} %% @skip:${skipStr} %%`;
          if (await addNewItem(app, tag, annotated, null, config, notes, docName, defaultDocName, uncounted))
            refreshSoon();
        });
      });
    } else {
      showInputDialog(title, app, defaultDocName, async (text, notes, docName, uncounted) => {
        if (await addNewItem(app, tag, text, null, config, notes, docName, defaultDocName, uncounted))
          refreshSoon();
      });
    }
  }
  async function onArchiveClick(e) {
    const btn = e.target.closest("button[data-column]");
    if (!btn || btn.dataset.column !== config.normDone)
      return;
    const zone = btn.closest("[data-col-container]")?.querySelector(".drop-zone");
    if (!zone)
      return;
    const cards = Array.from(zone.querySelectorAll(".kanban-card")).sort((a, b) => parseInt(b.dataset.line, 10) - parseInt(a.dataset.line, 10));
    let count = 0;
    let blocked = 0;
    for (const card of cards) {
      let subs = [];
      try {
        subs = JSON.parse(card.dataset.subs || "[]");
      } catch {
      }
      const filePath = card.dataset.file;
      const lineNum = parseInt(card.dataset.line, 10);
      if (untrackedOpenSubtasks(subs, config).length > 0) {
        pendingForceExpand.add(forceExpandKey(filePath, lineNum));
        card.querySelector("details")?.setAttribute("open", "");
        try {
          const { lines } = await readFileLines(app, filePath);
          const entry = entryAtLine(lines, filePath, config, lineNum);
          if (entry)
            leaveOpenMarks.add(leaveOpenKey(filePath, entry.item.text));
        } catch (err) {
          console.error("Marking a blocked card for 'leave open' failed:", err);
        }
        blocked++;
        continue;
      }
      const archiveKey = forceExpandKey(filePath, lineNum);
      pendingForceExpand.delete(archiveKey);
      if (currentlyExpandedKey === archiveKey)
        currentlyExpandedKey = null;
      const ok = await archiveToSection(
        app,
        filePath,
        lineNum,
        subs,
        config,
        card.dataset.isPromoted !== "true"
      );
      if (ok)
        count++;
    }
    if (count || blocked) {
      const parts = [];
      if (count)
        parts.push(`Archived ${count} item${count === 1 ? "" : "s"}.`);
      if (blocked)
        parts.push(`${blocked} card${blocked === 1 ? "" : "s"} with open subtasks can't be archived.`);
      new import_obsidian.Notice(parts.join(" "));
      refreshSoon();
    }
  }
  async function onLeaveOpenClick(e) {
    const btn = e.target.closest(".kb-leave-open");
    if (!btn)
      return;
    e.stopPropagation();
    const card = btn.closest(".kanban-card");
    if (!card)
      return;
    const filePath = card.dataset.file;
    let subs = [];
    try {
      subs = JSON.parse(card.dataset.subs || "[]");
    } catch {
    }
    const open = untrackedOpenSubtasks(subs, config);
    if (!open.length)
      return;
    try {
      const { tFile, lines } = await readFileLines(app, filePath);
      let changed = false;
      for (const sub of open) {
        const idx = sub.line - 1;
        if (idx < 0 || idx >= lines.length)
          continue;
        const parsed = parseTaskLine(lines[idx]);
        if (parsed.checked !== false || parsed.leftOpen)
          continue;
        parsed.leftOpen = true;
        lines[idx] = serializeTaskLine(parsed);
        changed = true;
      }
      if (changed)
        await writeFileLines(app, tFile, lines);
    } catch (err) {
      console.error("onLeaveOpenClick failed:", err);
      return;
    }
    refresh();
  }
  function onObsidianLinkClick(e) {
    const anchor = e.target.closest("a");
    if (!anchor)
      return;
    const href = anchor.getAttribute("href") ?? "";
    if (!href.startsWith("obsidian://open"))
      return;
    e.preventDefault();
    e.stopPropagation();
    try {
      const url = new URL(href);
      const file = url.searchParams.get("file") ?? "";
      const section = url.searchParams.get("section") ?? "";
      const linktext = (section ? `${file}#${section}` : file).replace(/\.md$/, "");
      let mainLeaf = null;
      app.workspace.iterateRootLeaves((leaf) => {
        if (!mainLeaf)
          mainLeaf = leaf;
      });
      if (mainLeaf)
        app.workspace.setActiveLeaf(mainLeaf, { focus: true });
      app.workspace.openLinkText(linktext, "", false);
    } catch {
    }
  }
  boardEl.addEventListener("click", onObsidianLinkClick, true);
  boardEl.addEventListener("mousedown", onMouseDown);
  boardEl.addEventListener("mousedown", onMidMouseDown);
  boardEl.addEventListener("mouseover", onMouseOver);
  boardEl.addEventListener("mouseout", onMouseOut);
  boardEl.addEventListener("click", onSubCheckClick);
  boardEl.addEventListener("click", onLeaveOpenClick);
  boardEl.addEventListener("click", onDateLabelClick);
  boardEl.addEventListener("click", onTriggerLabelClick);
  boardEl.addEventListener("click", onParentLinkClick);
  boardEl.addEventListener("click", onCardClick);
  boardEl.addEventListener("click", onAddSubClick);
  boardEl.addEventListener("click", onPromoteClick);
  boardEl.addEventListener("click", onLeftOpenIconClick);
  boardEl.addEventListener("click", onDemoteClick);
  boardEl.addEventListener("click", onTabClick);
  boardEl.addEventListener("click", onAddClick);
  boardEl.addEventListener("click", onArchiveClick);
  boardEl.addEventListener("dblclick", onDblClick);
  boardEl.addEventListener("dblclick", onSubDblClick);
  boardEl.addEventListener("toggle", onToggle, true);
  boardEl.addEventListener("touchstart", onTouchStart, { passive: true });
  boardEl.addEventListener("touchmove", onTouchMove, { passive: false });
  boardEl.addEventListener("touchend", onTouchEnd, { passive: false });
  boardEl.addEventListener("touchcancel", clearTouch, { passive: true });
  const BoardResizeObserver = boardEl.win.ResizeObserver;
  const columnResizeObserver = new BoardResizeObserver(() => syncSearchBarWidth(boardEl));
  boardEl.querySelectorAll("#kanban-scroll > [data-col-container]").forEach((col) => {
    columnResizeObserver.observe(col);
  });
  return () => {
    if (familyIsolateTimer)
      clearTimeout(familyIsolateTimer);
    columnResizeObserver.disconnect();
    boardEl.removeEventListener("click", onObsidianLinkClick, true);
    boardEl.removeEventListener("mousedown", onMouseDown);
    boardEl.removeEventListener("mousedown", onMidMouseDown);
    ownerDoc().removeEventListener("mousemove", onMouseMove);
    ownerDoc().removeEventListener("mouseup", onMouseUp);
    ownerDoc().removeEventListener("mousemove", onMidMouseMove);
    ownerDoc().removeEventListener("mouseup", onMidMouseUp);
    boardEl.removeEventListener("mouseover", onMouseOver);
    boardEl.removeEventListener("mouseout", onMouseOut);
    boardEl.removeEventListener("click", onSubCheckClick);
    boardEl.removeEventListener("click", onLeaveOpenClick);
    boardEl.removeEventListener("click", onDateLabelClick);
    boardEl.removeEventListener("click", onTriggerLabelClick);
    boardEl.removeEventListener("click", onParentLinkClick);
    boardEl.removeEventListener("click", onCardClick);
    boardEl.removeEventListener("click", onAddSubClick);
    boardEl.removeEventListener("click", onPromoteClick);
    boardEl.removeEventListener("click", onLeftOpenIconClick);
    boardEl.removeEventListener("click", onDemoteClick);
    boardEl.removeEventListener("click", onTabClick);
    boardEl.removeEventListener("click", onAddClick);
    boardEl.removeEventListener("click", onArchiveClick);
    boardEl.removeEventListener("dblclick", onDblClick);
    boardEl.removeEventListener("dblclick", onSubDblClick);
    boardEl.removeEventListener("toggle", onToggle, true);
    boardEl.removeEventListener("touchstart", onTouchStart);
    boardEl.removeEventListener("touchmove", onTouchMove);
    boardEl.removeEventListener("touchend", onTouchEnd);
    boardEl.removeEventListener("touchcancel", clearTouch);
    searchInputEl?.removeEventListener("input", onSearchInput);
    searchClearEl?.removeEventListener("click", onSearchClear);
  };
}

// src/KanbanView.ts
var VIEW_TYPE_KANBAN = "kanban-board-view";
var KanbanView = class extends import_obsidian2.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.isRefreshing = false;
    this.refreshPending = false;
    this.debounceTimer = null;
    this.midnightTimer = null;
    this.listenerCleanup = null;
    this.resizeObserver = null;
    this.resizeDebounceTimer = null;
    // Tracks whether this leaf was the active one as of the last
    // active-leaf-change, so the transition away from it (not just any
    // unrelated leaf change elsewhere) can be stamped exactly once — see
    // noteBoardLeft/expireLastExpandedIfStale.
    this.wasActive = false;
    // Pushed onto Obsidian's global keymap only while this leaf is the active
    // one — see pushBoardScope/popBoardScope — so a bare Escape is intercepted
    // on the board itself (previously it fell through to Obsidian's own
    // handling instead of doing anything useful here) without stealing Escape
    // from other leaves. A dialog opened from the board pushes its own Scope
    // on top of this one (see makeOverlay in kanban.ts), so its Escape
    // naturally takes priority while it's open.
    this.boardScope = null;
    // Lets the user start filtering by typing anywhere on the board, without
    // clicking into #kb-search-input first. Tied to pushBoardScope/
    // popBoardScope's lifecycle (not attachListeners', which re-runs on every
    // refresh regardless of whether this leaf is active) so it's only live
    // while this leaf actually is. Declared as a bound arrow field (rather
    // than a plain method) so add/removeEventListener see the same function
    // identity. Deliberately a raw keydown listener, not a Scope binding —
    // Scope has no documented wildcard for the key itself, and this relies on
    // focusing the input synchronously so the browser's own subsequent
    // character-insertion step lands there, the same way Scope's Escape/Mod+F
    // bindings can't achieve.
    this.onBoardKeydown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey)
        return;
      if (e.isComposing || e.keyCode === 229)
        return;
      if (e.key.length !== 1)
        return;
      const doc = this.contentEl.ownerDocument;
      const active = doc.activeElement;
      if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.tagName === "SELECT" || active.isContentEditable))
        return;
      if (doc.querySelector(".kb-overlay"))
        return;
      if (doc.querySelector(".modal-container"))
        return;
      if (!this.contentEl.querySelector("#kb-search-input"))
        return;
      this.focusSearchBar();
    };
    this.plugin = plugin;
  }
  getViewType() {
    return VIEW_TYPE_KANBAN;
  }
  getDisplayText() {
    return "Kanban Board";
  }
  getIcon() {
    return "layout-kanban";
  }
  async onOpen() {
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", (leaf) => {
        const isActive = leaf === this.leaf;
        if (isActive) {
          expireLastExpandedIfStale(this.plugin.settings.keepLastExpandedMinutes * 60 * 1e3);
          this.scheduleRefresh(100);
          this.scrollPastSearchBar();
          this.pushBoardScope();
        } else if (this.wasActive) {
          noteBoardLeft();
          this.popBoardScope();
        }
        this.wasActive = isActive;
      })
    );
    this.wasActive = this.leaf === this.app.workspace.activeLeaf;
    if (this.wasActive)
      this.pushBoardScope();
    this.scheduleMidnightRefresh();
    this.resizeObserver = new ResizeObserver(() => this.scheduleResizeCheck());
    this.resizeObserver.observe(this.contentEl);
    await this.renderBoard();
    this.scrollPastSearchBar();
  }
  // Scrolls the filter row out of view on activation so the board columns start
  // at the top; the user scrolls up to reveal the filter box when they need it.
  scrollPastSearchBar() {
    const scroll = this.contentEl.querySelector("#kanban-scroll");
    if (!scroll)
      return;
    const offset = scroll.getBoundingClientRect().top - this.contentEl.getBoundingClientRect().top + this.contentEl.scrollTop;
    this.contentEl.scrollTop = offset;
  }
  // Inverse of scrollPastSearchBar — reveals and focuses the filter box.
  // Reachable via the board Scope's Mod+F binding below and via the plugin's
  // "Focus search" command (see main.ts, kept mainly for the Command
  // Palette and mobile, where there's no physical Mod+F to press).
  focusSearchBar() {
    this.contentEl.scrollTop = 0;
    this.contentEl.querySelector("#kb-search-input")?.focus();
  }
  pushBoardScope() {
    if (this.boardScope)
      return;
    const scope = new import_obsidian2.Scope();
    scope.register([], "Escape", () => {
      this.handleBoardEscape();
      return false;
    });
    scope.register(["Mod"], "F", () => {
      this.focusSearchBar();
      return false;
    });
    this.boardScope = scope;
    this.app.keymap.pushScope(scope);
    this.contentEl.ownerDocument.addEventListener("keydown", this.onBoardKeydown);
  }
  popBoardScope() {
    if (!this.boardScope)
      return;
    this.app.keymap.popScope(this.boardScope);
    this.boardScope = null;
    this.contentEl.ownerDocument.removeEventListener("keydown", this.onBoardKeydown);
  }
  // Bare Escape on the board itself (no dialog open — a dialog's own Scope,
  // pushed on top of this one, would have already handled Escape as a
  // cancel): collapse every expanded card and scroll the filter row back out
  // of view, same as first landing on the board.
  handleBoardEscape() {
    const boardEl = this.contentEl.querySelector("#kanban-wrapper");
    if (boardEl) {
      collapseAllCards(boardEl);
      clearAllFiltering(boardEl);
    }
    this.scrollPastSearchBar();
  }
  async onClose() {
    if (this.debounceTimer)
      clearTimeout(this.debounceTimer);
    if (this.midnightTimer)
      clearTimeout(this.midnightTimer);
    if (this.resizeDebounceTimer)
      clearTimeout(this.resizeDebounceTimer);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.listenerCleanup?.();
    this.popBoardScope();
    clearLeaveOpenMarks();
  }
  // Called from action handlers (promote, demote, archive, drop) to force an immediate re-render.
  async refresh() {
    await this.renderBoard();
  }
  scheduleMidnightRefresh() {
    if (this.midnightTimer)
      clearTimeout(this.midnightTimer);
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
    this.midnightTimer = setTimeout(() => {
      this.renderBoard();
      this.scheduleMidnightRefresh();
    }, next.getTime() - now.getTime());
  }
  scheduleRefresh(delay) {
    if (this.isRefreshing) {
      this.refreshPending = true;
      return;
    }
    if (this.debounceTimer)
      clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => this.renderBoard(), delay);
  }
  // Debounce resize events, then re-render only if single/multi column mode actually needs to change
  scheduleResizeCheck() {
    if (this.resizeDebounceTimer)
      clearTimeout(this.resizeDebounceTimer);
    this.resizeDebounceTimer = setTimeout(() => {
      const wrapper = this.contentEl.querySelector("#kanban-wrapper");
      if (!wrapper)
        return;
      const width = wrapper.clientWidth > 0 ? wrapper.clientWidth : this.contentEl.clientWidth;
      const shouldBeNarrow = isNarrowLayout(width);
      const isCurrentlyNarrow = wrapper.dataset.narrow === "1";
      if (shouldBeNarrow !== isCurrentlyNarrow)
        this.scheduleRefresh(0);
    }, 150);
  }
  async renderBoard() {
    if (this.isRefreshing) {
      this.refreshPending = true;
      return;
    }
    this.isRefreshing = true;
    const container = this.contentEl;
    const savedActiveCol = container.querySelector("#kanban-wrapper")?.dataset.activeCol ?? null;
    this.listenerCleanup?.();
    this.listenerCleanup = null;
    try {
      const error = validateConfig(this.plugin.settings);
      if (error) {
        container.empty();
        this.renderError(container, error);
        return;
      }
      if (!container.querySelector("#kanban-wrapper"))
        container.empty();
      const config = buildConfig(this.plugin.settings);
      await buildBoard(this.app, container, config, savedActiveCol);
      this.ensureStatsLink(container);
      const boardEl = container.querySelector("#kanban-wrapper");
      if (boardEl) {
        this.listenerCleanup = attachListeners(
          boardEl,
          config,
          this.app,
          () => this.renderBoard()
        );
      }
    } catch (e) {
      console.error("Kanban render error:", e);
      container.empty();
      this.renderError(container, e.message ?? String(e));
    } finally {
      this.isRefreshing = false;
      if (this.refreshPending) {
        this.refreshPending = false;
        this.renderBoard();
      }
    }
  }
  // Small, idempotent link to the companion "Kanban Statistics" view —
  // appended once into the search bar (after the Clear button) so it sits
  // in the same row as the filter box, and left alone on later renders
  // since #kb-search-bar itself is only built once.
  ensureStatsLink(container) {
    const searchBar = container.querySelector("#kb-search-bar");
    if (!searchBar || searchBar.querySelector("#kb-nav-links"))
      return;
    const link = searchBar.createEl("a", {
      text: "Statistics",
      attr: { id: "kb-nav-links" }
    });
    link.style.cssText = "font-size:.9em;color:var(--kb-text);text-decoration:underline dotted;cursor:pointer;white-space:nowrap;";
    link.addEventListener("click", (e) => {
      e.preventDefault();
      this.plugin.activateStatsView();
    });
  }
  renderError(container, message) {
    container.createEl("h3", { text: "Kanban Configuration Error" });
    container.createEl("p", { text: message });
    container.createEl("p", {
      text: "Open Settings \u2192 Kanban Board to configure the plugin."
    });
    container.createEl("pre", {
      text: `Example settings:
  Kanban columns: #todo, #inprogress, #later, #done
  Done column:    #done
  Default column: #todo
  Later column:   #later
  New task insert: Tasks`
    });
  }
};

// src/KanbanStatisticsView.ts
var import_obsidian3 = require("obsidian");
var VIEW_TYPE_KANBAN_STATS = "kanban-statistics-view";
var WEEKDAYS_ABBR = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var MONTHS_ABBR = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
function getLast7DaysStart() {
  const d = startOfToday();
  d.setDate(d.getDate() - 6);
  return d;
}
function getSinceSaturdayStart() {
  const d = startOfToday();
  const daysSinceLastSaturday = (d.getDay() + 1) % 7;
  d.setDate(d.getDate() - daysSinceLastSaturday - 7);
  return d;
}
function addDays(d, n) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}
function dayLabel(d, today) {
  const diffDays = Math.round((today.getTime() - d.getTime()) / 864e5);
  if (diffDays === 0)
    return "Today";
  if (diffDays === 1)
    return "Yesterday";
  return WEEKDAYS_ABBR[d.getDay()];
}
function doneDayLabel(d, today) {
  const diffDays = Math.round((today.getTime() - d.getTime()) / 864e5);
  if (diffDays < 7)
    return dayLabel(d, today);
  const md = `${MONTHS_ABBR[d.getMonth()]} ${d.getDate()}`;
  return d.getFullYear() === today.getFullYear() ? md : `${md}, ${d.getFullYear()}`;
}
function saturdayOnOrBefore(d) {
  return addDays(d, -((d.getDay() + 1) % 7));
}
function formatDateRange(start, endInclusive, today) {
  const thisYear = today.getFullYear();
  const md = (d) => `${MONTHS_ABBR[d.getMonth()]} ${d.getDate()}`;
  const withYear = (d) => d.getFullYear() === thisYear ? md(d) : `${md(d)}, ${d.getFullYear()}`;
  if (start.getTime() === endInclusive.getTime())
    return withYear(start);
  if (start.getFullYear() !== endInclusive.getFullYear())
    return `${withYear(start)} \u2013 ${withYear(endInclusive)}`;
  const endText = start.getMonth() === endInclusive.getMonth() ? String(endInclusive.getDate()) : md(endInclusive);
  const yearSuffix = start.getFullYear() === thisYear ? "" : `, ${start.getFullYear()}`;
  return `${md(start)} \u2013 ${endText}${yearSuffix}`;
}
function buildWeeklyBuckets(rangeStart, today) {
  const cap = addDays(today, 1);
  const buckets = [];
  for (let weekStart = saturdayOnOrBefore(rangeStart); weekStart.getTime() <= today.getTime(); weekStart = addDays(weekStart, 7)) {
    const start = weekStart.getTime() < rangeStart.getTime() ? rangeStart : weekStart;
    const naturalEnd = addDays(weekStart, 7);
    const endExclusive = naturalEnd.getTime() < cap.getTime() ? naturalEnd : cap;
    const last = addDays(endExclusive, -1);
    let anchor = addDays(weekStart, 3);
    if (anchor.getTime() < start.getTime())
      anchor = start;
    else if (anchor.getTime() > last.getTime())
      anchor = last;
    buckets.push({
      start,
      endExclusive,
      label: formatDateRange(start, last, today),
      axisLabel: MONTHS_ABBR[anchor.getMonth()]
    });
  }
  return buckets;
}
function buildRangeLayout(mode) {
  const today = startOfToday();
  if (mode === "last12weeks" || mode === "thisYear" || mode === "last12months") {
    let rangeStart2;
    if (mode === "last12weeks") {
      rangeStart2 = addDays(saturdayOnOrBefore(today), -7 * 11);
    } else if (mode === "thisYear") {
      rangeStart2 = new Date(today.getFullYear(), 0, 1);
    } else {
      rangeStart2 = new Date(today.getFullYear(), today.getMonth() - 12, today.getDate());
    }
    return { buckets: buildWeeklyBuckets(rangeStart2, today), daily: false, monthAxis: true };
  }
  const buckets = [];
  const rangeStart = mode === "last7" ? getLast7DaysStart() : mode === "sinceSaturday" ? getSinceSaturdayStart() : addDays(today, -29);
  const dayAxis = mode === "last7" || mode === "sinceSaturday";
  for (let start = rangeStart; start.getTime() <= today.getTime(); start = addDays(start, 1)) {
    const label = dayAxis ? dayLabel(start, today) : `${WEEKDAYS_ABBR[start.getDay()]}, ${MONTHS_ABBR[start.getMonth()]} ${start.getDate()}`;
    buckets.push({
      start,
      endExclusive: addDays(start, 1),
      label,
      axisLabel: dayAxis ? label : MONTHS_ABBR[start.getMonth()]
    });
  }
  return { buckets, daily: true, monthAxis: !dayAxis };
}
function countInBucket(dates, bucket) {
  return dates.filter((d) => d && d.getTime() >= bucket.start.getTime() && d.getTime() < bucket.endExclusive.getTime()).length;
}
function entriesInBucket(entries, bucket, getDate) {
  return entries.filter((e) => {
    const d = getDate(e).getTime();
    return d >= bucket.start.getTime() && d < bucket.endExclusive.getTime();
  });
}
function formatHoverList(entries) {
  const INDENT = "\xA0\xA0\xA0\xA0";
  const CHECKED_BOX = "\u2611";
  const UNCHECKED_BOX = "\u2610";
  const box = (checked) => checked ? CHECKED_BOX : UNCHECKED_BOX;
  const lines = [];
  let prevPath = [];
  for (const e of entries) {
    const title = e.title || "(untitled)";
    let common = 0;
    while (common < prevPath.length && common < e.ancestors.length && prevPath[common].title === e.ancestors[common].title) {
      common++;
    }
    for (let level = common; level < e.ancestors.length; level++) {
      const a = e.ancestors[level];
      lines.push(`${INDENT.repeat(level)}${box(a.checked)} ${a.title}`);
    }
    lines.push(`${INDENT.repeat(e.ancestors.length)}${box(e.checked)} ${title}`);
    prevPath = [...e.ancestors, { title, checked: e.checked }];
  }
  return lines;
}
function extractCreatedDate(text) {
  const m = (text ?? "").match(/%% @created:(\d{4}-\d{2}-\d{2}) %%/);
  if (!m)
    return null;
  const d = new Date(m[1] + "T00:00:00");
  return isNaN(d.getTime()) ? null : d;
}
function extractDoneDate(text) {
  const m = (text ?? "").match(/✅(\d{4}-\d{2}-\d{2})/);
  if (!m)
    return null;
  const d = new Date(m[1] + "T00:00:00");
  return isNaN(d.getTime()) ? null : d;
}
function isDeletedNode(node) {
  return (node.tags ?? []).some((t) => normalizeTag(t) === "deleted");
}
function isUncountedNode(node) {
  return isUncountedText(node?.text ?? "");
}
function isUncountedChildrenNode(node) {
  return isUncountedChildrenText(node?.text ?? "");
}
function isCheckboxItemText(text) {
  return /^[-*+]\s+\[[ xX]\]/.test((text ?? "").trim());
}
function isCheckedItemText(text) {
  return /^[-*+]\s+\[[xX]\]/.test((text ?? "").trim());
}
function columnLabel(tag) {
  return tag.replace(/^#/, "").replace(/\b\w/g, (l) => l.toUpperCase());
}
function nodeColumnLabel(tags, config) {
  const norms = new Set(tags.map(normalizeTag));
  return config.kanban.filter((t) => norms.has(normalizeTag(t))).map(columnLabel).join(", ");
}
function cleanTaskText(raw) {
  let text = raw.replace(/\s*%%[\s\S]*?%%\s*/g, " ").replace(/\s*✅\d{4}-\d{2}-\d{2}/, "").trim().replace(/^- \[[ xX]\] /, "").replace(/^[-*+]\s+/, "").trim();
  text = text.replace(/(?<!\w)#\w+/g, "").replace(/(?<!\S)@\S+/g, "").replace(/\s{2,}/g, " ").trim();
  return text;
}
function collectOpenAndEvents(items, config, vaultName, stickyKeys) {
  const events = [];
  const PARKED_EXCLUDED_TAGS = /* @__PURE__ */ new Set([config.normLater, config.normRecurrent, ...config.normMaybeSomeday]);
  const OPEN_EXCLUDED_TAGS = /* @__PURE__ */ new Set([config.normDone, ...PARKED_EXCLUDED_TAGS]);
  const excludedKeys = /* @__PURE__ */ new Set();
  const visitForEvents = (node, ancestors, filePath, excluded, isArchivedCard = false) => {
    if (isDeletedNode(node))
      return;
    const selfExcluded = excluded || isUncountedNode(node);
    if (selfExcluded)
      excludedKeys.add(`${filePath}::${node.line}`);
    const title = cleanTaskText(node.text);
    const checked = isCheckedItemText(node.text);
    if (!selfExcluded) {
      const norms = (node.tags ?? []).map(normalizeTag);
      events.push({
        key: `${filePath}::${node.line}`,
        createdDate: extractCreatedDate(node.text),
        // Left open means not done — see matchDate in collectDoneGroups.
        doneDate: isLeftOpenText(node.text) ? null : extractDoneDate(node.text),
        title,
        isOwnCard: isArchivedCard || norms.some((t) => config.normKanban.includes(t)),
        checked,
        ancestors,
        excludedFromNew: norms.some((t) => PARKED_EXCLUDED_TAGS.has(t))
      });
    }
    const kidsExcluded = excluded || isUncountedChildrenNode(node);
    for (const sub of node.subs ?? [])
      visitForEvents(sub, [...ancestors, { title, checked }], filePath, kidsExcluded);
  };
  const countSubs = (subs, excluded) => {
    let total = 0;
    let open = 0;
    for (const s of subs ?? []) {
      if (isDeletedNode(s))
        continue;
      const selfExcluded = excluded || isUncountedNode(s);
      if (!selfExcluded && isCheckboxItemText(s.text)) {
        total++;
        if (!isCheckedItemText(s.text))
          open++;
      }
      const nested = countSubs(s.subs, excluded || isUncountedChildrenNode(s));
      total += nested.total;
      open += nested.open;
    }
    return { total, open };
  };
  const buildTaskChildren = (filePath, subs, excluded) => {
    const result = [];
    for (const s of subs ?? []) {
      if (isDeletedNode(s))
        continue;
      const selfExcluded = excluded || isUncountedNode(s);
      const kidsExcluded = excluded || isUncountedChildrenNode(s);
      if (isCheckboxItemText(s.text) && !selfExcluded) {
        result.push({
          filePath,
          line: s.line,
          text: s.text,
          checked: isCheckedItemText(s.text),
          column: nodeColumnLabel(s.tags ?? [], config),
          createdDate: extractCreatedDate(s.text),
          doneDate: extractDoneDate(s.text),
          displayHtml: formatInlineEmphasis(linksToHtml(cleanTaskText(s.text), vaultName)),
          children: buildTaskChildren(filePath, s.subs, kidsExcluded)
        });
      } else {
        result.push(...buildTaskChildren(filePath, s.subs, kidsExcluded));
      }
    }
    return result;
  };
  const maxSubtaskDoneDate = (nodes) => {
    let max = null;
    for (const n of nodes) {
      if (n.doneDate && (!max || n.doneDate.getTime() > max.getTime()))
        max = n.doneDate;
      const childMax = maxSubtaskDoneDate(n.children);
      if (childMax && (!max || childMax.getTime() > max.getTime()))
        max = childMax;
    }
    return max;
  };
  const childKeys = /* @__PURE__ */ new Set();
  const collectChildKeys = (filePath, subs) => {
    for (const sub of subs || []) {
      childKeys.add(`${filePath}::${sub.line}`);
      if (sub.subs?.length)
        collectChildKeys(filePath, sub.subs);
    }
  };
  for (const card of items)
    collectChildKeys(card.filePath, card.item.subs);
  for (const card of items) {
    if (!childKeys.has(`${card.filePath}::${card.item.line}`)) {
      visitForEvents(card.item, [], card.filePath, false, !!card.archived);
    }
  }
  const buildCardRow = (card) => {
    const kidsExcluded = isUncountedChildrenNode(card.item);
    const subCounts = countSubs(card.item.subs, kidsExcluded);
    const createdDate = extractCreatedDate(card.item.text);
    const children = buildTaskChildren(card.filePath, card.item.subs, kidsExcluded);
    return {
      filePath: card.filePath,
      line: card.item.line,
      text: card.item.text,
      checked: card.item.tags.some((t) => normalizeTag(t) === config.normDone) || isCheckedItemText(card.item.text),
      column: nodeColumnLabel(card.item.tags, config),
      tags: card.item.tags,
      createdDate,
      doneDate: extractDoneDate(card.item.text),
      ageDate: maxSubtaskDoneDate(children) ?? createdDate,
      displayHtml: formatInlineEmphasis(linksToHtml(cleanTaskText(card.item.text), vaultName)),
      children,
      subCount: subCounts.total,
      openSubCount: subCounts.open
    };
  };
  const openCards = [];
  const stickyCards = [];
  for (const card of items) {
    const key = `${card.filePath}::${card.item.line}`;
    if (card.archived || isUncountedNode(card.item) || excludedKeys.has(key))
      continue;
    const norms = card.item.tags.map(normalizeTag);
    if (!norms.some((t) => OPEN_EXCLUDED_TAGS.has(t)))
      openCards.push(buildCardRow(card));
    else if (stickyKeys.has(key))
      stickyCards.push(buildCardRow(card));
  }
  return { events, openCards, stickyCards };
}
async function collectDeletedEvents(app, paths) {
  const results = [];
  const RE = /%% @deleted:(\d{4}-\d{2}-\d{2}) %%/;
  for (const filePath of paths) {
    const file = app.vault.getAbstractFileByPath(filePath);
    if (!(file instanceof import_obsidian3.TFile))
      continue;
    let raw;
    try {
      raw = await app.vault.cachedRead(file);
    } catch {
      continue;
    }
    const stack = [];
    for (const rawLine of raw.split("\n")) {
      const line = rawLine.replace(/^(?:>\s?)+/, "");
      const bulletMatch = line.match(/^(\s*)[-*+]\s/);
      if (!bulletMatch)
        continue;
      const indent = bulletMatch[1].length;
      while (stack.length && stack[stack.length - 1].indent >= indent)
        stack.pop();
      const ancestorExcluded = stack.some((a) => a.uncountedChildren);
      const m = line.match(RE);
      if (m && !ancestorExcluded && !isUncountedText(line)) {
        const d = new Date(m[1] + "T00:00:00");
        if (!isNaN(d.getTime())) {
          results.push({
            date: d,
            createdDate: extractCreatedDate(line),
            doneDate: extractDoneDate(line),
            title: cleanTaskText(line),
            isOwnCard: indent === 0,
            checked: isCheckedItemText(line),
            ancestors: stack.map((a) => ({ title: a.title, checked: a.checked }))
          });
        }
      }
      stack.push({
        indent,
        title: cleanTaskText(line),
        checked: isCheckedItemText(line),
        uncountedChildren: ancestorExcluded || isUncountedChildrenText(line)
      });
    }
  }
  return results;
}
function buildOpenTotals(buckets, events, deletedEvents, openCards) {
  const openKeys = new Set(openCards.map((c) => `${c.filePath}::${c.line}`));
  const spans = [];
  for (const e of events) {
    if (!e.isOwnCard || e.excludedFromNew || !e.createdDate)
      continue;
    if (openKeys.has(e.key))
      spans.push({ created: e.createdDate.getTime(), closed: Infinity });
    else if (e.doneDate)
      spans.push({ created: e.createdDate.getTime(), closed: e.doneDate.getTime() });
  }
  for (const e of deletedEvents) {
    if (!e.isOwnCard || !e.createdDate)
      continue;
    const closed = e.doneDate ? Math.min(e.doneDate.getTime(), e.date.getTime()) : e.date.getTime();
    spans.push({ created: e.createdDate.getTime(), closed });
  }
  return buckets.map((b) => {
    const end = b.endExclusive.getTime();
    return spans.filter((sp) => sp.created < end && sp.closed >= end).length;
  });
}
function collectDoneGroups(items, vaultName, rangeStart, rangeEnd, stickyKeys) {
  const inRange = (d) => d.getTime() >= rangeStart.getTime() && d.getTime() <= rangeEnd.getTime();
  const matchDate = (node) => {
    if ((node.tags ?? []).some((t) => normalizeTag(t) === "deleted"))
      return null;
    if (isUncountedText(node.text))
      return null;
    if (isLeftOpenText(node.text))
      return null;
    const m = (node.text ?? "").match(/✅(\d{4}-\d{2}-\d{2})/);
    if (!m)
      return null;
    const date = new Date(m[1] + "T00:00:00");
    if (isNaN(date.getTime()) || !inRange(date))
      return null;
    return date;
  };
  const childKeys = /* @__PURE__ */ new Set();
  const collectChildKeys = (filePath, subs) => {
    for (const sub of subs || []) {
      childKeys.add(`${filePath}::${sub.line}`);
      if (sub.subs?.length)
        collectChildKeys(filePath, sub.subs);
    }
  };
  for (const card of items)
    collectChildKeys(card.filePath, card.item.subs);
  const buildChildren = (filePath, subs, excluded, readOnly, depth) => {
    const nodes = [];
    let relevant = false;
    for (const sub of subs || []) {
      if ((sub.tags ?? []).some((t) => normalizeTag(t) === "deleted"))
        continue;
      const selfExcluded = excluded || isUncountedText(sub.text);
      const kidsExcluded = excluded || isUncountedChildrenText(sub.text);
      if (isCheckboxItemText(sub.text) && !selfExcluded) {
        const built = buildNode(filePath, sub, readOnly, kidsExcluded, depth);
        nodes.push(built.node);
        relevant = relevant || built.relevant;
      } else {
        const inner = buildChildren(filePath, sub.subs, kidsExcluded, readOnly, depth);
        nodes.push(...inner.nodes);
        relevant = relevant || inner.relevant;
      }
    }
    return { nodes, relevant };
  };
  const hasOpenWork = (subs) => {
    for (const sub of subs || []) {
      const norms = (sub.tags ?? []).map(normalizeTag);
      if (norms.includes("deleted") || norms.includes("archived"))
        continue;
      if (isCheckboxItemText(sub.text) && !isCheckedItemText(sub.text) && !isLeftOpenText(sub.text))
        return true;
      if (hasOpenWork(sub.subs))
        return true;
    }
    return false;
  };
  const buildNode = (filePath, node, readOnly, kidsExcluded, depth) => {
    const date = matchDate(node);
    const kids = buildChildren(filePath, node.subs, kidsExcluded, readOnly, depth + 1);
    return {
      node: {
        filePath,
        line: node.line,
        text: node.text,
        depth,
        matched: !!date,
        checked: !!date || isCheckedItemText(node.text),
        readOnly,
        hasOpenSubtasks: hasOpenWork(node.subs),
        date,
        displayHtml: formatInlineEmphasis(linksToHtml(cleanTaskText(node.text), vaultName)),
        children: kids.nodes
      },
      relevant: !!date || kids.relevant || stickyKeys.has(`${filePath}::${node.line}`)
    };
  };
  const maxDateOf = (node) => {
    let max = node.date ? node.date.getTime() : -Infinity;
    for (const c of node.children)
      max = Math.max(max, maxDateOf(c));
    return max;
  };
  const groups = [];
  for (const card of items) {
    const key = `${card.filePath}::${card.item.line}`;
    if (childKeys.has(key))
      continue;
    if ((card.item.tags ?? []).some((t) => normalizeTag(t) === "deleted"))
      continue;
    const built = buildNode(card.filePath, card.item, !!(card.archived && card.inCallout), isUncountedChildrenText(card.item.text), 0);
    if (!built.relevant)
      continue;
    groups.push({ key, root: built.node, maxDate: maxDateOf(built.node) });
  }
  groups.sort((a, b) => a.maxDate === b.maxDate ? 0 : a.maxDate < b.maxDate ? 1 : -1);
  return groups;
}
function svgEl(doc, tag, attrs = {}) {
  const el = doc.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs))
    el.setAttribute(k, String(v));
  return el;
}
function drawWeekendBands(doc, svg, buckets, slotX, slotW, plotTop, plotBottom) {
  for (let i = 0; i < buckets.length; i++) {
    const day = buckets[i].start.getDay();
    if (day !== 0 && day !== 6)
      continue;
    const band = svgEl(doc, "rect", { x: slotX(i), y: plotTop, width: slotW, height: plotBottom - plotTop });
    band.style.setProperty("fill", "var(--background-modifier-border)");
    band.style.opacity = "0.35";
    svg.appendChild(band);
  }
}
function appendTooltipSeriesRow(tooltip, s, i) {
  const row = tooltip.createDiv();
  row.style.cssText = "display:flex;align-items:center;gap:6px;";
  const key = row.createSpan();
  key.style.cssText = `width:10px;height:10px;border-radius:2px;background:${s.color};display:inline-block;flex:none;`;
  const titles = s.labels?.[i];
  const shown = s.labelCounts ? s.labelCounts[i] : s.values[i];
  row.createSpan({ text: String(shown), attr: { style: "font-weight:600;" } });
  row.createSpan({ text: s.name, attr: { style: "opacity:.75;" } });
  if (s.labelCounts && shown !== s.values[i]) {
    row.createSpan({ text: `(${s.values[i]} total)`, attr: { style: "opacity:.55;font-size:.9em;" } });
  }
  if (titles && titles.length) {
    const list = tooltip.createDiv();
    list.style.cssText = "margin:2px 0 6px 16px;";
    for (const line of titles) {
      list.createDiv({
        text: line,
        attr: { style: "max-width:550px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.8;line-height:1.35;" }
      });
    }
  }
}
var CHART_VB_W = 760;
var CHART_VB_H = 200;
var CHART_PAD = { top: 12, right: 14, bottom: 24, left: 34 };
function drawChartFrame(parent, doc, layout, series, yMaxOverride) {
  const { buckets } = layout;
  const plotW = CHART_VB_W - CHART_PAD.left - CHART_PAD.right;
  const plotH = CHART_VB_H - CHART_PAD.top - CHART_PAD.bottom;
  const plotTop = CHART_PAD.top;
  const plotBottom = CHART_VB_H - CHART_PAD.bottom;
  const n = buckets.length;
  const slotW = n > 0 ? plotW / n : plotW;
  const slotX = (i) => CHART_PAD.left + i * slotW;
  const slotCenter = (i) => slotX(i) + slotW / 2;
  let yMin = 0;
  let yMax = yMaxOverride ?? 0;
  for (const s of series)
    for (const v of s.values) {
      if (v < yMin)
        yMin = v;
      if (yMaxOverride === void 0 && v > yMax)
        yMax = v;
    }
  if (yMin === yMax)
    yMax = yMin + 1;
  const yRange = yMax - yMin;
  const yAt = (v) => plotTop + plotH - (v - yMin) / yRange * plotH;
  const wrap = parent.createDiv();
  wrap.style.cssText = "position:relative;";
  const legend = wrap.createDiv();
  legend.style.cssText = `display:flex;gap:16px;flex-wrap:wrap;margin-bottom:6px;font-size:.82em;${series.length > 1 ? "" : "visibility:hidden;"}`;
  for (const s of series) {
    const row = legend.createDiv();
    row.style.cssText = "display:flex;align-items:center;gap:6px;";
    const dot = row.createSpan();
    dot.style.cssText = `width:9px;height:9px;border-radius:50%;background:${s.color};display:inline-block;flex:none;`;
    row.createSpan({ text: s.name, attr: { style: "color:var(--kb-text);opacity:.85;" } });
  }
  const svg = svgEl(doc, "svg", {
    viewBox: `0 0 ${CHART_VB_W} ${CHART_VB_H}`,
    width: "100%",
    height: CHART_VB_H,
    preserveAspectRatio: "none"
  });
  svg.style.display = "block";
  wrap.appendChild(svg);
  if (layout.daily)
    drawWeekendBands(doc, svg, buckets, slotX, slotW, plotTop, plotBottom);
  const groups = [];
  buckets.forEach((b, i) => {
    const last = groups[groups.length - 1];
    if (last && last.text === b.axisLabel)
      last.to = i;
    else
      groups.push({ from: i, to: i, text: b.axisLabel });
  });
  if (layout.monthAxis) {
    for (const g of groups.slice(1)) {
      const x = slotX(g.from);
      const sep = svgEl(doc, "line", { x1: x, x2: x, y1: plotTop, y2: plotBottom + 4, "stroke-width": "1" });
      sep.style.setProperty("stroke", "var(--text-faint)");
      sep.style.opacity = "0.7";
      svg.appendChild(sep);
    }
  }
  const ticks = 3;
  for (let t = 0; t <= ticks; t++) {
    const v = yMin + yRange * t / ticks;
    const y = yAt(v);
    const line = svgEl(doc, "line", { x1: CHART_PAD.left, x2: CHART_VB_W - CHART_PAD.right, y1: y, y2: y, "stroke-width": "1" });
    line.style.setProperty("stroke", "var(--background-modifier-border)");
    svg.appendChild(line);
    const label = svgEl(doc, "text", { x: CHART_PAD.left - 6, y: y + 3, "text-anchor": "end", "font-size": "9" });
    label.style.setProperty("fill", "var(--kb-text)");
    label.style.opacity = "0.6";
    label.textContent = String(Math.round(v));
    svg.appendChild(label);
  }
  const MONTH_LABEL_HALF_W = 10;
  for (const g of groups) {
    let x = (slotX(g.from) + slotX(g.to) + slotW) / 2;
    if (layout.monthAxis) {
      x = Math.min(Math.max(x, CHART_PAD.left + MONTH_LABEL_HALF_W), CHART_VB_W - CHART_PAD.right - MONTH_LABEL_HALF_W);
    }
    const label = svgEl(doc, "text", { x, y: CHART_VB_H - 4, "text-anchor": "middle", "font-size": "9" });
    label.style.setProperty("fill", "var(--kb-text)");
    label.style.opacity = "0.6";
    label.textContent = g.text;
    svg.appendChild(label);
  }
  const tooltip = wrap.createDiv();
  tooltip.style.cssText = "position:absolute;pointer-events:none;max-width:650px;background:var(--background-primary);border:1px solid var(--background-modifier-border);border-radius:6px;padding:6px 9px;font-size:.8em;color:var(--kb-text);box-shadow:0 2px 6px rgba(0,0,0,.15);display:none;white-space:normal;z-index:5;";
  return { wrap, svg, tooltip, n, slotW, slotX, slotCenter, yAt, plotTop, plotBottom };
}
function showChartTooltip(frame, buckets, series, i) {
  const { tooltip, svg } = frame;
  const rect = svg.getBoundingClientRect();
  const xPix = frame.slotCenter(i) / CHART_VB_W * rect.width;
  tooltip.empty();
  tooltip.createDiv({ text: buckets[i].label, attr: { style: "font-weight:600;margin-bottom:3px;" } });
  for (const s of series)
    appendTooltipSeriesRow(tooltip, s, i);
  tooltip.style.display = "";
  const tw = tooltip.offsetWidth;
  let left = xPix + 10;
  if (left + tw > rect.width)
    left = xPix - tw - 10;
  tooltip.style.left = `${Math.max(0, left)}px`;
  tooltip.style.top = "4px";
}
function renderLineChart(parent, doc, layout, series, yMaxOverride) {
  const frame = drawChartFrame(parent, doc, layout, series, yMaxOverride);
  const { svg, n, slotX, slotW, slotCenter, yAt, plotTop, plotBottom } = frame;
  const showMarkers = n <= 31;
  const crosshair = svgEl(doc, "line", { x1: 0, x2: 0, y1: plotTop, y2: plotBottom, "stroke-width": "1" });
  crosshair.style.setProperty("stroke", "var(--kb-text)");
  crosshair.style.opacity = "0.35";
  crosshair.style.display = "none";
  svg.appendChild(crosshair);
  const hoverMarkers = [];
  for (const s of series) {
    const d = s.values.map((v, i) => `${i === 0 ? "M" : "L"} ${slotCenter(i)},${yAt(v)}`).join(" ");
    const path = svgEl(doc, "path", { d, fill: "none", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" });
    path.style.setProperty("stroke", s.color);
    svg.appendChild(path);
    const marker = (cx, cy) => {
      const c = svgEl(doc, "circle", { cx, cy, r: "4", "stroke-width": "2" });
      c.style.setProperty("fill", s.color);
      c.style.setProperty("stroke", "var(--background-primary)");
      svg.appendChild(c);
      return c;
    };
    if (showMarkers)
      s.values.forEach((v, i) => marker(slotCenter(i), yAt(v)));
    const hover = marker(0, 0);
    hover.style.display = "none";
    hoverMarkers.push(hover);
  }
  for (let i = 0; i < n; i++) {
    const hit = svgEl(doc, "rect", { x: slotX(i), y: 0, width: slotW, height: CHART_VB_H, fill: "transparent" });
    svg.appendChild(hit);
    hit.addEventListener("pointerenter", () => {
      const x = slotCenter(i);
      crosshair.setAttribute("x1", String(x));
      crosshair.setAttribute("x2", String(x));
      crosshair.style.display = "";
      series.forEach((s, si) => {
        hoverMarkers[si].setAttribute("cx", String(x));
        hoverMarkers[si].setAttribute("cy", String(yAt(s.values[i])));
        hoverMarkers[si].style.display = "";
      });
      showChartTooltip(frame, layout.buckets, series, i);
    });
    hit.addEventListener("pointerleave", () => {
      crosshair.style.display = "none";
      for (const m of hoverMarkers)
        m.style.display = "none";
      frame.tooltip.style.display = "none";
    });
  }
}
function renderBarChart(parent, doc, layout, series, yMaxOverride, zeroLineColor) {
  const frame = drawChartFrame(parent, doc, layout, series, yMaxOverride);
  const { svg, n, slotX, slotW, yAt } = frame;
  const zeroY = yAt(0);
  const GAP = 2;
  const inset = slotW * 0.12;
  const rawGroupW = Math.max(1, slotW - inset * 2);
  const rawBarW = (rawGroupW - GAP * (series.length - 1)) / series.length;
  const barW = Math.max(2, Math.min(32, rawBarW));
  const groupW = barW * series.length + GAP * (series.length - 1);
  const slotBarEls = layout.buckets.map(() => []);
  for (let i = 0; i < n; i++) {
    const groupX = slotX(i) + (slotW - groupW) / 2;
    series.forEach((s, si) => {
      const v = s.values[i];
      const barX = groupX + si * (barW + GAP);
      const y = yAt(v);
      const top = Math.min(y, zeroY);
      const h = Math.max(Math.abs(y - zeroY), 1);
      const bar = svgEl(doc, "rect", { x: barX, y: top, width: barW, height: h, rx: 2, ry: 2 });
      bar.style.setProperty("fill", s.color);
      svg.appendChild(bar);
      slotBarEls[i].push(bar);
    });
  }
  const zeroLine = svgEl(doc, "line", { x1: CHART_PAD.left, x2: CHART_VB_W - CHART_PAD.right, y1: zeroY, y2: zeroY, "stroke-width": "1.5" });
  zeroLine.style.setProperty("stroke", zeroLineColor ?? "var(--kb-text)");
  zeroLine.style.opacity = zeroLineColor ? "0.7" : "0.45";
  svg.appendChild(zeroLine);
  for (let i = 0; i < n; i++) {
    const hit = svgEl(doc, "rect", { x: slotX(i), y: 0, width: slotW, height: CHART_VB_H, fill: "transparent" });
    svg.appendChild(hit);
    hit.addEventListener("pointerenter", () => {
      for (const bar of slotBarEls[i])
        bar.style.opacity = "0.75";
      showChartTooltip(frame, layout.buckets, series, i);
    });
    hit.addEventListener("pointerleave", () => {
      for (const bar of slotBarEls[i])
        bar.style.opacity = "1";
      frame.tooltip.style.display = "none";
    });
  }
}
var KanbanStatisticsView = class extends import_obsidian3.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.rangeMode = "last7";
    this.activeTab = "done";
    this.isRefreshing = false;
    this.refreshPending = false;
    this.debounceTimer = null;
    // Keeps the task tables steady while they're worked through with their
    // checkboxes (see wireCheckbox in render). A toggle re-renders the page,
    // and without these the row would drop out of the tab (an open card
    // checked into Done, a done task unchecked), jump to another place (a
    // checked subtask makes its card's age 0 days) or vanish into a collapsed
    // parent. All keys are filePath::line; a toggle never moves a line.
    // Cleared whenever the tab or the range changes (resetStickyState).
    //   stickyRows: lines a checkbox here touched — kept in the table even
    //     once they no longer belong to it.
    //   stickySortKeys: each top-level row's sort key as of the first toggle,
    //     so the rows keep their order.
    //   expandOverrides: expanded/collapsed state of rows, recorded on every
    //     toggle and every ▶/▼ click, so a re-render doesn't reset it.
    this.stickyRows = /* @__PURE__ */ new Set();
    this.stickySortKeys = /* @__PURE__ */ new Map();
    this.expandOverrides = /* @__PURE__ */ new Map();
    // The column a card left when it was checked into Done here — where
    // unchecking it here returns it (see setTaskChecked's reopenColumn). Kept
    // for the view's lifetime, across tab and range changes.
    this.reopenColumns = /* @__PURE__ */ new Map();
    this.plugin = plugin;
  }
  getViewType() {
    return VIEW_TYPE_KANBAN_STATS;
  }
  getDisplayText() {
    return "Kanban Statistics";
  }
  getIcon() {
    return "bar-chart-3";
  }
  async onOpen() {
    this.registerEvent(this.app.vault.on("modify", () => this.scheduleRefresh()));
    this.registerEvent(this.app.vault.on("delete", () => this.scheduleRefresh()));
    this.registerEvent(this.app.vault.on("rename", () => this.scheduleRefresh()));
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", (leaf) => {
        if (leaf === this.leaf)
          this.scheduleRefresh(100);
      })
    );
    await this.render();
  }
  async onClose() {
    if (this.debounceTimer)
      clearTimeout(this.debounceTimer);
  }
  async refresh() {
    await this.render();
  }
  resetStickyState() {
    this.stickyRows.clear();
    this.stickySortKeys.clear();
    this.expandOverrides.clear();
  }
  scheduleRefresh(delay = 400) {
    if (this.debounceTimer)
      clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => this.render(), delay);
  }
  async render() {
    if (this.isRefreshing) {
      this.refreshPending = true;
      return;
    }
    this.isRefreshing = true;
    const container = this.contentEl;
    const scrollTop = container.scrollTop;
    try {
      container.empty();
      container.style.cssText = "padding:16px;overflow-y:auto;";
      const config = buildConfig(this.plugin.settings);
      const cv = (val, fb) => val && val.trim() ? val.trim() : fb;
      container.style.setProperty("--kb-text", cv(config.colorText, "var(--text-normal)"));
      container.style.setProperty("--kb-accent", cv(config.colorAccent, "var(--interactive-accent)"));
      container.style.setProperty("--kb-link", cv(config.colorLink, "var(--text-accent)"));
      container.style.setProperty("--kb-bold-color", cv(config.colorBold, "color-mix(in srgb, var(--kb-text) 75%, black)"));
      container.style.setProperty("--kb-italic-star-color", cv(config.colorItalicStar, "color-mix(in srgb, var(--kb-text) 85%, white)"));
      container.style.setProperty("--kb-italic-underscore-color", cv(config.colorItalicUnderscore, "color-mix(in srgb, var(--kb-text) 55%, teal)"));
      container.style.color = "var(--kb-text)";
      const error = validateConfig(this.plugin.settings);
      if (error) {
        container.createEl("h3", { text: "Kanban Configuration Error" });
        container.createEl("p", { text: error });
        container.createEl("p", { text: "Open Settings \u2192 Kanban Board to configure the plugin." });
        return;
      }
      const doc = container.ownerDocument;
      let colorCss = doc.getElementById("kanban-color-vars");
      if (!colorCss) {
        colorCss = doc.createElement("style");
        colorCss.id = "kanban-color-vars";
        doc.head.appendChild(colorCss);
      }
      colorCss.textContent = buildColorCSS(config);
      const header = container.createDiv();
      header.style.cssText = "display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:6px;";
      header.createEl("h2", { text: "Kanban Statistics", attr: { style: "margin:0;color:var(--kb-text);" } });
      const toggleBar = header.createDiv();
      toggleBar.style.cssText = "display:flex;gap:4px;border:1px solid var(--background-modifier-border);border-radius:6px;padding:2px;";
      const modes = [
        ["last7", "Last 7 days"],
        ["sinceSaturday", "Since Saturday"],
        ["last30", "Last 30 days"],
        ["last12weeks", "Last 12 weeks"],
        ["thisYear", "This year"],
        ["last12months", "Last 12 months"]
      ];
      const rangeLabel = modes.find(([m]) => m === this.rangeMode)[1];
      for (const [mode, label] of modes) {
        const active = this.rangeMode === mode;
        const btn = toggleBar.createEl("button", { text: label });
        btn.style.cssText = `border:none;border-radius:4px;padding:5px 12px;cursor:pointer;font-size:.9em;${active ? "background:var(--interactive-accent);color:var(--text-on-accent);" : "background:transparent;color:var(--kb-text);"}`;
        btn.addEventListener("click", () => {
          if (this.rangeMode === mode)
            return;
          this.rangeMode = mode;
          this.resetStickyState();
          this.render();
        });
      }
      const nav = container.createDiv();
      nav.style.cssText = "margin-bottom:18px;font-size:.85em;";
      const navLink = (text, onClick) => {
        const a = nav.createEl("a", { text });
        a.style.cssText = "color:var(--kb-link, var(--text-muted));text-decoration:underline dotted;cursor:pointer;margin-right:14px;";
        a.addEventListener("click", (e) => {
          e.preventDefault();
          onClick();
        });
      };
      navLink("\u{1F4CB} Kanban board", () => this.plugin.activateView());
      const vaultName = this.app.vault.getName();
      const paths = await getTargetFilePaths(this.app, config);
      await stampMissingCreatedDates(this.app, paths, config);
      await moveCheckedCardsToDone(this.app, paths, config);
      await stampHandDeletedLines(this.app, paths, config);
      await expandUncountedShorthand(this.app, paths);
      const items = [
        ...await collectItems(this.app, paths, config),
        ...await collectArchivedItems(this.app, paths, config)
      ];
      const { events, openCards, stickyCards } = collectOpenAndEvents(items, config, vaultName, this.stickyRows);
      const deletedEvents = await collectDeletedEvents(this.app, paths);
      const today = startOfToday();
      const weekStart = getLast7DaysStart();
      const inLast7 = (d) => d.getTime() >= weekStart.getTime() && d.getTime() <= today.getTime();
      const totalOpen = openCards.length;
      const newThisWeek = events.filter((e) => e.createdDate && inLast7(e.createdDate) && !e.excludedFromNew && e.isOwnCard).length;
      const doneThisWeek = events.filter((e) => e.doneDate && inLast7(e.doneDate)).length;
      const isProjectCard = (c) => c.tags.some((t) => config.normProject.includes(normalizeTag(t)));
      const projectCards = openCards.filter(isProjectCard);
      const createdToday = openCards.filter((c) => !isProjectCard(c) && c.createdDate && c.createdDate.getTime() >= today.getTime());
      const undatedCards = openCards.filter((c) => !isProjectCard(c) && !c.createdDate);
      const averagedCards = openCards.filter((c) => !isProjectCard(c) && c.createdDate && c.createdDate.getTime() < today.getTime());
      const avgAgeDays = averagedCards.length ? String(Math.round(averagedCards.reduce((sum, c) => sum + (today.getTime() - c.createdDate.getTime()) / 864e5, 0) / averagedCards.length)) : "\u2014";
      const projectColumnNames = config.kanban.filter((k) => config.normProject.includes(normalizeTag(k))).map(columnLabel).join(", ");
      const avgAgeExplain = `Average of (today \u2212 creation date) over ${averagedCards.length} of the ${openCards.length} open cards listed in Oldest open tasks. Left out: ${projectCards.length} in a project column${projectColumnNames ? ` (${projectColumnNames})` : ""}, ${createdToday.length} created today, ${undatedCards.length} with no creation date.`;
      const tileRow = container.createDiv();
      tileRow.style.cssText = "display:flex;gap:12px;flex-wrap:wrap;margin-bottom:24px;";
      const tile = (label, value, explain) => {
        const t = tileRow.createDiv();
        t.style.cssText = "position:relative;flex:1;min-width:130px;background:var(--background-secondary);border-radius:8px;padding:12px 14px;cursor:help;";
        t.createDiv({ text: label, attr: { style: "font-size:.78em;color:var(--kb-text);opacity:.65;margin-bottom:4px;" } });
        t.createDiv({ text: value, attr: { style: "font-size:1.6em;font-weight:600;color:var(--kb-accent);" } });
        const tip = t.createDiv({ text: explain });
        tip.style.cssText = "position:absolute;left:0;top:100%;margin-top:6px;z-index:6;display:none;width:220px;white-space:normal;line-height:1.35;pointer-events:none;background:var(--background-primary);border:1px solid var(--background-modifier-border);border-radius:6px;padding:8px 10px;font-size:.78em;color:var(--kb-text);opacity:1;box-shadow:0 2px 6px rgba(0,0,0,.15);";
        t.addEventListener("pointerenter", () => {
          tip.style.display = "";
        });
        t.addEventListener("pointerleave", () => {
          tip.style.display = "none";
        });
      };
      tile(
        "Open tasks",
        String(totalOpen),
        "Cards not in Done, Later, Recurrent, or any Maybe Someday column \u2014 including subtasks that have been spun out into their own kanban column, counted the same as any other card."
      );
      tile(
        "New this week",
        String(newThisWeek),
        "Cards whose creation stamp falls in the last 7 days (today and the 6 days before it) \u2014 same card-only counting as Open tasks (a plain subtask's own creation stamp never counts on its own), except a card tagged Done still counts here even though Open tasks never counts it: a card created and finished the same week is legitimately both new and done that week. Only Later, Recurrent, and any Maybe Someday column are excluded."
      );
      tile("Done this week", String(doneThisWeek), "Cards or subtasks whose \u2705 done-date stamp falls in the last 7 days (today and the 6 days before it).");
      tile("Avg. age of open (days)", avgAgeDays, avgAgeExplain);
      const layout = buildRangeLayout(this.rangeMode);
      const { buckets } = layout;
      const createdDates = events.filter((e) => !e.excludedFromNew && e.isOwnCard).map((e) => e.createdDate);
      const doneDates = events.map((e) => e.doneDate);
      const deletedDates = deletedEvents.map((e) => e.date);
      const openedCounts = buckets.map((b) => countInBucket(createdDates, b));
      const doneCounts = buckets.map((b) => countInBucket(doneDates, b));
      const deletedCounts = buckets.map((b) => countInBucket(deletedDates, b));
      const createdEntries = events.filter(
        (e) => e.createdDate !== null && !e.excludedFromNew && e.isOwnCard
      );
      const doneEntries = events.filter((e) => e.doneDate !== null);
      const openedBucketEntries = buckets.map((b) => entriesInBucket(createdEntries, b, (e) => e.createdDate));
      const openedTitles = openedBucketEntries.map((entries) => formatHoverList(entries));
      const openedListedCounts = openedBucketEntries.map((entries) => entries.length);
      const doneBucketEntries = buckets.map((b) => entriesInBucket(doneEntries, b, (e) => e.doneDate));
      const doneTitles = doneBucketEntries.map((entries) => formatHoverList(entries));
      const doneListedCounts = doneBucketEntries.map((entries) => entries.length);
      const deletedBucketEntries = buckets.map((b) => entriesInBucket(deletedEvents, b, (e) => e.date));
      const deletedTitles = deletedBucketEntries.map((entries) => formatHoverList(entries));
      const deletedListedCounts = deletedBucketEntries.map((entries) => entries.length);
      const netChange = buckets.map((_, i) => openedCounts[i] - doneCounts[i] - deletedCounts[i]);
      const openTotals = buildOpenTotals(buckets, events, deletedEvents, openCards);
      const sharedMax = Math.max(0, ...openedCounts, ...doneCounts, ...deletedCounts);
      const chartTitle = (wrap, text, explain) => {
        const h = wrap.createEl("h3", { text, attr: { style: "margin:0 0 8px;color:var(--kb-text);font-size:1em;" } });
        if (explain) {
          h.title = explain;
          h.style.cursor = "help";
        }
      };
      const chartRow = () => {
        const row = container.createDiv();
        row.style.cssText = "display:flex;gap:20px;flex-wrap:wrap;margin-bottom:28px;";
        return row;
      };
      const chartCell = (row) => {
        const cell = row.createDiv();
        cell.style.cssText = "flex:1;min-width:320px;";
        return cell;
      };
      const flowRow = chartRow();
      const chart1Wrap = chartCell(flowRow);
      chartTitle(chart1Wrap, "Newly opened");
      renderBarChart(chart1Wrap, doc, layout, [{ name: "Newly opened", color: config.colorChartOpened, values: openedCounts, labels: openedTitles, labelCounts: openedListedCounts }], sharedMax);
      const chart2Wrap = chartCell(flowRow);
      chartTitle(chart2Wrap, "Done / Deleted");
      renderBarChart(chart2Wrap, doc, layout, [
        { name: "Done", color: config.colorChartDone, values: doneCounts, labels: doneTitles, labelCounts: doneListedCounts },
        { name: "Deleted", color: config.colorChartDeleted, values: deletedCounts, labels: deletedTitles, labelCounts: deletedListedCounts }
      ], sharedMax);
      const levelRow = chartRow();
      const chart3Wrap = chartCell(levelRow);
      chartTitle(chart3Wrap, "Net change");
      renderBarChart(chart3Wrap, doc, layout, [{ name: "Net change", color: "var(--kb-accent)", values: netChange }], void 0, config.colorChartZeroAxis);
      const chart4Wrap = chartCell(levelRow);
      chartTitle(
        chart4Wrap,
        "Total open tasks",
        "Open cards (same definition as the Open tasks tile) at the end of each day or week, reconstructed from each card's creation, \u2705 done and deleted dates. Cards currently in Later, Recurrent or a Maybe Someday column are left out of every point, since column moves aren't recorded. Net change also counts subtasks, so a step in this line can differ from that bucket's net change."
      );
      renderLineChart(chart4Wrap, doc, layout, [{ name: "Open tasks", color: config.colorChartOpenTotal, values: openTotals }]);
      const tabBar = container.createDiv();
      tabBar.style.cssText = "display:flex;gap:4px;border:1px solid var(--background-modifier-border);border-radius:6px;padding:2px;margin-bottom:12px;width:fit-content;";
      const tabs = [
        ["done", `Done ${rangeLabel.charAt(0).toLowerCase()}${rangeLabel.slice(1)}`],
        ["open", "Oldest open tasks"]
      ];
      for (const [tab, label] of tabs) {
        const active = this.activeTab === tab;
        const btn = tabBar.createEl("button", { text: label });
        btn.style.cssText = `border:none;border-radius:4px;padding:5px 12px;cursor:pointer;font-size:.9em;${active ? "background:var(--interactive-accent);color:var(--text-on-accent);" : "background:transparent;color:var(--kb-text);"}`;
        btn.addEventListener("click", () => {
          if (this.activeTab === tab)
            return;
          this.activeTab = tab;
          this.resetStickyState();
          this.render();
        });
      }
      const tableWrap = container.createDiv();
      tableWrap.style.cssText = "overflow-x:auto;";
      const applyVisibility = (r, visible) => {
        r.row.style.display = visible ? "" : "none";
        const childrenVisible = visible && r.expanded;
        for (const c of r.children)
          applyVisibility(c, childrenVisible);
      };
      const appendCheckbox = (cell, node, checked, readOnly, ancestorKeys) => {
        if (!checked && isLeftOpenText(node.text)) {
          const mark = cell.createSpan({
            text: "\u2298",
            attr: { title: readOnly ? "Left open" : "Left open \u2014 click to remove the mark" }
          });
          mark.style.cssText = `display:inline-block;width:13px;margin:0 6px 0 3px;text-align:center;vertical-align:middle;font-size:1.1em;line-height:1;color:var(--kb-accent);cursor:${readOnly ? "default" : "pointer"};`;
          if (readOnly)
            return;
          let busy = false;
          mark.addEventListener("click", async () => {
            if (busy)
              return;
            busy = true;
            holdRowsInPlace(node, ancestorKeys);
            if (!await clearLeftOpen(this.app, node.filePath, node.line, node.text)) {
              new import_obsidian3.Notice("Couldn't update this task: its line has changed since the page was drawn. The page has been refreshed.");
            }
            await this.render();
          });
          return;
        }
        const cb = cell.createEl("input", { attr: { type: "checkbox" } });
        cb.checked = checked;
        wireCheckbox(cb, node, readOnly, ancestorKeys);
      };
      const renderedRows = [];
      const rootSortKeys = /* @__PURE__ */ new Map();
      const keyOf = (n) => `${n.filePath}::${n.line}`;
      const holdRowsInPlace = (node, ancestorKeys) => {
        this.stickyRows.add(keyOf(node));
        for (const [k, v] of rootSortKeys)
          if (!this.stickySortKeys.has(k))
            this.stickySortKeys.set(k, v);
        for (const r of renderedRows)
          if (r.rendered.children.length)
            this.expandOverrides.set(r.key, r.rendered.expanded);
        for (const a of ancestorKeys)
          this.expandOverrides.set(a, true);
      };
      const wireCheckbox = (cb, node, readOnly, ancestorKeys) => {
        const toggleable = !readOnly && /^[-*+]\s/.test(node.text);
        cb.disabled = !toggleable;
        cb.style.cssText = `margin-right:6px;vertical-align:middle;cursor:${toggleable ? "pointer" : "default"};`;
        if (readOnly)
          cb.title = "In the note's Archived section \u2014 can't be changed here";
        if (!toggleable)
          return;
        cb.addEventListener("change", async () => {
          cb.disabled = true;
          const key = keyOf(node);
          holdRowsInPlace(node, ancestorKeys);
          const result = await setTaskChecked(this.app, node.filePath, node.line, node.text, cb.checked, config, this.reopenColumns.get(key) ?? null);
          if (result.fromColumn)
            this.reopenColumns.set(key, result.fromColumn);
          else if (result.ok && !cb.checked)
            this.reopenColumns.delete(key);
          if (!result.ok)
            new import_obsidian3.Notice("Couldn't update this task: its line has changed since the page was drawn. The page has been refreshed.");
          await this.render();
        });
      };
      const startExpanded = (key, byDefault) => this.expandOverrides.get(key) ?? byDefault;
      const wireToggle = (toggleSpan, key, rendered) => {
        toggleSpan.addEventListener("click", () => {
          rendered.expanded = !rendered.expanded;
          this.expandOverrides.set(key, rendered.expanded);
          toggleSpan.textContent = rendered.expanded ? "\u25BC" : "\u25B6";
          applyVisibility(rendered, true);
        });
      };
      const compareNumbers = (x, y) => x === y ? 0 : x < y ? -1 : 1;
      if (this.activeTab === "open") {
        const sortKeyOf = (c) => this.stickySortKeys.get(keyOf(c)) ?? (c.ageDate ? c.ageDate.getTime() : Infinity);
        const sortedOpen = [...openCards, ...stickyCards].sort(
          (a, b) => compareNumbers(sortKeyOf(a), sortKeyOf(b)) || (a.filePath === b.filePath ? a.line - b.line : a.filePath.localeCompare(b.filePath))
        );
        for (const c of sortedOpen)
          rootSortKeys.set(keyOf(c), sortKeyOf(c));
        if (!sortedOpen.length) {
          tableWrap.createEl("p", { text: "No open tasks.", attr: { style: "color:var(--kb-text);opacity:.7;" } });
        } else {
          const table = tableWrap.createEl("table");
          table.style.cssText = "width:100%;table-layout:fixed;border-collapse:collapse;color:var(--kb-text);";
          const AGE_COL_W = "90px";
          const TASK_COL_W = "40%";
          const SUB_COL_W = "90px";
          const COLUMN_COL_W = "110px";
          const headRow = table.createEl("thead").createEl("tr");
          for (const label of ["Age", "Task", "Subtasks", "Column", "File"]) {
            const th = headRow.createEl("th", { text: label });
            th.style.cssText = "text-align:left;padding:8px 10px;border-bottom:2px solid var(--background-modifier-border);white-space:nowrap;";
            if (label === "Age") {
              th.style.cssText += `width:${AGE_COL_W};min-width:${AGE_COL_W};max-width:${AGE_COL_W};cursor:help;`;
              th.title = "Days since this card was created \u2014 or, if a subtask has been completed more recently, days since that completion instead. A card with subtasks still getting checked off isn't stale, however old the card itself is.";
            }
            if (label === "Task")
              th.style.cssText += `width:${TASK_COL_W};`;
            if (label === "Subtasks")
              th.style.cssText += `width:${SUB_COL_W};min-width:${SUB_COL_W};max-width:${SUB_COL_W};`;
            if (label === "Column")
              th.style.cssText += `width:${COLUMN_COL_W};min-width:${COLUMN_COL_W};max-width:${COLUMN_COL_W};`;
          }
          const tbody = table.createEl("tbody");
          const renderTaskNode = (node, depth, isRoot, ancestorKeys, rootAgeDate) => {
            const key = keyOf(node);
            const row = tbody.createEl("tr");
            row.style.cssText = "border-bottom:1px solid var(--background-modifier-border);";
            const isOpen = isRoot || !node.checked;
            const ageSourceDate = isRoot ? rootAgeDate : node.createdDate;
            const ageDays = ageSourceDate ? Math.round((today.getTime() - ageSourceDate.getTime()) / 864e5) : null;
            const ageCell = row.createEl("td", { text: isOpen ? ageDays === null ? "\u2014" : String(ageDays) : "" });
            ageCell.style.cssText = `padding:8px 10px;white-space:nowrap;vertical-align:top;width:${AGE_COL_W};min-width:${AGE_COL_W};max-width:${AGE_COL_W};`;
            const taskCell = row.createEl("td");
            taskCell.style.cssText = `padding:8px 10px 8px ${10 + depth * 18}px;white-space:nowrap;overflow:hidden;`;
            appendCheckbox(taskCell, node, node.checked, false, ancestorKeys);
            const hasChildren = node.children.length > 0;
            const expanded = hasChildren && startExpanded(key, false);
            const toggleSpan = taskCell.createSpan({ text: hasChildren ? expanded ? "\u25BC" : "\u25B6" : "" });
            toggleSpan.style.cssText = `display:inline-block;width:1.2em;color:var(--kb-accent);user-select:none;${hasChildren ? "cursor:pointer;" : "visibility:hidden;"}`;
            const textSpan = taskCell.createSpan({
              attr: {
                style: `display:inline-block;max-width:calc(100% - 44px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:middle;${isRoot ? "font-weight:600;" : ""}`
              }
            });
            textSpan.innerHTML = node.displayHtml;
            const subCell = row.createEl("td", { text: hasChildren ? String(node.children.length) : "" });
            subCell.style.cssText = `padding:8px 10px;white-space:nowrap;vertical-align:top;color:var(--kb-text);opacity:.7;width:${SUB_COL_W};min-width:${SUB_COL_W};max-width:${SUB_COL_W};`;
            const columnCell = row.createEl("td", { text: node.column || "\u2014" });
            columnCell.style.cssText = `padding:8px 10px;white-space:nowrap;vertical-align:top;color:var(--kb-text);opacity:.7;width:${COLUMN_COL_W};min-width:${COLUMN_COL_W};max-width:${COLUMN_COL_W};`;
            const fileCell = row.createEl("td");
            fileCell.style.cssText = "padding:8px 10px;white-space:nowrap;vertical-align:top;";
            const basename = node.filePath.split("/").pop().replace(/\.md$/, "");
            const link = fileCell.createEl("a", { text: basename });
            link.style.cssText = "color:var(--kb-link);text-decoration:underline dotted;cursor:pointer;";
            link.addEventListener("click", (e) => {
              e.preventDefault();
              void this.openSource(node.filePath, node.line);
            });
            const rendered = { row, children: [], expanded };
            renderedRows.push({ key, rendered });
            for (const child of node.children) {
              rendered.children.push(renderTaskNode(child, depth + 1, false, [...ancestorKeys, key]));
            }
            if (hasChildren)
              wireToggle(toggleSpan, key, rendered);
            return rendered;
          };
          const divider = (text) => {
            const td = tbody.createEl("tr").createEl("td", { text, attr: { colspan: "5" } });
            td.style.cssText = "padding:16px 10px 4px;font-size:.8em;font-weight:600;color:var(--kb-text);opacity:.65;border-bottom:2px solid var(--background-modifier-border);";
          };
          const monthsAgo = (k) => new Date(today.getFullYear(), today.getMonth() - k, today.getDate());
          const ageSections = [
            // Youngest first: a card falls in the first one it is newer than.
            ["Less than one week old", addDays(today, -7)],
            ["Less than one month old", monthsAgo(1)],
            ["Less than half a year old", monthsAgo(6)],
            ["Less than one year old", monthsAgo(12)]
          ];
          const sectionOf = (sortKey) => {
            if (sortKey === Infinity)
              return "No creation date";
            const hit = ageSections.find(([, after]) => sortKey > after.getTime());
            return hit ? hit[0] : null;
          };
          let prevSection;
          for (const row of sortedOpen) {
            const rowSection = sectionOf(rootSortKeys.get(keyOf(row)));
            if (prevSection !== void 0 && rowSection !== null && rowSection !== prevSection)
              divider(rowSection);
            prevSection = rowSection;
            const rendered = renderTaskNode(row, 0, true, [], row.ageDate);
            applyVisibility(rendered, true);
          }
        }
      } else {
        const doneGroups = collectDoneGroups(items, vaultName, buckets[0].start, today, this.stickyRows);
        const groupSortKey = (g) => this.stickySortKeys.get(g.key) ?? g.maxDate;
        doneGroups.sort((a, b) => compareNumbers(groupSortKey(b), groupSortKey(a)));
        for (const g of doneGroups)
          rootSortKeys.set(g.key, groupSortKey(g));
        if (!doneGroups.length) {
          tableWrap.createEl("p", { text: "No completed tasks in this range.", attr: { style: "color:var(--kb-text);opacity:.7;" } });
        } else {
          const table = tableWrap.createEl("table");
          table.style.cssText = "width:100%;table-layout:fixed;border-collapse:collapse;color:var(--kb-text);";
          const DAY_COL_W = "110px";
          const TASK_COL_W = "40%";
          const SUB_COL_W = "90px";
          const headRow = table.createEl("thead").createEl("tr");
          for (const label of ["Day", "Task", "Subtasks", "File"]) {
            const th = headRow.createEl("th", { text: label });
            th.style.cssText = "text-align:left;padding:8px 10px;border-bottom:2px solid var(--background-modifier-border);white-space:nowrap;";
            if (label === "Day")
              th.style.cssText += `width:${DAY_COL_W};min-width:${DAY_COL_W};max-width:${DAY_COL_W};`;
            if (label === "Task")
              th.style.cssText += `width:${TASK_COL_W};`;
            if (label === "Subtasks")
              th.style.cssText += `width:${SUB_COL_W};min-width:${SUB_COL_W};max-width:${SUB_COL_W};`;
          }
          const tbody = table.createEl("tbody");
          const renderDoneNode = (node, isRoot, ancestorKeys) => {
            const key = keyOf(node);
            const row = tbody.createEl("tr");
            row.style.cssText = "border-bottom:1px solid var(--background-modifier-border);";
            const dayCell = row.createEl("td", { text: node.matched && node.date ? doneDayLabel(node.date, today) : "\u2014" });
            dayCell.style.cssText = `padding:8px 10px;white-space:nowrap;vertical-align:top;width:${DAY_COL_W};min-width:${DAY_COL_W};max-width:${DAY_COL_W};`;
            const taskCell = row.createEl("td");
            taskCell.style.cssText = `padding:8px 10px 8px ${10 + node.depth * 18}px;white-space:nowrap;overflow:hidden;`;
            appendCheckbox(taskCell, node, node.checked, node.readOnly, ancestorKeys);
            const hasChildren = node.children.length > 0;
            const expanded = hasChildren && startExpanded(key, node.hasOpenSubtasks);
            const toggleSpan = taskCell.createSpan({ text: hasChildren ? expanded ? "\u25BC" : "\u25B6" : "" });
            toggleSpan.style.cssText = `display:inline-block;width:1.2em;color:var(--kb-accent);user-select:none;${hasChildren ? "cursor:pointer;" : "visibility:hidden;"}`;
            const textSpan = taskCell.createSpan({
              attr: {
                style: `display:inline-block;max-width:calc(100% - 44px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:middle;${isRoot ? "font-weight:600;" : ""}`
              }
            });
            textSpan.innerHTML = node.displayHtml;
            const subCell = row.createEl("td", { text: hasChildren ? String(node.children.length) : "" });
            subCell.style.cssText = `padding:8px 10px;white-space:nowrap;vertical-align:top;color:var(--kb-text);opacity:.7;width:${SUB_COL_W};min-width:${SUB_COL_W};max-width:${SUB_COL_W};`;
            const fileCell = row.createEl("td");
            fileCell.style.cssText = "padding:8px 10px;white-space:nowrap;vertical-align:top;";
            const basename = node.filePath.split("/").pop().replace(/\.md$/, "");
            const link = fileCell.createEl("a", { text: basename });
            link.style.cssText = "color:var(--kb-link);text-decoration:underline dotted;cursor:pointer;";
            link.addEventListener("click", (e) => {
              e.preventDefault();
              void this.openSource(node.filePath, node.line);
            });
            const rendered = { row, children: [], expanded };
            renderedRows.push({ key, rendered });
            for (const child of node.children) {
              rendered.children.push(renderDoneNode(child, false, [...ancestorKeys, key]));
            }
            if (hasChildren)
              wireToggle(toggleSpan, key, rendered);
            return rendered;
          };
          for (const group of doneGroups) {
            const rendered = renderDoneNode(group.root, true, []);
            applyVisibility(rendered, true);
          }
          let totalCards = 0;
          let totalSubtasks = 0;
          const tallyMatched = (node, isRoot) => {
            if (node.matched) {
              if (isRoot)
                totalCards++;
              else
                totalSubtasks++;
            }
            for (const c of node.children)
              tallyMatched(c, false);
          };
          for (const g of doneGroups)
            tallyMatched(g.root, true);
          const totalCompleted = totalCards + totalSubtasks;
          const tfoot = table.createEl("tfoot");
          const totalRow = tfoot.createEl("tr");
          totalRow.style.cssText = "border-top:2px solid var(--background-modifier-border);font-weight:600;";
          totalRow.createEl("td");
          const totalLabelCell = totalRow.createEl("td", {
            text: `Total: ${totalCompleted} completed (${totalCards} card${totalCards === 1 ? "" : "s"}, ${totalSubtasks} subtask${totalSubtasks === 1 ? "" : "s"})`
          });
          totalLabelCell.style.cssText = "padding:10px;";
          const totalSubtaskCell = totalRow.createEl("td", { text: String(totalSubtasks) });
          totalSubtaskCell.style.cssText = "padding:10px;";
          totalRow.createEl("td");
        }
      }
    } catch (e) {
      console.error("Kanban Statistics render error:", e);
      container.empty();
      container.createEl("h3", { text: "Kanban Statistics \u2014 Error" });
      container.createEl("p", { text: e?.message ?? String(e) });
    } finally {
      container.scrollTop = scrollTop;
      this.isRefreshing = false;
      if (this.refreshPending) {
        this.refreshPending = false;
        void this.render();
      }
    }
  }
  async openSource(filePath, line) {
    const file = this.app.vault.getAbstractFileByPath(filePath);
    if (!(file instanceof import_obsidian3.TFile))
      return;
    const leaf = this.app.workspace.getLeaf(false);
    await leaf.openFile(file, { eState: { line: line - 1 } });
  }
};

// src/main.ts
var DEFAULT_COLORS = {
  colorSaturation: 55,
  colorLightness: 80,
  textSaturation: 55,
  textLightness: 30,
  hueColumnOverLimit: 0,
  hueAllChildrenDone: 6,
  hueColumnBg: 345,
  hueAccent: 237,
  hueFamilySelf: 55,
  hueFamilyParent: 154,
  hueFamilySibling: 211,
  hueText: 225,
  // Bold/Italic/Italic default to Font color's own hue (225), not their own
  // factory hue — only Font color has an independent factory default.
  hueBold: 225,
  boldLightnessDelta: 0,
  hueItalicStar: 225,
  italicStarLightnessDelta: 0,
  hueItalicUnderscore: 225,
  italicUnderscoreLightnessDelta: 0,
  hueLink: 237,
  hueDate: 244,
  chartSaturation: 70,
  chartLightness: 48,
  hueChartOpened: null,
  hueChartDone: null,
  hueChartDeleted: null,
  hueChartOpenTotal: null,
  hueChartZeroAxis: null,
  hueColumnTitle: 225,
  textContrastThreshold: 45,
  columnTitleShadowLength: 2,
  hueDoneColumn: 345,
  hueDueColumn: 345,
  hueLaterColumn: 345,
  hueRecurrentColumn: null,
  hueStartColumn: 232,
  hueProjectColumns: null,
  nonActiveLightnessDelta: 0,
  maybeSomedayLightnessDelta: 0
};
var DEFAULT_SETTINGS = {
  kanban: ["#todo", "#inprogress", "#today", "#later", "#due", "#done", "#recurrent", "#maybesomeday"],
  doneColumn: "#done",
  startColumn: "#today",
  dueColumn: "#due",
  laterColumn: "#later",
  recurrentColumn: "#recurrent",
  leftOpenTag: "@left_open",
  maybeSomedayColumns: ["#maybesomeday"],
  newTaskInsert: "Tasks",
  parentPages: [],
  allVaultNotes: true,
  projectColumns: [],
  activeColumns: ["#next", "#important", "#today"],
  keepLastExpandedMinutes: 5,
  columnMinWidth: 180,
  columnMaxWidth: 260,
  expandedColumnWidthMultiplier: 3,
  ...DEFAULT_COLORS,
  columnMaxCards: [],
  fontDate: "",
  fontSizeColumnTitle: "",
  fontSizeColumnTitleMobile: "",
  fontSizeCardTitle: "",
  fontSizeCardTitleMobile: "",
  fontSizeSubtask: "",
  fontSizeSubtaskMobile: ""
};
var KanbanPlugin = class extends import_obsidian4.Plugin {
  constructor() {
    super(...arguments);
    this.usingDesktopFallback = false;
  }
  async onload() {
    await this.loadSettings();
    this.registerView(VIEW_TYPE_KANBAN, (leaf) => new KanbanView(leaf, this));
    this.registerView(VIEW_TYPE_KANBAN_STATS, (leaf) => new KanbanStatisticsView(leaf, this));
    this.addRibbonIcon(
      "layout-kanban",
      "Open Kanban Board",
      () => this.activateView()
    );
    this.addRibbonIcon(
      "bar-chart-3",
      "Open Kanban Statistics",
      () => this.activateStatsView()
    );
    this.addCommand({
      id: "open-kanban-board",
      name: "Open Kanban Board",
      callback: () => this.activateView()
    });
    this.addCommand({
      id: "open-kanban-window",
      name: "Open Kanban Board in new window",
      callback: () => this.activateViewInWindow()
    });
    this.addCommand({
      id: "open-kanban-statistics",
      name: "Open Kanban Statistics",
      callback: () => this.activateStatsView()
    });
    this.addCommand({
      id: "kanban-focus-search",
      name: "Focus search",
      checkCallback: (checking) => {
        const view = this.app.workspace.getActiveViewOfType(KanbanView);
        if (!view)
          return false;
        if (!checking)
          view.focusSearchBar();
        return true;
      }
    });
    this.registerObsidianProtocolHandler(
      "open-kanban",
      () => this.activateView()
    );
    this.registerObsidianProtocolHandler(
      "open-kanban-window",
      () => this.activateViewInWindow()
    );
    this.registerObsidianProtocolHandler(
      "open-kanban-statistics",
      () => this.activateStatsView()
    );
    this.registerEvent(
      this.app.workspace.on("layout-change", () => this.injectNewTabButton())
    );
    this.app.workspace.onLayoutReady(() => this.injectNewTabButton());
    this.registerEvent(
      this.app.vault.on("modify", (file) => invalidateCachedFile(file.path))
    );
    this.registerEvent(
      this.app.vault.on("delete", (file) => invalidateCachedFile(file.path))
    );
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => renameCachedFile(oldPath, file.path))
    );
    this.addSettingTab(new KanbanSettingTab(this.app, this));
  }
  injectNewTabButton() {
    this.app.workspace.iterateAllLeaves((leaf) => {
      if (leaf.getViewState().type !== "empty")
        return;
      const container = leaf.view.containerEl.querySelector(".empty-state-container");
      if (!container)
        return;
      if (!container.querySelector(".kanban-new-tab-btn")) {
        const btn = container.createEl("button", {
          text: "Open Kanban Board",
          cls: "empty-state-action kanban-new-tab-btn"
        });
        btn.addEventListener("click", () => this.activateView());
      }
      if (!container.querySelector(".kanban-stats-new-tab-btn")) {
        const btn = container.createEl("button", {
          text: "Open Kanban Statistics",
          cls: "empty-state-action kanban-stats-new-tab-btn"
        });
        btn.addEventListener("click", () => this.activateStatsView());
      }
    });
  }
  onunload() {
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_KANBAN);
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_KANBAN_STATS);
  }
  async activateViewInWindow() {
    const { workspace } = this.app;
    const rootLeaves = /* @__PURE__ */ new Set();
    workspace.iterateRootLeaves((leaf2) => rootLeaves.add(leaf2));
    const popoutLeaf = workspace.getLeavesOfType(VIEW_TYPE_KANBAN).find((leaf2) => !rootLeaves.has(leaf2));
    if (popoutLeaf) {
      workspace.revealLeaf(popoutLeaf);
      return;
    }
    const leaf = import_obsidian4.Platform.isMobile ? workspace.getLeaf(true) : workspace.openPopoutLeaf();
    await leaf.setViewState({ type: VIEW_TYPE_KANBAN, active: true });
    workspace.revealLeaf(leaf);
  }
  async activateView() {
    const { workspace } = this.app;
    const leaves = workspace.getLeavesOfType(VIEW_TYPE_KANBAN);
    if (leaves.length > 0) {
      workspace.revealLeaf(leaves[0]);
      return;
    }
    const leaf = workspace.getLeaf(true);
    await leaf.setViewState({ type: VIEW_TYPE_KANBAN, active: true });
    workspace.revealLeaf(leaf);
  }
  async activateStatsView() {
    const { workspace } = this.app;
    const leaves = workspace.getLeavesOfType(VIEW_TYPE_KANBAN_STATS);
    if (leaves.length > 0) {
      workspace.revealLeaf(leaves[0]);
      return;
    }
    const leaf = workspace.getLeaf(true);
    await leaf.setViewState({ type: VIEW_TYPE_KANBAN_STATS, active: true });
    workspace.revealLeaf(leaf);
  }
  async loadSettings() {
    let data = await this.loadData();
    this.usingDesktopFallback = false;
    if (!data && import_obsidian4.Platform.isMobile) {
      try {
        const raw = await this.app.vault.adapter.read(".obsidian/plugins/kanban-board/data.json");
        data = JSON.parse(raw);
        this.usingDesktopFallback = true;
      } catch {
      }
    }
    this.settings = Object.assign({}, DEFAULT_SETTINGS, data);
  }
  async saveSettings() {
    await this.saveData(this.settings);
    this.refreshOpenBoards();
  }
  refreshOpenBoards() {
    this.app.workspace.getLeavesOfType(VIEW_TYPE_KANBAN).forEach((leaf) => {
      leaf.view.refresh();
    });
    this.app.workspace.getLeavesOfType(VIEW_TYPE_KANBAN_STATS).forEach((leaf) => {
      leaf.view.refresh();
    });
  }
};
function ensureHueSliderStyles(doc) {
  if (doc.getElementById("kb-hue-slider-style"))
    return;
  const style = doc.createElement("style");
  style.id = "kb-hue-slider-style";
  style.textContent = `
    .kb-hue-slider { -webkit-appearance: none; appearance: none; background: transparent; height: 16px; }
    .kb-hue-slider::-webkit-slider-runnable-track {
      height: 10px;
      border-radius: 5px;
      background: linear-gradient(to right,
        hsl(0,90%,55%), hsl(60,90%,55%), hsl(120,90%,55%),
        hsl(180,90%,55%), hsl(240,90%,55%), hsl(300,90%,55%), hsl(360,90%,55%));
    }
    .kb-hue-slider::-webkit-slider-thumb,
    .kb-sl-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 16px;
      height: 16px;
      margin-top: -3px;
      border-radius: 50%;
      background: var(--background-primary);
      border: 2px solid var(--text-normal);
      box-shadow: 0 1px 3px rgba(0,0,0,.4);
      cursor: pointer;
    }
    .kb-sl-slider { -webkit-appearance: none; appearance: none; background: transparent; height: 16px; }
    .kb-sl-slider.kb-saturation::-webkit-slider-runnable-track {
      height: 10px;
      border-radius: 5px;
      background: linear-gradient(to right, hsl(0,0%,60%), hsl(0,90%,55%));
    }
    .kb-sl-slider.kb-lightness::-webkit-slider-runnable-track {
      height: 10px;
      border-radius: 5px;
      background: linear-gradient(to right, #000, #fff);
    }
  `;
  doc.head.appendChild(style);
}
var KanbanSettingTab = class extends import_obsidian4.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.ignoreWarning = false;
    // Fields wired up via bindDefaultOnEmpty(), so a field left blank can be
    // snapped back to its default both on blur and when the settings tab closes
    // (blur doesn't reliably fire when the whole modal is torn down).
    this.emptyFieldResetters = [];
    this.plugin = plugin;
  }
  // The due column is hidden while empty, so a settings change touching it would
  // otherwise leave it invisible. Drop an explanatory card in it and refresh so the
  // user can immediately see the column (and the note) reflecting the change.
  async touchDueColumn() {
    await addDueColumnExplanationCard(this.app, buildConfig(this.plugin.settings));
    this.plugin.refreshOpenBoards();
  }
  // Registers a text field so an empty value snaps back to `defaultValue`
  // rather than being saved blank. Runs on blur, and again as a fallback from
  // hide() since closing the settings tab doesn't always blur the input first.
  bindDefaultOnEmpty(text, defaultValue, applySync, onSaved) {
    const resetIfEmpty = async () => {
      if (text.inputEl.value.trim() !== "")
        return;
      text.setValue(defaultValue);
      applySync(defaultValue);
      await this.plugin.saveSettings();
      await onSaved?.();
    };
    text.inputEl.addEventListener("blur", () => {
      void resetIfEmpty();
    });
    this.emptyFieldResetters.push(resetIfEmpty);
  }
  async hide() {
    for (const resetIfEmpty of this.emptyFieldResetters) {
      await resetIfEmpty();
    }
  }
  async display() {
    const { containerEl } = this;
    containerEl.empty();
    this.emptyFieldResetters = [];
    ensureHueSliderStyles(containerEl.ownerDocument);
    containerEl.createEl("h2", { text: "Kanban Board Settings" });
    try {
      const s = this.plugin.settings;
      const hueSetting = (container, name, desc, get, set, lightness, opts, saturation = s.colorSaturation) => {
        const current = get();
        const setting = new import_obsidian4.Setting(container).setName(name).setDesc((desc + (opts.nullable && current === null ? opts.nullSuffix ?? " (using theme default)" : "")).trim());
        setting.settingEl.style.flexWrap = "wrap";
        setting.infoEl.style.flex = "1 1 38%";
        setting.infoEl.style.minWidth = "0";
        setting.controlEl.style.flex = "0 0 auto";
        setting.controlEl.style.width = "60%";
        setting.controlEl.style.maxWidth = "60%";
        const swatch = setting.controlEl.createDiv();
        swatch.style.cssText = "width:24px;height:24px;border-radius:5px;margin-right:8px;flex-shrink:0;border:1px solid var(--background-modifier-border);";
        const paint = (hue) => {
          swatch.style.background = hue === null ? "repeating-linear-gradient(45deg, var(--background-modifier-border), var(--background-modifier-border) 3px, transparent 3px, transparent 7px)" : hslToHex(hue, saturation, lightness);
        };
        paint(current);
        setting.addSlider((slider) => {
          slider.sliderEl.addClass("kb-hue-slider");
          slider.sliderEl.style.cssText += "flex:1 1 auto;min-width:80px;";
          slider.setLimits(0, 360, 1).setValue(current ?? 0).setDynamicTooltip().onChange(async (value) => {
            set(value);
            paint(value);
            await this.plugin.saveSettings();
            await opts.onSaved?.();
          });
        });
        if (opts.nullable) {
          setting.addExtraButton(
            (btn) => btn.setIcon("rotate-ccw").setTooltip(opts.resetTooltip ?? "Reset to theme default").onClick(async () => {
              set(opts.resetTo ? opts.resetTo() : null);
              await this.plugin.saveSettings();
              await opts.onSaved?.();
              this.display();
            })
          );
        }
      };
      const plainSlider = (container, name, desc, get, set, cssClass, range = [0, 100]) => {
        const setting = new import_obsidian4.Setting(container).setName(name).setDesc(desc);
        setting.settingEl.style.flexWrap = "wrap";
        setting.infoEl.style.flex = "1 1 38%";
        setting.infoEl.style.minWidth = "0";
        setting.controlEl.style.flex = "0 0 auto";
        setting.controlEl.style.width = "60%";
        setting.controlEl.style.maxWidth = "60%";
        setting.addSlider((slider) => {
          slider.sliderEl.addClass("kb-sl-slider", cssClass);
          slider.sliderEl.style.cssText += "flex:1 1 auto;min-width:80px;width:100%;";
          slider.setLimits(range[0], range[1], 1).setValue(get()).setDynamicTooltip().onChange(async (value) => {
            set(value);
            await this.plugin.saveSettings();
            this.display();
          });
        });
      };
      const typeGroup = (build) => {
        const settingGroup = containerEl.createDiv({ cls: "setting-group" });
        const settingItems = settingGroup.createDiv({ cls: "setting-items" });
        build(settingItems);
        return settingItems;
      };
      if (import_obsidian4.Platform.isMobile) {
        const mobilePath = ".obsidian-mobile/plugins/kanban-board/data.json";
        const hasMobileSettings = await this.app.vault.adapter.exists(mobilePath);
        if (!hasMobileSettings && !this.ignoreWarning) {
          if (this.plugin.usingDesktopFallback) {
            containerEl.createEl("p", { text: "Settings are loaded from the desktop app. Please use the desktop app to change parameters." });
            containerEl.createEl("p", { text: "Pressing Ignore will create a separate mobile settings file seeded from the desktop. These settings may diverge over time." });
          } else {
            containerEl.createEl("p", { text: "No settings found on this device. The desktop settings have not synced yet. The Kanban board will not work until they arrive." });
            containerEl.createEl("p", { text: "Wait for iCloud to sync, then restart the app. Alternatively, press Ignore to configure settings manually on this device." });
          }
          new import_obsidian4.Setting(containerEl).addButton((btn) => {
            btn.setButtonText("Ignore");
            btn.buttonEl.addClass("mod-warning");
            btn.onClick(async () => {
              await this.plugin.saveSettings();
              this.ignoreWarning = true;
              this.display();
            });
          });
          return;
        }
        if (hasMobileSettings) {
          new import_obsidian4.Setting(containerEl).setName("Mobile settings").setDesc(
            "This device has its own settings that may differ from the desktop. Deleting them will cause this app to use the desktop settings instead, keeping everything in sync. Restart the app after deleting."
          ).addButton((btn) => {
            btn.setButtonText("Delete mobile settings");
            btn.buttonEl.addClass("mod-warning");
            btn.onClick(async () => {
              await this.app.vault.adapter.remove(mobilePath);
              this.display();
            });
          });
        }
      }
      new import_obsidian4.Setting(containerEl).setName("Kanban columns").setDesc("Comma-separated column tags, in display order (e.g. #todo, #inprogress, #later, #done)").addText((text) => {
        const applyKanban = (value) => {
          this.plugin.settings.kanban = value.split(",").map((t) => t.trim()).filter(Boolean);
        };
        text.setPlaceholder("#todo, #inprogress, #later, #done").setValue(this.plugin.settings.kanban.join(", ")).onChange(async (value) => {
          applyKanban(value);
          await this.plugin.saveSettings();
        });
        this.bindDefaultOnEmpty(text, DEFAULT_SETTINGS.kanban.join(", "), applyKanban);
      });
      typeGroup((box) => {
        new import_obsidian4.Setting(box).setName("Done column").setDesc("Tag for the done column \u2014 tasks moved here get their checkbox checked").addText((text) => {
          const applyDoneColumn = (value) => {
            this.plugin.settings.doneColumn = value.trim();
          };
          text.setPlaceholder("#done").setValue(this.plugin.settings.doneColumn).onChange(async (value) => {
            applyDoneColumn(value);
            await this.plugin.saveSettings();
          });
          this.bindDefaultOnEmpty(text, DEFAULT_SETTINGS.doneColumn, applyDoneColumn);
        });
        new import_obsidian4.Setting(box).setName("Left-open tag").setDesc(`Hidden "%% @\u2026 %%" marker that a Done card's "leave open" button adds to its open subtasks; marked subtasks no longer stop the card from being archived. Renaming it stops existing markers from being recognized.`).addText((text) => {
          const applyLeftOpenTag = (value) => {
            this.plugin.settings.leftOpenTag = value.trim();
          };
          text.setPlaceholder("@left_open").setValue(this.plugin.settings.leftOpenTag).onChange(async (value) => {
            applyLeftOpenTag(value);
            await this.plugin.saveSettings();
          });
          this.bindDefaultOnEmpty(text, DEFAULT_SETTINGS.leftOpenTag, applyLeftOpenTag);
        });
        hueSetting(box, "Done column color", "Falls back to Active/Non-active when unset.", () => s.hueDoneColumn, (v) => {
          s.hueDoneColumn = v;
        }, s.colorLightness, { nullable: true });
      });
      typeGroup((box) => {
        new import_obsidian4.Setting(box).setName("Start column in single row view").setDesc("Tag for the column shown by default when the board is displayed as a single column (narrow/mobile view)").addText((text) => {
          const applyStartColumn = (value) => {
            this.plugin.settings.startColumn = value.trim();
          };
          text.setPlaceholder("#today").setValue(this.plugin.settings.startColumn).onChange(async (value) => {
            applyStartColumn(value);
            await this.plugin.saveSettings();
          });
          this.bindDefaultOnEmpty(text, DEFAULT_SETTINGS.startColumn, applyStartColumn);
        });
        hueSetting(box, "Start column color", "Falls back to Active/Non-active when unset.", () => s.hueStartColumn, (v) => {
          s.hueStartColumn = v;
        }, s.colorLightness, { nullable: true });
      });
      typeGroup((box) => {
        new import_obsidian4.Setting(box).setName("Target column for due later and recurrent tasks").setDesc(
          "Tag for the column where past-due/undated #later tasks and triggered #recurrent tasks are moved to (e.g. #due). This column is hidden whenever it has no cards, and reappears automatically once the board moves a card into it."
        ).addText((text) => {
          const applyDueColumn = (value) => {
            this.plugin.settings.dueColumn = value.trim();
          };
          text.setPlaceholder("#due").setValue(this.plugin.settings.dueColumn).onChange(async (value) => {
            applyDueColumn(value);
            await this.plugin.saveSettings();
            await this.touchDueColumn();
          });
          this.bindDefaultOnEmpty(text, DEFAULT_SETTINGS.dueColumn, applyDueColumn, () => this.touchDueColumn());
        });
        hueSetting(box, "Due column color", "Falls back to Active/Non-active when unset.", () => s.hueDueColumn, (v) => {
          s.hueDueColumn = v;
        }, s.colorLightness, {
          nullable: true,
          onSaved: async () => {
            await this.touchDueColumn();
          }
        });
      });
      typeGroup((box) => {
        new import_obsidian4.Setting(box).setName("Later column").setDesc("Tag for the scheduled / later column \u2014 shows a date picker on drop").addText((text) => {
          const applyLaterColumn = (value) => {
            this.plugin.settings.laterColumn = value.trim();
          };
          text.setPlaceholder("#later").setValue(this.plugin.settings.laterColumn).onChange(async (value) => {
            applyLaterColumn(value);
            await this.plugin.saveSettings();
          });
          this.bindDefaultOnEmpty(text, DEFAULT_SETTINGS.laterColumn, applyLaterColumn);
        });
        hueSetting(box, "Later column color", "Falls back to Active/Non-active when unset.", () => s.hueLaterColumn, (v) => {
          s.hueLaterColumn = v;
        }, s.colorLightness, { nullable: true });
      });
      typeGroup((box) => {
        new import_obsidian4.Setting(box).setName("Recurrent column").setDesc("Tag for the recurrent column. Cards with a matching @annotation and no other kanban tag are automatically placed here. Must be included in 'Kanban columns'.").addText((text) => {
          const applyRecurrentColumn = (value) => {
            this.plugin.settings.recurrentColumn = value.trim();
          };
          text.setPlaceholder("#recurrent").setValue(this.plugin.settings.recurrentColumn).onChange(async (value) => {
            applyRecurrentColumn(value);
            await this.plugin.saveSettings();
          });
          this.bindDefaultOnEmpty(text, DEFAULT_SETTINGS.recurrentColumn, applyRecurrentColumn);
        });
        hueSetting(box, "Recurrent column color", "Falls back to Active/Non-active when unset.", () => s.hueRecurrentColumn, (v) => {
          s.hueRecurrentColumn = v;
        }, s.colorLightness, { nullable: true });
      });
      typeGroup((box) => {
        new import_obsidian4.Setting(box).setName("Maybe Someday columns").setDesc(
          "Comma-separated tags for one or more Maybe Someday columns. Cards here are never treated as Active (see 'Active columns' below), and don't get a creation date stamped until they're moved out to another column \u2014 a card that already had a creation date before landing here keeps it."
        ).addText(
          (text) => text.setPlaceholder("#maybesomeday").setValue((this.plugin.settings.maybeSomedayColumns || []).join(", ")).onChange(async (value) => {
            this.plugin.settings.maybeSomedayColumns = value.split(",").map((t) => t.trim()).filter(Boolean);
            await this.plugin.saveSettings();
          })
        );
        plainSlider(
          box,
          "Maybe Someday lightness offset",
          "Maybe Someday columns have no Hue of their own \u2014 like Non-active columns, they use Column background's Hue, shifted by this offset instead (one shared value covering every Maybe Someday column). Added to the general Lightness. Negative darkens, positive lightens, 0 = same as Active.",
          () => s.maybeSomedayLightnessDelta,
          (v) => {
            s.maybeSomedayLightnessDelta = v;
          },
          "kb-lightness",
          [-15, 15]
        );
      });
      typeGroup((box) => {
        new import_obsidian4.Setting(box).setName("Project columns").setDesc(
          "Comma-separated tags for columns where adding a new card automatically offers to create a linked Obsidian note. When a card is added in one of these columns, the 'Create new document' checkbox in the add dialog is pre-checked. The new note is created in the vault root and the card text becomes a wiki link [[Note Title]] pointing to it."
        ).addText(
          (text) => text.setPlaceholder("#todo, #inprogress").setValue((this.plugin.settings.projectColumns || []).join(", ")).onChange(async (value) => {
            this.plugin.settings.projectColumns = value.split(",").map((t) => t.trim()).filter(Boolean);
            await this.plugin.saveSettings();
          })
        );
        hueSetting(box, "Project columns color", "Falls back to Active/Non-active when unset.", () => s.hueProjectColumns, (v) => {
          s.hueProjectColumns = v;
        }, s.colorLightness, { nullable: true });
      });
      typeGroup((box) => {
        new import_obsidian4.Setting(box).setName("Active columns").setDesc(
          "Comma-separated tags for columns considered 'active' work. A project card is highlighted as unmanaged work only when none of its sub-tasks are in one of these columns, and not all of its sub-tasks are in the Later or Recurrent columns. The Maybe Someday column is always excluded here, even if listed \u2014 it can never be Active."
        ).addText((text) => {
          const applyActiveColumns = (value) => {
            this.plugin.settings.activeColumns = value.split(",").map((t) => t.trim()).filter(Boolean);
          };
          text.setPlaceholder("#next, #important, #today").setValue((this.plugin.settings.activeColumns || []).join(", ")).onChange(async (value) => {
            applyActiveColumns(value);
            await this.plugin.saveSettings();
          });
          this.bindDefaultOnEmpty(text, DEFAULT_SETTINGS.activeColumns.join(", "), applyActiveColumns);
        });
        new import_obsidian4.Setting(box).setName("Active / Non-active columns").setDesc(
          "Any column not covered by a more specific type above uses Column background's Hue \u2014 Active columns get it at the general Lightness unmodified; Non-active columns shift by the offset below."
        );
        plainSlider(
          box,
          "Non-active column lightness offset",
          "Added to the general Lightness for Non-active columns. Negative darkens, positive lightens, 0 = same as Active.",
          () => s.nonActiveLightnessDelta,
          (v) => {
            s.nonActiveLightnessDelta = v;
          },
          "kb-lightness",
          [-15, 15]
        );
      });
      new import_obsidian4.Setting(containerEl).setName("New task insert document").setDesc(
        'Note (and optional heading) where the + button inserts new tasks, e.g. "Tasks" or "Tasks#Inbox"'
      ).addText((text) => {
        const applyNewTaskInsert = (value) => {
          this.plugin.settings.newTaskInsert = value.trim();
        };
        text.setPlaceholder("Tasks").setValue(this.plugin.settings.newTaskInsert).onChange(async (value) => {
          applyNewTaskInsert(value);
          await this.plugin.saveSettings();
        });
        this.bindDefaultOnEmpty(text, DEFAULT_SETTINGS.newTaskInsert, applyNewTaskInsert);
      });
      new import_obsidian4.Setting(containerEl).setName("Keep last-expanded card open").setDesc(
        "Minutes a manually-opened card stays expanded after the board stops being the active tab/pane, so briefly switching away and back doesn't collapse whatever you were reading. 0 disables this \u2014 cards always come back collapsed."
      ).addText((text) => {
        text.inputEl.type = "number";
        text.inputEl.min = "0";
        text.inputEl.style.width = "5em";
        text.setValue(String(this.plugin.settings.keepLastExpandedMinutes)).onChange(async (value) => {
          const n = parseInt(value.trim(), 10);
          this.plugin.settings.keepLastExpandedMinutes = Number.isFinite(n) && n >= 0 ? n : DEFAULT_SETTINGS.keepLastExpandedMinutes;
          await this.plugin.saveSettings();
        });
      });
      containerEl.createEl("h4", { text: "Column width" });
      containerEl.createEl("p", {
        text: "Minimum and maximum width (px) each column flexes between on desktop, and how far a column widens while one of its cards is expanded. Narrow/mobile layout always uses full width regardless of these values.",
        attr: { style: "color:var(--text-muted);font-size:.85em;margin-top:-6px;" }
      });
      new import_obsidian4.Setting(containerEl).setName("Minimum column width").setDesc("Columns never shrink narrower than this, in pixels.").addText((text) => {
        text.inputEl.type = "number";
        text.inputEl.min = "100";
        text.inputEl.style.width = "5em";
        text.setValue(String(this.plugin.settings.columnMinWidth)).onChange(async (value) => {
          const n = parseInt(value.trim(), 10);
          this.plugin.settings.columnMinWidth = Number.isFinite(n) && n >= 100 ? n : DEFAULT_SETTINGS.columnMinWidth;
          await this.plugin.saveSettings();
        });
      });
      new import_obsidian4.Setting(containerEl).setName("Maximum column width").setDesc("Columns never grow wider than this, in pixels.").addText((text) => {
        text.inputEl.type = "number";
        text.inputEl.min = "100";
        text.inputEl.style.width = "5em";
        text.setValue(String(this.plugin.settings.columnMaxWidth)).onChange(async (value) => {
          const n = parseInt(value.trim(), 10);
          this.plugin.settings.columnMaxWidth = Number.isFinite(n) && n >= 100 ? n : DEFAULT_SETTINGS.columnMaxWidth;
          await this.plugin.saveSettings();
        });
      });
      new import_obsidian4.Setting(containerEl).setName("Expanded column width").setDesc(
        "While a card is expanded, its column widens to this multiple of the normal column width (1\u20135), ignoring the maximum above. If the board leaves empty space on its right, the column also grows to fill that space. Either way it stops at the width where none of the column's text wraps any more. 1 means it only fills the empty space."
      ).addText((text) => {
        text.inputEl.type = "number";
        text.inputEl.min = "1";
        text.inputEl.max = "5";
        text.inputEl.step = "0.25";
        text.inputEl.style.width = "5em";
        text.setValue(String(this.plugin.settings.expandedColumnWidthMultiplier)).onChange(async (value) => {
          const n = parseFloat(value.trim());
          this.plugin.settings.expandedColumnWidthMultiplier = Number.isFinite(n) ? Math.min(5, Math.max(1, n)) : DEFAULT_SETTINGS.expandedColumnWidthMultiplier;
          await this.plugin.saveSettings();
        });
      });
      new import_obsidian4.Setting(containerEl).setName("Scan all vault notes").setDesc(
        "When enabled, every note in the vault is scanned for kanban-tagged tasks. When disabled, only notes linked from Parent pages are scanned."
      ).addToggle(
        (toggle) => toggle.setValue(this.plugin.settings.allVaultNotes).onChange(async (value) => {
          this.plugin.settings.allVaultNotes = value;
          await this.plugin.saveSettings();
          this.display();
        })
      );
      if (!this.plugin.settings.allVaultNotes) {
        new import_obsidian4.Setting(containerEl).setName("Parent pages").setDesc(
          "Comma-separated note names. Tasks are collected from these notes and all notes they link to."
        ).addText(
          (text) => text.setPlaceholder("Dashboard, Projects").setValue(this.plugin.settings.parentPages.join(", ")).onChange(async (value) => {
            this.plugin.settings.parentPages = value.split(",").map((t) => t.trim()).filter(Boolean);
            await this.plugin.saveSettings();
          })
        );
      }
      containerEl.createEl("h3", { text: "Colors" });
      containerEl.createEl("p", {
        text: "Each color picks its own Hue independently \u2014 Saturation and Lightness are fixed per field. Theme-override fields show a \u21BA button to revert to the Obsidian theme default.",
        attr: { style: "color:var(--text-muted);font-size:.85em;margin-top:-6px;" }
      });
      new import_obsidian4.Setting(containerEl).setName("Reset colors").setDesc("Reset every color's Hue (including per-column-type colors) back to the plugin defaults. Other settings are unaffected.").addButton((btn) => {
        btn.setButtonText("Reset all colors to default");
        btn.buttonEl.addClass("mod-warning");
        btn.onClick(async () => {
          Object.assign(this.plugin.settings, DEFAULT_COLORS);
          await this.plugin.saveSettings();
          this.display();
        });
      });
      containerEl.createEl("h4", { text: "Theme" });
      containerEl.createEl("p", {
        text: "The two central sliders behind every color choice below.",
        attr: { style: "color:var(--text-muted);font-size:.85em;margin-top:-6px;" }
      });
      plainSlider(
        containerEl,
        "Saturation",
        "Shared saturation for every color choice below except text colors, which have their own Saturation instead. Doesn't affect the card-highlight dialog (clicking a card), which has its own fixed saturation.",
        () => s.colorSaturation,
        (v) => {
          s.colorSaturation = v;
        },
        "kb-saturation"
      );
      plainSlider(
        containerEl,
        "Lightness",
        "Shared lightness for every color choice below except text colors, which have their own Lightness instead.",
        () => s.colorLightness,
        (v) => {
          s.colorLightness = v;
        },
        "kb-lightness"
      );
      hueSetting(containerEl, "Column background", "Base column background, drawn before the per-column color applies. Every column now always resolves a color via Active/Non-active, so this rarely shows through.", () => s.hueColumnBg, (v) => {
        s.hueColumnBg = v;
      }, s.colorLightness, { nullable: true });
      hueSetting(containerEl, "Accent / symbol color", "Color for \u25B6 promote, \u25B2/\u25BC expand, active column tab, and drag highlight.", () => s.hueAccent, (v) => {
        s.hueAccent = v;
      }, s.colorLightness, { nullable: true });
      containerEl.createEl("h4", { text: "Text colors" });
      plainSlider(
        containerEl,
        "Text lightness",
        "Shared lightness for the text colors below, independent of the general Lightness above \u2014 so text can stay legible regardless of how light/dark backgrounds are set.",
        () => s.textLightness,
        (v) => {
          s.textLightness = v;
        },
        "kb-lightness"
      );
      plainSlider(
        containerEl,
        "Text saturation",
        "Shared saturation for the text colors below, independent of the general Saturation above.",
        () => s.textSaturation,
        (v) => {
          s.textSaturation = v;
        },
        "kb-saturation"
      );
      hueSetting(containerEl, "Font color", "Text color for cards and tabs.", () => s.hueText, (v) => {
        s.hueText = v;
      }, s.textLightness, { nullable: true }, s.textSaturation);
      typeGroup((box) => {
        hueSetting(
          box,
          "Column title color",
          "Dark, hue-selectable color for column header titles, at Font color's own Saturation/Lightness. White is used instead for any column whose own background is too dark to read this dark color against.",
          () => s.hueColumnTitle,
          (v) => {
            s.hueColumnTitle = v;
          },
          s.textLightness,
          {
            nullable: true,
            resetTo: () => s.hueText,
            resetTooltip: "Reset to Font color's hue",
            nullSuffix: " (using Font color's hue)"
          },
          s.textSaturation
        );
        plainSlider(
          box,
          "Text contrast threshold",
          "Minimum required APCA Lc contrast (see apcacontrast.com) between a background and the dark color above before switching to white \u2014 shared by column titles and card highlight text. 0 = never switch, 108 = always switch. Lc 45 (default) is APCA's documented minimum for bold/large text like these titles; Lc 60 is its minimum for body text.",
          () => s.textContrastThreshold,
          (v) => {
            s.textContrastThreshold = v;
          },
          "kb-saturation",
          [0, 108]
        );
        plainSlider(
          box,
          "Column title shadow length",
          "Length (px) of a directional white shadow behind the column title text, as if lit from the top-left. 0 = no shadow. Skipped for any column whose title resolved to white.",
          () => s.columnTitleShadowLength,
          (v) => {
            s.columnTitleShadowLength = v;
          },
          "kb-lightness",
          [0, 10]
        );
      });
      typeGroup((box) => {
        hueSetting(
          box,
          "Bold color (**text**)",
          "Color for card title text wrapped in **double asterisks**.",
          () => s.hueBold,
          (v) => {
            s.hueBold = v;
          },
          clamp(s.textLightness + s.boldLightnessDelta, 0, 100),
          { nullable: true, resetTo: () => s.hueText, resetTooltip: "Reset to Font color's hue" },
          s.textSaturation
        );
        plainSlider(
          box,
          "Bold lightness offset",
          "Added to Text lightness for Bold text. Negative darkens, positive lightens.",
          () => s.boldLightnessDelta,
          (v) => {
            s.boldLightnessDelta = v;
          },
          "kb-lightness",
          [-50, 50]
        );
      });
      typeGroup((box) => {
        hueSetting(
          box,
          "Italic color (*text*)",
          "Color for card title text wrapped in single *asterisks*.",
          () => s.hueItalicStar,
          (v) => {
            s.hueItalicStar = v;
          },
          clamp(s.textLightness + s.italicStarLightnessDelta, 0, 100),
          { nullable: true, resetTo: () => s.hueText, resetTooltip: "Reset to Font color's hue" },
          s.textSaturation
        );
        plainSlider(
          box,
          "Italic (*) lightness offset",
          "Added to Text lightness for *asterisk* italic text. Negative darkens, positive lightens.",
          () => s.italicStarLightnessDelta,
          (v) => {
            s.italicStarLightnessDelta = v;
          },
          "kb-lightness",
          [-50, 50]
        );
      });
      typeGroup((box) => {
        hueSetting(
          box,
          "Italic color (_text_)",
          "Color for card title text wrapped in _underscores_.",
          () => s.hueItalicUnderscore,
          (v) => {
            s.hueItalicUnderscore = v;
          },
          clamp(s.textLightness + s.italicUnderscoreLightnessDelta, 0, 100),
          { nullable: true, resetTo: () => s.hueText, resetTooltip: "Reset to Font color's hue" },
          s.textSaturation
        );
        plainSlider(
          box,
          "Italic (_) lightness offset",
          "Added to Text lightness for _underscore_ italic text. Negative darkens, positive lightens.",
          () => s.italicUnderscoreLightnessDelta,
          (v) => {
            s.italicUnderscoreLightnessDelta = v;
          },
          "kb-lightness",
          [-50, 50]
        );
      });
      hueSetting(containerEl, "Link color", "Color for wiki links and URL badges on cards.", () => s.hueLink, (v) => {
        s.hueLink = v;
      }, s.textLightness, { nullable: true }, s.textSaturation);
      hueSetting(containerEl, "Date color", "Color for date annotations on cards (e.g. 'Jun 24', 'next Mon').", () => s.hueDate, (v) => {
        s.hueDate = v;
      }, s.textLightness, { nullable: true }, s.textSaturation);
      new import_obsidian4.Setting(containerEl).setName("Date font").setDesc("Font family for date annotations. Default: monospace.").addText(
        (t) => t.setPlaceholder("monospace").setValue(this.plugin.settings.fontDate || "").onChange(async (v) => {
          this.plugin.settings.fontDate = v;
          await this.plugin.saveSettings();
        })
      );
      containerEl.createEl("h4", { text: "Chart colors" });
      containerEl.createEl("p", {
        text: "Colors for the Kanban Statistics page's charts \u2014 Newly opened, Done, Deleted, and the Net change chart's zero axis. Each has its own Hue; Saturation/Lightness below are shared by all four, independent of the general Saturation/Lightness above (which is tuned for pastel column backgrounds, not chart marks). Unset (\u21BA) follows the active Obsidian theme's own red/green/blue/orange instead of a fixed hue.",
        attr: { style: "color:var(--text-muted);font-size:.85em;margin-top:-6px;" }
      });
      plainSlider(
        containerEl,
        "Chart saturation",
        "Shared saturation for the five chart colors below, independent of the general Saturation above.",
        () => s.chartSaturation,
        (v) => {
          s.chartSaturation = v;
        },
        "kb-saturation"
      );
      plainSlider(
        containerEl,
        "Chart lightness",
        "Shared lightness for the five chart colors below, independent of the general Lightness above.",
        () => s.chartLightness,
        (v) => {
          s.chartLightness = v;
        },
        "kb-lightness"
      );
      hueSetting(
        containerEl,
        "Newly opened",
        "Bar/line color for cards and subtasks created in the selected range.",
        () => s.hueChartOpened,
        (v) => {
          s.hueChartOpened = v;
        },
        s.chartLightness,
        { nullable: true, nullSuffix: " (using the theme's blue)" },
        s.chartSaturation
      );
      hueSetting(
        containerEl,
        "Done",
        "Bar color for cards and subtasks completed in the selected range.",
        () => s.hueChartDone,
        (v) => {
          s.hueChartDone = v;
        },
        s.chartLightness,
        { nullable: true, nullSuffix: " (using the theme's green)" },
        s.chartSaturation
      );
      hueSetting(
        containerEl,
        "Deleted",
        "Bar color for cards and subtasks deleted in the selected range.",
        () => s.hueChartDeleted,
        (v) => {
          s.hueChartDeleted = v;
        },
        s.chartLightness,
        { nullable: true, nullSuffix: " (using the theme's red)" },
        s.chartSaturation
      );
      hueSetting(
        containerEl,
        "Total open tasks",
        "Line color for the Total open tasks chart.",
        () => s.hueChartOpenTotal,
        (v) => {
          s.hueChartOpenTotal = v;
        },
        s.chartLightness,
        { nullable: true, nullSuffix: " (using the theme's purple)" },
        s.chartSaturation
      );
      hueSetting(
        containerEl,
        "Net change zero axis",
        "Color of the emphasized zero line on the Net change chart.",
        () => s.hueChartZeroAxis,
        (v) => {
          s.hueChartZeroAxis = v;
        },
        s.chartLightness,
        { nullable: true, nullSuffix: " (using the theme's orange)" },
        s.chartSaturation
      );
      containerEl.createEl("h4", { text: "Font sizes" });
      containerEl.createEl("p", {
        text: "CSS font-size values (e.g. 14px, 1.1em). Leave blank to use the theme/browser default. Mobile fields apply only on Obsidian mobile and are independent of the desktop values.",
        attr: { style: "color:var(--text-muted);font-size:.85em;margin-top:-6px;" }
      });
      const fontSizeSetting = (name, desc, get, set) => {
        new import_obsidian4.Setting(containerEl).setName(name).setDesc(desc).addText(
          (text) => text.setPlaceholder("theme default").setValue(get()).onChange(async (value) => {
            set(value.trim());
            await this.plugin.saveSettings();
          })
        );
      };
      fontSizeSetting(
        "Column title size",
        "Font size of the column header text (e.g. TODO, DONE).",
        () => this.plugin.settings.fontSizeColumnTitle,
        (v) => {
          this.plugin.settings.fontSizeColumnTitle = v;
        }
      );
      fontSizeSetting(
        "Column title size (mobile)",
        "Same as above, but only applied on Obsidian mobile.",
        () => this.plugin.settings.fontSizeColumnTitleMobile,
        (v) => {
          this.plugin.settings.fontSizeColumnTitleMobile = v;
        }
      );
      fontSizeSetting(
        "Card title size",
        "Font size of a card's main title text.",
        () => this.plugin.settings.fontSizeCardTitle,
        (v) => {
          this.plugin.settings.fontSizeCardTitle = v;
        }
      );
      fontSizeSetting(
        "Card title size (mobile)",
        "Same as above, but only applied on Obsidian mobile.",
        () => this.plugin.settings.fontSizeCardTitleMobile,
        (v) => {
          this.plugin.settings.fontSizeCardTitleMobile = v;
        }
      );
      fontSizeSetting(
        "Subtask size",
        "Font size of sub-task text (and their checkboxes) on a card.",
        () => this.plugin.settings.fontSizeSubtask,
        (v) => {
          this.plugin.settings.fontSizeSubtask = v;
        }
      );
      fontSizeSetting(
        "Subtask size (mobile)",
        "Same as above, but only applied on Obsidian mobile.",
        () => this.plugin.settings.fontSizeSubtaskMobile,
        (v) => {
          this.plugin.settings.fontSizeSubtaskMobile = v;
        }
      );
      hueSetting(containerEl, "Family highlight \u2014 self", "Outline color for the hovered card in family highlight mode.", () => s.hueFamilySelf, (v) => {
        s.hueFamilySelf = v;
      }, s.colorLightness, { nullable: false });
      hueSetting(containerEl, "Family highlight \u2014 parent", "Outline color for the parent card in family highlight mode.", () => s.hueFamilyParent, (v) => {
        s.hueFamilyParent = v;
      }, s.colorLightness, { nullable: false });
      hueSetting(containerEl, "Family highlight \u2014 siblings", "Outline color for sibling cards in family highlight mode.", () => s.hueFamilySibling, (v) => {
        s.hueFamilySibling = v;
      }, s.colorLightness, { nullable: false });
      hueSetting(containerEl, "Unmanaged work \u2014 highlight", "Border color for cards that have unchecked sub-tasks not tracked as kanban cards.", () => s.hueAllChildrenDone, (v) => {
        s.hueAllChildrenDone = v;
      }, s.colorLightness, { nullable: false });
      hueSetting(containerEl, "Column over-limit warning", "Background color for a column that has more cards than its configured maximum. Shared by all columns.", () => s.hueColumnOverLimit, (v) => {
        s.hueColumnOverLimit = v;
      }, s.colorLightness, { nullable: false });
      containerEl.createEl("h4", { text: "Max cards per column" });
      containerEl.createEl("p", {
        text: 'Optional per-column card limit. When a column exceeds its max, it turns the warning color above. Toggle "No limit" to disable the cap.',
        attr: { style: "color:var(--text-muted);font-size:.85em;margin-top:-6px;" }
      });
      this.plugin.settings.kanban.forEach((tag, i) => {
        const currentMax = (this.plugin.settings.columnMaxCards || [])[i] || 0;
        const isDueColumn = normalizeTag(tag) === normalizeTag(this.plugin.settings.dueColumn);
        let numberInputEl;
        new import_obsidian4.Setting(containerEl).setName("Max cards \u2014 " + tag.replace(/^#/, "").toUpperCase()).addToggle(
          (toggle) => toggle.setTooltip("No limit").setValue(currentMax === 0).onChange(async (noLimit) => {
            numberInputEl.disabled = noLimit;
            numberInputEl.style.opacity = noLimit ? "0.4" : "1";
            if (!this.plugin.settings.columnMaxCards)
              this.plugin.settings.columnMaxCards = [];
            if (noLimit) {
              this.plugin.settings.columnMaxCards[i] = 0;
            } else {
              const n = parseInt(numberInputEl.value.trim(), 10);
              this.plugin.settings.columnMaxCards[i] = Number.isFinite(n) && n > 0 ? n : 1;
              numberInputEl.value = String(this.plugin.settings.columnMaxCards[i]);
            }
            await this.plugin.saveSettings();
            if (isDueColumn)
              await this.touchDueColumn();
          })
        ).addText((text) => {
          numberInputEl = text.inputEl;
          text.inputEl.type = "number";
          text.inputEl.min = "1";
          text.inputEl.style.width = "5em";
          const noLimit = currentMax === 0;
          text.inputEl.disabled = noLimit;
          text.inputEl.style.opacity = noLimit ? "0.4" : "1";
          text.setValue(currentMax > 0 ? String(currentMax) : "").onChange(async (value) => {
            if (!this.plugin.settings.columnMaxCards)
              this.plugin.settings.columnMaxCards = [];
            const n = parseInt(value.trim(), 10);
            this.plugin.settings.columnMaxCards[i] = Number.isFinite(n) && n > 0 ? n : 1;
            await this.plugin.saveSettings();
            if (isDueColumn)
              await this.touchDueColumn();
          });
        });
      });
      new import_obsidian4.Setting(containerEl).setName("Open board").addButton(
        (btn) => btn.setButtonText("Open Kanban Board").onClick(() => {
          this.plugin.activateView();
        })
      ).addButton(
        (btn) => btn.setButtonText("Open Kanban Statistics").onClick(() => {
          this.plugin.activateStatsView();
        })
      );
    } catch (err) {
      const e = err;
      const box = containerEl.createEl("pre", {
        text: "Kanban Board settings failed to render:\n" + (e && e.stack ? e.stack : String(err))
      });
      box.style.cssText = "background:#ff0000;color:#ffffff;font-size:1em;font-weight:bold;padding:14px;border-radius:8px;margin:8px 0;white-space:pre-wrap;word-break:break-word;";
    }
  }
};
