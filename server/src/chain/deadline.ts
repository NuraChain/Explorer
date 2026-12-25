import type { ChainGateway } from './client.ts';

// An end to waiting on the node.
//
// A node that refuses a connection has answered. One that takes it and then says nothing has not,
// and the client underneath is patient on purpose: thirty seconds a try and four tries, which is
// right for a backfill and two minutes of blank page for a reader - longer than a proxy in front
// of this server will wait. So everything asked on a reader's behalf is given up on here.

/**
 * How long a page waits for something it can be served without: the node's head, a balance, a
 * transaction's calldata. The rest of the page is in the index and is ready long before this.
 */
export const PAGE_PATIENCE_MS = 3_000;

/** How long any read of the node may take where the read IS the answer, as in the contract panel. */
export const READ_PATIENCE_MS = 30_000;

/** `work`, or a rejection once `ms` have gone by without it. The work itself is left to finish. */
export async function deadline<T>(work: Promise<T>, ms: number): Promise<T>
{
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<never>((_resolve, reject) =>
    {
        timer = setTimeout(() => reject(new Error(`no answer within ${ ms } ms`)), ms);
    });
    try
    {
        return await Promise.race([work, late]);
    }
    finally
    {
        clearTimeout(timer);
    }
}

/**
 * `chain`, with every single read given up on after `ms`.
 *
 * For the api's side only. The follower keeps the bare reader: a slow answer to a backfill is
 * still the answer, and asking again for a batch of blocks is what makes a slow node slower.
 */
export function bounded(chain: ChainGateway, ms: number): ChainGateway
{
    return {
        env: chain.env,
        head: () => deadline(chain.head(), ms),
        genesisHash: () => deadline(chain.genesisHash(), ms),
        blockHashAt: (number) => deadline(chain.blockHashAt(number), ms),
        tokenMetadata: (address) => deadline(chain.tokenMetadata(address), ms),
        balance: (address) => deadline(chain.balance(address), ms),
        isContract: (address) => deadline(chain.isContract(address), ms),
        code: (address) => deadline(chain.code(address), ms),
        storageAt: (address, slot) => deadline(chain.storageAt(address, slot), ms),
        call: (address, data) => deadline(chain.call(address, data), ms),
        input: (hash) => deadline(chain.input(hash), ms),
        // Many reads rather than one, and no page asks for it.
        range: (from, to) => chain.range(from, to)
    };
}
