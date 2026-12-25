import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { whileVisible } from '../src/lib/poll.ts';

// A page that follows the chain asks on a timer. A tab nobody is looking at must not: it spends
// the reader's own request budget, and the server's, on figures no one will see.

let hidden = false;

/** Puts the tab in the background, or brings it back, and tells the page so. */
function show(visible: boolean): void
{
    hidden = !visible;
    document.dispatchEvent(new Event('visibilitychange'));
}

beforeEach(() =>
{
    hidden = false;
    vi.useFakeTimers();
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
});

afterEach(() =>
{
    vi.useRealTimers();
    // The own property goes; the prototype's getter is what is left.
    Reflect.deleteProperty(document, 'hidden');
});

describe('whileVisible', () =>
{
    it('asks once per interval while the page is in front', async () =>
    {
        const ask = vi.fn(async () => undefined);
        const stop = whileVisible(ask, 5000);

        expect(ask).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(15_000);
        expect(ask).toHaveBeenCalledTimes(3);
        stop();
    });

    it('asks nothing while the page is hidden', async () =>
    {
        const ask = vi.fn(async () => undefined);
        const stop = whileVisible(ask, 5000);

        show(false);
        await vi.advanceTimersByTimeAsync(60_000);
        expect(ask).not.toHaveBeenCalled();
        stop();
    });

    it('catches up at once when a reader comes back to a page that missed its turn', async () =>
    {
        const ask = vi.fn(async () => undefined);
        const stop = whileVisible(ask, 5000);

        show(false);
        await vi.advanceTimersByTimeAsync(60_000);
        show(true);
        expect(ask).toHaveBeenCalledTimes(1);

        // And goes on from there, on the same timer.
        await vi.advanceTimersByTimeAsync(5000);
        expect(ask).toHaveBeenCalledTimes(2);
        stop();
    });

    it('does not ask early for a reader who only glanced away', async () =>
    {
        // Flicking between tabs must not be a way to ask faster than the timer does.
        const ask = vi.fn(async () => undefined);
        const stop = whileVisible(ask, 5000);

        show(false);
        await vi.advanceTimersByTimeAsync(1000);
        show(true);
        expect(ask).not.toHaveBeenCalled();
        stop();
    });

    it('stops for good when the page is left', async () =>
    {
        const ask = vi.fn(async () => undefined);
        const stop = whileVisible(ask, 5000);

        show(false);
        await vi.advanceTimersByTimeAsync(10_000);
        stop();
        show(true);
        await vi.advanceTimersByTimeAsync(60_000);
        expect(ask).not.toHaveBeenCalled();
    });

    it('waits for an answer slower than the timer instead of asking over it', async () =>
    {
        // Asking again abandons the request in flight, so on a slow connection a page that asks on
        // every tick never hears one answer - and leaves a pile of requests open behind it.
        const answers: Array<() => void> = [];
        const ask = vi.fn(() => new Promise<void>((resolve) => answers.push(resolve)));
        const stop = whileVisible(ask, 5000);

        await vi.advanceTimersByTimeAsync(17_000);
        expect(ask).toHaveBeenCalledTimes(1);

        answers[0]!();
        await vi.advanceTimersByTimeAsync(5000);
        expect(ask).toHaveBeenCalledTimes(2);
        stop();
    });

    it('goes on after an answer that was a failure', async () =>
    {
        const ask = vi.fn(async () =>
        {
            throw new Error('502');
        });
        const stop = whileVisible(ask, 5000);

        await vi.advanceTimersByTimeAsync(15_000);
        expect(ask).toHaveBeenCalledTimes(3);
        stop();
    });

    it('gives up on an answer that is never coming', async () =>
    {
        // A laptop that slept or changed networks holds a request nobody will ever finish.
        const ask = vi.fn(() => new Promise<void>(() => undefined));
        const stop = whileVisible(ask, 5000);

        await vi.advanceTimersByTimeAsync(5000);
        expect(ask).toHaveBeenCalledTimes(1);
        await vi.advanceTimersByTimeAsync(30_000);
        expect(ask).toHaveBeenCalledTimes(2);
        stop();
    });
});
