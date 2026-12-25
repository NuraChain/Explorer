// CLIENT-SAFE: the application imports this file, so it may import only the schema package.
// One declaration validates the server boundary AND types the browser client.
//
// Every chain amount crosses as a DECIMAL STRING of the smallest unit (wei), never a number: a
// uint256 does not survive a double, and an explorer that rounds someone's balance is worse than
// no explorer at all. Formatting happens once, in the UI.
import { array, boolean, enumOf, number, object, string, type Infer } from '@azerothjs/schema';

export const chainInfo = object({
    chainId: number({ int: true }),
    name: string(),
    symbol: string(),
    decimals: number({ int: true }),
    /** The PUBLIC endpoint a wallet should talk to - what "add this network" hands MetaMask. */
    rpcUrl: string(),
    /** The chain's own website. Empty when the deployment did not name one. */
    siteUrl: string(),
    /** This explorer's public url, for "view on block explorer" in a wallet. Empty = use origin. */
    explorerUrl: string()
});
export type ChainInfo = Infer<typeof chainInfo>;

export const summary = object({
    chain: chainInfo,
    /** Highest block in the INDEX, which trails the node while backfilling. */
    head: number({ int: true, min: 0 }),
    headTime: string(),
    /** Highest block on the NODE. Equal to `head` once caught up. */
    chainHead: number({ int: true, min: 0 }),
    indexed: object({
        blocks: number({ int: true, min: 0 }),
        transactions: number({ int: true, min: 0 }),
        transfers: number({ int: true, min: 0 })
    }),
    /** Mean seconds between recent blocks; 0 until there are two to measure. */
    blockTime: number({ min: 0 }),
    gasPrice: string()
});
export type Summary = Infer<typeof summary>;

/**
 * What the native coin is worth in USD, and where that figure came from.
 *
 * `usd` is a NUMBER and not a wei string, alone among the amounts here. Every other figure on this
 * wire is an exact integer of a smallest unit that a double would round; a price is a measurement
 * with a handful of significant digits and no smallest unit to lose. It crosses as what it is.
 *
 * Null - never zero - when no exchange quotes the coin, or when the one that does cannot be
 * reached. Zero is a price, and it says the coin is worthless.
 */
export const nativePrice = object({
    symbol: string(),
    usd: number().nullable(),
    /** When the reading was taken upstream. Null exactly when `usd` is. */
    at: string().nullable(),
    /** The host the figure came from, so a page can say whose price it is printing. */
    source: string()
});
export type NativePrice = Infer<typeof nativePrice>;

export const block = object({
    number: number({ int: true, min: 0 }),
    hash: string(),
    parentHash: string(),
    at: string(),
    miner: string(),
    gasUsed: string(),
    gasLimit: string(),
    baseFee: string().nullable(),
    size: number({ int: true, min: 0 }),
    txCount: number({ int: true, min: 0 })
});
export type Block = Infer<typeof block>;

/**
 * What a list of blocks can be narrowed to. `filled` is a block that carried at least one
 * transaction.
 *
 * A chain produces blocks whether or not anybody is using it, so on a quiet one the empty blocks
 * ARE the list - twenty-five rows of nothing between the reader and the two that mattered. This
 * is the narrowing that makes the block list readable on such a chain.
 */
export const BLOCK_FILTER = ['all', 'filled'] as const;
export type BlockFilter = (typeof BLOCK_FILTER)[number];

export const TX_STATUS = ['success', 'reverted', 'unknown'] as const;

/**
 * What a list of transactions can be narrowed to.
 *
 * `all` is the ABSENCE of a filter, named. A query string can only ever add a constraint, so
 * without a word for "no constraint" there is no way to take one off again - the reader who
 * clicked "reverted" would be stuck with it for the rest of the page's life.
 *
 * `unknown` is deliberately not offered. It means the node returned no receipt for a transaction,
 * not that the chain decided anything, so it is a state to REPORT and never one to ask for.
 */
export const TX_STATUS_FILTER = ['all', 'success', 'reverted'] as const;
export type TxStatusFilter = (typeof TX_STATUS_FILTER)[number];

export const transaction = object({
    hash: string(),
    blockNumber: number({ int: true, min: 0 }),
    index: number({ int: true, min: 0 }),
    from: string(),
    to: string().nullable(),
    value: string(),
    nonce: number({ int: true, min: 0 }),
    inputSize: number({ int: true, min: 0 }),
    gasUsed: string(),
    gasPrice: string(),
    /** gasUsed * gasPrice, precomputed so no caller multiplies uint256s by hand. */
    fee: string(),
    status: enumOf(TX_STATUS),
    /** Set when this transaction DEPLOYED a contract. */
    contractAddress: string().nullable(),
    at: string()
});
export type Transaction = Infer<typeof transaction>;

export const TRANSFER_KINDS = ['erc20', 'erc721', 'erc1155'] as const;

export const transfer = object({
    txHash: string(),
    logIndex: number({ int: true, min: 0 }),
    blockNumber: number({ int: true, min: 0 }),
    token: string(),
    tokenName: string(),
    tokenSymbol: string(),
    tokenDecimals: number({ int: true, min: 0 }),
    from: string(),
    to: string(),
    value: string(),
    tokenId: string().nullable(),
    kind: enumOf(TRANSFER_KINDS),
    at: string()
});
export type Transfer = Infer<typeof transfer>;

/** A paged envelope. `total` is the count BEFORE paging, so a pager can be drawn. */
export const blockPage = object({
    rows: array(block),
    total: number({ int: true, min: 0 }),
    page: number({ int: true, min: 1 }),
    pages: number({ int: true, min: 1 })
});
export type BlockPage = Infer<typeof blockPage>;

export const transactionPage = object({
    rows: array(transaction),
    total: number({ int: true, min: 0 }),
    page: number({ int: true, min: 1 }),
    pages: number({ int: true, min: 1 })
});
export type TransactionPage = Infer<typeof transactionPage>;

export const transferPage = object({
    rows: array(transfer),
    total: number({ int: true, min: 0 }),
    page: number({ int: true, min: 1 }),
    pages: number({ int: true, min: 1 })
});
export type TransferPage = Infer<typeof transferPage>;

export const account = object({
    address: string(),
    /** Live from the node, not the index - a balance must never be stale. Null when the node did not answer. */
    balance: string().nullable(),
    isContract: boolean(),
    txCount: number({ int: true, min: 0 }),
    transferCount: number({ int: true, min: 0 }),
    /** Native value that ARRIVED, LEFT, and was burned as fees. The flow ledger's totals. */
    flow: object({ in: string(), out: string(), fees: string() }),
    /** Set when this address is a token the index knows. */
    token: object({ name: string(), symbol: string(), decimals: number({ int: true }) }).nullable()
});
export type Account = Infer<typeof account>;

/** One row of the rich list: an address and its LIVE native balance, in wei. */
export const topAccount = object({
    address: string(),
    balance: string(),
    /**
     * Position in the WHOLE ranking, not in the page or in a search's results.
     *
     * A rank counted from the row's position on screen would restart at 1 on every page and,
     * worse, would tell a reader searching for one address that it is the richest on the chain.
     * The rank is a property of the address, so it is decided where the ranking is.
     */
    rank: number({ int: true, min: 1 })
});
export type TopAccount = Infer<typeof topAccount>;

/** The rich list, sorted highest balance first, in the same countable envelope as every list. */
export const topAccounts = object({
    rows: array(topAccount),
    total: number({ int: true, min: 0 }),
    page: number({ int: true, min: 1 }),
    pages: number({ int: true, min: 1 })
});
export type TopAccounts = Infer<typeof topAccounts>;

// --- Contracts ------------------------------------------------------------------------------
// What a deployed contract can be asked about with standard JSON-RPC and nothing else. Names come
// from a table of published signatures (see chain/signatures.ts), so a field left EMPTY means
// "not known", never "not there" - the difference matters to someone about to call one of these.

// `library` is not a state promise: it marks a function that lives on a Solidity library and is
// reached by delegatecall, so it is named but never offered as a call. See chain/signatures.ts.
export const MUTABILITY = ['view', 'pure', 'nonpayable', 'payable', 'library', 'unknown'] as const;

export const contractFunction = object({
    selector: string(),
    /** '' when no published standard claims this selector - then the selector IS the name. */
    signature: string(),
    name: string(),
    inputs: array(string()),
    /** Each input's name, '' where no contract the table was written from agrees on one. */
    names: array(string()),
    /** What it answers with. Empty means it returns nothing - or that nobody has declared it. */
    outputs: array(string()),
    mutability: enumOf(MUTABILITY)
});
export type ContractFunction = Infer<typeof contractFunction>;

export const contractEvent = object({
    topic: string(),
    signature: string(),
    name: string(),
    inputs: array(string())
});
export type ContractEvent = Infer<typeof contractEvent>;

/** The answer a zero-argument getter gave, as text - a uint256 does not survive a double. */
export const contractRead = object({
    name: string(),
    signature: string(),
    type: string(),
    value: string()
});
export type ContractRead = Infer<typeof contractRead>;

export const PROXY_KINDS = ['eip1967', 'beacon', 'eip1822', 'eip1167'] as const;
export type ProxyKind = (typeof PROXY_KINDS)[number];

export const contractDetail = object({
    address: string(),
    isContract: boolean(),
    /** The runtime bytecode at THIS address; '0x' for an account that holds no code. */
    bytecode: string(),
    codeSize: number({ int: true, min: 0 }),
    /** What solc stamped into its metadata trailer. Not verification - see chain/contract.ts. */
    compiler: string(),
    metadataUri: string(),
    standards: array(string()),
    functions: array(contractFunction),
    events: array(contractEvent),
    reads: array(contractRead),
    proxy: object({ kind: enumOf(PROXY_KINDS), implementation: string() }).nullable(),
    /**
     * True when the functions above were read off the IMPLEMENTATION rather than this address. A
     * proxy's own code answers nothing; listing its two forwarding selectors would say the
     * contract does nothing, which is the opposite of true.
     */
    fromImplementation: boolean(),
    /** Who deployed it, and when. Null when the deployment is below `START_BLOCK`. */
    creation: object({
        txHash: string(),
        deployer: string(),
        blockNumber: number({ int: true, min: 0 }),
        at: string()
    }).nullable()
});
export type ContractDetail = Infer<typeof contractDetail>;

/**
 * One call, described by the caller: which function, and the arguments as TYPED TEXT.
 *
 * Text, not numbers: a uint256 argument does not survive a JSON number, and the field it came
 * from held a string anyway. The server turns each one into the ABI's value (chain/values.ts),
 * which is also where a malformed one is refused by name.
 */
export const contractCallInput = object({
    selector: string(),
    args: array(string())
});
export type ContractCallInput = Infer<typeof contractCallInput>;

export const contractCallResult = object({
    values: array(object({ type: string(), value: string() })),
    /** '' when the call returned. Otherwise why it did not - usually the revert reason. */
    error: string()
});
export type ContractCallResult = Infer<typeof contractCallResult>;

/** The calldata for a call the caller intends to SIGN. Encoded here, sent by their wallet. */
export const contractCalldata = object({ data: string() });
export type ContractCalldata = Infer<typeof contractCalldata>;

export const blockDetail = object({ block, transactions: array(transaction), total: number(), page: number(), pages: number() });
export type BlockDetail = Infer<typeof blockDetail>;

/**
 * One transaction, with a PAGE of the token transfers it emitted.
 *
 * Paged for the reason a block's transactions are: one call to a distributor emits a Transfer log
 * per recipient, and an airdrop's receipt carries hundreds of them. Shipping the lot turns a
 * detail page into a download and prints a list nobody can read to the end of.
 */
/**
 * A transaction's calldata, named through the signature table. `signature` is '' when the table
 * does not know the selector; `data` is the raw calldata either way.
 */
export const decodedCall = object({
    selector: string(),
    signature: string(),
    name: string(),
    args: array(object({
        /** '' where the table carries no name for it. */
        name: string(),
        type: string(),
        value: string(),
        /** A named struct, one field per row; empty for anything else. */
        fields: array(object({ name: string(), type: string(), value: string() }))
    })),
    data: string()
});
export type DecodedCall = Infer<typeof decodedCall>;

/** `call` is null for a plain transfer, a deployment, or while the node does not answer. */
export const transactionDetail = object({
    transaction,
    call: decodedCall.nullable(),
    transfers: array(transfer),
    total: number(),
    page: number(),
    pages: number()
});
export type TransactionDetail = Infer<typeof transactionDetail>;

// --- Governance ------------------------------------------------------------------------------
// This chain governs itself through its own `x/gov` module, not through a contract somebody
// deployed - and it reaches the EVM through the gov PRECOMPILE (see chain/gov.ts). So nothing here
// is indexed: every figure is a live answer from the module, held behind a few seconds of cache.
//
// Amounts are base units of a denom as decimal strings, like every other amount on this wire. The
// shares - quorum, threshold, a vote's weight - are decimal strings too ('0.334000000000000000'),
// because they are eighteen-place fixed point in the module and a double would round them.

/** The states `x/gov` puts a proposal through, in the module's own numbering. */
export const PROPOSAL_STATUSES = ['unspecified', 'deposit', 'voting', 'passed', 'rejected', 'failed'] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

/** The four ways a vote can be cast. `noWithVeto` is a no that also burns the deposit. */
export const VOTE_OPTIONS = ['unspecified', 'yes', 'abstain', 'no', 'noWithVeto'] as const;
export type VoteOption = (typeof VOTE_OPTIONS)[number];

/** An amount of one denom, in ITS base units - `anura` is the chain's own, at eighteen places. */
export const coin = object({ denom: string(), amount: string() });
export type Coin = Infer<typeof coin>;

export const tally = object({ yes: string(), abstain: string(), no: string(), noWithVeto: string() });
export type Tally = Infer<typeof tally>;

/** One message a proposal would run: its type url, and the message itself as json. */
export const govMessage = object({ type: string(), body: string() });
export type GovMessage = Infer<typeof govMessage>;

export const proposal = object({
    id: string(),
    title: string(),
    summary: string(),
    status: enumOf(PROPOSAL_STATUSES),
    /**
     * The proposer, in both spellings the chain gives one account.
     *
     * `proposer` is what the module wrote (`nura1…`) and is what a reader recognises; `proposerHex`
     * is the same twenty bytes as the EVM knows them, which is what every other page here is keyed
     * on. Null where the address did not decode - and then the page prints the bech32 and no link.
     */
    proposer: string(),
    proposerHex: string().nullable(),
    /** What the proposal RUNS if it passes. */
    messages: array(govMessage),
    /** Whatever the proposer attached - an ipfs uri by convention, and often nothing. */
    metadata: string(),
    submitTime: string(),
    depositEndTime: string(),
    votingStartTime: string(),
    votingEndTime: string(),
    totalDeposit: array(coin),
    /** Live while voting is open; the module's own final count once it has closed. */
    tally
});
export type Proposal = Infer<typeof proposal>;

export const proposalPage = object({
    rows: array(proposal),
    total: number({ int: true, min: 0 }),
    page: number({ int: true, min: 1 }),
    pages: number({ int: true, min: 1 })
});
export type ProposalPage = Infer<typeof proposalPage>;

export const vote = object({
    voter: string(),
    voterHex: string().nullable(),
    option: enumOf(VOTE_OPTIONS),
    /** '1.000000000000000000' for a plain vote; a weighted one splits across several options. */
    weight: string(),
    metadata: string()
});
export type Vote = Infer<typeof vote>;

/** One account's stake behind a proposal while it is still collecting its deposit. */
export const govDeposit = object({
    depositor: string(),
    depositorHex: string().nullable(),
    amount: array(coin)
});
export type GovDeposit = Infer<typeof govDeposit>;

/** The module's parameters - what a proposal needs to pass, and what it costs to make one. */
export const govParams = object({
    quorum: string(),
    threshold: string(),
    vetoThreshold: string(),
    /** Seconds a vote stays open. */
    votingPeriod: number({ int: true, min: 0 }),
    /** Seconds a proposal has to reach its minimum deposit before it is dropped. */
    maxDepositPeriod: number({ int: true, min: 0 }),
    minDeposit: array(coin)
});
export type GovParams = Infer<typeof govParams>;

/**
 * What the node says about itself, from CometBFT.
 *
 * The provenance of everything else on the page: governance is read live from this node, and one
 * that is still catching up is answering from an older state than the chain's.
 */
export const govNode = object({
    chainId: string(),
    height: number({ int: true, min: 0 }),
    catchingUp: boolean()
});
export type GovNode = Infer<typeof govNode>;

/**
 * The selectors the governance controls encode against.
 *
 * Sent rather than written into the client for the reason the contract page's are: a selector is
 * the hash of a signature, and the table that hashes them lives on this side.
 */
export const govCalls = object({
    vote: string(),
    voteWeighted: string(),
    submitProposal: string(),
    deposit: string(),
    cancelProposal: string()
});
export type GovCalls = Infer<typeof govCalls>;

export const proposalDetail = object({
    proposal,
    params: govParams,
    /** The staked supply a quorum is measured against. Null where the node would not say. */
    bondedTokens: string().nullable(),
    /** Whether a wallet can act on this chain's governance at all - see the overview. */
    writable: boolean(),
    /** The address every governance transaction is sent to. */
    precompile: string(),
    calls: govCalls,
    deposits: array(govDeposit),
    votes: array(vote),
    total: number({ int: true, min: 0 }),
    page: number({ int: true, min: 1 }),
    pages: number({ int: true, min: 1 })
});
export type ProposalDetail = Infer<typeof proposalDetail>;

/**
 * Whether this chain exposes governance at all, and how its proposals have gone.
 *
 * `enabled` is false where the gov precompile is not among the chain's active ones: the module is
 * still governing, the EVM simply cannot see it, and saying so is more use to a reader than an
 * empty list that looks like a chain nobody proposes anything on.
 */
export const governanceOverview = object({
    /** Whether the module answered at all - the chain's own api, read from the node beside us. */
    enabled: boolean(),
    /**
     * Whether a vote can be CAST from here.
     *
     * Reading governance needs only the node's api; writing needs the gov precompile, which is a
     * chain setting. The two are separate facts and the page states them separately: a reader can
     * follow a proposal either way, and is told plainly when they cannot act on it.
     */
    writable: boolean(),
    precompile: string(),
    /** Carried here as well as on a proposal: a NEW one is made from this page, not from that. */
    calls: govCalls,
    params: govParams.nullable(),
    node: govNode.nullable(),
    bondedTokens: string().nullable(),
    denom: string(),
    total: number({ int: true, min: 0 }),
    open: number({ int: true, min: 0 }),
    passed: number({ int: true, min: 0 }),
    failed: number({ int: true, min: 0 })
});
export type GovernanceOverview = Infer<typeof governanceOverview>;

/** What a list of proposals can be narrowed to: still running, carried, or not carried. */
export const PROPOSAL_FILTER = ['all', 'open', 'passed', 'failed'] as const;
export type ProposalFilter = (typeof PROPOSAL_FILTER)[number];

// --- Staking ---------------------------------------------------------------------------------
// The other half of what this chain does outside the EVM. `x/staking` decides who produces blocks
// and `x/distribution` decides what they are paid, and - exactly like governance above - neither
// is indexed: every figure is a live answer from the module, held behind a few seconds of cache.
//
// Amounts are base units as decimal strings. Commission and every other rate is eighteen-place
// fixed point as a string ('0.050000000000000000'), for the reason a quorum is: the module's
// arithmetic is exact, and a double would round it.

/** Where a validator stands in the set, in the module's own numbering. */
export const BOND_STATUSES = ['unspecified', 'unbonded', 'unbonding', 'bonded'] as const;
export type BondStatus = (typeof BOND_STATUSES)[number];

export const validator = object({
    /** `nuravaloper1…` - the module's key for a validator, and what a delegation names. */
    operatorAddress: string(),
    /**
     * The operator's ACCOUNT, as the EVM knows it.
     *
     * The same twenty bytes wearing a different prefix, which is what lets a validator row link
     * to the address page the rest of this explorer is keyed on. Null where it did not decode -
     * and then the row is drawn without a link rather than with a wrong one.
     */
    accountHex: string().nullable(),
    moniker: string(),
    identity: string(),
    website: string(),
    details: string(),
    /** Jailed for misbehaving: still in the set, earning nothing, and not producing blocks. */
    jailed: boolean(),
    status: enumOf(BOND_STATUSES),
    /** Everything delegated to this validator, in base units - its weight in the set. */
    tokens: string(),
    delegatorShares: string(),
    /** The cut it takes of its delegators' rewards. */
    commissionRate: string(),
    commissionMaxRate: string(),
    commissionMaxChangeRate: string(),
    minSelfDelegation: string(),
    /** When it finishes leaving the set; '' unless it is on its way out. */
    unbondingTime: string()
});
export type Validator = Infer<typeof validator>;

export const validatorPage = object({
    rows: array(validator),
    total: number({ int: true, min: 0 }),
    page: number({ int: true, min: 1 }),
    pages: number({ int: true, min: 1 })
});
export type ValidatorPage = Infer<typeof validatorPage>;

/** The module's own settings - what staking COSTS a reader in time and in risk. */
export const stakingParams = object({
    /** Seconds an unstake is locked for. The single most important number on the page. */
    unbondingTime: number({ int: true, min: 0 }),
    maxValidators: number({ int: true, min: 0 }),
    /** How many withdrawals one delegator may have in flight with one validator at once. */
    maxEntries: number({ int: true, min: 0 }),
    bondDenom: string()
});
export type StakingParams = Infer<typeof stakingParams>;

/** What is staked and what is not - the denominator every voting power is measured against. */
export const stakingPool = object({ bondedTokens: string(), notBondedTokens: string() });
export type StakingPool = Infer<typeof stakingPool>;

/** One delegation of the reader's. `shares` is the validator's unit; `balance` is what it is worth. */
export const delegation = object({ validatorAddress: string(), shares: string(), balance: coin });
export type Delegation = Infer<typeof delegation>;

/**
 * One withdrawal in flight.
 *
 * Per ENTRY rather than per validator: each unstake runs its own clock, so a reader who withdrew
 * twice from the same validator is waiting on two dates. `creationHeight` is what identifies an
 * entry to `cancelUnbondingDelegation` - it is the only thing that tells two of them apart.
 */
export const unbondingEntry = object({
    validatorAddress: string(),
    creationHeight: string(),
    completionTime: string(),
    balance: string()
});
export type UnbondingEntry = Infer<typeof unbondingEntry>;

/** What one validator currently owes the reader. Truncated to whole base units, as the module pays. */
export const reward = object({ validatorAddress: string(), amount: array(coin) });
export type Reward = Infer<typeof reward>;

/**
 * One reader's whole position.
 *
 * `address` is the bech32 spelling the module was actually asked under - shown on the page
 * because it is the name the chain knows the reader by, and not one their wallet ever displays.
 */
export const delegatorStake = object({
    address: string(),
    delegations: array(delegation),
    unbonding: array(unbondingEntry),
    rewards: array(reward),
    totalRewards: array(coin)
});
export type DelegatorStake = Infer<typeof delegatorStake>;

/**
 * The selectors the staking controls encode against.
 *
 * Sent rather than written into the client, for the reason the governance ones are: a selector is
 * the hash of a signature, and the table that hashes them lives on the server.
 */
export const stakingCalls = object({
    delegate: string(),
    undelegate: string(),
    redelegate: string(),
    cancelUnbonding: string(),
    withdrawRewards: string(),
    claimRewards: string()
});
export type StakingCalls = Infer<typeof stakingCalls>;

/**
 * Whether this chain exposes staking, and the shape of its validator set.
 *
 * `enabled` and `writable` are the same two separate facts governance states: the first says the
 * module's api answered, the second says the staking precompile is mounted. A chain that has one
 * without the other is the normal case, and a reader can then follow the set without being
 * offered a button that cannot send.
 */
export const stakingOverview = object({
    enabled: boolean(),
    writable: boolean(),
    /** Where a delegation is sent, and where a reward is claimed from. Two modules, two addresses. */
    stakingPrecompile: string(),
    distributionPrecompile: string(),
    calls: stakingCalls,
    params: stakingParams.nullable(),
    pool: stakingPool.nullable(),
    node: govNode.nullable(),
    /** The chain's bech32 account prefix, eg 'nura'. '' where it could not be established. */
    prefix: string(),
    /** In the active set - bonded and not jailed. */
    active: number({ int: true, min: 0 }),
    total: number({ int: true, min: 0 })
});
export type StakingOverview = Infer<typeof stakingOverview>;

/** What a validator list can be narrowed to. `inactive` is everything not producing blocks. */
export const VALIDATOR_FILTER = ['all', 'active', 'inactive'] as const;
export type ValidatorFilter = (typeof VALIDATOR_FILTER)[number];

export const SEARCH_KINDS = ['block', 'transaction', 'address', 'none'] as const;

/** What a search term turned out to be, and where to send the reader. Resolved against the index. */
export const searchResult = object({
    kind: enumOf(SEARCH_KINDS),
    path: string().nullable()
});
export type SearchResult = Infer<typeof searchResult>;

/**
 * Paging, bounded at BOTH ends.
 *
 * `page` needs a maximum for the same reason `limit` does, and it is less obvious: the handler
 * multiplies it out into an offset, and a page of 1e21 - which arrives as an ordinary-looking
 * query string and passes an integer check, because it IS integral as a double - produced an
 * offset past Number.MAX_SAFE_INTEGER. The database refuses to bind one of those, so the request
 * died as a 500 instead of the 422 every other malformed page gets.
 *
 * A trillion pages at the largest permitted size is an offset of 1e14: still a safe integer with
 * two orders of magnitude to spare, and far beyond any row count this index will ever hold. The
 * cap refuses the absurd without ever refusing a page somebody could really be on.
 */
const pageShape = {
    page: number({ int: true, min: 1, max: 1_000_000_000_000, coerce: true }).optional(),
    limit: number({ int: true, min: 1, max: 100, coerce: true }).optional()
};

export const pageQuery = object(pageShape);

/** A page of transactions, optionally narrowed to one outcome. Spread, because there is no
    `.extend` on a schema and re-typing the bounds above is how the two drift apart. */
export const transactionListQuery = object({ ...pageShape, status: enumOf(TX_STATUS_FILTER).optional() });

/** A page of blocks, optionally narrowed to the ones that carried something. */
export const blockListQuery = object({ ...pageShape, content: enumOf(BLOCK_FILTER).optional() });

/**
 * Which way a movement went, from the point of view of the address whose page it is.
 *
 * The address page's whole thesis is that direction is the layout, so it is also the narrowing
 * that page offers: "what did this address receive" is a different question from "what did it
 * spend", and reading one out of a ledger holding both is work the reader should not have to do.
 */
export const ADDRESS_DIRECTION = ['all', 'in', 'out'] as const;
export type AddressDirection = (typeof ADDRESS_DIRECTION)[number];

/** A page of one address's transactions, optionally narrowed to one direction. */
export const addressListQuery = object({ ...pageShape, direction: enumOf(ADDRESS_DIRECTION).optional() });

/**
 * A page of the rich list, optionally narrowed to the addresses containing `q`.
 *
 * A substring rather than an exact address: the ranking is the one list in the explorer a reader
 * scans rather than looks something up in, and the global search already answers "take me to
 * this exact address".
 */
export const accountListQuery = object({ ...pageShape, q: string().optional() });

export const searchQuery = object({ q: string() });

/** A page of proposals, optionally narrowed to one group of states. */
export const proposalListQuery = object({ ...pageShape, status: enumOf(PROPOSAL_FILTER).optional() });

/** A page of validators, optionally narrowed to the ones actually producing blocks. */
export const validatorListQuery = object({ ...pageShape, status: enumOf(VALIDATOR_FILTER).optional() });

/**
 * One account's staking position, asked for by its EVM address.
 *
 * Hex, because that is the only spelling a browser wallet ever hands over - the server is what
 * turns it into the bech32 one the module is keyed on, using the prefix it read from the chain.
 * Doing that conversion here rather than in the browser keeps the chain's account prefix a fact
 * the server establishes rather than a constant the client bundle would have to be rebuilt for.
 */
export const delegatorQuery = object({ address: string() });

// --- Charts and statistics --------------------------------------------------------------------
// Everything below is DERIVED from the index and from nothing else. There is no price feed, no
// mempool subscription, no verification service and no peer crawler behind this explorer, so
// there is deliberately no market cap, no pending-transaction count, no "contracts verified" and
// no node count here. A chart of a number nobody measured is worse than no chart.

/**
 * What a series is counted in. The client formats by this and never by the key, so a new series
 * measured in something already listed needs no formatting code at all.
 *
 * `native` is wei of the chain currency; `gwei` is a wei figure the UI scales; both stay strings.
 */
export const CHART_UNITS = ['count', 'seconds', 'bytes', 'gas', 'gwei', 'percent', 'native'] as const;
export type ChartUnit = (typeof CHART_UNITS)[number];

/** Every series the page can draw, in the order it draws them. */
export const CHART_SERIES = [
    'transactions', 'blocks', 'activeAddresses', 'newAddresses', 'blockTime', 'blockSize',
    'gasPrice', 'gasUsed', 'utilization', 'fees', 'averageFee', 'transfers', 'contracts'
] as const;
export type ChartSeriesKey = (typeof CHART_SERIES)[number];

/**
 * One point of one series.
 *
 * `value` is a decimal STRING for every unit, not only for the two measured in wei. A shape that
 * is a number for eleven series and a string for the other two is the shape somebody eventually
 * formats with the wrong function - and the one they get wrong is the fee.
 */
export const chartPoint = object({ at: string(), value: string() });
export type ChartPoint = Infer<typeof chartPoint>;

export const chartSeries = object({
    key: enumOf(CHART_SERIES),
    unit: enumOf(CHART_UNITS),
    /**
     * One per UTC day, oldest first, over the part of the window the index has reached. A day the
     * chain was silent is a zero; a day the index has not seen is absent, so the axis a chart draws
     * is the window asked for and not merely the days that had something in them.
     */
    points: array(chartPoint)
});
export type ChartSeries = Infer<typeof chartSeries>;

/**
 * One headline figure: what it reads now, and how it moved.
 *
 * `change` is a RATIO against the window before it (0.058 is +5.8%), and null when there was no
 * window to compare against. Null and zero are different facts: one is "we cannot say", the other
 * is "it did not move", and a tile that prints 0% for both is lying about half of them.
 */
export const statFigure = object({ value: string(), change: number().nullable() });
export type StatFigure = Infer<typeof statFigure>;

export const chartsSummary = object({
    /** How many days of series were asked for and returned. */
    days: number({ int: true, min: 1 }),
    /** Cumulative, as of now. `change` is what the last 24 hours added, as a share of the total. */
    total: object({
        blocks: statFigure,
        transactions: statFigure,
        transfers: statFigure,
        addresses: statFigure,
        tokens: statFigure,
        contracts: statFigure
    }),
    /** The last 24 hours, each against the 24 before them. */
    day: object({
        blocks: statFigure,
        transactions: statFigure,
        transfers: statFigure,
        activeAddresses: statFigure,
        newAddresses: statFigure,
        contracts: statFigure,
        fees: statFigure,
        averageFee: statFigure,
        gasUsed: statFigure,
        utilization: statFigure,
        blockTime: statFigure
    }),
    series: array(chartSeries)
});
export type ChartsSummary = Infer<typeof chartsSummary>;

/**
 * How far back the series run.
 *
 * Capped at ninety days rather than left open: the fee series is summed row by row in BigInt (see
 * IndexStore.#feesBy), so the window is the one thing deciding how much work a request is.
 */
export const chartsQuery = object({
    days: number({ int: true, min: 1, max: 90, coerce: true }).optional()
});
