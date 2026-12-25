/** How long an answer is waited for before the question is taken for lost and asked again. */
const GIVE_UP_MS = 30_000;

/**
 * Calls `ask` every `everyMs` while the page is in front, and hands back what stops it.
 *
 * A hidden tab asks nothing: browsers slow a background timer but do not stop it, and every tick
 * is a round of requests for figures nobody is looking at. A page that missed its turn asks once
 * as soon as it is looked at again, so a reader never comes back to old figures.
 *
 * A turn that finds the last answer still on its way is skipped. Asking again would abandon it, so
 * on a connection slower than the timer the page would never hear a single answer.
 */
export function whileVisible(ask: () => Promise<unknown>, everyMs: number): () => void
{
    let missed = false;

    /** When the question still in the air was asked, or null when there is none. */
    let waiting: { since: number } | null = null;

    const turn = (): void =>
    {
        if (waiting !== null && Date.now() - waiting.since < GIVE_UP_MS)
        {
            return;
        }
        const mine = { since: Date.now() };
        waiting = mine;
        const settled = (): void =>
        {
            // Not when it was given up on: the question in the air by then is a later one.
            if (waiting === mine)
            {
                waiting = null;
            }
        };
        ask().then(settled, settled);
    };

    const timer = setInterval(() =>
    {
        if (document.hidden)
        {
            missed = true;
            return;
        }
        turn();
    }, everyMs);

    const onVisibility = (): void =>
    {
        if (missed && !document.hidden)
        {
            missed = false;
            turn();
        }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () =>
    {
        clearInterval(timer);
        document.removeEventListener('visibilitychange', onVisibility);
    };
}
