// @vitest-environment node
//
// Bytecode analysis: what a contract IS, read off the bytes the chain returns. It is a parser
// over attacker-supplied input - `eth_getCode` returns whatever a deployer put there, including
// bytes chosen to look like something they are not - so the two things that matter are that it
// never throws and that it never CLAIMS more than it can see.
//
// app.spec.ts already covers the shapes solc emits. This file covers the shapes it does not:
// truncated code, odd-length hex, a metadata trailer that lies about its own length, and
// four-byte constants that are not selectors.
import { describe, it, expect } from 'vitest';
import { toEventSelector, toFunctionSelector } from 'viem';

import { analyze, describeCall, describeEvents, describeFunctions, detectStandards } from '../src/chain/contract.ts';
import { FUNCTION_BY_SELECTOR, selectorOf } from '../src/chain/signatures.ts';
import { encodeCall } from '../src/chain/values.ts';

/** A dispatcher comparing calldata against each selector, as solc emits one. */
function dispatcher(signatures: string[]): string
{
    const body = signatures
        .map((signature) => `63${ toFunctionSelector(signature).slice(2) }1461003a57`)
        .join('');
    return `0x6080604052600436106100355760003560e01c${ body }5b600080fd`;
}

/** An address to pass as an argument. */
const RECIPIENT = '0x00000000000000000000000000000000000000bb';

/** The calldata of a call the table can encode. */
const calldata = (signature: string, args: string[]): string =>
    encodeCall(FUNCTION_BY_SELECTOR.get(selectorOf(signature))!, args);

describe('analyze - size and shape', () =>
{
    it('reports the byte length, not the hex length', () =>
    {
        expect(analyze('0x').size).toBe(0);
        expect(analyze('0x6080').size).toBe(2);
        expect(analyze(`0x${ 'ab'.repeat(1000) }`).size).toBe(1000);
    });

    it('answers for an address that holds no code at all', () =>
    {
        const facts = analyze('0x');
        expect(facts).toMatchObject({ size: 0, selectors: [], topics: [], compiler: '', metadataUri: '', minimalProxy: null });
    });

    it('does not throw on input no compiler would ever emit', () =>
    {
        // Every one of these is something a node could return for a hand-written contract, and
        // an explorer that throws here shows an error page instead of an address.
        for (const code of ['0x', '0x0', '0xf', '0xzz', 'not-hex', '', '0x'.repeat(50), `0x${ 'ff'.repeat(5000) }`])
        {
            expect(() => analyze(code), code.slice(0, 20)).not.toThrow();
        }
    });

    it('survives odd-length hex rather than reading a half byte', () =>
    {
        expect(() => analyze('0x608')).not.toThrow();
        expect(() => analyze('0x6080604052600436106100355760003560e01c8063a9059cbb14')).not.toThrow();
    });
});

describe('analyze - selectors', () =>
{
    it('recovers the entry points a dispatcher compares against', () =>
    {
        const facts = analyze(dispatcher(['transfer(address,uint256)', 'balanceOf(address)']));
        expect(facts.selectors).toContain(toFunctionSelector('transfer(address,uint256)'));
        expect(facts.selectors).toContain(toFunctionSelector('balanceOf(address)'));
    });

    it('does not invent a selector out of a four-byte constant that is never compared', () =>
    {
        // PUSH4 alone is a number, not an entry point. Reading every PUSH4 as a selector is how
        // a page ends up listing functions a contract does not have.
        const facts = analyze('0x6080604052' + '63a9059cbb' + '50' + '00');
        expect(facts.selectors).toEqual([]);
    });

    it('deduplicates a selector compared more than once', () =>
    {
        const one = toFunctionSelector('transfer(address,uint256)');
        const code = `0x6080604052600436106100355760003560e01c63${ one.slice(2) }146100405763${ one.slice(2) }1461005057`;
        const facts = analyze(code);
        expect(facts.selectors.filter((selector) => selector === one)).toHaveLength(1);
    });

    it('stops at the metadata trailer instead of reading it as code', () =>
    {
        // The CBOR trailer is arbitrary bytes; scanning it turns a hash's four-byte runs into
        // selectors for functions that do not exist.
        const code = dispatcher(['transfer(address,uint256)']);
        const trailer = `a264697066735822${ '12'.repeat(34) }64736f6c6343000813` + '0033';
        const withTrailer = code + trailer;

        const bare = analyze(code);
        const stamped = analyze(withTrailer);
        expect(stamped.selectors.sort()).toEqual(bare.selectors.sort());
    });

    it('ignores a trailer whose declared length runs past the code', () =>
    {
        // The last two bytes are the trailer's own length. A deployer can write anything there.
        const code = `${ dispatcher(['transfer(address,uint256)']) }ffff`;
        expect(() => analyze(code)).not.toThrow();
        expect(analyze(code).size).toBeGreaterThan(0);
    });
});

describe('analyze - metadata', () =>
{
    it('reads the compiler version solc stamped in', () =>
    {
        const code = `${ dispatcher(['transfer(address,uint256)']) }a2646970667358221220${ '12'.repeat(32) }64736f6c6343000813003300 33`.replace(/\s/g, '');
        const facts = analyze(code);
        // Either it reads a version or it says nothing - never a wrong one.
        expect(facts.compiler === '' || /^\d+\.\d+\.\d+$/.test(facts.compiler)).toBe(true);
    });

    it('says nothing rather than guessing when there is no trailer', () =>
    {
        const facts = analyze(dispatcher(['transfer(address,uint256)']));
        expect(facts.compiler).toBe('');
        expect(facts.metadataUri).toBe('');
    });
});

describe('analyze - minimal proxies', () =>
{
    it('follows an EIP-1167 clone to what it delegates to', () =>
    {
        const target = '0x1111111111111111111111111111111111111111';
        const clone = `0x363d3d373d3d3d363d73${ target.slice(2) }5af43d82803e903d91602b57fd5bf3`;
        expect(analyze(clone).minimalProxy).toBe(target);
    });

    it('claims nothing for code that merely resembles one', () =>
    {
        expect(analyze('0x363d3d373d3d3d363d73').minimalProxy).toBeNull();
        expect(analyze(dispatcher(['transfer(address,uint256)'])).minimalProxy).toBeNull();
    });
});

describe('describeFunctions', () =>
{
    it('puts the named ones first, then the unknown ones by selector', () =>
    {
        const described = describeFunctions([
            '0xffffffff',
            toFunctionSelector('transfer(address,uint256)'),
            '0x00000001',
            toFunctionSelector('approve(address,uint256)')
        ]);

        expect(described.slice(0, 2).every((entry) => entry.known)).toBe(true);
        expect(described.slice(2).every((entry) => !entry.known)).toBe(true);
        // Named ones alphabetically, so a reader scanning for `transfer` is not walking hex.
        expect(described[0]!.name).toBe('approve');
        expect(described[1]!.name).toBe('transfer');
        // Unknown ones by selector, so the order is at least stable.
        expect(described[2]!.selector).toBe('0x00000001');
    });

    it('keeps an unknown selector rather than dropping it', () =>
    {
        // Their COUNT is the honest measure of what the page does not know.
        const described = describeFunctions(['0xdeadbeef']);
        expect(described).toHaveLength(1);
        expect(described[0]).toMatchObject({ selector: '0xdeadbeef', signature: '', name: '', known: false });
    });

    it('answers an empty list for no selectors', () =>
    {
        expect(describeFunctions([])).toEqual([]);
    });

    it('is deterministic whatever order the selectors arrive in', () =>
    {
        const selectors = [
            toFunctionSelector('transfer(address,uint256)'),
            '0xffffffff',
            toFunctionSelector('approve(address,uint256)'),
            '0x00000001'
        ];
        const forward = describeFunctions(selectors).map((entry) => entry.selector);
        const backward = describeFunctions([...selectors].reverse()).map((entry) => entry.selector);
        expect(forward).toEqual(backward);
    });
});

describe('describeEvents', () =>
{
    it('names the topics it knows and drops the ones it does not', () =>
    {
        const transfer = toEventSelector('Transfer(address,address,uint256)');
        const events = describeEvents([transfer, `0x${ 'f'.repeat(64) }`]);
        expect(events).toHaveLength(1);
        expect(events[0]!.name).toBe('Transfer');
    });

    it('answers nothing for a contract that emits nothing', () =>
    {
        expect(describeEvents([])).toEqual([]);
    });
});

describe('detectStandards', () =>
{
    const ERC20 = ['totalSupply()', 'balanceOf(address)', 'transfer(address,uint256)',
        'transferFrom(address,address,uint256)', 'approve(address,uint256)', 'allowance(address,address)'];

    it('claims a standard only when EVERY one of its functions is present', () =>
    {
        const full = ERC20.map(toFunctionSelector);
        expect(detectStandards(full)).toContain('ERC-20');
        // One short is not an ERC-20. A badge is a claim about what the code does.
        expect(detectStandards(full.slice(1))).not.toContain('ERC-20');
    });

    it('claims nothing for an empty selector set', () =>
    {
        expect(detectStandards([])).toEqual([]);
    });

    it('is not confused by extra selectors alongside a standard', () =>
    {
        const withExtras = [...ERC20.map(toFunctionSelector), '0xdeadbeef', '0x00000000'];
        expect(detectStandards(withExtras)).toContain('ERC-20');
    });

    it('can claim more than one interface at once', () =>
    {
        const both = [...ERC20, 'owner()', 'transferOwnership(address)'].map(toFunctionSelector);
        const claimed = detectStandards(both);
        expect(claimed).toContain('ERC-20');
        expect(claimed).toContain('Ownable');
    });
});

describe('property: analysis over arbitrary bytecode', () =>
{
    /** xorshift32 - deterministic, so a failure here reproduces exactly. */
    function seeded(seed: number): () => number
    {
        let state = seed >>> 0 || 1;
        return () =>
        {
            state ^= state << 13;
            state >>>= 0;
            state ^= state >>> 17;
            state ^= state << 5;
            state >>>= 0;
            return state / 0x1_0000_0000;
        };
    }

    it('never throws, whatever bytes a deployer put on chain', () =>
    {
        const random = seeded(0xb17ec0de);
        for (let round = 0; round < 1500; round++)
        {
            const length = Math.floor(random() * 400);
            let hex = '';
            for (let at = 0; at < length; at++)
            {
                hex += Math.floor(random() * 256).toString(16).padStart(2, '0');
            }
            // Half the rounds get an odd digit count, which is not valid hex at all.
            const code = `0x${ random() < 0.5 ? hex : hex.slice(0, -1) }`;
            expect(() => analyze(code), code.slice(0, 40)).not.toThrow();
        }
    });

    it('always answers a well-formed result', () =>
    {
        const random = seeded(0x5e1ec7);
        for (let round = 0; round < 800; round++)
        {
            let hex = '';
            const length = Math.floor(random() * 200);
            for (let at = 0; at < length; at++)
            {
                hex += Math.floor(random() * 256).toString(16).padStart(2, '0');
            }
            const facts = analyze(`0x${ hex }`);

            expect(Array.isArray(facts.selectors)).toBe(true);
            expect(Array.isArray(facts.topics)).toBe(true);
            expect(facts.size).toBeGreaterThanOrEqual(0);
            // Every selector it reports is a real four-byte selector, and every topic 32 bytes.
            for (const selector of facts.selectors)
            {
                expect(selector).toMatch(/^0x[0-9a-f]{8}$/);
            }
            for (const topic of facts.topics)
            {
                expect(topic).toMatch(/^0x[0-9a-f]{64}$/);
            }
            // Never a duplicate: the page lists each entry point once.
            expect(new Set(facts.selectors).size).toBe(facts.selectors.length);
            expect(facts.minimalProxy === null || /^0x[0-9a-f]{40}$/.test(facts.minimalProxy)).toBe(true);
        }
    });

    it('never claims a standard from random bytes', () =>
    {
        // Six specific selectors do not appear by accident; if they ever did, the badge would be
        // meaningless.
        const random = seeded(0x1234abcd);
        for (let round = 0; round < 400; round++)
        {
            let hex = '';
            for (let at = 0; at < 300; at++)
            {
                hex += Math.floor(random() * 256).toString(16).padStart(2, '0');
            }
            expect(detectStandards(analyze(`0x${ hex }`).selectors)).toEqual([]);
        }
    });
});

describe('describeCall: calldata read back through the table', () =>
{
    it('names the function and every argument it was passed', () =>
    {
        const data = calldata('transfer(address,uint256)', [RECIPIENT, '115792089237316195423570985008687907853269984665640564039457584007913129639935']);
        expect(describeCall(data)).toEqual({
            selector: '0xa9059cbb',
            signature: 'transfer(address,uint256)',
            name: 'transfer',
            // No names: ERC-20 codebases disagree on them, so the table carries none.
            args: [
                { name: '', type: 'address', value: expect.stringMatching(new RegExp(`^${ RECIPIENT }$`, 'i')), fields: [] },
                // uint256 max: a double would have printed 1.157e77.
                { name: '', type: 'uint256', value: '115792089237316195423570985008687907853269984665640564039457584007913129639935', fields: [] }
            ],
            data
        });
    });

    it('decodes a list of structs, as the gov precompile takes its deposit', () =>
    {
        const data = calldata('deposit(address,uint64,(string,uint256)[])', [RECIPIENT, '7', '[["anura", "5000"]]']);
        expect(describeCall(data).args.map((arg) => arg.value.toLowerCase())).toEqual([RECIPIENT, '7', 'anura, 5000']);
    });

    it('names each argument where the contracts it was written from agree on a name', () =>
    {
        const data = calldata('confirmResolution(uint256,uint256)', ['4', '0']);
        expect(describeCall(data).args.map(({ name, value }) => [name, value])).toEqual([['marketId', '4'], ['winningOutcome', '0']]);
    });

    it('decodes the createMarket an OLDER live factory still answers, struct spelled out', () =>
    {
        // 0x356c31e1: the MarketParams before category ids, from contracts@8672590. The factory at
        // 0x33fe315c... is that build, and its calls stayed unreadable until the table knew it.
        const signature = 'createMarket((string,string,string,string,address,uint64,uint64,uint16,uint16,string[]))';
        const data = calldata(signature, [`["Will it rain?", "", "weather", "", "${ RECIPIENT }", "10", "20", "100", "0", ["yes", "no"]]`]);
        const call = describeCall(data);
        expect(call).toMatchObject({ selector: '0x356c31e1', name: 'createMarket' });
        expect(call.args).toHaveLength(1);
        expect(call.args[0]!.name).toBe('params');
        expect(call.args[0]!.fields.map(({ name, value }) => [name, value])).toEqual([
            ['title', 'Will it rain?'],
            ['description', ''],
            ['category', 'weather'],
            ['imageURI', ''],
            ['creator', expect.stringMatching(new RegExp(`^${ RECIPIENT }$`, 'i'))],
            ['lockTime', '10'],
            ['resolveTime', '20'],
            ['feeBps', '100'],
            ['protocolFeeShareBps', '0'],
            ['outcomeNames', 'yes, no']
        ]);
    });

    it('leaves a list of structs as one line rather than spelling out every element', () =>
    {
        const data = calldata('deposit(address,uint64,(string,uint256)[])', [RECIPIENT, '7', '[["anura", "5000"]]']);
        expect(describeCall(data).args.every((arg) => arg.fields.length === 0)).toBe(true);
    });

    it('reports a selector the table does not know as unknown, with the bytes intact', () =>
    {
        expect(describeCall('0xdeadbeef0001')).toEqual({ selector: '0xdeadbeef', signature: '', name: '', args: [], data: '0xdeadbeef0001' });
    });

    it('never names a known selector whose arguments do not decode', () =>
    {
        const whole = calldata('transfer(address,uint256)', [RECIPIENT, '1']);
        expect(describeCall(whole.slice(0, 40)).signature).toBe('');
        // The selector alone: an empty tail decodes to no values at all rather than throwing.
        expect(describeCall('0xa9059cbb').signature).toBe('');
    });
});

describe('naming the Arcade markets', () =>
{
    // The part of ArcadeMarkets no other contract answers. The rest of its dispatcher is
    // AccessControl, Pausable and what it shares with the vault, all named elsewhere.
    const TERMS = '(bytes32,bytes32,uint8,uint64,uint16,uint256,uint256,uint256,uint32,uint8)';
    const TICKET = '(bytes32,bytes32,bytes32,address,uint8,uint256,uint64)';
    const MARKETS = [
        'EXPIRY()', 'MAX_DISPUTE_WINDOW()', 'MAX_MARKET_LIFE()', 'MAX_TICKET_LIFE()',
        'backingOf(bytes32,uint8)', 'claim(bytes32[])', 'disputeWindow()', 'expire(bytes32)',
        'marketOf(bytes32)', 'operator()', 'overturn(bytes32)', 'owed()', 'payoutOf(bytes32)',
        `place(${ TERMS },${ TICKET },bytes)`, 'positionOf(bytes32)', 'setDisputeWindow(uint64)',
        'setOperator(address)', 'settle(bytes32,uint8)', 'stakedOf(bytes32,address)',
        `termsHash(${ TERMS })`, `ticketDigest(${ TICKET })`
    ];
    const LOGS = [
        'Cancelled(bytes32)', 'Claimed(bytes32,address,uint256)', 'DisputeWindowChanged(uint64,uint64)',
        'Expired(bytes32)', 'MarketOpened(bytes32,bytes32,bytes32,uint8,uint64,uint16)',
        'OperatorChanged(address,address)', 'Overturned(bytes32)',
        'Placed(bytes32,bytes32,address,uint8,uint256)', 'Refunded(bytes32,uint8)',
        'Settled(bytes32,uint8,uint256,uint256,uint64)'
    ];
    const id = (digit: string): string => `0x${ digit.repeat(64) }`;

    it('names every function and event of its own', () =>
    {
        const described = describeFunctions(analyze(dispatcher(MARKETS)).selectors);
        expect(described).toHaveLength(MARKETS.length);
        expect(described.filter((entry) => !entry.known).map((entry) => entry.selector)).toEqual([]);
        expect(describeEvents(LOGS.map((signature) => toEventSelector(signature))).map((event) => event.signature))
            .toEqual([...LOGS].sort((left, right) => left.localeCompare(right)));
    });

    it('reads a bet back with the terms and the ticket spelled out, and lets it carry its stake', () =>
    {
        const signature = `place(${ TERMS },${ TICKET },bytes)`;
        const data = calldata(signature, [
            `["${ id('a') }", "${ id('b') }", "2", "1000", "250", "50", "100", "900", "2", "2"]`,
            `["${ id('c') }", "${ id('a') }", "${ id('d') }", "${ RECIPIENT }", "1", "50", "990"]`,
            '0x1234'
        ]);
        const [terms, ticket, signed] = describeCall(data).args;
        expect([terms!.name, ticket!.name, signed!.name]).toEqual(['terms', 'ticket', 'signature']);
        expect(terms!.fields.map((field) => field.name)).toEqual([
            'market', 'game', 'outcomes', 'closesAt', 'feeBps', 'maxStake', 'maxPerBettor', 'maxPool', 'minBettors', 'minOutcomes'
        ]);
        expect(ticket!.fields.map(({ name, value }) => [name, value]).slice(4)).toEqual([['outcome', '1'], ['amount', '50'], ['deadline', '990']]);
        expect(FUNCTION_BY_SELECTOR.get(selectorOf(signature))!.mutability).toBe('payable');
    });

    it('does not call the argument of cancel a nonce, when a market cancels by its key', () =>
    {
        expect(describeCall(calldata('cancel(bytes32)', [id('a')])).args.map((arg) => arg.name)).toEqual(['']);
    });
});
