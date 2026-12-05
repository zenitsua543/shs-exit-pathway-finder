export interface FeedbackModerationResult {
  allowed: boolean;
  reason?: 'empty' | 'inappropriate' | 'too_long';
  flaggedFields: ('author' | 'sectionOrRole' | 'comment')[];
}

// Strict word-boundary terms (checked on normalized tokens so innocent substrings like "class", "assessment", "pass" never trigger)
const WORD_BLOCKLIST: readonly string[] = [
  'fuck',
  'fucker',
  'fucking',
  'fucked',
  'motherfucker',
  'mofo',
  'shit',
  'bullshit',
  'bitch',
  'bitches',
  'ass',
  'asshole',
  'bastard',
  'cunt',
  'dick',
  'cock',
  'pussy',
  'whore',
  'slut',
  'hoe',
  'thot',
  'porn',
  'porno',
  'hentai',
  'nude',
  'nudes',
  'rape',
  'rapist',
  'fag',
  'faggot',
  'nigger',
  'nigga',
  'retard',
  'retarded',
  'crap',
  'suck',
  'sucks',
  'kys',
  'penis',
  'vagina',
  'boobs',
  'tits',
  'cum',
  'jizz',
  'horny',
  'dildo',
  // Filipino / Tagalog profanity & severe insults
  'puta',
  'pota',
  'putangina',
  'tangina',
  'kingina',
  'taena',
  'punyeta',
  'gago',
  'gaga',
  'bobo',
  'boba',
  'tanga',
  'tangina',
  'ulol',
  'tarantado',
  'tarantada',
  'kupal',
  'pakyu',
  'pakshet',
  'peste',
  'leche',
  'letse',
  'hinayupak',
  'inutil',
  'lintik',
  'burat',
  'tite',
  'titi',
  'etits',
  'puke',
  'poke',
  'bilat',
  'bayag',
  'jakol',
  'kantot',
  'iyot',
  'hindot',
  'supot',
  'pokpok',
  'malandi',
  'bugok',
  'bwisit',
  'shet',
];

// Multi-char unmistakable phrases checked even when spaces/punctuation are squeezed out (e.g., "f u c k", "t a n g i n a")
const SQUEEZED_PHRASE_BLOCKLIST: readonly string[] = [
  'fuck',
  'motherfucker',
  'bullshit',
  'asshole',
  'bitch',
  'faggot',
  'nigger',
  'nigga',
  'putangina',
  'tangina',
  'kingina',
  'punyeta',
  'tarantado',
  'tarantada',
  'hinayupak',
  'kupal',
  'pakyu',
  'pakshet',
  'kantot',
  'hindot',
  'killyourself',
];

const LEET_MAP: Record<string, string> = {
  '0': 'o',
  '1': 'i',
  '!': 'i',
  '|': 'i',
  '3': 'e',
  '4': 'a',
  '@': 'a',
  '5': 's',
  '$': 's',
  '7': 't',
  '+': 't',
  '8': 'b',
  '9': 'g',
};

function normalizeText(raw: string): string {
  const spacedCamel = raw.replace(/([a-z])([A-Z])/g, '$1 $2');
  const lower = spacedCamel
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  let mapped = '';
  for (const ch of lower) {
    mapped += LEET_MAP[ch] ?? ch;
  }

  // Collapse exaggerated 3+ repeated letters down to 2 (and keep 1-char variant too when matching)
  return mapped.replace(/([a-z])\1{2,}/g, '$1$1');
}

function collapseRepeatsToSingle(word: string): string {
  return word.replace(/([a-z])\1+/g, '$1');
}

const WORD_SET = new Set(WORD_BLOCKLIST);
const COLLAPSED_WORD_SET = new Set(WORD_BLOCKLIST.map(collapseRepeatsToSingle));

export function containsInappropriateLanguage(text: string): boolean {
  if (!text || !text.trim()) return false;

  const normalized = normalizeText(text);
  const tokens = normalized
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  for (const token of tokens) {
    if (WORD_SET.has(token) || COLLAPSED_WORD_SET.has(collapseRepeatsToSingle(token))) {
      return true;
    }
  }

  // Check consecutive joined words (e.g., "putang ina" -> "putangina", "tang ina" -> "tangina")
  for (let i = 0; i < tokens.length - 1; i += 1) {
    const pair = tokens[i] + tokens[i + 1];
    if (WORD_SET.has(pair) || COLLAPSED_WORD_SET.has(collapseRepeatsToSingle(pair))) {
      return true;
    }
  }

  // Check obfuscated spaced letters (e.g., "f.u.c.k" or "p u t a n g i n a")
  const squeezed = normalized.replace(/[^a-z]/g, '');
  const squeezedCollapsed = collapseRepeatsToSingle(squeezed);
  for (const phrase of SQUEEZED_PHRASE_BLOCKLIST) {
    if (
      squeezed.includes(phrase) ||
      squeezedCollapsed.includes(collapseRepeatsToSingle(phrase))
    ) {
      return true;
    }
  }

  return false;
}

export function moderateFeedbackSubmission(input: {
  author: string;
  sectionOrRole: string;
  comment: string;
}): FeedbackModerationResult {
  const comment = input.comment.trim();
  const author = input.author.trim();
  const sectionOrRole = input.sectionOrRole.trim();

  if (!comment) {
    return { allowed: false, reason: 'empty', flaggedFields: ['comment'] };
  }

  if (comment.length > 280 || author.length > 60 || sectionOrRole.length > 60) {
    return { allowed: false, reason: 'too_long', flaggedFields: ['comment'] };
  }

  const flaggedFields: ('author' | 'sectionOrRole' | 'comment')[] = [];
  if (containsInappropriateLanguage(author)) flaggedFields.push('author');
  if (containsInappropriateLanguage(sectionOrRole)) flaggedFields.push('sectionOrRole');
  if (containsInappropriateLanguage(comment)) flaggedFields.push('comment');

  if (flaggedFields.length > 0) {
    return { allowed: false, reason: 'inappropriate', flaggedFields };
  }

  return { allowed: true, flaggedFields: [] };
}
