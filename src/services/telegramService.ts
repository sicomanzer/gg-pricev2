
interface TelegramConfig {
  botToken: string;
  chatId: string;
}

interface StockNotification {
  symbol: string;
  currentPrice: number;
  entryPoint: number;
  targetPrice: number;
  stopLoss: number;
}

export const getTelegramConfig = (): TelegramConfig | null => {
  const token = localStorage.getItem('telegram_bot_token');
  const chatId = localStorage.getItem('telegram_chat_id');
  
  if (token && chatId) {
    return { botToken: token, chatId };
  }
  return null;
};

export const saveTelegramConfig = (token: string, chatId: string) => {
  localStorage.setItem('telegram_bot_token', token);
  localStorage.setItem('telegram_chat_id', chatId);
};

export const isTelegramEnabled = (): boolean => {
  return localStorage.getItem('telegram_enabled') === 'true';
};

export const setTelegramEnabled = (enabled: boolean) => {
  localStorage.setItem('telegram_enabled', String(enabled));
};

export const sendTelegramNotification = async (stock: StockNotification): Promise<boolean> => {
  const config = getTelegramConfig();
  if (!config || !isTelegramEnabled()) return false;

  const message = `
📊 <b>สัญญาณเทรดใหม่: ${stock.symbol}</b>
💰 ราคาปัจจุบัน: ฿${stock.currentPrice.toFixed(2)}
🛒 ราคาซื้อ: ฿${stock.entryPoint.toFixed(2)}
🎯 ราคาเป้าหมาย: ฿${stock.targetPrice.toFixed(2)}
🛑 ราคาตัดขาดทุน: ฿${stock.stopLoss.toFixed(2)}
  `.trim();

  try {
    const response = await fetch(`https://api.telegram.org/bot${config.botToken}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: config.chatId,
        text: message,
        parse_mode: 'HTML',
      }),
    });

    if (!response.ok) {
      console.error('Telegram API Error:', await response.text());
      return false;
    }

    return true;
  } catch (error) {
    console.error('Failed to send Telegram message:', error);
    return false;
  }
};

export const sendTestMessage = async (token: string, chatId: string): Promise<boolean> => {
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: '🔔 <b>ทดสอบการแจ้งเตือนจาก GG-Price</b>\n\nระบบพร้อมใช้งานสำหรับการแจ้งเตือนสัญญาณเทรด',
        parse_mode: 'HTML',
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('Test message failed:', error);
    return false;
  }
};
