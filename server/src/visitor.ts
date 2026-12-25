import { BlockList, isIP } from 'node:net';

import { clientIp, ipBucket } from '@azerothjs/http';

// Who a request is from, which is what the rate limit counts by.
//
// The socket's own peer is the visitor only while nothing stands in front of this server. Behind a
// proxy it is the PROXY, for everybody at once, and the limit becomes one budget the whole audience
// shares - a handful of open home pages is enough to spend it. So the deployment says whether a
// proxy is there (TRUST_PROXY), and the visitor is then the address that proxy wrote down.
//
// With Cloudflare ahead of the proxy that address is a Cloudflare edge, which is the same mistake
// one hop further out: Traefik, as Dokploy installs it, drops the X-Forwarded-For it is sent and
// writes only its own peer. Cloudflare names the visitor in CF-Connecting-IP instead. That header
// is believed only when the proxy's peer really IS Cloudflare - the proxy passes it along from
// anybody, so a caller who finds the origin's address could otherwise be a new visitor every time.

/**
 * The ranges Cloudflare connects from, as published at https://www.cloudflare.com/ips.
 *
 * A range missing here is not a hole: its visitors are counted by the edge they came through.
 */
const CLOUDFLARE_RANGES = [
    '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22', '141.101.64.0/18',
    '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20', '197.234.240.0/22', '198.41.128.0/17',
    '162.158.0.0/15', '104.16.0.0/13', '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22',
    '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32', '2405:8100::/32',
    '2a06:98c0::/29', '2c0f:f248::/32'
];

const cloudflare = new BlockList();
for (const range of CLOUDFLARE_RANGES)
{
    const [network = '', bits = ''] = range.split('/');
    cloudflare.addSubnet(network, Number(bits), isIP(network) === 6 ? 'ipv6' : 'ipv4');
}

function isCloudflare(address: string): boolean
{
    const family = isIP(address);
    return family !== 0 && cloudflare.check(address, family === 6 ? 'ipv6' : 'ipv4');
}

/**
 * The rate limit's key for a request: one per visitor, or per /64 for a visitor on IPv6.
 *
 * `trustProxy` must be true exactly when a proxy is the only way in. False behind one, everybody
 * shares its budget; true without one, a caller picks its own address and has no limit.
 */
export function visitorKey(trustProxy: boolean): (request: Request) => string
{
    return (request) =>
    {
        // Undefined only once the caller has hung up, when there is nobody left to answer.
        const address = clientIp(request, { trustProxy }) ?? 'unknown';
        const named = trustProxy && isCloudflare(address) ? request.headers.get('cf-connecting-ip') ?? '' : '';
        return ipBucket(isIP(named) === 0 ? address : named);
    };
}
