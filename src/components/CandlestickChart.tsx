import { useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, TrendingUp, TrendingDown, RefreshCw, BarChart } from 'lucide-react';
import { TradingViewWidget } from './TradingViewWidget';

interface CandlestickChartProps {
  symbol: string;
  name: string;
  isOpen: boolean;
  onClose: () => void;
}

export function CandlestickChart({ symbol, name, isOpen, onClose }: CandlestickChartProps) {
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[900px] h-[600px] glass-card border-border/50 flex flex-col p-0 overflow-hidden">
        <DialogHeader className="px-6 py-4 border-b border-border/50 bg-background/50 backdrop-blur-sm z-10 absolute top-0 left-0 right-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <BarChart className="w-5 h-5 text-primary" />
              </div>
              <div>
                <DialogTitle className="flex items-center gap-2 text-xl">
                  {symbol}
                  <span className="text-sm font-normal text-muted-foreground">
                    ({name})
                  </span>
                </DialogTitle>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 w-full h-full pt-[70px] bg-background">
          <TradingViewWidget symbol={symbol} />
        </div>
      </DialogContent>
    </Dialog>
  );
}