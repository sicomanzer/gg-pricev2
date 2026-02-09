
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BookOpen, ShieldAlert, TrendingUp, RefreshCw, Heart } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export function ManualDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <BookOpen className="w-4 h-4" />
          <span className="hidden sm:inline">คู่มือ & ปรัชญา</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            คัมภีร์และปรัชญาประจำระบบ GG-Price
          </DialogTitle>
          <DialogDescription>
            แนวทางและเจตนารมณ์สำหรับผู้สืบทอดระบบ
          </DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-6 text-foreground/90">
            
            <section className="space-y-3">
              <h3 className="text-xl font-semibold flex items-center gap-2 text-primary">
                <TrendingUp className="w-5 h-5" />
                1. แก่นแท้ของระบบ (Core Philosophy)
              </h3>
              <div className="pl-4 border-l-2 border-primary/20 space-y-2">
                <p>
                  ระบบนี้ถูกออกแบบมาเพื่อการเทรดแบบ <strong>Swing Trade (ถือครอง 2-5 วัน)</strong> โดยเน้นที่การเกาะแนวโน้ม (Trend Following) และโมเมนตัม (Momentum)
                </p>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  <li><strong>อย่าเทรดสวนเทรนด์:</strong> ระบบจะคัดกรองเฉพาะหุ้นที่ยืนเหนือเส้นค่าเฉลี่ย (MA) และมีแรงซื้อ (Volume) สนับสนุนเท่านั้น</li>
                  <li><strong>ความเรียบง่าย:</strong> หัวใจของ Swing Trade ไม่ใช่เครื่องมือที่ซับซ้อน แต่คือการหาจุดเข้าที่ "ได้เปรียบ" และจุดออกที่ "คม"</li>
                </ul>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-xl font-semibold flex items-center gap-2 text-destructive">
                <ShieldAlert className="w-5 h-5" />
                2. กฎเหล็กแห่งความอยู่รอด (Rules of Survival)
              </h3>
              <div className="bg-destructive/10 p-4 rounded-lg border border-destructive/20">
                <blockquote className="italic font-medium text-destructive mb-3">
                  "การทำกำไรคือหน้าที่ของตลาด แต่การรักษาเงินต้นคือหน้าที่ของเรา"
                </blockquote>
                <ul className="space-y-2 text-sm">
                  <li className="flex gap-2">
                    <span className="font-bold text-destructive">1. Stop Loss คือพระเจ้า:</span>
                    <span>ห้ามเลื่อน Stop Loss ลงเด็ดขาด เมื่อราคาหลุดจุดตัดขาดทุนที่ระบบคำนวณให้ (Based on ATR) ต้องขายทันที</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-destructive">2. Money Management:</span>
                    <span>อย่าใส่ไข่ทั้งหมดในตะกร้าใบเดียว ระบบมีฟีเจอร์คำนวณ Position Sizing ให้ใช้เสมอ</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-destructive">3. อย่าเทรดด้วยอารมณ์:</span>
                    <span>ใช้ Trading Journal (บันทึกการเทรด) ทุกครั้ง เหตุผลในการซื้อต้องมาจากกราฟและตัวเลข ไม่ใช่ความหวัง</span>
                  </li>
                </ul>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-xl font-semibold flex items-center gap-2 text-blue-500">
                <RefreshCw className="w-5 h-5" />
                3. การปรับตัว (Adaptability)
              </h3>
              <div className="pl-4 border-l-2 border-blue-500/20 space-y-2">
                <p>
                  ตลาดหุ้นมีการเปลี่ยนแปลงตลอดเวลา (Dynamic) ค่าพารามิเตอร์ต่างๆ ในระบบนี้ (เช่น RSI, MACD Settings) ถูกตั้งค่าไว้สำหรับสภาวะตลาดช่วงปี 2025-2026
                </p>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  <li>หากในอนาคตตลาดมีความผันผวนเปลี่ยนไป จงกล้าที่จะเข้าไปแก้ไข Logic ในไฟล์ <code>src/data/stockUtils.ts</code></li>
                  <li>จงเรียนรู้ Technical Analysis พื้นฐาน เพื่อให้เข้าใจว่าทำไมระบบถึงทำงานแบบนี้</li>
                </ul>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-xl font-semibold flex items-center gap-2 text-pink-500">
                <Heart className="w-5 h-5" />
                4. ถึงผู้รับช่วงต่อ
              </h3>
              <div className="bg-secondary/30 p-4 rounded-lg">
                <p className="mb-2">
                  Code ชุดนี้เป็นเพียงเครื่องมือทุ่นแรง (Leverage Tool) มันไม่ได้วิเศษไปกว่าวินัยในใจของคุณ
                </p>
                <p className="font-medium">
                  ขอให้ใช้มันด้วยสติ และให้มันเป็นเครื่องมือสร้างอิสรภาพทางการเงิน ไม่ใช่เครื่องมือสร้างความกังวล
                </p>
                <div className="mt-4 text-right italic text-sm text-muted-foreground">
                  — จาก ผู้สร้าง และ Full-time Trader คู่หูของคุณ
                </div>
              </div>
            </section>

          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
