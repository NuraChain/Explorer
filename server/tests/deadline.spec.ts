// @vitest-environment node
//
// A node that takes the connection and then says nothing is worse than one that refuses it: the
// refusal is an answer. These pin how long anything here waits for the other kind.
import { describe, it, expect } from 'vitest';

import { bounded, deadline } from '../src/chain/deadline.ts';
import { ALICE, CHAIN, stubChain } from './support/fixtures.ts';

/** A call the node took and never answers. */
const silence = <T>(): Promise<T> => new Promise<T>(() => undefined);

describe('deadline', () =>
{
    it('hands over an answer that arrives in time', async () =>
    {
        await expect(deadline(Promise.resolve(7), 50)).resolves.toBe(7);
    });

    it('hands over the failure itself, not the deadline, when the work fails first', async () =>
    {
        await expect(deadline(Promise.reject(new Error('refused')), 50)).rejects.toThrow('refused');
    });

    it('gives up on work that never settles', async () =>
    {
        await expect(deadline(silence(), 20)).rejects.toThrow('no answer within 20 ms');
    });
});

describe('a bounded chain', () =>
{
    it('gives up on every read a page makes of a node that has gone silent', async () =>
    {
        const quiet = bounded({
            ...stubChain(CHAIN),
            head: silence, genesisHash: silence, tokenMetadata: silence, balance: silence, isContract: silence,
            code: silence, storageAt: silence, call: silence, input: silence, blockHashAt: silence
        }, 20);

        const reads = await Promise.allSettled([
            quiet.head(), quiet.genesisHash(), quiet.tokenMetadata(ALICE), quiet.balance(ALICE), quiet.isContract(ALICE),
            quiet.code(ALICE), quiet.storageAt(ALICE, '0x0'), quiet.call(ALICE, '0x'), quiet.input('0x'), quiet.blockHashAt(1)
        ]);
        expect(reads.map((read) => read.status)).toEqual(reads.map(() => 'rejected'));
    });

    it('answers what the chain answers', async () =>
    {
        const chain = bounded(stubChain(CHAIN), 1000);
        expect(await chain.head()).toBe(2);
        expect(await chain.balance(ALICE)).toBe(5n * 10n ** 18n);
        expect(await chain.range(1, 2)).toHaveLength(2);
        expect(chain.env.chainId).toBe(1020);
    });
});
