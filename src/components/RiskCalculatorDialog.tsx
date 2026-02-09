
import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Calculator, DollarSign, Percent, ShieldAlert, Target } from "lucide-react";
import { calculateATR } from '@/data/stockUtils';

interface RiskCalculatorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stockSymbol: string;
  entryPrice: number;
  suggestedStopLoss: number;
  budget?: number; // Optional budget passed from parent
}

export function RiskCalculatorDialog({
  open,
  onOpenChange,
  stockSymbol,
  entryPrice,
  suggestedStopLoss,
  budget = 100000
}: RiskCalculatorDialogProps) {
  const [accountBalance, setAccountBalance] = useState(budget);
  const [riskPercentage, setRiskPercentage] = useState(2); // Default 2% risk
  const [customStopLoss, setCustomStopLoss] = useState(suggestedStopLoss);
  const [atrMode, setAtrMode] = useState(false);

  // Approximate ATR based on price difference (Entry - Suggested Stop) or basic calculation
  // In real implementation, we would pass volatility or real ATR
  const estimatedATR = calculateATR(entryPrice, 'medium'); 
  const atrStopLoss = entryPrice - (2 * estimatedATR);

  // Reset state when opening a new stock
  useEffect(() => {
    if (open) {
      setCustomStopLoss(suggestedStopLoss);
      setAccountBalance(budget);
      setRiskPercentage(2); // Reset to default safe 2%
      setAtrMode(false);
    }
  }, [open, stockSymbol, suggestedStopLoss, budget]);

  const handleAtrToggle = () => {
    const newMode = !atrMode;
    setAtrMode(newMode);
    if (newMode) {
      setCustomStopLoss(parseFloat(atrStopLoss.toFixed(2)));
    } else {
      setCustomStopLoss(suggestedStopLoss);
    }
  };

  // Calculations
  const riskAmount = (accountBalance * riskPercentage) / 100;
  const riskPerShare = Math.max(0.01, entryPrice - customStopLoss);
  const maxShares = Math.floor(riskAmount / riskPerShare);
  const totalInvestment = maxShares * entryPrice;
  const isOverBudget = totalInvestment > accountBalance;
  
  // Odd lot adjustment (round down to nearest 100 if possible for Thai stocks logic, but let's keep it simple or strictly 100s)
  // Typically SET stocks trade in board lots of 100.
  const boardLotShares = Math.floor(maxShares / 100) * 100;
  const boardLotInvestment = boardLotShares * entryPrice;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] glass-card border-border/50">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Calculator className="w-5 h-5 text-primary" />
            คำนวณขนาดไม้ (Position Sizing)
          </DialogTitle>
          <DialogDescription>
            วางแผนการเทรด {stockSymbol} ที่ราคา ฿{entryPrice.toFixed(2)} อย่างปลอดภัย
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Account & Risk Settings */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="balance">เงินทุนในพอร์ต</Label>
                <div className="relative">
                  <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="balance"
                    type="number"
                    value={accountBalance}
                    onChange={(e) => setAccountBalance(Number(e.target.value))}
                    className="pl-9 font-mono"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="risk" className="flex justify-between">
                  ความเสี่ยง (%)
                  <span className={riskPercentage > 2 ? "text-destructive font-bold" : "text-success"}>
                    {riskPercentage}%
                  </span>
                </Label>
                <div className="pt-2">
                  <Slider
                    value={[riskPercentage]}
                    onValueChange={(val) => setRiskPercentage(val[0])}
                    max={5}
                    step={0.5}
                    className={riskPercentage > 2 ? "bg-destructive/20 rounded-full" : ""}
                  />
                </div>
              </div>
            </div>

            {/* Stop Loss Settings */}
            <div className="p-4 bg-muted/30 rounded-lg space-y-3 border border-border/50">
              <div className="flex items-center justify-between">
                <Label htmlFor="stoploss" className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-destructive" />
                  จุดตัดขาดทุน (Stop Loss)
                </Label>
                <Button 
                  variant="outline" 
                  size="xs" 
                  onClick={handleAtrToggle}
                  className={`h-6 text-[10px] ${atrMode ? 'bg-primary text-primary-foreground' : ''}`}
                >
                  {atrMode ? 'ใช้ ATR (2x)' : 'ใช้ค่าแนะนำ'}
                </Button>
              </div>
              
              <div className="grid grid-cols-2 gap-4 items-center">
                <div className="relative">
                  <Input
                    id="stoploss"
                    type="number"
                    value={customStopLoss}
                    onChange={(e) => {
                      setCustomStopLoss(Number(e.target.value));
                      setAtrMode(false);
                    }}
                    className="font-mono border-destructive/50 focus:border-destructive"
                  />
                </div>
                <div className="text-right text-sm">
                  <span className="text-muted-foreground">ระยะห่าง: </span>
                  <span className="text-destructive font-mono font-medium">
                    -{((entryPrice - customStopLoss) / entryPrice * 100).toFixed(2)}%
                  </span>
                </div>
              </div>
              
              {atrMode && (
                <p className="text-xs text-muted-foreground">
                  * คำนวณจากความผันผวน (ATR) เพื่อลดโอกาสโดนสะบัดกิน Stop Loss
                </p>
              )}
            </div>
          </div>

          {/* Result Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 flex flex-col items-center justify-center text-center space-y-1">
              <span className="text-sm text-primary font-medium">จำนวนหุ้นที่ซื้อได้</span>
              <span className="text-2xl font-bold font-mono">{boardLotShares.toLocaleString()}</span>
              <span className="text-xs text-muted-foreground">หุ้น (Board Lot)</span>
            </div>

            <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 flex flex-col items-center justify-center text-center space-y-1">
              <span className="text-sm text-destructive font-medium">ความเสี่ยงสูงสุด (บาท)</span>
              <span className="text-2xl font-bold font-mono">฿{riskAmount.toLocaleString()}</span>
              <span className="text-xs text-muted-foreground">
                {(riskAmount / accountBalance * 100).toFixed(1)}% ของพอร์ต
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-card border border-border/50 p-3 flex justify-between items-center">
            <span className="text-sm text-muted-foreground">เงินลงทุนรวม</span>
            <div className="text-right">
              <span className={`text-lg font-bold font-mono ${isOverBudget ? 'text-destructive' : 'text-foreground'}`}>
                ฿{boardLotInvestment.toLocaleString()}
              </span>
              {isOverBudget && (
                <p className="text-[10px] text-destructive">เกินงบประมาณ</p>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
