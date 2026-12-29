const rules = new Intl.PluralRules('uk');

/** plural(5, 'спроба', 'спроби', 'спроб') → «5 спроб» */
export function plural(n: number, one: string, few: string, many: string): string {
  const form = rules.select(n);
  return `${n} ${form === 'one' ? one : form === 'few' ? few : many}`;
}
