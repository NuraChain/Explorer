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
    it('asks once per interval while the page is in front', () =>
    {
        const ask = vi.fn();
        const stop = whileVisible(ask, 5000);

        expect(ask).not.toHaveBeenCalled();
        vi.advanceTimersByTime(15_000);
        expect(ask).toHaveBeenCalledTimes(3);
        stop();
    });

    it('asks nothing while the page is hidden', () =>
    {
        const ask = vi.fn();
        const stop = whileVisible(ask, 5000);

        show(false);
        vi.advanceTimersByTime(60_000);
        expect(ask).not.toHaveBeenCalled();
        stop();
    });

    it('catches up at once when a reader comes back to a page that missed its turn', () =>
    {
        const ask = vi.fn();
        const stop = whileVisible(ask, 5000);

        show(false);
        vi.advanceTimersByTime(60_000);
        show(true);
        expect(ask).toHaveBeenCalledTimes(1);

        // And goes on from there, on the same timer.
        vi.advanceTimersByTime(5000);
        expect(ask).toHaveBeenCalledTimes(2);
        stop();
    });

    it('does not ask early for a reader who only glanced away', () =>
    {
        // Flicking between tabs must not be a way to ask faster than the timer does.
        const ask = vi.fn();
        const stop = whileVisible(ask, 5000);

        show(false);
        vi.advanceTimersByTime(1000);
        show(true);
        expect(ask).not.toHaveBeenCalled();
        stop();
    });

    it('stops for good when the page is left', () =>
    {
        const ask = vi.fn();
        const stop = whileVisible(ask, 5000);

        show(false);
        vi.advanceTimersByTime(10_000);
        stop();
        show(true);
        vi.advanceTimersByTime(60_000);
        expect(ask).not.toHaveBeenCalled();
    });
});
