/**
 * Auto mode still has to ask before `git push --force` or `git push -f`.
 * `--force-with-lease` is a different flag and is left to the normal policy.
 */
export function bashCommandIsForcePush(command: string): boolean {
  const withoutQuotes = command.replace(/'[^'\n]*'/g, " ").replace(/"(?:\\.|[^"\\\n])*"/g, " ");
  for (const segment of withoutQuotes.split(/&&|\|\||;|\n|\r/)) {
    if (!/(?:^|[\s])git(?:$|[\s])/.test(segment)) continue;
    if (!/(?:^|[\s])push(?:$|[\s])/.test(segment)) continue;
    if (/(?:^|[\s])--force(?!-with-lease)(?:$|[\s=])/.test(segment)) return true;
    if (/(?:^|[\s])-f(?:$|[\s])/.test(segment)) return true;
  }
  return false;
}
