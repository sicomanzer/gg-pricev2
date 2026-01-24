import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { ScannerForm, ScanParams } from '@/components/ScannerForm';
import { StatsCards } from '@/components/StatsCards';
import { StockTable } from '@/components/StockTable';
import { EmptyState } from '@/components/EmptyState';
import { Disclaimer } from '@/components/Disclaimer';
import { useStockData } from '@/hooks/useStockData';
import { StockRecommendation, convertToRecommendation, filterStocks, sortByScore } from '@/data/stockUtils';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { usePriceAlerts } from '@/hooks/usePriceAlerts';

const Index = () => {
  const [stocks, setStocks] = useState<StockRecommendation[]>([]);
  const [hasScanned, setHasScanned] = useState(false);
  const [currentParams, setCurrentParams] = useState<ScanParams | null>(null);
  const { fetchStockData, isLoading, lastUpdate, error } = useStockData();
  const { alerts, addAlert, removeAlert, getAlert, checkAlerts } = usePriceAlerts();

  const handleScan = async (params: ScanParams) => {
    setCurrentParams(params);
    
    // Fetch real data from Yahoo Finance
    const quotes = await fetchStockData(params.market);
    
    if (quotes.length > 0) {
      // Check for price alerts
      checkAlerts(quotes);

      // Convert quotes to recommendations
      const recommendations = quotes.map(convertToRecommendation);
      
      // Filter and sort based on params
      const filtered = filterStocks(recommendations, params.minVolume, params.riskLevel, params.minDividendYield);
      const sorted = sortByScore(filtered);
      
      setStocks(sorted);
    } else {
      setStocks([]);
    }
    
    setHasScanned(true);
  };
  
  // Re-check alerts whenever stocks are updated via other means (if any)
  useEffect(() => {
    if (stocks.length > 0) {
      checkAlerts(stocks.map(s => ({ symbol: s.symbol, price: s.currentPrice })));
    }
  }, [stocks, checkAlerts]);

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header />
        
        <ScannerForm onScan={handleScan} isLoading={isLoading} />
        
        {hasScanned && stocks.length > 0 && (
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
            />
          </>
        )}
        
        {!hasScanned && <EmptyState />}
        
        {hasScanned && stocks.length === 0 && (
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
        
        <Disclaimer />
      </div>
    </div>
  );
};

export default Index;
