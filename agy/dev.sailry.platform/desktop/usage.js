function poolLabel(name) {
  const lower = String(name ?? '').trim().toLowerCase();
  if (lower.includes('gemini')) return 'Gemini';
  if (lower.includes('claude') && lower.includes('gpt')) return 'Claude / GPT';
  if (lower.includes('claude')) return 'Claude';
  if (lower.includes('gpt')) return 'GPT';
  const cleaned = String(name ?? '').trim();
  return cleaned || 'Antigravity';
}

function windowSuffix(raw) {
  const lower = String(raw ?? '').trim().toLowerCase();
  if (lower === '5h' || lower.includes('five hour') || lower.includes('5h')) return '5h';
  if (lower === 'weekly' || lower.includes('seven day') || lower.includes('7d')) return '7d';
  return String(raw ?? '').trim();
}

function formatPercent(value) {
  const clamped = Math.max(0, Math.min(100, value));
  const rounded = Math.round(clamped * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}%`;
}

function formatReset(raw) {
  const text = String(raw ?? '').trim();
  if (!text) return '';
  const date = new Date(text);
  if (Number.isNaN(date.getTime()) || date.getTime() <= 0) return '';
  const pad = n => String(n).padStart(2, '0');
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function decodeTSV(body) {
  const order = [];
  const pools = new Map();
  for (const rawLine of String(body ?? '').split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    const cols = line.split('\t');
    if (cols.length < 3) continue;
    const pool = poolLabel(cols[0]);
    const suffix = windowSuffix(cols[1]);
    const rem = Number.parseFloat(cols[2].trim().replace(/%$/, ''));
    if (!Number.isFinite(rem)) continue;
    const remaining = Math.max(0, Math.min(100, Math.round(rem * 10) / 10));
    const reset = cols.length >= 4 ? formatReset(cols[3]) : '';
    let entry = pools.get(pool);
    if (!entry) {
      entry = {fiveHour: null, sevenDay: null, others: []};
      pools.set(pool, entry);
      order.push(pool);
    }
    const item = {label: suffix ? `${pool} ${suffix}` : pool, remaining, reset};
    if (suffix === '5h') entry.fiveHour = item;
    else if (suffix === '7d') entry.sevenDay = item;
    else entry.others.push(item);
  }
  const windows = [];
  for (const pool of order) {
    const entry = pools.get(pool);
    if (entry.fiveHour) windows.push(entry.fiveHour);
    if (entry.sevenDay) windows.push(entry.sevenDay);
    windows.push(...entry.others);
  }
  return windows;
}

function decodeJSON(body) {
  let envelope;
  try {
    envelope = JSON.parse(body);
  } catch (_) {
    return null;
  }
  if (!envelope || typeof envelope !== 'object') return null;
  if (envelope.status && String(envelope.status).toUpperCase() !== 'SUCCESS') return [];
  const groups = envelope.command?.data?.groups;
  if (!Array.isArray(groups) || groups.length === 0) {
    return typeof envelope.response === 'string' && envelope.response.trim() ? decodeTSV(envelope.response) : [];
  }
  const windows = [];
  for (const group of groups) {
    const pool = poolLabel(group?.name);
    let fiveHour = null;
    let sevenDay = null;
    const others = [];
    for (const bucket of group?.buckets ?? []) {
      const frac = bucket?.remaining_fraction;
      if (typeof frac !== 'number' || !Number.isFinite(frac)) continue;
      const remaining = Math.max(0, Math.min(100, Math.round(frac * 1000) / 10));
      const suffix = windowSuffix(bucket?.window || bucket?.name);
      const reset = formatReset(bucket?.reset_time);
      const item = {label: suffix ? `${pool} ${suffix}` : pool, remaining, reset};
      if (suffix === '5h') fiveHour = item;
      else if (suffix === '7d') sevenDay = item;
      else others.push(item);
    }
    if (fiveHour) windows.push(fiveHour);
    if (sevenDay) windows.push(sevenDay);
    windows.push(...others);
  }
  return windows;
}

export function decodeUsage(response) {
  if (!response || response.status < 200 || response.status >= 300) return null;
  const trimmed = String(response.body ?? '').trim();
  if (!trimmed) return null;
  const windows = trimmed.startsWith('{') ? (decodeJSON(trimmed) ?? decodeTSV(trimmed)) : decodeTSV(trimmed);
  if (!windows.length) return null;
  let minRemaining = 100;
  const details = windows.map(w => {
    if (w.remaining < minRemaining) minRemaining = w.remaining;
    const item = {
      label: {label: w.label},
      value: formatPercent(w.remaining),
      progress: w.remaining,
    };
    if (w.reset) item.detail = w.reset;
    return item;
  });
  return {value: formatPercent(minRemaining), details};
}
