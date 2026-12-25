// The source dictionary. Every string a reader can see is declared here once, and `Dictionary`
// is built from its KEYS - a locale that omits one or invents one fails the typecheck rather than
// falling back silently at runtime.
//
// Keys are grouped by where the string appears, because that is how they are searched for when a
// screen is being changed. Placeholders are `{name}`, filled by the framework's own translator;
// a message that inflects declares its CLDR forms instead of a string, and `count` selects one.
//
// What is NOT here, deliberately: token symbols, addresses and hashes. Those are identifiers, and
// translating them would make the explorer disagree with the chain it is reading. The product name
// IS here - it is ours rather than the chain's, and a Latin wordmark stranded in the middle of a
// right-to-left page reads as an untranslated page.
//
// Chain names are neither: they are configuration, so they are localized by `chainName` in
// ../stores/locale.store.ts, a lookup that leaves an unrecognised name exactly as configured.
import type { Message } from 'azerothjs';

export const en = {
    // --- Brand --------------------------------------------------------------------------------
    // Three slots for the same reason the hero has four: the accented word does not sit in the
    // same position in every language. English accents the SECOND word, so `lead` carries the
    // proper noun and `trail` is empty; a language that leads with the accent fills them the
    // other way round. `brand.name` is the flat form, for the places that take text not markup.
    'brand.name': 'Nura Explorer',
    'brand.lead': 'Nura',
    'brand.accent': 'Explorer',
    'brand.trail': '',

    // --- Chrome -------------------------------------------------------------------------------
    'nav.sections': 'Sections',
    'nav.home': 'Home',
    'nav.blocks': 'Blocks',
    'nav.transactions': 'Transactions',
    'nav.accounts': 'Accounts',
    'nav.charts': 'Charts',
    'nav.governance': 'Governance',
    'nav.staking': 'Staking',
    'nav.overview': 'Overview',
    'nav.menu': 'Menu',
    'nav.open': 'Open navigation',
    'nav.close': 'Close navigation',
    'nav.elsewhere': 'Elsewhere',

    'theme.label': 'Theme',
    'theme.dark': 'Dark',
    'theme.light': 'Light',

    'language.label': 'Language',

    // --- Search -------------------------------------------------------------------------------
    'search.label': 'Search by address, transaction hash, or block number',
    'search.placeholder': 'Address, transaction hash, or block number',
    'search.placeholder.compact': 'Search',
    'search.go': 'Go',
    'search.missing': 'Nothing indexed under that value. Check it, or wait if the block is very recent.',
    'search.failed': 'Search failed - the explorer could not reach its index.',

    // --- Home ---------------------------------------------------------------------------------
    // Split around the accent word: the middle segment is the one drawn in the accent colour, so
    // the sentence is three parts rather than one string with markup baked into it.
    // Four slots, rendered as `lead accent through chain trail`. The trailing slot exists for
    // verb-final languages: English leaves it empty, Persian puts its verb there, and neither has
    // to reorder the markup around the accent span.
    'home.hero.lead': 'Follow the',
    'home.hero.accent': 'light',
    'home.hero.through': 'through',
    'home.hero.fallback': 'the chain',
    'home.hero.trail': '',
    'home.tagline': 'Every block, transaction and transfer, indexed so you can see exactly where value moved.',
    'home.behind': 'Indexing - {count} blocks behind the node.',
    'home.stat.height': 'Height',
    'home.stat.transactions': 'Transactions',
    'home.stat.blockTime': 'Block time',
    'home.stat.baseFee': 'Base fee',
    'home.latestBlocks': 'Latest blocks',
    'home.latestTransactions': 'Latest transactions',
    'home.all': 'All',
    'home.empty.blocks': 'Waiting for the first block',
    'home.empty.transactions': 'No transactions yet',

    // --- Blocks list --------------------------------------------------------------------------
    'blocks.title': 'Blocks',
    'blocks.empty.title': 'No blocks indexed yet',
    'blocks.empty.hint': 'Blocks appear here as the indexer reads them from the chain.',
    'blocks.empty.filtered.title': 'No blocks carried anything',
    'blocks.empty.filtered.hint': 'Every block in the index is empty. Clear the filter to see them.',
    'blocks.total': '{count} blocks indexed.',
    'blocks.total.filtered': 'Blocks with transactions: {count}.',
    'blocks.gasTooltip': '{used} of {limit} gas used',

    // --- Transactions list --------------------------------------------------------------------
    'txs.title': 'Transactions',
    'txs.empty.title': 'No transactions indexed yet',
    'txs.empty.hint': 'Every transaction the chain mines lands here.',
    'txs.empty.filtered.title': 'No transactions match',
    'txs.empty.filtered.hint': 'Nothing in the index carries this status. Clear the filter to see the rest.',
    'txs.total': '{count} transactions indexed.',
    'txs.total.filtered': 'Matching transactions: {count}.',

    // --- Block detail -------------------------------------------------------------------------
    'block.title': 'Block #{number}',
    'block.missing.title': 'Block not in the index',
    'block.missing.hint': 'It may be newer than the indexer has reached, or beyond the start block.',
    'block.previous': 'Previous block',
    'block.next': 'Next block',
    'block.hash': 'Hash',
    'block.parent': 'Parent',
    'block.validator': 'Validator',
    'block.size': 'Size',
    'block.gasUsed': 'Gas used',
    'block.gasOf': 'of {limit}',
    'block.baseFee': 'Base fee',
    'block.transactions': '{count} transactions',
    'block.empty.title': 'This block is empty',
    'block.empty.hint': 'No transactions were included in it.',

    // --- Transaction detail -------------------------------------------------------------------
    'tx.title': 'Transaction',
    'tx.missing.title': 'Transaction not in the index',
    'tx.missing.hint': 'It may still be pending, or newer than the indexer has reached.',
    'tx.reverted.notice': 'This transaction reverted. No value moved, but the sender still paid the gas below.',
    'tx.hash': 'Hash',
    'tx.block': 'Block',
    'tx.position': 'position {index}',
    'tx.from': 'From',
    'tx.to': 'To',
    'tx.value': 'Value',
    'tx.fee': 'Fee',
    'tx.feeDetail': '{gas} gas at {price}',
    'tx.nonce': 'Nonce',
    'tx.calldata': 'calldata {size}',
    'tx.input': 'Input data',
    'tx.input.raw': 'Raw calldata',
    'tx.created': 'created',
    'tx.transfers': '{count} token transfers',
    'tx.token': 'token',

    // --- Address ------------------------------------------------------------------------------
    'address.title': 'Address {short}',
    'address.kind.address': 'Address',
    'address.kind.contract': 'Contract',
    'address.kind.token': 'Token',
    'address.activity': 'Activity',
    'address.balance': 'Balance',
    'address.balance.unknown': 'unknown',
    'address.received': 'Received',
    'address.sent': 'Sent',
    'address.fees': 'Fees paid',
    'address.tab.transactions': 'Transactions',
    'address.tab.transfers': 'Token transfers',
    'address.tab.contract': 'Contract',
    'address.transfers.empty.title': 'No token transfers',
    'address.transfers.empty.hint': 'ERC-20, 721 and 1155 movements for this address appear here.',
    'address.transfers.token': 'Token',

    // --- Accounts (rich list) -----------------------------------------------------------------
    'accounts.title': 'Top accounts',
    'accounts.hint': 'Ranked by native balance, read live from the node for every address the explorer has seen.',
    'accounts.empty.title': 'No accounts indexed yet',
    'accounts.empty.hint': 'Accounts appear here once the chain has seen its first transaction.',
    'accounts.search.label': 'Search the ranking by address',
    'accounts.search.placeholder': 'Address',
    'accounts.search.empty.title': 'No account matches',
    'accounts.search.empty.hint': 'No ranked address contains that. Only addresses the explorer has seen holding a balance appear here.',
    'accounts.total': '{count} accounts ranked.',
    'accounts.total.filtered': 'Matching accounts: {count}.',

    // --- Contract -----------------------------------------------------------------------------
    'contract.compiler': 'Compiler',
    'contract.size': 'Code size',
    'contract.deployer': 'Deployed by',
    'contract.deployedAt': 'Deployed in',
    'contract.metadata': 'Source metadata',
    'contract.standards': 'Interfaces',
    'contract.proxy': 'Proxy',
    'contract.viaImplementation': 'These are the functions of the implementation this address forwards to, not of its own code.',
    'contract.reads': 'Current values',
    'contract.functions': 'Functions',
    'contract.functions.named': '{named} of {total} named',
    'contract.functions.empty.title': 'No entry points found',
    'contract.functions.empty.hint': 'Nothing in this bytecode is compared against a function selector. It may be a proxy, a clone, or hand-written assembly.',
    'contract.events': 'Events',
    'contract.bytecode': 'Bytecode',
    'contract.bytecode.show': 'Show',
    'contract.bytecode.hide': 'Hide',
    'contract.unnamed': 'unnamed function',
    /** Whether a call can CHANGE anything - the one thing to know before making one. */
    'contract.mutability.view': 'read',
    'contract.mutability.pure': 'pure',
    'contract.mutability.nonpayable': 'write',
    'contract.mutability.payable': 'payable',
    'contract.mutability.library': 'library',
    'contract.mutability.unknown': 'unknown',

    // The two halves of calling one. Worded so the difference between them is unmissable: the
    // first costs nothing and changes nothing, the second spends the reader's own money.
    'contract.read': 'Read',
    'contract.read.hint': 'Answered by this explorer. No wallet, no fee.',
    'contract.write': 'Write',
    'contract.write.hint': 'These send a transaction from your own wallet, on this network. Your wallet asks before anything is signed, and you pay the gas.',
    'contract.unnamedGroup': 'Unnamed selectors',
    'contract.libraryGroup': 'Library functions',
    'contract.library.hint': 'Run by delegatecall from the contract that linked them, so they cannot be called here.',
    'contract.call.query': 'Query',
    'contract.call.write': 'Write',
    'contract.call.value': 'Value to send ({symbol})',
    'contract.call.badAmount': 'That is not an amount this chain can send.',
    'contract.call.sent': 'Transaction sent',
    'contract.call.noReturn': 'The call returned nothing.',

    // --- Flow ledger --------------------------------------------------------------------------
    'flow.title': 'Flow',
    'flow.in': 'in',
    'flow.out': 'out',
    'flow.empty': 'No transactions here yet. When this address sends or receives, the movement appears here.',
    'flow.empty.filtered': 'Nothing moved this way. Clear the filter to see the rest of the ledger.',
    'flow.legend': 'Bars are relative to the largest movement shown. Amounts in {symbol}.',
    'flow.call': 'call',
    'flow.contractCreated': 'contract created',

    // --- Cadence ------------------------------------------------------------------------------
    'cadence.title': 'Cadence',
    'cadence.caption': 'last {count} blocks - height is gas used',
    'cadence.chart': 'Gas used across the last {count} blocks',
    'cadence.bar': 'Block {number}, {count} transactions',
    'cadence.now': 'now',

    // --- Price --------------------------------------------------------------------------------
    'price.source': 'Price via {host}, {ago}',

    // --- Shared chain wording -----------------------------------------------------------------
    'chain.contractCreation': 'contract creation',
    'chain.to': 'to {address}',
    'chain.txCount': '{count} tx',
    'chain.gasShare': '{percent}% gas',
    'chain.notAvailable': 'n/a',
    'chain.status.success': 'success',
    'chain.status.reverted': 'reverted',
    'chain.status.unknown': 'unknown',

    // --- Copy / wallet ------------------------------------------------------------------------
    'copy.action': 'Copy {value}',
    'copy.done': 'Copied to clipboard',
    'copy.blocked': 'Your browser blocked clipboard access',

    'wallet.add': 'Add {chain}',
    'wallet.get': 'Get it',
    'wallet.detected': 'Detected',
    'wallet.connected': 'Connected',
    'wallet.added': '{chain} added to your wallet',
    'wallet.dismissed': 'Request dismissed',
    'wallet.refused': 'Your wallet refused to add the network',
    'wallet.mismatch': 'Your wallet already has this network saved under a different currency symbol. Remove it there, then try again.',
    'wallet.connect': 'Connect wallet',
    'wallet.switch': 'Switch to {chain}',
    'wallet.switchFailed': 'Your wallet did not switch to {chain}. Add the network first, then try again.',

    // --- Charts -------------------------------------------------------------------------------
    // One name per METRIC, shared by the tile and the chart under it - two strings for the same
    // measure is how a page ends up calling it two different things on the same screen.
    'charts.title': 'Charts and statistics',
    'charts.hint': 'Everything below is counted from this explorer’s own index of the chain, and refreshed as the indexer reads it.',
    'charts.range': 'Range',
    'charts.range.days': 'Last {count} days',
    'charts.section.totals': 'Totals',
    'charts.section.day': 'Last 24 hours',
    'charts.section.blockchain': 'Blockchain data',
    'charts.section.network': 'Network data',
    'charts.section.contracts': 'Tokens and contracts',
    'charts.change.total': 'Added in the last 24 hours',
    'charts.change.day': 'Against the 24 hours before',
    'charts.chart.latest': 'Latest',
    'charts.chart.peak': 'Peak',
    'charts.chart.empty': 'No days indexed in this range yet.',
    'charts.chart.summary': '{title} over {count} days. Peak {peak}, latest {latest}.',
    'charts.footnote': 'Every figure here is counted from this explorer’s own index. It has no price feed, no mempool subscription and no verification service, so there is no market chart, no pending-transaction count and no verified-contract figure - a chart of a number nobody measured would be worse than none.',
    'charts.metric.blocks': 'Blocks',
    'charts.metric.transactions': 'Transactions',
    'charts.metric.transfers': 'Token transfers',
    'charts.metric.addresses': 'Addresses',
    'charts.metric.activeAddresses': 'Active addresses',
    'charts.metric.newAddresses': 'New addresses',
    'charts.metric.tokens': 'Tokens',
    'charts.metric.contracts': 'Contracts deployed',
    'charts.metric.fees': 'Transaction fees',
    'charts.metric.averageFee': 'Average transaction fee',
    'charts.metric.gasUsed': 'Gas used',
    'charts.metric.gasPrice': 'Average gas price',
    'charts.metric.utilization': 'Network utilization',
    'charts.metric.blockTime': 'Average block time',
    'charts.metric.blockSize': 'Average block size',

    // --- Filters ------------------------------------------------------------------------------
    // `filter.all` is shared by every filter on every page: it means "no narrowing", which is the
    // same thought whatever is being narrowed. It stays gender-free in the Romance languages for
    // exactly that reason - one string cannot agree with blocks and transactions at once.
    'filter.all': 'All',
    'filter.status': 'Status',
    'filter.status.success': 'Succeeded',
    'filter.status.reverted': 'Reverted',
    'filter.content': 'Block contents',
    'filter.content.filled': 'With transactions',
    'filter.direction': 'Direction',
    'filter.direction.in': 'Received',
    'filter.direction.out': 'Sent',
    // --- Pagination ---------------------------------------------------------------------------
    'pagination.label': 'Pagination',
    'pagination.first': 'First page',
    'pagination.newer': 'Newer',
    'pagination.older': 'Older',
    'pagination.last': 'Last page',
    'pagination.page': 'Page {number}',

    // --- Advertising --------------------------------------------------------------------------
    // The disclosure on an ad slot, in each language's own standard word for one. The point is
    // that a reader recognises it at a glance, not that ten languages say the same syllable.
    'ad.label': 'Sponsored',

    // --- Toasts -------------------------------------------------------------------------------
    'toast.dismiss': 'Dismiss',

    // --- Error and not-found ------------------------------------------------------------------
    'error.title': 'This page stopped working',
    'error.hint': 'Something failed while rendering. The chain and the index are unaffected - retrying usually clears it.',
    'error.retry': 'Try again',
    'error.home': 'Back to the overview',

    'notFound.title': 'Not found',
    'notFound.heading': 'Nothing at this address',
    'notFound.hint': 'This page does not exist. If you were following a block, transaction or account, check the value below - or try again shortly, if the indexer has not reached it yet.',

    // --- Footer -------------------------------------------------------------------------------
    'footer.tagline': 'An open block explorer. Every block, transaction and transfer is indexed locally, so you can follow value across the chain.',
    'footer.explore': 'Explore',
    /** The group name only; GitHub, Discord, Telegram and X are proper nouns and stay as they are. */
    'footer.community': 'Community',
    'footer.note': 'Reads come from a local index of the chain. Balances are read live from the node.',
    'footer.builtWith': 'Built with',
    'footer.version': 'Version',

    // --- Time and units -----------------------------------------------------------------------
    'time.justNow': 'just now',
    'time.second': { one: '{n} second ago', other: '{n} seconds ago' },
    'time.minute': { one: '{n} minute ago', other: '{n} minutes ago' },
    'time.hour': { one: '{n} hour ago', other: '{n} hours ago' },
    'time.day': { one: '{n} day ago', other: '{n} days ago' },
    // A LENGTH of time, not a moment in one: a chain's voting period is "2 days", never
    // "2 days ago", so these cannot share the keys above. Six units rather than the four
    // `elapsed` needs, because the same parameter is two weeks on one network and five
    // minutes on a devnet, and `{count} days` states the second as "0.0".
    'duration.second': { one: '{n} second', other: '{n} seconds' },
    'duration.minute': { one: '{n} minute', other: '{n} minutes' },
    'duration.hour': { one: '{n} hour', other: '{n} hours' },
    'duration.day': { one: '{n} day', other: '{n} days' },
    'duration.week': { one: '{n} week', other: '{n} weeks' },
    'duration.month': { one: '{n} month', other: '{n} months' },
    'unit.bytes': '{count} B',
    'unit.kilobytes': '{count} KB',
    'unit.gwei': '{amount} gwei',
    'unit.seconds': '{count}s',
    'unit.percent': '{count}%',

    // --- Governance ---------------------------------------------------------------------------
    'governance.title': 'Governance',
    'governance.hint': 'What this chain is deciding about itself, read from its own governance module.',
    'governance.module': 'The module',
    'governance.quorum': 'Quorum',
    'governance.threshold': 'Threshold',
    'governance.veto': 'Veto',
    'governance.minDeposit': 'Minimum deposit',
    'governance.votingPeriod': 'Voting period',
    'governance.share': '{percent}%',
    'governance.filter': 'Outcome',
    'governance.filter.open': 'Open',
    'governance.filter.passed': 'Passed',
    'governance.filter.failed': 'Not passed',
    'governance.state.unspecified': 'Unknown',
    'governance.state.deposit': 'Deposit',
    'governance.state.voting': 'Voting',
    'governance.state.passed': 'Passed',
    'governance.state.rejected': 'Rejected',
    'governance.state.failed': 'Failed',
    'governance.option.unspecified': 'Unspecified',
    'governance.option.yes': 'Yes',
    'governance.option.abstain': 'Abstain',
    'governance.option.no': 'No',
    'governance.option.noWithVeto': 'No with veto',
    'governance.untitled': 'Untitled proposal',
    'governance.proposedBy': 'Proposed by',
    'governance.total': '{count} proposals.',
    'governance.deposit.ends': 'Deposit closes {date}',
    'governance.voting.ends': 'Voting closes {date}',
    'governance.voting.ended': 'Voting closed {date}',
    'governance.empty.chain.title': 'Governance is not reachable from the EVM',
    'governance.empty.chain.hint': 'This chain governs itself through its own module, but its gov precompile is not among the active ones - so a wallet cannot read or vote on it from here yet.',
    'governance.empty.title': 'No proposals yet',
    'governance.empty.hint': 'A proposal appears here as soon as it is submitted to the module.',
    'governance.empty.filtered.title': 'No proposal matches',
    'governance.empty.filtered.hint': 'Nothing in the record fits that narrowing.',
    'governance.proposal.title': 'Proposal',
    'governance.proposal.missing.title': 'No such proposal',
    'governance.proposal.missing.hint': 'The module holds no proposal under that number.',
    'governance.tally': 'The vote',
    'governance.turnout': 'Turnout',
    'governance.deposits': 'Deposits',
    'governance.node': 'Read from {chain} at block {height}.',
    'governance.node.catchingUp': 'This node is still catching up, so these figures may be behind the chain.',
    'governance.readonly': 'Voting from here needs the gov precompile, which this chain has not enabled - so this page can follow a proposal but not act on one.',
    'governance.majority': 'Majority',
    'governance.against.threshold': '{share}% of {needed}% needed',
    'governance.quorum.note': 'Turnout needs the staked supply, which this node did not report.',
    'governance.summary': 'Summary',
    'governance.submitTime': 'Submitted',
    'governance.depositEnd': 'Deposit closes',
    'governance.votingStart': 'Voting opens',
    'governance.votingEnd': 'Voting closes',
    'governance.totalDeposit': 'Deposit',
    'governance.metadata': 'Metadata',
    'governance.messages': 'What it does',
    'governance.messages.none': 'This proposal changes nothing',
    'governance.messages.none.hint': 'It carries no messages, so passing it records a position and nothing more.',
    'governance.ballots': 'Ballots ({count})',
    'governance.ballots.empty': 'No ballots yet',
    'governance.ballots.empty.hint': 'Every vote cast on this proposal appears here with its weight.',
    'governance.act.title': 'Take part',
    'governance.act.connect': 'Connect a wallet on this chain to vote, to add a deposit, or to withdraw your own proposal.',
    'governance.act.vote': 'Your vote',
    'governance.act.submit': 'Cast vote',
    'governance.act.reason': 'Note',
    'governance.act.reason.placeholder': 'Attached to your vote (optional)',
    'governance.act.sent': 'Sent to your wallet.',
    'governance.act.badAmount': 'That is not an amount.',
    'governance.act.deposit': 'Deposit',
    'governance.act.deposit.hint': 'This proposal is still collecting its deposit. It goes to a vote once {amount} is on it, and anybody may add to it.',
    'governance.act.deposit.submit': 'Add deposit',
    'governance.act.cancel': 'Withdraw proposal',
    'governance.act.cancel.hint': 'Only the account that made this proposal can withdraw it, and only while it is undecided.',
    'governance.new': 'New proposal',
    'governance.new.close': 'Close',
    'governance.new.hint': 'Paste the proposal document - the same JSON that evmd tx gov submit-proposal takes. It reaches a vote once {amount} is deposited on it.',
    'governance.new.document': 'Proposal document',
    'governance.new.deposit': 'Initial deposit',
    'governance.new.connect': 'Connect a wallet on this chain to submit it.',
    'governance.new.submit': 'Submit proposal',
    'governance.new.badJson': 'That is not valid JSON.',

    // --- Staking ------------------------------------------------------------------------------
    'staking.title': 'Staking',
    'staking.hint': 'Who secures this chain, and what you have behind them. Read from the chain’s own staking module.',
    'staking.module': 'The module',
    'staking.unbonding': 'Unbonding period',
    'staking.bonded': 'Staked supply',
    'staking.active': 'Active set',
    'staking.ofSet': '{active} of {total}',
    'staking.maxValidators': 'Maximum validators',
    'staking.filter': 'Set',
    'staking.filter.active': 'Active',
    'staking.filter.inactive': 'Inactive',
    'staking.state.unspecified': 'Unknown',
    'staking.state.unbonded': 'Unbonded',
    'staking.state.unbonding': 'Leaving',
    'staking.state.bonded': 'Active',
    'staking.state.jailed': 'Jailed',
    'staking.unnamed': 'Unnamed validator',
    'staking.website': 'Website',
    'staking.stake': 'Stake',
    'staking.power': 'Voting power',
    'staking.commission': 'Commission',
    'staking.commission.max': 'Capped at {percent}%',
    'staking.total': '{count} validators.',
    'staking.readonly': 'Staking from here needs the staking precompile, which this chain has not enabled - so this page can show the set but not delegate to it.',
    'staking.empty.chain.title': 'Staking is not reachable',
    'staking.empty.chain.hint': 'This chain stakes through its own module, but the node did not answer for it - so the validator set cannot be read from here.',
    'staking.empty.title': 'No validator matches',
    'staking.empty.hint': 'Nothing in the set fits that narrowing.',
    'staking.mine': 'Your stake',
    'staking.mine.delegated': 'Staked',
    'staking.mine.unbonding': 'Unbonding',
    'staking.mine.rewards': 'Rewards',
    'staking.mine.as': 'Read as',
    'staking.mine.none': 'You have nothing staked on this chain yet.',
    'staking.mine.releasing': 'On its way back',
    'staking.mine.releases': 'Releases {when}',
    'staking.act.title': 'What to do',
    'staking.act.connect': 'Connect a wallet on this chain to stake, to unstake, or to claim what you are owed.',
    'staking.act.sent': 'Sent to your wallet.',
    'staking.act.badAmount': 'That is not an amount.',
    'staking.act.pickDestination': 'Choose where to move it.',
    'staking.act.amount': 'Amount',
    'staking.act.stake': 'Stake',
    'staking.act.stake.hint': 'Staked coins secure the chain and earn rewards. Getting them back takes {period}, and they earn nothing while you wait.',
    'staking.act.unstake': 'Unstake',
    'staking.act.unstake.hint': 'This starts a wait of {period}. The coins earn nothing while they are locked, and nothing can shorten it.',
    'staking.act.move': 'Move',
    'staking.act.move.hint': 'Moving to another validator takes effect at once - the stake never leaves the set, so there is nothing to wait for.',
    'staking.act.destination': 'Move to',
    'staking.act.claim': 'Claim',
    'staking.act.claim.hint': 'Waiting to be claimed:',
    'staking.act.claimAll': 'Claim all',
    'staking.act.manage': 'Manage',
    'staking.act.close': 'Close',

    // --- Docs ---------------------------------------------------------------------------------
    // The one page here that is prose rather than chain data, which makes it the only page a
    // search engine can rank on its words - so every entry is a whole sentence. A heading with a
    // fragment under it indexes as noise, and a reader who arrived on a question wants it answered
    // in the paragraph rather than in a link to somewhere else.
    'docs.title': 'Documentation',
    'docs.lede': 'What this explorer reads, how to read it back, and the questions people arrive with.',
    'docs.toc': 'On this page',

    'docs.section.about': 'What this explorer is',
    'docs.about.p1': 'Nura Explorer follows an EVM node block by block, writes what it reads into an index of its own, and serves that index back as pages you can link to. Nothing on the site is an estimate: every figure is counted from blocks the chain has already sealed.',
    'docs.about.p2': 'It asks for no account and keeps none. There is nothing to sign up for, nothing to install, and no wallet has to be connected to read any page here.',

    'docs.section.search': 'Finding something',
    'docs.search.p1': 'One field in the header takes all three identifiers - an account address, a transaction hash, or a block number. It works out which one was pasted and opens the page for it, so there is nothing to choose first.',
    'docs.search.p2': 'A value that finds nothing is usually one of two things: a character lost from a hash, or a block the indexer has not reached yet. The home page says how far behind the node the index is, so a transaction from moments ago is worth asking for again shortly.',

    'docs.section.sections': 'The sections',
    'docs.sections.intro': 'Five sections, each answering one question about the chain.',
    'docs.sections.blocks': 'Every block in order, newest first, with its height, its age, the transactions it carried and the gas they spent.',
    'docs.sections.transactions': 'Every transaction the index holds, and a page for each one: sender, recipient, value, fee, status, and the transfers the call actually made.',
    'docs.sections.accounts': 'Accounts ranked by native balance. These are read live from the node rather than from the index, because a stale balance is a wrong one.',
    'docs.sections.governance': 'The chain’s proposals - what each would do, where its vote stands, who has voted, and what it still needs to pass.',
    'docs.sections.charts': 'The index added up over time: transactions, blocks, addresses, fees, gas and contract activity, across a week, a month or a quarter.',

    'docs.section.reading': 'Reading chain data',
    'docs.term.address': 'Address',
    'docs.term.address.body': 'An account: twenty bytes, written as forty hexadecimal characters after 0x. The same shape serves a person’s wallet and a deployed contract, and the address page says which of the two it found.',
    'docs.term.hash': 'Transaction hash',
    'docs.term.hash.body': 'A transaction’s identity: thirty-two bytes, fixed at the moment it is signed. It names the same transaction in every wallet and on every explorer, which is why it is the thing to quote when reporting one.',
    'docs.term.block': 'Block',
    'docs.term.block.body': 'A batch of transactions the chain agreed on at one height. Heights count from zero and never repeat, so a block number is an exact point in the chain’s history rather than a position in a list.',
    'docs.term.gas': 'Gas and the base fee',
    'docs.term.gas.body': 'Gas measures the work a transaction asks the network to do; the base fee is what one unit of that work costs in the block that included it. The fee charged is the gas used multiplied by the price paid per unit.',
    'docs.term.nonce': 'Nonce',
    'docs.term.nonce.body': 'A counter held per account, one higher on each transaction it sends. It fixes the order they execute in, and it is what stops a signed transaction being replayed a second time.',
    'docs.term.transfer': 'Transfer',
    'docs.term.transfer.body': 'A movement of value inside a transaction, recovered from the logs it emitted - ERC-20, ERC-721 and ERC-1155 alike. One call can produce several, so a transaction lists them rather than reporting a single number.',
    'docs.term.decimals': 'Decimals',
    'docs.term.decimals.body': 'Chain amounts are whole numbers of the smallest unit, and a coin’s decimals say where the point belongs. Every amount here is scaled in exact integers rather than in floating point, so a balance is never rounded into a different number.',

    'docs.section.wallet': 'Connecting a wallet',
    'docs.wallet.p1': 'Reading needs no wallet. One is asked for only where a page can send something - voting on a proposal, adding to its deposit, or calling a contract that writes - and even then the transaction is built here and signed there, in the wallet, where it can be read before it goes.',
    'docs.wallet.p2': 'Wallets announce themselves to the page rather than being hardcoded, so whichever ones are installed appear in the picker and none of them is favoured. This explorer never asks for a seed phrase or a private key, and no page on it has any use for one.',

    'docs.section.governance': 'How governance is read',
    'docs.governance.p1': 'This is a Cosmos chain with an EVM module, so its proposals live in the chain’s own governance module and never appear as EVM events. They are read from the node’s own interfaces at the moment you ask for them, and nothing is copied into the index - a chain has tens of proposals where it has millions of transactions, so a copy would only be one that can go stale.',
    'docs.governance.p2': 'Following a proposal and acting on one are separate capabilities. The page shows a proposal wherever the node answers; it offers a vote only where the chain has enabled the precompile that a vote is sent to. A chain with one and not the other is the ordinary case, and the page says which it has.',

    'docs.section.api': 'The API',
    'docs.api.p1': 'Every page here is drawn from a public HTTP API under /api, and it is the same one the pages themselves call - there is no private endpoint behind them. Responses are JSON, and the server publishes a machine-readable list of its routes at /api/_manifest.',
    'docs.api.p2': 'There is also a small Etherscan-compatible surface, so a wallet configured with this explorer as its API can resolve balances and transaction lists. Both are rate limited per address, so a script that walks the chain should page through results rather than ask for all of them at once.',

    'docs.section.limits': 'What this explorer does not do',
    'docs.limits.p1': 'It counts what the chain has already committed, and nothing else. There is no view of the mempool, so a transaction that has not been included yet cannot be found here, and no pending list exists to look in.',
    'docs.limits.p2': 'It runs no contract verification service and no market of its own either. A contract’s interface is recovered from its bytecode, so a function whose signature has been published is named while one that has not is printed as the four bytes it is; a price is quoted only where a deployment has configured an exchange to ask, and where none has, the page prints nothing rather than a number nobody measured.',

    'docs.section.faq': 'Common questions',
    'docs.faq.cost.q': 'Do I need an account, and does any of this cost anything?',
    'docs.faq.cost.a': 'No to both. Every page is public, nothing sits behind a sign-up, and reading the chain is free. A fee is paid only when you send a transaction, and it goes to the network rather than to this explorer.',
    'docs.faq.missing.q': 'My transaction is not here. Where is it?',
    'docs.faq.missing.a': 'Either the index has not reached it yet, or it was never included in a block. A transaction appears as soon as the indexer reads the block that carried it, usually within seconds, and the home page shows how far behind the node the index is. If minutes pass and it is still absent, check the hash for a lost character, and check in your wallet that it was actually broadcast.',
    'docs.faq.balance.q': 'The balance shown here is not the one my wallet shows.',
    'docs.faq.balance.a': 'Balances on this site are read from the node as the page loads, so the usual causes are a wallet that has not refreshed, or a wallet adding tokens to a figure that is the native coin alone. Where both are current and still disagree, the node is the authority - this explorer only prints what it answered.',
    'docs.faq.gas.q': 'Why did a plain transfer still cost a fee?',
    'docs.faq.gas.a': 'Every transaction pays for the work it asks the network to do, and even a plain transfer asks for some. The transaction page breaks the charge into its parts: the gas used, the price paid per unit, and the total taken from the sender.',
    'docs.faq.failed.q': 'My transaction failed. Was I charged anyway?',
    'docs.faq.failed.a': 'Yes. The work was done before the call reverted, and the fee pays for the work rather than for the outcome. The value is not moved, though: a revert undoes every change the call made, which is why a failed transfer leaves both balances where they were.',
    'docs.faq.pending.q': 'Where do I see pending transactions?',
    'docs.faq.pending.a': 'Nowhere here. This explorer reads sealed blocks rather than the mempool, so a transaction exists on the site once it has been included and not before. A wallet is the right place to watch one you have just sent.',
    'docs.faq.source.q': 'Can I read a contract’s source code?',
    'docs.faq.source.a': 'Not here. The contract page is built from the bytecode the chain stores: a function whose signature is publicly known is named and can be called from the page, and one that is not is shown as the four bytes that identify it. No source is uploaded, matched or vouched for, so nothing on the page can claim a contract does something its bytecode does not.',
    'docs.faq.tokens.q': 'Are token movements shown, or only the native coin?',
    'docs.faq.tokens.a': 'Both. Token transfers are read from the logs a transaction emitted, covering ERC-20 balances, ERC-721 items and ERC-1155 batches, so a swap reads as the two sides it actually had rather than as one opaque contract call.',
    'docs.faq.api.q': 'Can I get this data programmatically?',
    'docs.faq.api.a': 'Yes. The public API under /api is the same one these pages use, it answers JSON, and it lists its own routes at /api/_manifest. It is rate limited, so page through long lists rather than requesting them whole.',
    'docs.faq.wallets.q': 'Which wallets work here?',
    'docs.faq.wallets.a': 'Any browser wallet that announces itself to the page the standard way, which current versions do. Installed wallets appear in the picker on their own, nothing has to be configured, and which one to use is always yours to choose.',
    'docs.faq.addChain.q': 'How do I add this chain to my wallet?',
    'docs.faq.addChain.a': 'Use the button the explorer provides rather than typing the details in by hand. It hands your wallet the network exactly as this deployment is configured - chain id, currency and endpoint - so the chain you add is by construction the one these pages describe. Your wallet still asks you to confirm before it adds anything.',
    'docs.faq.vote.q': 'Can I vote on a proposal from here?',
    'docs.faq.vote.a': 'Where the chain allows it, yes: connect a wallet holding a stake, open the proposal, and the page prepares the vote for your wallet to sign. Where the chain has not enabled the precompile that such a vote is sent to, the proposal is still shown in full, without the action.',
    'docs.faq.privacy.q': 'What does this site record about me?',
    'docs.faq.privacy.a': 'The pages load no analytics, no third-party scripts and no tracking of any kind - even the fonts are served from this origin. Your language and theme are kept in your own browser and never sent anywhere. The server keeps ordinary request logs, as any web server does, and connecting a wallet shares your address with this site alone.',
    'docs.faq.wrong.q': 'Something on a page looks wrong.',
    'docs.faq.wrong.a': 'Please report it. The project is open source and its issue tracker is the right place - a link to the block, transaction or address, together with what you expected to see instead, is usually enough to reproduce it.',

    'docs.help.heading': 'Still stuck?',
    'docs.help.body': 'The project is developed in the open. Read the code or open an issue on GitHub, or ask in one of the community channels linked at the foot of every page.',
    'docs.help.repository': 'The project on GitHub',

    // --- Page descriptions ---------------------------------------------------------------
    // What a search result and a shared link say about each page, one sentence each. The chain
    // name is a parameter because it is configuration, not copy - this explorer runs against
    // whatever node it was pointed at. Kept under about 160 characters, which is where every
    // engine around here truncates.
    'meta.home': 'Search blocks, transactions and addresses on {chain}. Every block, transaction and transfer is indexed here, so you can follow where value moved.',
    'meta.blocks': 'Every block on {chain} in order, newest first, with its height, its age, the transactions it carried and the gas they spent.',
    'meta.block': 'Block #{number} on {chain}: its hash, the validator that proposed it, the gas it spent, and every transaction it carried.',
    'meta.txs': 'Every transaction {chain} has settled, newest first, with its sender, its recipient, the value it moved and the fee it paid.',
    'meta.tx': 'Transaction {short} on {chain}: sender, recipient, value, fee, status, and the transfers the call actually made.',
    'meta.txTitle': 'Transaction {short}',
    'meta.address': 'Address {short} on {chain}: its balance, the transactions it sent and received, its token transfers, and the contract it holds if it holds one.',
    'meta.accounts': 'The accounts holding the most {chain}, ranked by native balance and read live from the node rather than from an index.',
    'meta.charts': 'The {chain} index added up over time: transactions, blocks, addresses, fees, gas and contract activity, across a week, a month or a quarter.',
    'meta.governance': 'Proposals on {chain}: what each one would do, where its vote stands, who has voted, and what it still needs to pass.',
    'meta.proposal': 'Proposal {id} on {chain}: what it would do, where its vote stands, who has voted, and what it still needs to pass.',
    'meta.staking': 'The validators securing {chain}: what each has bonded, what it charges in commission, and what delegating to one is worth.',
    'meta.notFound': 'No block, transaction or address here matches that. Search {chain} from the field at the top of any page.',

    // --- Page titles --------------------------------------------------------------------------
    'title.chainExplorer': '{chain} explorer',
    'title.chainFallback': 'Chain'
};

/**
 * The shape every locale must satisfy: English's KEYS, each answered by a message.
 *
 * Mapped over `Message` rather than inferred as `typeof en`, because the two are not the same
 * shape per key and must not be. English says `{ one, other }` where it inflects after a numeral;
 * Persian, Turkish, Chinese, Hindi and Russian do not inflect there at all and say one string.
 * Pinning every language to English's own arity would force five of them to write the same
 * sentence twice and claim a distinction their grammar does not make. The KEYS still line up, so
 * adding one here still fails the others.
 */
export type Dictionary = { readonly [K in keyof typeof en]: Message };

/** Every key the UI may ask for. */
export type MessageKey = keyof Dictionary;
