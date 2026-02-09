import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { StockRecommendation } from "@/data/stockUtils";
import { TrendingUp, TrendingDown, Activity, AlertCircle, CheckCircle2 } from "lucide-react";

interface BuySellSignalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stock: StockRecommendation;
  onOpenJournal?: (stock: StockRecommendation) => void;
}

export function BuySellSignalDialog({
  open,
  onOpenChange,
  stock,
  onOpenJournal
}: BuySellSignalDialogProps) {
  // Determine overall signal
  const isBuy = stock.momentum !== 'weak' && stock.indicators.macd === 'bullish';
  const signalColor = isBuy ? "text-success" : "text-destructive";
  const SignalIcon = isBuy ? TrendingUp : TrendingDown;
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] glass-card border-border/50">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-full ${isBuy ? 'bg-success/20' : 'bg-destructive/20'}`}>
              <SignalIcon className={`w-8 h-8 ${signalColor}`} />
            </div>
            <div>
              <DialogTitle className="text-2xl flex items-center gap-2">
                สัญญาณ {isBuy ? "BUY (ซื้อ)" : "SELL (ขาย/ชะลอ)"} : {stock.symbol}
              </DialogTitle>
              <DialogDescription>
                วิเคราะห์สัญญาณเทคนิคและการตัดสินใจ
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Main Signal Analysis */}
          <div className={`p-4 rounded-xl border ${isBuy ? 'bg-success/10 border-success/30' : 'bg-destructive/10 border-destructive/30'}`}>
            <h3 className={`font-semibold text-lg mb-2 ${signalColor}`}>
              {isBuy ? "แนะนำ: ทยอยสะสม / ซื้อตามน้ำ" : "แนะนำ: ระมัดระวัง / ขายทำกำไร"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {stock.technicalSetup}
            </p>
          </div>

          {/* Checklist Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Bullish Factors */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-muted-foreground flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success" /> ปัจจัยบวก (Bullish)
              </h4>
              <ul className="space-y-2 text-sm">
                {stock.indicators.macd === 'bullish' && (
                  <li className="flex items-center gap-2 bg-success/5 p-2 rounded text-success-foreground/80">
                    <Activity className="w-3 h-3" /> MACD ตัดขึ้น (Bullish Crossover)
                  </li>
                )}
                {stock.indicators.aboveMA20 && (
                  <li className="flex items-center gap-2 bg-success/5 p-2 rounded text-success-foreground/80">
                    <TrendingUp className="w-3 h-3" /> ราคาอยู่เหนือเส้นค่าเฉลี่ย 20 วัน
                  </li>
                )}
                {stock.indicators.volumeChange > 0 && (
                  <li className="flex items-center gap-2 bg-success/5 p-2 rounded text-success-foreground/80">
                    <Activity className="w-3 h-3" /> วอลุ่มเข้า (+{stock.indicators.volumeChange}%)
                  </li>
                )}
              </ul>
            </div>

            {/* Bearish/Risk Factors */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-muted-foreground flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-destructive" /> ปัจจัยเสี่ยง (Risks)
              </h4>
              <ul className="space-y-2 text-sm">
                {stock.indicators.rsi > 70 && (
                  <li className="flex items-center gap-2 bg-destructive/5 p-2 rounded text-destructive-foreground/80">
                    <AlertCircle className="w-3 h-3" /> RSI Overbought ({stock.indicators.rsi}) ระวังแรงขาย
                  </li>
                )}
                {stock.volatility === 'high' && (
                  <li className="flex items-center gap-2 bg-destructive/5 p-2 rounded text-destructive-foreground/80">
                    <AlertCircle className="w-3 h-3" /> ความผันผวนสูง (High Volatility)
                  </li>
                )}
                {!stock.indicators.aboveMA50 && (
                   <li className="flex items-center gap-2 bg-destructive/5 p-2 rounded text-destructive-foreground/80">
                   <TrendingDown className="w-3 h-3" /> ยังอยู่ใต้เส้นค่าเฉลี่ย 50 วัน (แนวโน้มใหญ่ยังลง)
                 </li>
                )}
              </ul>
            </div>
          </div>

          {/* Action Plan */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-card rounded-lg border border-border/50">
              <p className="text-xs text-muted-foreground mb-1">จุดเข้าซื้อ (Buy)</p>
              <p className="text-lg font-mono font-bold text-primary">฿{stock.entryPoint.toFixed(2)}</p>
            </div>
            <div className="p-3 bg-card rounded-lg border border-border/50">
              <p className="text-xs text-muted-foreground mb-1">เป้าหมาย (Target)</p>
              <p className="text-lg font-mono font-bold text-success">฿{stock.targetPrice.toFixed(2)}</p>
            </div>
            <div className="p-3 bg-card rounded-lg border border-border/50">
              <p className="text-xs text-muted-foreground mb-1">ตัดขาดทุน (Stop)</p>
              <p className="text-lg font-mono font-bold text-destructive">฿{stock.stopLoss.toFixed(2)}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 justify-end pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              ปิดหน้าต่าง
            </Button>
            {onOpenJournal && (
              <Button 
                onClick={() => {
                  onOpenChange(false);
                  onOpenJournal(stock);
                }} 
                className="gap-2"
              >
                บันทึกแผนการเทรด (Journal)
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
