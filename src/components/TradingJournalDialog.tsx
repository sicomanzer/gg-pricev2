import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { StockRecommendation } from "@/data/stockUtils";
import { toast } from 'sonner';
import { BookOpen, Check, Save } from "lucide-react";

interface TradingJournalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stock: StockRecommendation;
}

export function TradingJournalDialog({
  open,
  onOpenChange,
  stock,
}: TradingJournalDialogProps) {
  const [reason, setReason] = useState("");
  const [riskAcceptance, setRiskAcceptance] = useState(false);
  const [exitPlan, setExitPlan] = useState("");
  
  // Reset form when opening a new stock
  useEffect(() => {
    if (open) {
      setReason("");
      setRiskAcceptance(false);
      setExitPlan(`ขายเมื่อราคาหลุด ฿${stock.stopLoss.toFixed(2)} หรือถึงเป้าหมาย ฿${stock.targetPrice.toFixed(2)}`);
    }
  }, [open, stock]);

  const handleSave = () => {
    if (!reason.trim()) {
      toast.error("กรุณาระบุเหตุผลในการเข้าเทรด");
      return;
    }
    if (!riskAcceptance) {
      toast.error("กรุณายอมรับความเสี่ยงก่อนบันทึก");
      return;
    }

    // In a real app, this would save to Supabase/Database
    console.log("Journal Saved:", {
      symbol: stock.symbol,
      date: new Date().toISOString(),
      reason,
      exitPlan,
      entry: stock.entryPoint,
      stop: stock.stopLoss,
      target: stock.targetPrice
    });

    toast.success("บันทึกแผนการเทรดสำเร็จ!", {
      description: "ขอให้โชคดีกับการเทรดครับ"
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] glass-card border-border/50">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-xl">Trading Journal: {stock.symbol}</DialogTitle>
              <DialogDescription>
                บันทึกแผนการเทรดก่อนเข้าออเดอร์เพื่อฝึกวินัย
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label>1. เหตุผลในการเข้าเทรด (Why?)</Label>
            <Textarea 
              placeholder="เช่น กราฟสวย, MACD ตัดขึ้น, พื้นฐานดี..." 
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="min-h-[80px]"
            />
          </div>

          <div className="space-y-2">
            <Label>2. แผนการออก (Exit Plan)</Label>
            <div className="relative">
               <Textarea
                  value={exitPlan}
                  onChange={(e) => setExitPlan(e.target.value)}
                  className="min-h-[60px]"
               />
            </div>
            <p className="text-xs text-muted-foreground">
              *ระบบแนะนำ Stop Loss ที่ ฿{stock.stopLoss.toFixed(2)}
            </p>
          </div>

          <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg border border-border/50">
            <div className="flex items-center h-5">
              <input
                id="risk"
                type="checkbox"
                checked={riskAcceptance}
                onChange={(e) => setRiskAcceptance(e.target.checked)}
                className="w-4 h-4 rounded border-primary text-primary focus:ring-primary"
              />
            </div>
            <div className="text-sm">
              <label htmlFor="risk" className="font-medium text-foreground cursor-pointer">
                ฉันยอมรับความเสี่ยงได้สูงสุด {(stock.entryPoint - stock.stopLoss).toFixed(2)} บาท/หุ้น
              </label>
              <p className="text-muted-foreground mt-1">
                หากราคาวิ่งผิดทาง ฉันจะปฏิบัติตามแผน Stop Loss อย่างเคร่งครัด
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>ยกเลิก</Button>
          <Button onClick={handleSave} className="gap-2 bg-primary text-primary-foreground">
            <Save className="w-4 h-4" />
            บันทึกแผนการเทรด
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
