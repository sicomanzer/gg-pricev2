import { useState } from 'react';
import { Header } from '@/components/Header';
import { ScannerForm, ScanParams } from '@/components/ScannerForm';
import { StatsCards } from '@/components/StatsCards';
import { StockTable } from '@/components/StockTable';
import { EmptyState } from '@/components/EmptyState';
import { Disclaimer } from '@/components/Disclaimer';
import { getFilteredStocks, StockRecommendation } from '@/data/mockStocks';

const Index = () => {
  const [stocks, setStocks] = useState<StockRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const [currentParams, setCurrentParams] = useState<ScanParams | null>(null);

  const handleScan = async (params: ScanParams) => {
    setIsLoading(true);
    setCurrentParams(params);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const filtered = getFilteredStocks(params.minVolume, params.riskLevel);
    setStocks(filtered);
    setHasScanned(true);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header />
        
        <ScannerForm onScan={handleScan} isLoading={isLoading} />
        
        {hasScanned && stocks.length > 0 && (
          <>
            <StatsCards stocks={stocks} budget={currentParams?.budget || 100000} />
            
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                หุ้นแนะนำ 
                <span className="text-muted-foreground font-normal ml-2">
                  ({stocks.length} รายการ)
                </span>
              </h2>
              <p className="text-sm text-muted-foreground">
                วันที่: {currentParams?.date} | ตลาด: {currentParams?.market}
              </p>
            </div>
            
            <StockTable stocks={stocks} />
          </>
        )}
        
        {!hasScanned && <EmptyState />}
        
        {hasScanned && stocks.length === 0 && (
          <div className="glass-card p-12 text-center animate-slide-up">
            <p className="text-muted-foreground">
              ไม่พบหุ้นที่ตรงตามเงื่อนไขที่กำหนด ลองปรับเงื่อนไขใหม่
            </p>
          </div>
        )}
        
        <Disclaimer />
      </div>
    </div>
  );
};

export default Index;
