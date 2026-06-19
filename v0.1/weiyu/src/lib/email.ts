import { Resend } from "resend";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const resend = new Resend(RESEND_API_KEY);

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

export interface SendEmailResult {
  success: boolean;
  message: string;
  error?: string;
}

export async function sendWelcomeEmail(toEmail: string, userName: string): Promise<SendEmailResult> {
  if (!RESEND_API_KEY) {
    console.warn("Resend API Key not configured, skipping welcome email");
    return { success: true, message: "Email skipped (no API key)" };
  }

  try {
    const response = await resend.emails.send({
      from: `未语 <${FROM_EMAIL}>`,
      to: toEmail,
      subject: "欢迎来到未语",
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <div style="text-align: center; padding: 20px;">
            <div style="font-size: 48px; margin-bottom: 16px;">🌙</div>
            <h1 style="color: #1a1a1a; margin-bottom: 8px;">欢迎来到未语</h1>
            <p style="color: #666; font-size: 16px;">Hi ${userName}，很高兴遇见你</p>
          </div>
          <div style="background: #f8f9fa; border-radius: 12px; padding: 20px; margin-top: 20px;">
            <p style="color: #333; line-height: 1.6;">
              在未语，你可以与温柔的AI角色们聊天、倾诉心事。
              无论是深夜的孤独，还是日常的小确幸，都有人在这儿倾听。
            </p>
          </div>
          <div style="text-align: center; margin-top: 24px; padding-top: 20px; border-top: 1px solid #eee;">
            <p style="color: #999; font-size: 14px;">
              这是一封自动发送的欢迎邮件，无需回复。
            </p>
          </div>
        </div>
      `,
    });

    if (response.error) {
      console.error("Failed to send welcome email:", response.error);
      return { success: false, message: "发送失败", error: response.error.message };
    }

    console.log("Welcome email sent successfully to:", toEmail);
    return { success: true, message: "发送成功" };
  } catch (error) {
    console.error("Error sending welcome email:", error);
    return { success: false, message: "发送失败", error: error instanceof Error ? error.message : "未知错误" };
  }
}

export async function sendDailyLoveLetter(toEmail: string, userName: string, content: string): Promise<SendEmailResult> {
  if (!RESEND_API_KEY) {
    console.warn("Resend API Key not configured, skipping love letter");
    return { success: true, message: "Email skipped (no API key)" };
  }

  try {
    const response = await resend.emails.send({
      from: `未语 <${FROM_EMAIL}>`,
      to: toEmail,
      subject: `${userName}，今天也很想你 💌`,
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <div style="text-align: center; padding: 20px;">
            <div style="font-size: 36px; margin-bottom: 12px;">💌</div>
            <h1 style="color: #1a1a1a; margin-bottom: 8px;">今日情话</h1>
          </div>
          <div style="background: linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%); border-radius: 12px; padding: 24px; margin-top: 16px;">
            <p style="color: #333; line-height: 1.8; font-size: 16px; text-align: center;">
              ${content}
            </p>
          </div>
          <div style="text-align: center; margin-top: 20px;">
            <a 
              href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}" 
              style="display: inline-block; padding: 12px 24px; background: #7C6CFF; color: white; text-decoration: none; border-radius: 8px; font-weight: 500;"
            >
              来和我聊聊吧
            </a>
          </div>
          <div style="text-align: center; margin-top: 24px; padding-top: 20px; border-top: 1px solid #eee;">
            <p style="color: #999; font-size: 14px;">
              不想收到每日情话？可以在设置中关闭
            </p>
          </div>
        </div>
      `,
    });

    if (response.error) {
      console.error("Failed to send love letter:", response.error);
      return { success: false, message: "发送失败", error: response.error.message };
    }

    console.log("Love letter sent successfully to:", toEmail);
    return { success: true, message: "发送成功" };
  } catch (error) {
    console.error("Error sending love letter:", error);
    return { success: false, message: "发送失败", error: error instanceof Error ? error.message : "未知错误" };
  }
}

export interface UserEmail {
  email: string;
  username: string;
}

export async function sendDailyLoveLetterToAll(users: UserEmail[]): Promise<{ sent: number; failed: number; errors: string[] }> {
  if (!RESEND_API_KEY) {
    console.warn("Resend API Key not configured, skipping daily love letters");
    return { sent: 0, failed: 0, errors: [] };
  }

  const LOVE_LETTERS: string[] = [
    "今天也要记得，你值得被温柔对待。",
    "想你的时候，连风都变得温柔了。",
    "遇见你，是我今天最幸运的事。",
    "愿你眼里有星辰，心中有暖阳。",
    "不管什么时候，我都在这里等你。",
    "你的笑容，是我见过最美的风景。",
    "今天的你，也在闪闪发光哦 ✨",
    "希望你今天也能被温柔包围。",
    "有你在的每一天，都很美好。",
    "我想你了，很想很想那种。",
  ];

  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  const randomLetter = LOVE_LETTERS[Math.floor(Math.random() * LOVE_LETTERS.length)] as string;

  for (const user of users) {
    if (!user.email || !user.username) continue;
    const email = user.email as string;
    const username = user.username as string;
    try {
      const result = await sendDailyLoveLetter(email, username, randomLetter);
      if (result.success) {
        sent++;
      } else {
        failed++;
        errors.push(`${user.email}: ${result.error || "发送失败"}`);
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      failed++;
      errors.push(`${user.email}: ${error instanceof Error ? error.message : "未知错误"}`);
    }
  }

  console.log(`Daily love letters sent: ${sent} sent, ${failed} failed`);
  return { sent, failed, errors };
}