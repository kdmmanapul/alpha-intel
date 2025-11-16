// Course content types
export type ContentType = 'video' | 'article';

export interface CourseItem {
  id: number;
  title: string;
  description: string;
  type: ContentType;
  duration?: string; // For videos
  readTime?: string; // For articles
  instructor: string;
  instructorBio?: string;
  instructorImage?: string;
  date: string;
  category: string;
  image: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  views?: number;
  rating?: number;
  content?: string; // Full article content for articles
  videoUrl?: string; // Video URL for videos
  tags?: string[];
  relatedCourses?: number[];
}

export const courseItems: CourseItem[] = [
  {
    id: 1,
    title: 'Introduction to Cryptocurrency and Blockchain Technology',
    description: 'Learn the fundamentals of cryptocurrency, blockchain technology, and how they work together to create decentralized systems.',
    type: 'video',
    duration: '45:30',
    instructor: 'Dr. Sarah Chen',
    instructorBio: 'Blockchain researcher and educator with 10+ years of experience in distributed systems and cryptography.',
    date: 'October 20, 2025',
    category: 'Blockchain Basics',
    image: '/images/carousel/featured-article-1.png',
    level: 'Beginner',
    views: 12500,
    rating: 4.8,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder
    tags: ['Blockchain', 'Cryptocurrency', 'Basics', 'Technology'],
    relatedCourses: [2, 3, 7],
  },
  {
    id: 2,
    title: 'Understanding Smart Contracts: A Comprehensive Guide',
    description: 'Deep dive into smart contracts, their applications, and how to write your first smart contract using Solidity.',
    type: 'article',
    readTime: '12 min',
    instructor: 'Michael Torres',
    instructorBio: 'Smart contract developer and security auditor specializing in Ethereum and Solidity.',
    date: 'October 18, 2025',
    category: 'Smart Contracts',
    image: '/images/carousel/featured-article-2.png',
    level: 'Intermediate',
    views: 8900,
    rating: 4.9,
    content: `
# Understanding Smart Contracts: A Comprehensive Guide

Smart contracts are self-executing contracts with the terms of the agreement directly written into code. They run on blockchain networks and automatically execute when predetermined conditions are met.

## What Are Smart Contracts?

Smart contracts are programs stored on a blockchain that run when predetermined conditions are met. They typically are used to automate the execution of an agreement so that all participants can be immediately certain of the outcome, without any intermediary's involvement or time loss.

## Key Features

- **Autonomy**: Once deployed, smart contracts operate independently
- **Trust**: Code is transparent and verifiable on the blockchain
- **Security**: Cryptographic security ensures contract integrity
- **Efficiency**: Automated execution reduces time and costs

## How Smart Contracts Work

1. **Contract Creation**: Developer writes the contract code
2. **Deployment**: Contract is deployed to the blockchain
3. **Execution**: Contract automatically executes when conditions are met
4. **Verification**: All transactions are recorded on the blockchain

## Use Cases

- Decentralized Finance (DeFi)
- Supply Chain Management
- Digital Identity
- Voting Systems
- Real Estate Transactions

## Getting Started with Solidity

Solidity is the most popular programming language for writing smart contracts on Ethereum. Here's a simple example:

\`\`\`solidity
pragma solidity ^0.8.0;

contract SimpleStorage {
    uint256 public storedData;
    
    function set(uint256 x) public {
        storedData = x;
    }
    
    function get() public view returns (uint256) {
        return storedData;
    }
}
\`\`\`

## Best Practices

- Always test your contracts thoroughly
- Use established libraries when possible
- Implement proper access controls
- Consider gas optimization
- Get security audits before deployment

## Conclusion

Smart contracts represent a revolutionary approach to executing agreements in a trustless, decentralized manner. As blockchain technology continues to evolve, smart contracts will play an increasingly important role in various industries.
    `,
    tags: ['Smart Contracts', 'Solidity', 'Ethereum', 'Programming'],
    relatedCourses: [1, 6, 11],
  },
  {
    id: 3,
    title: 'DeFi Fundamentals: Decentralized Finance Explained',
    description: 'Explore the world of decentralized finance, including lending, borrowing, and yield farming strategies.',
    type: 'video',
    duration: '52:15',
    instructor: 'Emily Rodriguez',
    instructorBio: 'DeFi expert and former traditional finance analyst with deep knowledge of decentralized protocols.',
    date: 'October 15, 2025',
    category: 'DeFi',
    image: '/images/carousel/featured-article-3.png',
    level: 'Beginner',
    views: 15200,
    rating: 4.7,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder
    tags: ['DeFi', 'Finance', 'Lending', 'Yield Farming'],
    relatedCourses: [1, 9, 10],
  },
  {
    id: 4,
    title: 'NFTs: From Creation to Marketplace',
    description: 'Complete guide to creating, minting, and selling NFTs. Learn about metadata, royalties, and marketplace strategies.',
    type: 'article',
    readTime: '18 min',
    instructor: 'James Wilson',
    instructorBio: 'NFT artist and developer who has created multiple successful NFT collections.',
    date: 'October 12, 2025',
    category: 'NFTs',
    image: '/images/carousel/featured-article-1.png',
    level: 'Intermediate',
    views: 11200,
    rating: 4.6,
    content: `
# NFTs: From Creation to Marketplace

Non-Fungible Tokens (NFTs) have revolutionized digital ownership and creativity. This comprehensive guide will walk you through everything you need to know about creating, minting, and selling NFTs.

## What Are NFTs?

NFTs are unique digital assets that represent ownership of a specific item or piece of content, stored on a blockchain. Unlike cryptocurrencies, each NFT is unique and cannot be exchanged on a one-to-one basis.

## Creating Your First NFT

### Step 1: Prepare Your Digital Asset

- Create high-quality artwork, music, or other digital content
- Ensure you own the rights to the content
- Optimize file size for blockchain storage

### Step 2: Choose a Blockchain

- **Ethereum**: Most popular, higher fees
- **Polygon**: Lower fees, Ethereum-compatible
- **Solana**: Fast and cheap transactions
- **Flow**: Designed for NFTs and gaming

### Step 3: Set Up a Wallet

- Choose a wallet like MetaMask or Phantom
- Fund it with cryptocurrency for gas fees
- Keep your private keys secure

### Step 4: Mint Your NFT

Minting is the process of creating your NFT on the blockchain. You can use platforms like:

- OpenSea
- Rarible
- Foundation
- Mintable

## NFT Metadata

Metadata is crucial for NFTs. It includes:

- Name and description
- Image or media file
- Attributes and properties
- Creator information
- Royalty settings

## Marketplace Strategies

### Pricing Your NFT

- Research similar NFTs
- Consider your reputation and following
- Start with reasonable prices
- Use auctions for rare items

### Marketing Your NFT

- Build a community on social media
- Create engaging content
- Collaborate with other artists
- Participate in NFT communities

### Royalties

Set appropriate royalty percentages (typically 5-10%) to earn ongoing income from secondary sales.

## Best Practices

- Focus on quality over quantity
- Build a strong brand and community
- Understand gas fees and timing
- Protect your intellectual property
- Stay informed about market trends

## Conclusion

NFTs offer exciting opportunities for creators, but success requires understanding the technology, market dynamics, and community building. Start small, learn continuously, and engage authentically with the NFT community.
    `,
    tags: ['NFTs', 'Digital Art', 'Marketplace', 'Blockchain'],
    relatedCourses: [1, 6, 8],
  },
  {
    id: 5,
    title: 'Advanced Trading Strategies for Cryptocurrency Markets',
    description: 'Master advanced trading techniques including technical analysis, risk management, and portfolio optimization.',
    type: 'video',
    duration: '1:15:30',
    instructor: 'Robert Kim',
    instructorBio: 'Professional trader with 15+ years of experience in traditional and crypto markets.',
    date: 'October 10, 2025',
    category: 'Trading',
    image: '/images/carousel/featured-article-2.png',
    level: 'Advanced',
    views: 9800,
    rating: 4.9,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder
    tags: ['Trading', 'Technical Analysis', 'Risk Management', 'Strategy'],
    relatedCourses: [12, 1, 3],
  },
  {
    id: 6,
    title: 'Web3 Development: Building Your First DApp',
    description: 'Step-by-step tutorial on building a decentralized application using React, Ethers.js, and smart contracts.',
    type: 'article',
    readTime: '25 min',
    instructor: 'Lisa Anderson',
    instructorBio: 'Full-stack developer specializing in Web3 applications and blockchain integration.',
    date: 'October 8, 2025',
    category: 'Web3 Development',
    image: '/images/carousel/featured-article-3.png',
    level: 'Intermediate',
    views: 13400,
    rating: 4.8,
    content: `
# Web3 Development: Building Your First DApp

Decentralized Applications (DApps) are applications that run on a blockchain network. This guide will help you build your first DApp from scratch.

## Prerequisites

- Basic knowledge of JavaScript/TypeScript
- Understanding of React
- Familiarity with blockchain concepts
- Node.js and npm installed

## Setting Up Your Development Environment

### Install Required Tools

\`\`\`bash
npm install ethers
npm install react react-dom
npm install -D @types/react @types/react-dom
\`\`\`

### Set Up MetaMask

- Install MetaMask browser extension
- Create or import a wallet
- Get testnet ETH from a faucet
- Configure your network settings

## Project Structure

\`\`\`
my-dapp/
├── src/
│   ├── components/
│   ├── contracts/
│   ├── hooks/
│   └── App.tsx
├── public/
└── package.json
\`\`\`

## Connecting to the Blockchain

Use Ethers.js to connect to Ethereum:

\`\`\`typescript
import { ethers } from 'ethers';

const provider = new ethers.providers.Web3Provider(window.ethereum);
const signer = provider.getSigner();
\`\`\`

## Interacting with Smart Contracts

\`\`\`typescript
const contractAddress = "0x...";
const contractABI = [...]; // Your contract ABI

const contract = new ethers.Contract(
  contractAddress,
  contractABI,
  signer
);

// Call a read function
const value = await contract.getData();

// Call a write function
const tx = await contract.setData(newValue);
await tx.wait();
\`\`\`

## Building the Frontend

Create React components that interact with your smart contract:

\`\`\`tsx
function App() {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);

  useEffect(() => {
    connectWallet();
  }, []);

  const connectWallet = async () => {
    if (window.ethereum) {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });
      setAccount(accounts[0]);
    }
  };

  return (
    <div>
      {account ? (
        <p>Connected: {account}</p>
      ) : (
        <button onClick={connectWallet}>Connect Wallet</button>
      )}
    </div>
  );
}
\`\`\`

## Testing Your DApp

- Test on local networks first
- Use testnets before mainnet
- Implement error handling
- Test with different wallets
- Verify transaction confirmations

## Deployment

- Deploy smart contracts to testnet
- Verify contracts on block explorers
- Deploy frontend to hosting service
- Test thoroughly before mainnet launch

## Best Practices

- Always handle errors gracefully
- Show loading states during transactions
- Provide clear user feedback
- Optimize gas usage
- Implement proper security measures

## Conclusion

Building DApps requires understanding both blockchain technology and traditional web development. Start with simple projects and gradually increase complexity as you learn.
    `,
    tags: ['Web3', 'DApp', 'React', 'Ethers.js', 'Development'],
    relatedCourses: [2, 11, 1],
  },
  {
    id: 7,
    title: 'Cryptocurrency Security Best Practices',
    description: 'Essential security measures for protecting your crypto assets, including wallet security and avoiding scams.',
    type: 'video',
    duration: '38:45',
    instructor: 'David Park',
    instructorBio: 'Cybersecurity expert specializing in blockchain security and digital asset protection.',
    date: 'October 5, 2025',
    category: 'Security',
    image: '/images/carousel/featured-article-1.png',
    level: 'Beginner',
    views: 16700,
    rating: 4.9,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder
    tags: ['Security', 'Wallet', 'Best Practices', 'Safety'],
    relatedCourses: [1, 2, 12],
  },
  {
    id: 8,
    title: 'Layer 2 Solutions: Scaling Ethereum',
    description: 'Understanding Layer 2 scaling solutions like Polygon, Arbitrum, and Optimism, and when to use them.',
    type: 'article',
    readTime: '15 min',
    instructor: 'Amanda Lee',
    instructorBio: 'Blockchain scalability researcher and Layer 2 protocol developer.',
    date: 'October 3, 2025',
    category: 'Blockchain Technology',
    image: '/images/carousel/featured-article-2.png',
    level: 'Intermediate',
    views: 10200,
    rating: 4.7,
    content: `
# Layer 2 Solutions: Scaling Ethereum

Ethereum's scalability challenges have led to the development of Layer 2 (L2) solutions that process transactions off the main chain while maintaining security guarantees.

## What Are Layer 2 Solutions?

Layer 2 solutions are protocols built on top of Ethereum (Layer 1) that handle transactions off-chain, reducing congestion and gas fees while maintaining the security of the main blockchain.

## Types of Layer 2 Solutions

### Rollups

**Optimistic Rollups**: Assume transactions are valid and only verify if challenged
- Optimism
- Arbitrum

**ZK-Rollups**: Use zero-knowledge proofs for instant verification
- zkSync
- StarkNet
- Polygon zkEVM

### Sidechains

Independent blockchains connected to Ethereum:
- Polygon
- xDai
- Skale

### State Channels

Off-chain channels for multiple transactions:
- Lightning Network (Bitcoin)
- Raiden Network

## Benefits of Layer 2

- **Lower Fees**: Significantly reduced transaction costs
- **Faster Transactions**: Near-instant confirmation times
- **Scalability**: Handle thousands of transactions per second
- **Ethereum Security**: Inherit security from main chain

## Popular Layer 2 Solutions

### Polygon

- EVM-compatible sidechain
- Very low fees
- Large ecosystem
- Easy migration from Ethereum

### Arbitrum

- Optimistic rollup
- Full EVM compatibility
- No code changes needed
- Growing DeFi ecosystem

### Optimism

- Optimistic rollup
- EVM equivalent
- Fast withdrawals
- Major protocol support

## When to Use Layer 2

- High transaction volume applications
- Micro-transactions
- Gaming and NFTs
- DeFi protocols with frequent interactions

## Migration Considerations

- Check protocol support
- Understand bridge mechanisms
- Consider withdrawal times
- Evaluate security guarantees

## Conclusion

Layer 2 solutions are essential for Ethereum's future, offering scalability while maintaining decentralization and security. Choose the solution that best fits your use case.
    `,
    tags: ['Layer 2', 'Scaling', 'Ethereum', 'Polygon', 'Arbitrum'],
    relatedCourses: [1, 3, 6],
  },
  {
    id: 9,
    title: 'Tokenomics: Designing Successful Cryptocurrency Economics',
    description: 'Learn how to design token economics, including supply models, distribution strategies, and utility mechanisms.',
    type: 'video',
    duration: '1:02:20',
    instructor: 'Dr. Sarah Chen',
    instructorBio: 'Blockchain researcher and educator with 10+ years of experience in distributed systems and cryptography.',
    date: 'October 1, 2025',
    category: 'Tokenomics',
    image: '/images/carousel/featured-article-3.png',
    level: 'Advanced',
    views: 7600,
    rating: 4.8,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder
    tags: ['Tokenomics', 'Economics', 'Token Design', 'Strategy'],
    relatedCourses: [3, 10, 1],
  },
  {
    id: 10,
    title: 'Staking and Yield Farming: Passive Income Strategies',
    description: 'Comprehensive guide to earning passive income through staking, yield farming, and liquidity provision.',
    type: 'article',
    readTime: '20 min',
    instructor: 'Michael Torres',
    instructorBio: 'Smart contract developer and security auditor specializing in Ethereum and Solidity.',
    date: 'September 28, 2025',
    category: 'DeFi',
    image: '/images/carousel/featured-article-1.png',
    level: 'Intermediate',
    views: 14500,
    rating: 4.9,
    content: `
# Staking and Yield Farming: Passive Income Strategies

Earning passive income in the crypto space has become increasingly popular. This guide covers staking, yield farming, and liquidity provision strategies.

## Staking

Staking involves locking up cryptocurrency to support network operations and earn rewards.

### Proof of Stake (PoS)

- Validators secure the network
- Stakers earn rewards for participation
- Lower energy consumption than mining
- Examples: Ethereum 2.0, Cardano, Polkadot

### Staking Strategies

**Solo Staking**: Run your own validator node
- Highest rewards
- Requires technical knowledge
- Minimum stake requirements

**Staking Pools**: Join a pool with other stakers
- Lower entry barrier
- Shared rewards
- Less control

**Exchange Staking**: Stake through exchanges
- Easiest option
- Lower rewards
- Centralized risk

## Yield Farming

Yield farming involves providing liquidity to DeFi protocols in exchange for rewards.

### How It Works

1. Provide liquidity to a pool
2. Earn trading fees
3. Receive additional token rewards
4. Compound returns for maximum yield

### Popular Platforms

- Uniswap
- Aave
- Compound
- Curve Finance
- Yearn Finance

## Liquidity Provision

Provide liquidity to Automated Market Makers (AMMs) to earn fees.

### Impermanent Loss

Understand the risk of providing liquidity:
- Price divergence between assets
- Potential loss compared to holding
- Mitigation strategies

### Strategies

- Stablecoin pairs (lower risk)
- Blue-chip token pairs
- Single-sided liquidity options
- Auto-compounding vaults

## Risk Management

- Diversify across platforms
- Understand smart contract risks
- Monitor impermanent loss
- Start with small amounts
- Research protocols thoroughly

## Tax Considerations

- Staking rewards are taxable
- Yield farming rewards are taxable
- Keep detailed records
- Consult tax professionals

## Best Practices

- Start with established protocols
- Understand the risks involved
- Don't invest more than you can afford to lose
- Monitor your positions regularly
- Stay informed about protocol updates

## Conclusion

Staking and yield farming offer opportunities for passive income, but require understanding of risks and careful strategy. Start small, learn continuously, and always prioritize security.
    `,
    tags: ['Staking', 'Yield Farming', 'DeFi', 'Passive Income'],
    relatedCourses: [3, 9, 1],
  },
  {
    id: 11,
    title: 'Solidity Programming: From Zero to Hero',
    description: 'Complete Solidity programming course covering syntax, data types, functions, and advanced patterns.',
    type: 'video',
    duration: '2:30:00',
    instructor: 'Emily Rodriguez',
    instructorBio: 'DeFi expert and former traditional finance analyst with deep knowledge of decentralized protocols.',
    date: 'September 25, 2025',
    category: 'Programming',
    image: '/images/carousel/featured-article-2.png',
    level: 'Advanced',
    views: 18900,
    rating: 4.9,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder
    tags: ['Solidity', 'Programming', 'Smart Contracts', 'Development'],
    relatedCourses: [2, 6, 1],
  },
  {
    id: 12,
    title: 'Cryptocurrency Tax Guide: Compliance and Reporting',
    description: 'Understanding tax obligations for cryptocurrency transactions and how to properly report them.',
    type: 'article',
    readTime: '14 min',
    instructor: 'James Wilson',
    instructorBio: 'NFT artist and developer who has created multiple successful NFT collections.',
    date: 'September 22, 2025',
    category: 'Finance',
    image: '/images/carousel/featured-article-3.png',
    level: 'Beginner',
    views: 11800,
    rating: 4.6,
    content: `
# Cryptocurrency Tax Guide: Compliance and Reporting

Understanding your tax obligations for cryptocurrency transactions is crucial for compliance and avoiding penalties.

## Taxable Events

### Selling Cryptocurrency

- Selling crypto for fiat currency
- Trading one crypto for another
- Using crypto to purchase goods/services
- Converting crypto to stablecoins

### Earning Cryptocurrency

- Mining rewards
- Staking rewards
- Airdrops
- Hard forks
- Yield farming rewards

## Capital Gains vs. Income

### Capital Gains

- Selling or trading crypto
- Long-term vs. short-term rates
- Based on purchase price (cost basis)

### Ordinary Income

- Mining rewards
- Staking rewards
- Airdrops
- Employment payments in crypto

## Calculating Cost Basis

Methods for determining cost basis:

- **FIFO**: First In, First Out
- **LIFO**: Last In, First Out
- **Specific Identification**: Choose which units to sell
- **Average Cost**: Average of all purchases

## Record Keeping

Maintain detailed records of:

- All transactions
- Purchase prices and dates
- Sale prices and dates
- Fees paid
- Wallet addresses
- Exchange statements

## Tax Software

Consider using specialized crypto tax software:

- CoinTracker
- Koinly
- TokenTax
- CryptoTrader.Tax

## Reporting Requirements

### Form 8949

Report capital gains and losses from crypto transactions.

### Schedule D

Summary of capital gains and losses.

### Form 1040

Include crypto income and capital gains.

## International Considerations

- Different countries have different rules
- Report foreign accounts if required
- Understand tax treaties
- Consult international tax experts

## Common Mistakes to Avoid

- Not reporting all transactions
- Incorrect cost basis calculations
- Missing airdrops and forks
- Not reporting DeFi rewards
- Ignoring small transactions

## Best Practices

- Keep detailed records from day one
- Use tax software to track transactions
- Consult with tax professionals
- Stay informed about changing regulations
- Set aside funds for tax obligations

## Conclusion

Proper tax compliance is essential for cryptocurrency holders. Start tracking transactions early, maintain good records, and consult professionals when needed.
    `,
    tags: ['Tax', 'Compliance', 'Finance', 'Reporting'],
    relatedCourses: [5, 1, 7],
  },
];

export function getCourseById(id: number): CourseItem | undefined {
  return courseItems.find(course => course.id === id);
}

export function getRelatedCourses(courseId: number, limit: number = 3): CourseItem[] {
  const course = getCourseById(courseId);
  if (!course || !course.relatedCourses) return [];
  
  return course.relatedCourses
    .map(id => getCourseById(id))
    .filter((c): c is CourseItem => c !== undefined)
    .slice(0, limit);
}

