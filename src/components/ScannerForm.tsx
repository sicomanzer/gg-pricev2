import { useState } from 'react';
import { Calendar, DollarSign, TrendingUp, Settings2, Percent } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export interface ScanParams {
  date: string;
  market: string;
  budget: number;
  riskLevel: 'low' | 'medium' | 'high';
  minVolume: number;
  minDividendYield: number;
}

interface ScannerFormProps {
  onScan: (params: ScanParams) => void;
  isLoading: boolean;
}

export function ScannerForm({ onScan, isLoading }: ScannerFormProps) {
  const [params, setParams] = useState<ScanParams>({
    date: new Date().toISOString().split('T')[0],
    market: 'SET100', // Default to SET100 as per latest user preference context
    budget: 100000,
    riskLevel: 'medium',
    minVolume: 50000000,
    minDividendYield: 0,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onScan(params);
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card p-6 animate-slide-up">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-primary/20">
          <Settings2 className="w-5 h-5 text-primary" />
        </div>
        <h2 className="text-lg font-semibold">ตั้งค่าการสแกน</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="space-y-2">
          <Label htmlFor="date" className="text-muted-foreground text-sm flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            วันที่วิเคราะห์
          </Label>
          <Input
            id="date"
            type="date"
            value={params.date}
            onChange={(e) => setParams({ ...params, date: e.target.value })}
            className="bg-muted/50 border-border/50 focus:border-primary"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="market" className="text-muted-foreground text-sm flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            ตลาด
          </Label>
          <Select
            value={params.market}
            onValueChange={(value) => setParams({ ...params, market: value })}
          >
            <SelectTrigger className="bg-muted/50 border-border/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="SET">SET (หุ้นยอดนิยม)</SelectItem>
              <SelectItem value="SET100">SET100 (รายชื่อล่าสุด)</SelectItem>
              <SelectItem value="mai">mai</SelectItem>
              <SelectItem value="US">ต่างประเทศ (US)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="budget" className="text-muted-foreground text-sm flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            งบประมาณ (บาท)
          </Label>
          <Input
            id="budget"
            type="number"
            value={params.budget}
            onChange={(e) => setParams({ ...params, budget: Number(e.target.value) })}
            className="bg-muted/50 border-border/50 focus:border-primary"
            placeholder="100,000"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="risk" className="text-muted-foreground text-sm">
            ระดับความเสี่ยง
          </Label>
          <Select
            value={params.riskLevel}
            onValueChange={(value: 'low' | 'medium' | 'high') => 
              setParams({ ...params, riskLevel: value })
            }
          >
            <SelectTrigger className="bg-muted/50 border-border/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">ต่ำ</SelectItem>
              <SelectItem value="medium">กลาง</SelectItem>
              <SelectItem value="high">สูง</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="volume" className="text-muted-foreground text-sm">
            มูลค่าขั้นต่ำ (ล้านบาท)
          </Label>
          <Select
            value={String(params.minVolume)}
            onValueChange={(value) => setParams({ ...params, minVolume: Number(value) })}
          >
            <SelectTrigger className="bg-muted/50 border-border/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
            <SelectItem value="30000000">30 ล้าน</SelectItem>
            <SelectItem value="50000000">50 ล้าน</SelectItem>
            <SelectItem value="100000000">100 ล้าน</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="dividend" className="font-medium text-muted-foreground text-sm flex items-center gap-2">
          <Percent className="w-4 h-4" />
          ปันผลขั้นต่ำ
        </Label>
        <Select
          value={params.minDividendYield.toString()}
          onValueChange={(value) => setParams({ ...params, minDividendYield: Number(value) })}
        >
          <SelectTrigger className="bg-muted/50 border-border/50">
            <SelectValue placeholder="เลือกอัตราปันผล" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0">ไม่กำหนด</SelectItem>
            <SelectItem value="1">1% ขึ้นไป</SelectItem>
            <SelectItem value="2">2% ขึ้นไป</SelectItem>
            <SelectItem value="3">3% ขึ้นไป</SelectItem>
            <SelectItem value="4">4% ขึ้นไป</SelectItem>
            <SelectItem value="5">5% ขึ้นไป</SelectItem>
            <SelectItem value="6">6% ขึ้นไป</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
    
    <div className="mt-6 flex justify-end">
        <Button 
          type="submit" 
          disabled={isLoading}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 glow-effect"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              กำลังสแกน...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              สแกนหุ้น
            </span>
          )}
        </Button>
      </div>
    </form>
  );
}
