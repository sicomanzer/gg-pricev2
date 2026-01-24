import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  avgVolume: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  marketCap?: number;
}

interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

async function fetchYahooFinanceQuote(symbol: string): Promise<StockQuote | null> {
  try {
    // Add .BK suffix for SET stocks if not already present
    const yahooSymbol = symbol.includes('.') ? symbol : `${symbol}.BK`;
    
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${yahooSymbol}?interval=1d&range=1mo`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    if (!response.ok) {
      console.error(`Failed to fetch ${symbol}: ${response.status}`);
      return null;
    }

    const data = await response.json();
    const result = data.chart?.result?.[0];
    
    if (!result) {
      console.error(`No data for ${symbol}`);
      return null;
    }

    const meta = result.meta;
    const quote = result.indicators?.quote?.[0];
    const timestamps = result.timestamp || [];
    
    // Get the latest values
    const latestIndex = timestamps.length - 1;
    const prevIndex = latestIndex - 1;
    
    const currentPrice = meta.regularMarketPrice || quote?.close?.[latestIndex] || 0;
    const previousClose = meta.previousClose || meta.chartPreviousClose || quote?.close?.[prevIndex] || currentPrice;
    const change = currentPrice - previousClose;
    const changePercent = previousClose > 0 ? (change / previousClose) * 100 : 0;
    
    // Calculate average volume from last 20 days
    const volumes = quote?.volume?.slice(-20) || [];
    const avgVolume = volumes.length > 0 
      ? volumes.reduce((a: number, b: number) => (a || 0) + (b || 0), 0) / volumes.length 
      : 0;

    return {
      symbol: symbol.replace('.BK', ''),
      name: meta.shortName || meta.symbol || symbol,
      price: currentPrice,
      change: change,
      changePercent: changePercent,
      volume: quote?.volume?.[latestIndex] || 0,
      avgVolume: Math.round(avgVolume),
      high: quote?.high?.[latestIndex] || meta.regularMarketDayHigh || 0,
      low: quote?.low?.[latestIndex] || meta.regularMarketDayLow || 0,
      open: quote?.open?.[latestIndex] || meta.regularMarketOpen || 0,
      previousClose: previousClose,
      marketCap: meta.marketCap
    };
  } catch (error) {
    console.error(`Error fetching ${symbol}:`, error);
    return null;
  }
}

async function fetchHistoricalData(symbol: string): Promise<CandleData[]> {
  try {
    const yahooSymbol = symbol.includes('.') ? symbol : `${symbol}.BK`;
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${yahooSymbol}?interval=1d&range=1mo`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    if (!response.ok) {
      console.error(`Failed to fetch historical data for ${symbol}: ${response.status}`);
      return [];
    }

    const data = await response.json();
    const result = data.chart?.result?.[0];
    
    if (!result) {
      console.error(`No historical data for ${symbol}`);
      return [];
    }

    const timestamps = result.timestamp || [];
    const quote = result.indicators?.quote?.[0];
    
    if (!quote) return [];

    const candles: CandleData[] = [];
    
    for (let i = 0; i < timestamps.length; i++) {
      const open = quote.open?.[i];
      const high = quote.high?.[i];
      const low = quote.low?.[i];
      const close = quote.close?.[i];
      const volume = quote.volume?.[i];
      
      if (open != null && high != null && low != null && close != null) {
        const date = new Date(timestamps[i] * 1000);
        candles.push({
          time: date.toISOString().split('T')[0], // YYYY-MM-DD format
          open: Math.round(open * 100) / 100,
          high: Math.round(high * 100) / 100,
          low: Math.round(low * 100) / 100,
          close: Math.round(close * 100) / 100,
          volume: volume || 0
        });
      }
    }
    
    return candles;
  } catch (error) {
    console.error(`Error fetching historical data for ${symbol}:`, error);
    return [];
  }
}

async function fetchMultipleQuotes(symbols: string[]): Promise<StockQuote[]> {
  const quotes = await Promise.all(
    symbols.map(symbol => fetchYahooFinanceQuote(symbol))
  );
  return quotes.filter((q): q is StockQuote => q !== null);
}

// Popular SET stocks for scanning
const SET_STOCKS = [
  'PTT', 'AOT', 'CPALL', 'SCC', 'ADVANC', 'KBANK', 'SCB', 'BBL', 'GULF', 'BDMS',
  'TRUE', 'DELTA', 'BEM', 'BTS', 'PTTEP', 'PTTGC', 'IVL', 'MINT', 'CPN', 'INTUCH',
  'GPSC', 'EA', 'OR', 'BANPU', 'BH', 'SAWAD', 'AWC', 'HMPRO', 'CBG', 'KTB',
  'WHA', 'TOP', 'IRPC', 'RATCH', 'CRC', 'OSP', 'KCE', 'BGRIM', 'MTC', 'SPALI',
  'MAJOR', 'TIDLOR', 'JMT', 'COM7', 'JMART', 'STGT', 'BJC', 'TU', 'SINGER', 'MAKRO'
];

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { symbols, action, symbol } = await req.json();

    // Handle historical data request for single stock
    if (action === 'historical' && symbol) {
      console.log(`Fetching historical data for ${symbol}...`);
      const candles = await fetchHistoricalData(symbol);
      
      return new Response(
        JSON.stringify({ candles, symbol, timestamp: new Date().toISOString() }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    let stockSymbols: string[];
    
    if (action === 'scan') {
      // Use default SET stocks for scanning
      stockSymbols = SET_STOCKS;
    } else if (symbols && Array.isArray(symbols)) {
      stockSymbols = symbols;
    } else {
      return new Response(
        JSON.stringify({ error: "Invalid request: provide symbols array, action: 'scan', or action: 'historical' with symbol" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`Fetching quotes for ${stockSymbols.length} stocks...`);
    const quotes = await fetchMultipleQuotes(stockSymbols);
    
    console.log(`Successfully fetched ${quotes.length} quotes`);

    return new Response(
      JSON.stringify({ quotes, timestamp: new Date().toISOString() }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in stock-data function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
