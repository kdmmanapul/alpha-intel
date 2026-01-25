/**
 * Trade Seed Script (Browser Console Version)
 *
 * Copy and paste this entire script into the browser developer console
 * while on the trades page to populate localStorage with 50 sample trades.
 */

(function seedTrades() {
  const STORAGE_KEY = 'alpha_intel_trades';
  const METADATA_STORAGE_KEY = 'alpha-intel-trade-metadata';

  const TOKENS = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA', 'DOGE', 'AVAX', 'DOT', 'MATIC', 'LINK', 'UNI'];
  const CALLERS = ['CryptoKing', 'TraderJoe', 'MoonShot', 'DiamondHands', 'WhaleAlert', 'AlphaSeeker'];
  const TRADE_TYPES = ['Long', 'Short'];
  const LEVERAGES = [1, 2, 3, 5, 10, 20, 25, 50, 75, 100];
  const REASONS = [
    'Strong support bounce',
    'Breakout above resistance',
    'RSI oversold reversal',
    'MACD bullish crossover',
    'Volume spike detected',
    'Trend continuation pattern',
    'Double bottom formation',
    'Head and shoulders breakdown',
    'Fibonacci retracement level',
    'Moving average convergence',
    'Bullish engulfing candle',
    'Bear flag breakdown',
    'Cup and handle pattern',
    'Golden cross signal',
    'Death cross warning',
  ];

  function randomFromArray(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
  }

  function generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  function generateTrade(index) {
    const token = randomFromArray(TOKENS);
    const typeOfTrade = randomFromArray(TRADE_TYPES);
    const leverage = randomFromArray(LEVERAGES);
    const caller = randomFromArray(CALLERS);
    const reasonForEntry = randomFromArray(REASONS);

    const daysAgo = Math.floor(Math.random() * 90);
    const timeOfTrade = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

    const entryPrice = token === 'BTC'
      ? randomBetween(40000, 70000)
      : token === 'ETH'
      ? randomBetween(2000, 4000)
      : token === 'SOL'
      ? randomBetween(80, 200)
      : token === 'BNB'
      ? randomBetween(300, 600)
      : randomBetween(0.5, 50);

    const startMoney = randomBetween(100, 5000);
    const amountCostMargin = randomBetween(50, startMoney * 0.5);
    const positionNotional = amountCostMargin * leverage;

    const isOpen = Math.random() < 0.3;
    const status = isOpen ? 'Open' : 'Closed';

    let exitPrice = null;
    let percentage = null;
    let totalPNL = null;
    let endMoney = null;

    if (!isOpen) {
      const priceChangePercent = randomBetween(-0.15, 0.20);
      exitPrice = entryPrice * (1 + priceChangePercent);

      const direction = typeOfTrade === 'Long' ? 1 : -1;
      const rawPnlPercent = ((exitPrice - entryPrice) / entryPrice) * direction * leverage;
      percentage = Math.round(rawPnlPercent * 10000) / 100;
      totalPNL = Math.round(amountCostMargin * rawPnlPercent * 100) / 100;
      endMoney = Math.round((startMoney + totalPNL) * 100) / 100;
    }

    const createdAt = timeOfTrade;
    const updatedAt = new Date().toISOString();

    return {
      id: generateId(),
      reasonForEntry,
      token,
      timeOfTrade,
      amountCostMargin: Math.round(amountCostMargin * 100) / 100,
      typeOfTrade,
      entryPrice: Math.round(entryPrice * 100) / 100,
      exitPrice: exitPrice ? Math.round(exitPrice * 100) / 100 : null,
      leverage,
      startMoney: Math.round(startMoney * 100) / 100,
      caller,
      percentage,
      positionNotional: Math.round(positionNotional * 100) / 100,
      totalPNL,
      endMoney,
      status,
      createdAt,
      updatedAt,
    };
  }

  const trades = [];
  for (let i = 0; i < 50; i++) {
    trades.push(generateTrade(i));
  }

  trades.sort((a, b) => new Date(b.timeOfTrade).getTime() - new Date(a.timeOfTrade).getTime());

  localStorage.setItem(STORAGE_KEY, JSON.stringify(trades));

  const uniqueTokens = [...new Set(trades.map(t => t.token))].sort();
  const uniqueCallers = [...new Set(trades.map(t => t.caller))].sort();
  localStorage.setItem(METADATA_STORAGE_KEY, JSON.stringify({ uniqueTokens, uniqueCallers }));

  console.log(`%c✓ Seeded ${trades.length} trades successfully!`, 'color: #A2FE00; font-weight: bold;');
  console.log(`Tokens: ${uniqueTokens.join(', ')}`);
  console.log(`Callers: ${uniqueCallers.join(', ')}`);
  console.log('%cRefresh the page to see the trades.', 'color: #888;');

  return trades;
})();
