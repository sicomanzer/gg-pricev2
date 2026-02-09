import { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from '@/components/Header';
import { ScannerForm, ScanParams } from '@/components/ScannerForm';
import { StatsCards } from '@/components/StatsCards';
import { StockTable } from '@/components/StockTable';
import { EmptyState } from '@/components/EmptyState';
import { Disclaimer } from '@/components/Disclaimer';
import { NewStockDialog } from '@/components/NewStockDialog';
import { useStockData } from '@/hooks/useStockData';
import { StockRecommendation, convertToRecommendation, filterStocks, sortByScore } from '@/data/stockUtils';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { usePriceAlerts } from '@/hooks/usePriceAlerts';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { BacktestResult } from '@/components/BacktestResult';
import { useBacktest } from '@/hooks/useBacktest';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getTodayRecommendations, addRecommendation, clearOldRecommendations } from '@/services/localDb';

import { BuySellSignalDialog } from '@/components/BuySellSignalDialog';
import { TradingJournalDialog } from '@/components/TradingJournalDialog';
import { sendTelegramNotification } from '@/services/telegramService';

const playAlertSound = () => {
  if (typeof window === 'undefined') return;
  const AudioContext = (window as any).AudioContext || (window as any).webkitAudioContext;
  if (!AudioContext) return;
  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  // Alert sound pattern (beep-beep)
  oscillator.type = 'sine';
  oscillator.frequency.value = 880;

  gain.connect(context.destination);
  oscillator.connect(gain);

  const now = context.currentTime;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.3, now + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

  oscillator.start(now);
  oscillator.stop(now + 0.6);
};

const Index = () => {
  const [stocks, setStocks] = useState<StockRecommendation[]>([]);
  const [hasScanned, setHasScanned] = useState(false);
  const [currentParams, setCurrentParams] = useState<ScanParams | null>(null);
  const [autoScanEnabled, setAutoScanEnabled] = useState(false);
  const [newStocksFound, setNewStocksFound] = useState<StockRecommendation[]>([]);
  const [showNewStockDialog, setShowNewStockDialog] = useState(false);
  const [recommendedToday, setRecommendedToday] = useState<Set<string>>(new Set());
  const [signalStock, setSignalStock] = useState<StockRecommendation | null>(null);
  const [journalStock, setJournalStock] = useState<StockRecommendation | null>(null);

  const { fetchStockData, isLoading, lastUpdate, error } = useStockData();
  const { alerts, addAlert, removeAlert, getAlert, checkAlerts } = usePriceAlerts();
  const { saveToHistory, updateStatus, records } = useBacktest();
  const previousSymbolsRef = useRef<string[]>([]);
  const hasInitialScanRef = useRef(false);

  // Sound unlock Ref (browser policy)
  const soundUnlocked = useRef(false);

  useEffect(() => {
    const loadRecommendations = async () => {
      try {
        await clearOldRecommendations(); // Clean up old data first
        const todayRecs = await getTodayRecommendations();
        setRecommendedToday(todayRecs);
      } catch (error) {
        console.error("Failed to load recommendations from IndexedDB", error);
      }
    };
    loadRecommendations();
  }, []);

  const handleScan = useCallback(async (params: ScanParams) => {
    setCurrentParams(params);
    // Unlock sound on user interaction (first manual scan)
    if (!soundUnlocked.current) {
      soundUnlocked.current = true;
    }

    const quotes = await fetchStockData(params.market);
    let sorted: StockRecommendation[] = [];
    if (quotes.length > 0) {
      checkAlerts(quotes);
      const recommendations = quotes.map(convertToRecommendation);
      const filtered = filterStocks(
        recommendations,
        params.minVolume,
        params.riskLevel,
        params.minDividendYield,
        params.isSniperMode
      ).filter(stock => !recommendedToday.has(stock.symbol)); // Filter out already recommended stocks today

      sorted = sortByScore(filtered);
      setStocks(sorted);

      // Save History and Update Recommended Set
      if (sorted.length > 0) {
        sorted.forEach(stock => saveToHistory(stock));
        
        const newRecommended = new Set(recommendedToday);
        sorted.forEach(stock => {
          if (!newRecommended.has(stock.symbol)) {
            newRecommended.add(stock.symbol);
            addRecommendation(stock.symbol).catch(e => console.error("Failed to save rec to DB", e));
          }
        });
        setRecommendedToday(newRecommended);
      }
    } else {
      setStocks([]);
    }

    // Check for new stocks
    if (sorted.length > 0 && hasInitialScanRef.current) {
      const currentSymbols = sorted.map(s => s.symbol);
      const previousSymbols = previousSymbolsRef.current;
      const previousSet = new Set(previousSymbols);

      const newStocksList = sorted.filter(stock => !previousSet.has(stock.symbol));

      if (newStocksList.length > 0) {
        setNewStocksFound(newStocksList);
        setShowNewStockDialog(true);
        playAlertSound();

        // Send Telegram Notifications
        newStocksList.forEach(stock => {
          sendTelegramNotification({
            symbol: stock.symbol,
            currentPrice: stock.currentPrice,
            entryPoint: stock.entryPoint,
            targetPrice: stock.targetPrice,
            stopLoss: stock.stopLoss
          });
        });

        toast.success(`พบหุ้นใหม่ ${newStocksList.length} ตัว!`, {
          description: "ตรวจสอบรายละเอียดได้ในหน้าต่างแจ้งเตือน",
          duration: 5000
        });
      }
      previousSymbolsRef.current = currentSymbols;
    } else if (sorted.length > 0) {
      previousSymbolsRef.current = sorted.map(s => s.symbol);
    }

    setHasScanned(true);
    if (!hasInitialScanRef.current) {
      hasInitialScanRef.current = true;
    }
  }, [fetchStockData, checkAlerts, recommendedToday, saveToHistory]);

  useEffect(() => {
    if (!autoScanEnabled || !currentParams) {
      return;
    }
    if (typeof window === 'undefined') {
      return;
    }
    const intervalId = window.setInterval(() => {
      handleScan(currentParams);
    }, 60000); // Auto scan every 1 minute
    return () => {
      window.clearInterval(intervalId);
    };
  }, [autoScanEnabled, currentParams, handleScan]);

  useEffect(() => {
    if (stocks.length > 0) {
      checkAlerts(stocks.map(s => ({ symbol: s.symbol, price: s.currentPrice })));

      // Update Backtest Status
      const stockMap = new Map(stocks.map(s => [s.symbol, s.currentPrice]));
      records.filter(r => r.status === 'OPEN').forEach(record => {
        const currentPrice = stockMap.get(record.symbol);
        if (currentPrice !== undefined) {
          updateStatus(record.id, currentPrice);
        }
      });
    }
  }, [stocks, checkAlerts, records, updateStatus]);

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header />

        <ScannerForm
          onScan={handleScan}
          isLoading={isLoading}
          autoScanEnabled={autoScanEnabled}
          onAutoScanChange={setAutoScanEnabled}
        />

        {hasScanned && (
          <Tabs defaultValue="results" className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
              <TabsTrigger value="results">ผลการสแกน ({stocks.length})</TabsTrigger>
              <TabsTrigger value="history">ประวัติ & Win Rate</TabsTrigger>
            </TabsList>

            <TabsContent value="results" className="space-y-6 mt-6">
              {stocks.length > 0 ? (
                <>
                  <StatsCards stocks={stocks} budget={currentParams?.budget || 100000} />

                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                      หุ้นแนะนำ
                      <span className="text-muted-foreground font-normal">
                        ({stocks.length} รายการ)
                      </span>
                      {lastUpdate && (
                        <Badge variant="outline" className="ml-2 text-xs flex items-center gap-1">
                          <Wifi className="w-3 h-3 text-green-500" />
                          Live Data
                        </Badge>
                      )}
                    </h2>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      {lastUpdate && (
                        <span className="flex items-center gap-1">
                          <RefreshCw className="w-3 h-3" />
                          อัปเดต: {new Date(lastUpdate).toLocaleTimeString('th-TH')}
                        </span>
                      )}
                      <span>ตลาด: {currentParams?.market}</span>
                    </div>
                  </div>

                  <StockTable
                    stocks={stocks}
                    alerts={alerts}
                    onAddAlert={addAlert}
                    onRemoveAlert={removeAlert}
                    budget={currentParams?.budget}
                    onShowSignal={setSignalStock}
                  />
                </>
              ) : (
                <div className="glass-card p-12 text-center animate-slide-up">
                  {error ? (
                    <div className="flex flex-col items-center gap-2">
                      <WifiOff className="w-8 h-8 text-destructive" />
                      <p className="text-destructive font-medium">เกิดข้อผิดพลาดในการดึงข้อมูล</p>
                      <p className="text-muted-foreground text-sm">{error}</p>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">
                      ไม่พบหุ้นที่ตรงตามเงื่อนไขที่กำหนด ลองปรับเงื่อนไขใหม่
                    </p>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="history" className="mt-6">
              <BacktestResult />
            </TabsContent>
          </Tabs>
        )}

        {!hasScanned && <EmptyState />}



        <Disclaimer />

        <NewStockDialog
          open={showNewStockDialog}
          onOpenChange={setShowNewStockDialog}
          newStocks={newStocksFound}
          onViewStock={(stock) => {
            setShowNewStockDialog(false);
            setSignalStock(stock);
          }}
        />

        {signalStock && (
          <BuySellSignalDialog
            open={!!signalStock}
            onOpenChange={(open) => !open && setSignalStock(null)}
            stock={signalStock}
            onOpenJournal={setJournalStock}
          />
        )}

        {journalStock && (
          <TradingJournalDialog
            open={!!journalStock}
            onOpenChange={(open) => !open && setJournalStock(null)}
            stock={journalStock}
          />
        )}
      </div>
    </div>
  );
};

export default Index;
