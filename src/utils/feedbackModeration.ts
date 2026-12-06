export interface FeedbackModerationResult {
  allowed: boolean;
  reason?: 'empty' | 'inappropriate' | 'too_long';
  flaggedFields: ('author' | 'sectionOrRole' | 'comment')[];
}

// Strict word-boundary terms (checked on normalized tokens & phonetic equivalents so innocent words like "class", "assessment", "pass", "sheet" never trigger)
const WORD_BLOCKLIST: readonly string[] = [
  // English profanity, slurs & sexual terms + common phonetic sound-alikes
  'fuck',
  'fuk',
  'fck',
  'phuck',
  'phuk',
  'fawk',
  'fack',
  'fak',
  'phak',
  'fucker',
  'fucking',
  'fucked',
  'fuking',
  'facking',
  'phucking',
  'motherfucker',
  'madafaka',
  'mofo',
  'fakyu',
  'fakyo',
  'effyou',
  'effu',
  'shit',
  'shyt',
  'sheyt',
  'syet',
  'shiet',
  'bullshit',
  'bulshit',
  'bulsyet',
  'bullsyet',
  'bitch',
  'btch',
  'biatch',
  'byatch',
  'beyotch',
  'beeyatch',
  'bitches',
  'asshole',
  'ashole',
  'azzhole',
  'arsehole',
  'bastard',
  'basterd',
  'cunt',
  'kunt',
  'dick',
  'dik',
  'dickhead',
  'dikhead',
  'cock',
  'kok',
  'kock',
  'cawk',
  'pussy',
  'pusy',
  'pussi',
  'pussie',
  'whore',
  'hore',
  'slut',
  'thot',
  'porn',
  'porno',
  'pr0n',
  'hentai',
  'nude',
  'nudes',
  'rape',
  'rapist',
  'fag',
  'faggot',
  'fagot',
  'faget',
  'nigger',
  'nigga',
  'niga',
  'nigguh',
  'niggah',
  'retard',
  'retarded',
  'ritard',
  'crap',
  'kys',
  'penis',
  'pinis',
  'vagina',
  'bajina',
  'boobs',
  'tits',
  'jizz',
  'horny',
  'dildo',
  // Filipino / Tagalog profanity, sexual terms & phonetic/shortened spellings
  'puta',
  'pota',
  'putangina',
  'potangina',
  'putangna',
  'potangna',
  'putaena',
  'potaena',
  'tangina',
  'tngina',
  'tangna',
  'tngna',
  'tanginamo',
  'putanginamo',
  'potanginamo',
  'kingina',
  'kngina',
  'kinginamo',
  'taena',
  'taenamo',
  'punyeta',
  'poneta',
  'puneta',
  'pnyeta',
  'gago',
  'gagu',
  'gaga',
  'bobo',
  'bubu',
  'vovo',
  'tanga',
  'tnga',
  'ulol',
  'ulul',
  'tarantado',
  'tarantada',
  'trntdo',
  'kupal',
  'kopal',
  'pakyu',
  'pakyo',
  'paku',
  'pakshet',
  'pakset',
  'paksyit',
  'paksheet',
  'hinayupak',
  'inutil',
  'burat',
  'borat',
  'tite',
  'titi',
  'tete',
  'etits',
  'etitz',
  'puke',
  'poke',
  'puki',
  'pokpok',
  'pukpok',
  'bilat',
  'bayag',
  'jakol',
  'jabol',
  'kantot',
  'kantut',
  'iyot',
  'iyut',
  'hindot',
  'hindut',
  'supot',
  'malandi',
  'bugok',
  'bwisit',
];

const EXACT_ONLY_BLOCKLIST = new Set<string>(['shet']);

// Multi-char unmistakable phrases checked even when spaced or concatenated (e.g., "f u c k", "p.h.u.c.k", "p a k y u")
const SQUEEZED_PHRASE_BLOCKLIST: readonly string[] = [
  'fuck',
  'phuck',
  'fawk',
  'fakyu',
  'pakyu',
  'pakyo',
  'effyou',
  'motherfucker',
  'bullshit',
  'bullsyet',
  'asshole',
  'ashole',
  'azzhole',
  'biatch',
  'beyotch',
  'faggot',
  'fagot',
  'nigger',
  'nigga',
  'putangina',
  'potangina',
  'putangna',
  'tangina',
  'tngina',
  'taenamo',
  'kingina',
  'punyeta',
  'tarantado',
  'tarantada',
  'hinayupak',
  'kupal',
  'kopal',
  'pakshet',
  'pakset',
  'kantot',
  'kantut',
  'hindot',
  'hindut',
  'jakol',
  'jabol',
  'etits',
  'etitz',
  'killyourself',
];

// Phonetic sound-alike words mapped after normalizing ph->f, ck/q->k, v->b, z->s
const PHONETIC_WORD_SET = new Set<string>([
  'fuk',
  'fak',
  'fawk',
  'faku',
  'fuker',
  'fuking',
  'faking',
  'fuked',
  'sht',
  'modafaka',
  'madafaka',
  'sheyt',
  'syet',
  'shyt',
  'shiet',
  'biatch',
  'byatch',
  'beyotch',
  'bobo',
  'bubu',
  'gago',
  'gagu',
  'gaga',
  'pakyu',
  'paku',
  'pakyo',
  'kopal',
  'kantut',
  'kantot',
  'hindut',
  'hindot',
  'jabol',
  'jakol',
  'etits',
  'niga',
  'niger',
  'fagot',
  'faget',
  'kunt',
  'dikhed',
  'kok',
  'pota',
  'puta',
  'taena',
  'tngina',
  'tangna',
  'poneta',
  'pakshet',
  'pakset',
]);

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

  // Collapse exaggerated 3+ repeated letters down to 2
  return mapped.replace(/([a-z])\1{2,}/g, '$1$1');
}

function collapseRepeatsToSingle(word: string): string {
  return word.replace(/([a-z])\1+/g, '$1');
}

function toPhoneticCanonical(word: string): string {
  return word
    .replace(/ph/g, 'f')
    .replace(/ck|q/g, 'k')
    .replace(/z/g, 's')
    .replace(/v/g, 'b')
    .replace(/x/g, 'ks')
    .replace(/oo|ou/g, 'u')
    .replace(/([a-z])\1+/g, '$1');
}

const WORD_SET = new Set(WORD_BLOCKLIST);
const COLLAPSED_WORD_SET = new Set(WORD_BLOCKLIST.map(collapseRepeatsToSingle));
const COLLAPSED_PHONETIC_SET = new Set(Array.from(PHONETIC_WORD_SET).map(toPhoneticCanonical));

function matchesBlockedToken(token: string): boolean {
  if (!token) return false;
  if (EXACT_ONLY_BLOCKLIST.has(token)) return true;
  const collapsed = collapseRepeatsToSingle(token);
  const phonetic = toPhoneticCanonical(token);
  return (
    WORD_SET.has(token) ||
    COLLAPSED_WORD_SET.has(collapsed) ||
    PHONETIC_WORD_SET.has(phonetic) ||
    COLLAPSED_PHONETIC_SET.has(phonetic)
  );
}

export function containsInappropriateLanguage(text: string): boolean {
  if (!text || !text.trim()) return false;

  const normalized = normalizeText(text);

  // Also check raw symbol-censored single words like "f*ck", "sh*t", "g*go" by removing internal *_-
  const rawCensoredWords = normalized
    .split(/\s+/)
    .map((chunk) => chunk.replace(/[*_\-.'`~]/g, '').replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);

  for (const chunk of rawCensoredWords) {
    if (matchesBlockedToken(chunk)) {
      return true;
    }
  }

  const tokens = normalized
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  for (const token of tokens) {
    if (matchesBlockedToken(token)) {
      return true;
    }
  }

  // Check consecutive joined words across windows of length 2..5 (catches "putang ina", "pak u", "eff you", "f u c k", "g a g o", "b o b o")
  for (let i = 0; i < tokens.length; i += 1) {
    let joined = tokens[i];
    for (let j = i + 1; j < Math.min(tokens.length, i + 6); j += 1) {
      joined += tokens[j];
      if (joined.length >= 4 && matchesBlockedToken(joined)) {
        return true;
      }
    }
  }

  // Check obfuscated long squeezed phrases across punctuation/spaces (e.g., "p.u.t.a.n.g.i.n.a", "p-h-u-c-k")
  const squeezed = normalized.replace(/[^a-z]/g, '');
  const squeezedCollapsed = collapseRepeatsToSingle(squeezed);
  const squeezedPhonetic = toPhoneticCanonical(squeezed);
  for (const phrase of SQUEEZED_PHRASE_BLOCKLIST) {
    const phraseCollapsed = collapseRepeatsToSingle(phrase);
    const phrasePhonetic = toPhoneticCanonical(phrase);
    if (
      squeezed.includes(phrase) ||
      squeezedCollapsed.includes(phraseCollapsed) ||
      squeezedPhonetic.includes(phrasePhonetic)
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
