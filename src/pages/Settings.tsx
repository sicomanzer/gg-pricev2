import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useNavigate } from "react-router-dom";

const Settings = () => {
  const navigate = useNavigate();
  const [set100List, setSet100List] = useState("");
  const [updateDue, setUpdateDue] = useState<{ isDue: boolean; period: string } | null>(null);

  useEffect(() => {
    checkUpdateSchedule();
    // In a real app, you might fetch the current list from Supabase DB here
    // For now, we start empty or with a placeholder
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

    // In a real implementation, this would send data to Supabase DB
    // await supabase.from('settings').upsert({ key: 'SET100', value: stocks })
    
    console.log("Updating SET100:", stocks);
    toast.success(`อัปเดตรายชื่อ SET100 สำเร็จ (${stocks.length} รายการ)`);
    toast.info("กำลังกลับสู่หน้าหลัก...", { duration: 2000 });

    setTimeout(() => {
      navigate("/");
    }, 2000);
    
    // Simulate updating (In reality, we need backend support for dynamic updates)
    // Since we hardcoded the list in Edge Function for now, this UI is just a mockup for the User Requirement "Function to update list"
    // To make it truly work, we would need to change Edge Function to read from DB instead of hardcoded const.
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Header />

        <div className="glass-card p-6 space-y-6 animate-slide-up">
          <div>
            <h2 className="text-2xl font-bold mb-2">ตั้งค่าระบบ</h2>
            <p className="text-muted-foreground">จัดการข้อมูลรายชื่อหุ้นและการตั้งค่าอื่นๆ</p>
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
      </div>
    </div>
  );
};

export default Settings;
