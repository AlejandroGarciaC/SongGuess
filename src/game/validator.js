function normalize(s) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripFluff(title) {
  let t = title;
  t = t.replace(/\s*[\(\[][^\)\]]*[\)\]]/g, '');
  t = t.replace(
    /\s*[-–—]\s*(remaster\w*|radio edit|single version|album version|live|remix|edit|version|\d{4}).*/i,
    ''
  );
  return t.trim() || title;
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

/**
 * Devuelve 'correct', 'close' o 'wrong'.
 */
export function validateGuess(guess, correctTitle) {
  const g = normalize(guess);
  const cleanTarget = normalize(stripFluff(correctTitle));
  const rawTarget = normalize(correctTitle);

  if (!g) return 'wrong';
  if (g === cleanTarget || g === rawTarget) return 'correct';

  if (cleanTarget.includes(g) || g.includes(cleanTarget)) {
    const len = Math.min(g.length, cleanTarget.length);
    if (len >= Math.max(4, cleanTarget.length * 0.6)) return 'correct';
    if (len >= Math.max(3, cleanTarget.length * 0.3)) return 'close';
  }

  const dist = levenshtein(g, cleanTarget);
  const threshold = Math.max(1, Math.floor(cleanTarget.length * 0.2));
  if (dist <= threshold) return 'correct';
  if (dist <= threshold * 2) return 'close';

  return 'wrong';
}