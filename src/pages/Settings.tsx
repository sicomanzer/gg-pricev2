import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { AlertCircle, CheckCircle2, Bell, Send, Save } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { 
  getTelegramConfig, 
  saveTelegramConfig, 
  isTelegramEnabled, 
  setTelegramEnabled, 
  sendTestMessage 
} from "@/services/telegramService";

const Settings = () => {
  const navigate = useNavigate();
  const [set100List, setSet100List] = useState("");
  const [updateDue, setUpdateDue] = useState<{ isDue: boolean; period: string } | null>(null);

  // Telegram State
  const [telegramToken, setTelegramToken] = useState("");
  const [telegramChatId, setTelegramChatId] = useState("");
  const [enableNotify, setEnableNotify] = useState(false);

  useEffect(() => {
    checkUpdateSchedule();
    // Load Telegram settings
    const config = getTelegramConfig();
    if (config) {
      setTelegramToken(config.botToken);
      setTelegramChatId(config.chatId);
    }
    setEnableNotify(isTelegramEnabled());
  }, []);

  const checkUpdateSchedule = () => {
    const today = new Date();
    const month = today.getMonth() + 1; // 1-12
    const day = today.getDate();

    // Check for June update (for Jul-Dec period)
    if (month === 6 && day >= 15) {
        setUpdateDue({ isDue: true, period: "ครึ่งปีหลัง (ก.ค. - ธ.ค.)" });
    } 
    // Check for December update (for Jan-Jun period)
    else if (month === 12 && day >= 15) {
        setUpdateDue({ isDue: true, period: "ครึ่งปีแรก (ม.ค. - มิ.ย.)" });
    }
  };

  const handleUpdate = () => {
    if (!set100List.trim()) {
      toast.error("กรุณากรอกรายชื่อหุ้น");
      return;
    }

    const stocks = set100List
      .split(/\n|\s+/) // Split by newline or whitespace
      .map(s => s.trim())
      .filter(s => s.length > 0 && /^[A-Z0-9]+$/.test(s)); // Basic validation

    if (stocks.length === 0) {
      toast.error("ไม่พบรายชื่อหุ้นที่ถูกต้อง");
      return;
    }

    console.log("Updating SET100:", stocks);
    toast.success(`อัปเดตรายชื่อ SET100 สำเร็จ (${stocks.length} รายการ)`);
    toast.info("กำลังกลับสู่หน้าหลัก...", { duration: 2000 });

    setTimeout(() => {
      navigate("/");
    }, 2000);
  };

  const handleSaveTelegram = () => {
    if (!telegramToken || !telegramChatId) {
      toast.error("กรุณากรอก Token และ Chat ID");
      return;
    }
    saveTelegramConfig(telegramToken, telegramChatId);
    setTelegramEnabled(enableNotify);
    toast.success("บันทึกการตั้งค่า Telegram เรียบร้อย");
  };

  const handleTestTelegram = async () => {
    if (!telegramToken || !telegramChatId) {
      toast.error("กรุณากรอก Token และ Chat ID ก่อนทดสอบ");
      return;
    }
    toast.info("กำลังส่งข้อความทดสอบ...");
    const success = await sendTestMessage(telegramToken, telegramChatId);
    if (success) {
      toast.success("ส่งข้อความทดสอบสำเร็จ");
    } else {
      toast.error("ส่งข้อความทดสอบล้มเหลว กรุณาตรวจสอบ Token และ Chat ID");
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Header />

        {/* SET100 Settings */}
        <div className="glass-card p-6 space-y-6 animate-slide-up">
          <div>
            <h2 className="text-2xl font-bold mb-2">ตั้งค่ารายชื่อหุ้น (SET100)</h2>
            <p className="text-muted-foreground">จัดการข้อมูลรายชื่อหุ้นสำหรับการสแกน</p>
          </div>

          {updateDue?.isDue && (
            <Alert variant="destructive" className="bg-destructive/10 border-destructive/20">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>แจ้งเตือนการอัปเดต</AlertTitle>
              <AlertDescription>
                ใกล้ถึงเวลาอัปเดตรายชื่อหุ้น SET100 สำหรับรอบ {updateDue.period} แล้ว
                กรุณาตรวจสอบและอัปเดตรายชื่อหุ้นชุดใหม่
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                อัปเดตรายชื่อ SET100
                <span className="text-xs font-normal text-muted-foreground bg-secondary px-2 py-1 rounded-full">
                  ปัจจุบัน: มกราคม 2569
                </span>
              </h3>
            </div>

            <div className="bg-secondary/30 p-4 rounded-lg text-sm text-muted-foreground space-y-2">
              <p><strong>รอบการเปลี่ยนแปลงข้อมูล:</strong></p>
              <ul className="list-disc list-inside ml-2 space-y-1">
                <li>รอบครึ่งปีแรก: เริ่มใช้ 1 มกราคม – 30 มิถุนายน</li>
                <li>รอบครึ่งปีหลัง: เริ่มใช้ 1 กรกฎาคม – 31 ธันวาคม</li>
              </ul>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">รายชื่อหุ้น (คัดลอกและวางที่นี่)</label>
              <Textarea
                placeholder="AAV&#10;ADVANC&#10;AEONTS&#10;..."
                className="font-mono min-h-[300px]"
                value={set100List}
                onChange={(e) => setSet100List(e.target.value)}
              />
              <p className="text-xs text-muted-foreground text-right">
                รองรับการวางข้อมูลแบบรายการแนวตั้งหรือเว้นวรรค
              </p>
            </div>

            <Button onClick={handleUpdate} className="w-full md:w-auto">
              <CheckCircle2 className="w-4 h-4 mr-2" />
              บันทึกข้อมูล
            </Button>
          </div>
        </div>

        {/* Telegram Notification Settings */}
        <div className="glass-card p-6 space-y-6 animate-slide-up delay-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <Bell className="w-6 h-6" />
                การแจ้งเตือน Telegram
              </h2>
              <p className="text-muted-foreground">ตั้งค่าการแจ้งเตือนสัญญาณเทรดผ่าน Telegram Bot</p>
            </div>
            <div className="flex items-center gap-2">
               <Label htmlFor="notify-mode" className="text-sm font-medium">เปิดใช้งาน</Label>
               <Switch 
                  id="notify-mode"
                  checked={enableNotify}
                  onCheckedChange={setEnableNotify}
               />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="bot-token">Telegram Bot Token</Label>
              <Input 
                id="bot-token"
                type="password"
                placeholder="123456789:ABCdefGhI..."
                value={telegramToken}
                onChange={(e) => setTelegramToken(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                รับ Token จาก @BotFather
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="chat-id">Chat ID</Label>
              <Input 
                id="chat-id"
                placeholder="-100xxxxxxxxx หรือ User ID"
                value={telegramChatId}
                onChange={(e) => setTelegramChatId(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                ID ของห้องแชทหรือกลุ่มที่ต้องการรับแจ้งเตือน
              </p>
            </div>
          </div>

          <div className="bg-secondary/30 p-4 rounded-lg space-y-3">
             <h4 className="font-semibold text-sm">ตัวอย่างข้อความแจ้งเตือน:</h4>
             <div className="bg-background p-3 rounded border text-sm font-mono space-y-1">
                <p>📊 <b>สัญญาณเทรดใหม่: PTT</b></p>
                <p>💰 ราคาปัจจุบัน: ฿34.50</p>
                <p>🛒 ราคาซื้อ: ฿34.25</p>
                <p>🎯 ราคาเป้าหมาย: ฿36.00</p>
                <p>🛑 ราคาตัดขาดทุน: ฿33.00</p>
             </div>
          </div>

          <div className="flex flex-col md:flex-row gap-3">
            <Button onClick={handleSaveTelegram} className="flex-1 md:flex-none">
              <Save className="w-4 h-4 mr-2" />
              บันทึกการตั้งค่า
            </Button>
            <Button variant="outline" onClick={handleTestTelegram} className="flex-1 md:flex-none">
              <Send className="w-4 h-4 mr-2" />
              ทดสอบการส่งข้อความ
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
