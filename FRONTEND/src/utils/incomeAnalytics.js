/**
 * Income analytics helpers.
 *
 * Income is derived, never typed: for any period it is `sales - expenses`,
 * where "sales" are Sales-category records (daily sales entries, sales and
 * emission receipts) and "expenses" are Expense-category records. Income rows
 * recorded manually in the past are intentionally ignored here — they stay in
 * the database but no longer feed the income figure.
 *
 * Everything below is pure so the maths can be verified independently of React.
 */

export const INCOME_PERIODS = [
  { key: 'daily', label: 'Daily', hint: 'Last 30 days', unit: 'day', buckets: 30 },
  { key: 'weekly', label: 'Weekly', hint: 'Last 12 weeks', unit: 'week', buckets: 12 },
  { key: 'monthly', label: 'Monthly', hint: 'Last 12 months', unit: 'month', buckets: 12 },
  { key: 'yearly', label: 'Yearly', hint: 'Last 5 years', unit: 'year', buckets: 5 }
];

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function pad2(value) {
  return String(value).padStart(2, '0');
}

// Accepts YYYY-MM-DD (and ISO timestamps) and tolerates legacy day/month swaps,
// matching the parser used by the sales charts.
export function parseYMD(value) {
  if (!value || typeof value !== 'string') return null;
  const match = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!match) return null;

  let year = Number(match[1]);
  let month = Number(match[2]);
  let day = Number(match[3]);

  if (month > 12 && day >= 1 && day <= 12) {
    const swapped = month;
    month = day;
    day = swapped;
  }

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function keyFromDate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function startOfWeek(date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (monday.getDay() + 6) % 7; // Monday = 0 … Sunday = 6
  monday.setDate(monday.getDate() - offset);
  return monday;
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

/**
 * Classifies a record as `sales`, `expenses`, or null (ignored). Mirrors the
 * category rules already used by the dashboard totals and sales charts.
 */
export function classifyLedgerItem(item) {
  const category = `${item?.category || ''} ${item?.categoryId || ''}`.toLowerCase();
  if (category.includes('sale') || category.includes('emission')) return 'sales';
  if (category.includes('expense')) return 'expenses';
  return null;
}

function safeAmount(item) {
  const value = Number(item?.amount);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function ledgerDate(item) {
  return parseYMD(item?.receiptDate || item?.scannedDate);
}

export function formatMoney(value) {
  const amount = Number(value) || 0;
  const sign = amount < 0 ? '-' : '';
  return `${sign}₱${Math.abs(amount).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export function formatCompactMoney(value) {
  const amount = Number(value) || 0;
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  if (abs >= 1000000) return `${sign}₱${(abs / 1000000).toFixed(1)}M`;
  if (abs >= 1000) return `${sign}₱${(abs / 1000).toFixed(1)}k`;
  return `${sign}₱${abs.toFixed(0)}`;
}

export function periodMeta(periodKey) {
  return INCOME_PERIODS.find(period => period.key === periodKey) || INCOME_PERIODS[2];
}

/**
 * Human-readable inclusive range between two YYYY-MM-DD keys,
 * e.g. "Nov 30 – Dec 6" or "Dec 28, 2025 – Jan 3, 2026".
 */
export function formatRangeLabel(startYMD, endYMD) {
  const start = parseYMD(startYMD);
  const end = parseYMD(endYMD);
  if (!start || !end) return '';

  const sameYear = start.year === end.year;
  const startLabel = `${MONTHS_SHORT[start.month - 1]} ${start.day}${sameYear ? '' : `, ${start.year}`}`;
  const endLabel = `${MONTHS_SHORT[end.month - 1]} ${end.day}${sameYear ? '' : `, ${end.year}`}`;
  return `${startLabel} – ${endLabel}`;
}

function bucketKeyForDate(date, periodKey) {
  if (periodKey === 'weekly') return keyFromDate(startOfWeek(date));
  if (periodKey === 'monthly') return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
  if (periodKey === 'yearly') return String(date.getFullYear());
  return keyFromDate(date);
}

function buildWindow(periodKey, now) {
  const meta = periodMeta(periodKey);
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();
  const buckets = [];

  if (periodKey === 'daily') {
    const base = new Date(year, month, day);
    for (let offset = meta.buckets - 1; offset >= 0; offset -= 1) {
      const date = new Date(base);
      date.setDate(date.getDate() - offset);
      const ymd = keyFromDate(date);
      buckets.push({
        key: ymd,
        label: `${MONTHS_SHORT[date.getMonth()]} ${date.getDate()}`,
        startYMD: ymd,
        endYMD: ymd
      });
    }
    return buckets;
  }

  if (periodKey === 'weekly') {
    const currentMonday = startOfWeek(new Date(year, month, day));
    for (let offset = meta.buckets - 1; offset >= 0; offset -= 1) {
      const start = new Date(currentMonday);
      start.setDate(start.getDate() - offset * 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 6);

      const startYMD = keyFromDate(start);
      const endYMD = keyFromDate(end);
      buckets.push({
        key: startYMD,
        label: `${MONTHS_SHORT[start.getMonth()]} ${start.getDate()}`,
        // Full Monday–Sunday range so the week is never ambiguous.
        rangeLabel: formatRangeLabel(startYMD, endYMD),
        startYMD,
        endYMD
      });
    }
    return buckets;
  }

  if (periodKey === 'monthly') {
    for (let offset = meta.buckets - 1; offset >= 0; offset -= 1) {
      const date = new Date(year, month - offset, 1);
      const monthKey = `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
      const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
      buckets.push({
        key: monthKey,
        label: MONTHS_SHORT[date.getMonth()],
        startYMD: `${monthKey}-01`,
        endYMD: `${monthKey}-${pad2(lastDay)}`
      });
    }
    return buckets;
  }

  for (let offset = meta.buckets - 1; offset >= 0; offset -= 1) {
    const bucketYear = year - offset;
    buckets.push({
      key: String(bucketYear),
      label: String(bucketYear),
      startYMD: `${bucketYear}-01-01`,
      endYMD: `${bucketYear}-12-31`
    });
  }
  return buckets;
}

/**
 * Builds the net-income series for one period.
 *
 * Returns buckets in chronological order plus window totals. Records with no
 * readable receipt or scan date are counted in `undatedCount` and excluded from
 * the maths (so the source data can be fixed rather than silently misfiled).
 * `recordCount` is the number of source rows that landed inside the window.
 */
export function buildIncomeSeries(items = [], periodKey = 'monthly', now = new Date()) {
  const meta = periodMeta(periodKey);
  const buckets = buildWindow(periodKey, now).map(bucket => ({
    ...bucket,
    sales: 0,
    expenses: 0,
    income: 0
  }));
  const byKey = new Map(buckets.map(bucket => [bucket.key, bucket]));

  let undatedCount = 0;
  let recordCount = 0;

  for (const item of items) {
    const kind = classifyLedgerItem(item);
    if (!kind) continue;

    const parsed = ledgerDate(item);
    if (!parsed) {
      undatedCount += 1;
      continue;
    }

    const date = new Date(parsed.year, parsed.month - 1, parsed.day);
    const bucket = byKey.get(bucketKeyForDate(date, periodKey));
    if (!bucket) continue; // outside the selected window

    bucket[kind] += safeAmount(item);
    recordCount += 1;
  }

  let totalSales = 0;
  let totalExpenses = 0;

  buckets.forEach(bucket => {
    bucket.sales = round2(bucket.sales);
    bucket.expenses = round2(bucket.expenses);
    bucket.income = round2(bucket.sales - bucket.expenses);
    totalSales += bucket.sales;
    totalExpenses += bucket.expenses;
  });

  return {
    period: meta,
    buckets,
    totals: {
      sales: round2(totalSales),
      expenses: round2(totalExpenses),
      income: round2(totalSales - totalExpenses)
    },
    undatedCount,
    recordCount,
    hasData: buckets.some(bucket => bucket.sales > 0 || bucket.expenses > 0)
  };
}

/**
 * Computes running cumulative net income across chronological buckets.
 */
export function buildCumulativeIncomeSeries(buckets = []) {
  let running = 0;
  let peakTotal = 0;
  let lowestTotal = 0;

  const points = buckets.map((bucket, idx) => {
    running = round2(running + (Number(bucket?.income) || 0));
    if (idx === 0) {
      peakTotal = running;
      lowestTotal = running;
    } else {
      if (running > peakTotal) peakTotal = running;
      if (running < lowestTotal) lowestTotal = running;
    }
    return {
      key: bucket.key,
      label: bucket.label,
      rangeLabel: bucket.rangeLabel || bucket.label,
      income: Number(bucket?.income) || 0,
      cumulative: running
    };
  });

  return {
    points,
    endTotal: points.length > 0 ? points[points.length - 1].cumulative : 0,
    peakTotal: round2(peakTotal),
    lowestTotal: round2(lowestTotal)
  };
}

/**
 * Aggregates top expense sources inside the active period window.
 */
export function buildExpenseBreakdown(items = [], periodKey = 'monthly', now = new Date(), limit = 5) {
  const windowKeys = new Set(buildWindow(periodKey, now).map(b => b.key));
  const groups = new Map();
  let totalExpenses = 0;

  for (const item of items) {
    if (classifyLedgerItem(item) !== 'expenses') continue;
    const parsed = ledgerDate(item);
    if (!parsed) continue;
    const date = new Date(parsed.year, parsed.month - 1, parsed.day);
    if (!windowKeys.has(bucketKeyForDate(date, periodKey))) continue;

    const amt = safeAmount(item);
    if (amt <= 0) continue;

    const rawName = (item?.establishment || item?.description || 'General Expense').trim() || 'General Expense';
    const normKey = rawName.toLowerCase();
    const existing = groups.get(normKey);
    if (existing) {
      existing.amount += amt;
      existing.count += 1;
    } else {
      groups.set(normKey, { name: rawName, amount: amt, count: 1 });
    }
    totalExpenses += amt;
  }

  const topItems = Array.from(groups.values())
    .sort((a, b) => b.amount - a.amount)
    .slice(0, Math.max(1, limit))
    .map(entry => ({
      name: entry.name,
      amount: round2(entry.amount),
      count: entry.count,
      sharePct: totalExpenses > 0 ? round2((entry.amount / totalExpenses) * 100) : 0
    }));

  return {
    topItems,
    totalExpenses: round2(totalExpenses)
  };
}
