import { getDefaultConfig, Chain } from '@rainbow-me/rainbowkit';
// import { arbitrum, base, mainnet, optimism, polygon } from 'wagmi/chains';

const buildbear = {
    id: 24_438,
    name: 'BuildBear',
    iconUrl: 'https://pbs.twimg.com/profile_images/1776327141015072768/I__OpXqD_400x400.jpg',
    iconBackground: '#fff',
    nativeCurrency: { name: 'BuildBear', symbol: 'BBT', decimals: 18 },
    rpcUrls: {
        default: { http: ['https://rpc.buildbear.io/mathematical-magneto-2ce3fece'] },
    },
    blockExplorers: {
        default: { name: 'BuildBear Explorer', url: 'https://explorer.buildbear.io/mathematical-magneto-2ce3fece' },
    },
    contracts: {
    },
} as const satisfies Chain;

export const config = getDefaultConfig({
    appName: 'WWT-TicketMaster',
    projectId: '1',
    chains: [buildbear],
});
