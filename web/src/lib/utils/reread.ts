/**
 * What `read` answers, asked again for as long as `edits` moves while it is on
 * its way: an answer from before a change made here would put back what the
 * change replaced.
 */
export async function readAfterEdits<Answer>(
  read: () => Promise<Answer>,
  edits: () => number,
): Promise<Answer> {
  for (;;) {
    const before = edits();
    const answer = await read();
    if (edits() === before) return answer;
  }
}
