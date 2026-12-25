// @vitest-environment node
//
// Who a request is FROM, which is what the rate limit counts by. Getting it wrong has two shapes,
// and both are silent: every visitor sharing one budget, so a handful of open tabs locks out
// everybody, or a caller naming its own address, so the limit is no limit at all.
import { App, pipeline, rateLimit } from '@azerothjs/http';
import { serve } from '@azerothjs/http/node';
import { describe, it, expect } from 'vitest';

import { visitorKey } from '../src/visitor.ts';

const ALICE = '203.0.113.7';
const BOB = '198.51.100.9';

/** Inside 172.64.0.0/13 and 2606:4700::/32, two of the ranges Cloudflare publishes. */
const EDGE = '172.68.10.20';
const EDGE_V6 = '2606:4700:10::ac43:1';

const from = (headers: Record<string, string>): Request => new Request('http://local/', { headers });

describe('behind the deployment\'s proxy', () =>
{
    const key = visitorKey(true);

    it('gives each visitor a budget of their own', () =>
    {
        expect(key(from({ 'x-forwarded-for': ALICE }))).toBe(ALICE);
        expect(key(from({ 'x-forwarded-for': BOB }))).toBe(BOB);
    });

    it('believes only the entry the proxy itself wrote', () =>
    {
        // The left of the header is whatever the caller sent.
        expect(key(from({ 'x-forwarded-for': `${ BOB }, ${ ALICE }` }))).toBe(ALICE);
    });

    it('sees through Cloudflare to the visitor, not to the edge they came in by', () =>
    {
        // The proxy's own peer is then a Cloudflare edge, which thousands of visitors share.
        expect(key(from({ 'x-forwarded-for': EDGE, 'cf-connecting-ip': ALICE }))).toBe(ALICE);
        expect(key(from({ 'x-forwarded-for': EDGE, 'cf-connecting-ip': BOB }))).toBe(BOB);
        expect(key(from({ 'x-forwarded-for': EDGE_V6, 'cf-connecting-ip': ALICE }))).toBe(ALICE);
    });

    it('counts an IPv6 visitor by the network they were given, not by one address of it', () =>
    {
        const first = key(from({ 'x-forwarded-for': EDGE, 'cf-connecting-ip': '2001:db8:1:2::1' }));
        const second = key(from({ 'x-forwarded-for': EDGE, 'cf-connecting-ip': '2001:db8:1:2:ffff::9' }));
        expect(first).toBe(second);
        expect(first).not.toBe(key(from({ 'x-forwarded-for': EDGE, 'cf-connecting-ip': '2001:db8:1:3::1' })));
    });

    it('ignores a CF-Connecting-IP that did not come from Cloudflare', () =>
    {
        // Somebody who found the origin's address and calls it directly may write any header.
        expect(key(from({ 'x-forwarded-for': ALICE, 'cf-connecting-ip': BOB }))).toBe(ALICE);
    });

    it('falls back to the edge when Cloudflare names nobody', () =>
    {
        expect(key(from({ 'x-forwarded-for': EDGE }))).toBe(EDGE);
        expect(key(from({ 'x-forwarded-for': EDGE, 'cf-connecting-ip': 'not an address' }))).toBe(EDGE);
    });
});

describe('over a real socket', () =>
{
    /** The statuses of one request per forwarded address, against a budget of ONE. */
    async function statuses(trustProxy: boolean, forwarded: Array<string | null>): Promise<number[]>
    {
        const app = new App();
        app.get('/', () => new Response('ok'));
        const served = await serve(
            pipeline(app, rateLimit({ limit: 1, windowMs: 60_000, key: visitorKey(trustProxy) })),
            { port: 0, hostname: '127.0.0.1' });
        try
        {
            const seen: number[] = [];
            for (const address of forwarded)
            {
                const response = await fetch(`http://127.0.0.1:${ served.port }/`, {
                    headers: address === null ? {} : { 'x-forwarded-for': address }
                });
                await response.arrayBuffer();
                seen.push(response.status);
            }
            return seen;
        }
        finally
        {
            await served.shutdown();
        }
    }

    it('ignores the header with no proxy in front, so a caller cannot rename itself', async () =>
    {
        expect(await statuses(false, [ALICE, BOB])).toEqual([200, 429]);
    });

    it('counts by the header behind a proxy, and still answers a caller that has none', async () =>
    {
        // The container's own health check asks over loopback, past the proxy.
        expect(await statuses(true, [ALICE, BOB, null, ALICE])).toEqual([200, 200, 200, 429]);
    });
});
