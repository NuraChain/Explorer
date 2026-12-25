/**
 * Calls `ask` every `everyMs` while the page is in front, and hands back what stops it.
 *
 * A hidden tab asks nothing: browsers slow a background timer but do not stop it, and every tick
 * is a round of requests for figures nobody is looking at. A page that missed its turn asks once
 * as soon as it is looked at again, so a reader never comes back to old figures.
 */
export function whileVisible(ask: () => void, everyMs: number): () => void
{
    let missed = false;

    const timer = setInterval(() =>
    {
        if (document.hidden)
        {
            missed = true;
            return;
        }
        ask();
    }, everyMs);

    const onVisibility = (): void =>
    {
        if (missed && !document.hidden)
        {
            missed = false;
            ask();
        }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () =>
    {
        clearInterval(timer);
        document.removeEventListener('visibilitychange', onVisibility);
    };
}
