/**
 * Email Service using Resend
 * خدمة إرسال الإيميلات باستخدام Resend
 */

import { Resend } from "resend";

// Initialize Resend client
const getResendClient = () => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }
  return new Resend(apiKey);
};

// Sender configuration - Updated per requirements
const SENDER_EMAIL = "info@getnasaq.com";
const SENDER_NAME = "نَسق | Nasaq";
const REPLY_TO_EMAIL = "support@getnasaq.com";

export type SendMagicLinkEmailParams = {
  to: string;
  magicLink: string;
  expiresInMinutes?: number;
};

export type SendEmailResult = {
  success: boolean;
  messageId?: string;
  error?: string;
};

/**
 * Generate Magic Link email HTML template - Arabic primary, 10 min expiry, single-use notice
 */
function generateMagicLinkEmailHtml(params: {
  magicLink: string;
  expiresInMinutes: number;
}): string {
  const { magicLink, expiresInMinutes } = params;
  
  return `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>تسجيل الدخول - نَسق</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&display=swap');
    
    body {
      margin: 0;
      padding: 0;
      font-family: 'Tajawal', 'Segoe UI', Arial, sans-serif;
      background-color: #f8f4f3;
      direction: rtl;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    
    .email-container {
      max-width: 600px;
      margin: 0 auto;
    }
    
    .cta-button {
      display: inline-block;
      padding: 18px 56px;
      background: linear-gradient(135deg, #722F37 0%, #8B3A42 100%);
      color: var(--white) !important;
      text-decoration: none;
      font-size: 18px;
      font-weight: 700;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(114, 47, 55, 0.35);
      transition: all 0.3s ease;
    }
    
    .cta-button:hover {
      box-shadow: 0 6px 24px rgba(114, 47, 55, 0.45);
      transform: translateY(-2px);
    }
    
    @media only screen and (max-width: 600px) {
      .email-container {
        width: 100% !important;
      }
      .content-padding {
        padding: 24px 20px !important;
      }
      .cta-button {
        padding: 16px 40px !important;
        font-size: 16px !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; font-family: 'Tajawal', 'Segoe UI', Arial, sans-serif; background-color: #f8f4f3; direction: rtl;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f8f4f3;">
    <tr>
      <td align="center" style="padding: 40px 16px;">
        <table role="presentation" class="email-container" style="width: 100%; max-width: 600px; border-collapse: collapse; background-color: var(--white); border-radius: 20px; box-shadow: 0 8px 40px rgba(0, 0, 0, 0.08); overflow: hidden;">
          
          <!-- Header with Logo -->
          <tr>
            <td style="padding: 48px 40px 32px; text-align: center; background: linear-gradient(135deg, #722F37 0%, #8B3A42 50%, #722F37 100%);">
              <!-- Logo Circle -->
              <div style="display: inline-block; width: 88px; height: 88px; background-color: rgba(255, 255, 255, 0.15); border-radius: 50%; margin-bottom: 20px; border: 3px solid rgba(255, 255, 255, 0.25);">
                <table role="presentation" style="width: 100%; height: 100%;">
                  <tr>
                    <td align="center" valign="middle">
                      <span style="font-size: 36px; color: var(--white); font-weight: 700;">ن</span>
                    </td>
                  </tr>
                </table>
              </div>
              <h1 style="color: var(--white); font-size: 32px; font-weight: 700; margin: 0; letter-spacing: 1px;">نَسق</h1>
              <p style="color: rgba(255, 255, 255, 0.85); font-size: 15px; margin: 10px 0 0; font-weight: 500;">منصة تنظيم المناسبات والفعاليات</p>
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td class="content-padding" style="padding: 48px 40px;">
              <!-- Welcome Icon -->
              <div style="text-align: center; margin-bottom: 24px;">
                <span style="display: inline-block; width: 64px; height: 64px; background: linear-gradient(135deg, #f8f4f3 0%, #efe9e8 100%); border-radius: 50%; line-height: 64px; font-size: 28px;">🔐</span>
              </div>
              
              <h2 style="color: #1a1a1a; font-size: 26px; font-weight: 700; margin: 0 0 20px; text-align: center; line-height: 1.4;">
                تسجيل الدخول إلى حسابك
              </h2>
              
              <p style="color: #4a4a4a; font-size: 17px; line-height: 1.9; margin: 0 0 32px; text-align: center;">
                اضغط على الزر أدناه لتسجيل الدخول إلى حسابك في نَسق بشكل آمن وسريع.
              </p>
              
              <!-- CTA Button -->
              <table role="presentation" style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td align="center" style="padding: 8px 0 32px;">
                    <a href="${magicLink}" 
                       class="cta-button"
                       style="display: inline-block; padding: 18px 56px; background: linear-gradient(135deg, #722F37 0%, #8B3A42 100%); color: var(--white); text-decoration: none; font-size: 18px; font-weight: 700; border-radius: 12px; box-shadow: 0 4px 20px rgba(114, 47, 55, 0.35);">
                      ✨ تسجيل الدخول الآن
                    </a>
                  </td>
                </tr>
              </table>
              
              <!-- Important Notices -->
              <div style="background: linear-gradient(135deg, #fff9f0 0%, #fef6ee 100%); border-radius: 16px; padding: 24px; margin-bottom: 24px; border: 1px solid #fde8d7;">
                <table role="presentation" style="width: 100%;">
                  <tr>
                    <td style="width: 40px; vertical-align: top;">
                      <span style="font-size: 20px;">⏱️</span>
                    </td>
                    <td>
                      <p style="color: #b45309; font-size: 15px; font-weight: 600; margin: 0 0 4px;">
                        صلاحية الرابط
                      </p>
                      <p style="color: #92400e; font-size: 14px; margin: 0; line-height: 1.6;">
                        هذا الرابط صالح لمدة <strong>${expiresInMinutes} دقائق</strong> فقط من وقت الإرسال.
                      </p>
                    </td>
                  </tr>
                </table>
              </div>
              
              <div style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border-radius: 16px; padding: 24px; margin-bottom: 24px; border: 1px solid #bae6fd;">
                <table role="presentation" style="width: 100%;">
                  <tr>
                    <td style="width: 40px; vertical-align: top;">
                      <span style="font-size: 20px;">🔒</span>
                    </td>
                    <td>
                      <p style="color: #0369a1; font-size: 15px; font-weight: 600; margin: 0 0 4px;">
                        استخدام مرة واحدة
                      </p>
                      <p style="color: #0c4a6e; font-size: 14px; margin: 0; line-height: 1.6;">
                        هذا الرابط يمكن استخدامه <strong>مرة واحدة فقط</strong>. بعد الضغط عليه، سيتم إلغاؤه تلقائياً.
                      </p>
                    </td>
                  </tr>
                </table>
              </div>
              
              <!-- Alternative Link -->
              <div style="background-color: #f8f4f3; border-radius: 12px; padding: 20px; margin-top: 8px;">
                <p style="color: #666666; font-size: 13px; margin: 0 0 12px; text-align: center;">
                  إذا لم يعمل الزر، انسخ الرابط التالي والصقه في المتصفح:
                </p>
                <div style="background-color: var(--white); border-radius: 8px; padding: 12px; border: 1px solid #e5e5e5;">
                  <p style="color: #722F37; font-size: 11px; word-break: break-all; margin: 0; text-align: center; direction: ltr; font-family: 'Courier New', monospace;">
                    ${magicLink}
                  </p>
                </div>
              </div>
            </td>
          </tr>
          
          <!-- Security Notice -->
          <tr>
            <td style="padding: 0 40px 32px;">
              <div style="border-top: 1px solid #e5e5e5; padding-top: 24px;">
                <table role="presentation" style="width: 100%;">
                  <tr>
                    <td style="width: 32px; vertical-align: top;">
                      <span style="font-size: 18px;">🛡️</span>
                    </td>
                    <td>
                      <p style="color: #888888; font-size: 13px; line-height: 1.8; margin: 0;">
                        <strong>ملاحظة أمنية:</strong> إذا لم تطلب تسجيل الدخول، يمكنك تجاهل هذا الإيميل بأمان. لن يتم إجراء أي تغييرات على حسابك. إذا كنت تشك في أي نشاط مريب، تواصل معنا على 
                        <a href="mailto:support@getnasaq.com" style="color: #722F37; text-decoration: none;">support@getnasaq.com</a>
                      </p>
                    </td>
                  </tr>
                </table>
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 28px 40px; background: linear-gradient(135deg, #f8f4f3 0%, #f3efee 100%); text-align: center;">
              <p style="color: #722F37; font-size: 16px; font-weight: 700; margin: 0 0 8px;">
                نَسق | Nasaq
              </p>
              <p style="color: #888888; font-size: 12px; margin: 0 0 12px;">
                © ${new Date().getFullYear()} جميع الحقوق محفوظة
              </p>
              <p style="color: #aaaaaa; font-size: 11px; margin: 0;">
                هذا الإيميل تم إرساله تلقائياً، يرجى عدم الرد عليه.
                <br>
                للدعم: <a href="mailto:support@getnasaq.com" style="color: #722F37; text-decoration: none;">support@getnasaq.com</a>
              </p>
            </td>
          </tr>
          
        </table>
        
        <!-- Unsubscribe Footer -->
        <table role="presentation" style="width: 100%; max-width: 600px; margin-top: 24px;">
          <tr>
            <td align="center">
              <p style="color: #999999; font-size: 11px; margin: 0;">
                تم إرسال هذا الإيميل إلى عنوانك المسجل في نَسق.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

/**
 * Generate Magic Link email plain text - Arabic
 */
function generateMagicLinkEmailText(params: {
  magicLink: string;
  expiresInMinutes: number;
}): string {
  const { magicLink, expiresInMinutes } = params;
  
  return `
نَسق | Nasaq
============

تسجيل الدخول إلى حسابك
----------------------

مرحباً،

اضغط على الرابط التالي لتسجيل الدخول إلى حسابك في نَسق:

${magicLink}

⏱️ صلاحية الرابط: ${expiresInMinutes} دقائق فقط

🔒 استخدام مرة واحدة: هذا الرابط يمكن استخدامه مرة واحدة فقط. بعد الضغط عليه، سيتم إلغاؤه تلقائياً.

🛡️ ملاحظة أمنية: إذا لم تطلب تسجيل الدخول، يمكنك تجاهل هذا الإيميل بأمان. لن يتم إجراء أي تغييرات على حسابك.

---
نَسق | Nasaq
© ${new Date().getFullYear()} جميع الحقوق محفوظة

للدعم: support@getnasaq.com
هذا الإيميل تم إرساله تلقائياً، يرجى عدم الرد عليه.
  `.trim();
}

/**
 * Send Magic Link email via Resend
 */
export async function sendMagicLinkEmail(
  params: SendMagicLinkEmailParams
): Promise<SendEmailResult> {
  const { to, magicLink, expiresInMinutes = 10 } = params;
  
  // Check if Resend is configured
  if (!process.env.RESEND_API_KEY) {
    console.warn("[Email] RESEND_API_KEY not configured, skipping email send");
    return {
      success: false,
      error: "Email service not configured",
    };
  }
  
  try {
    const resend = getResendClient();
    
    const { data, error } = await resend.emails.send({
      from: `${SENDER_NAME} <${SENDER_EMAIL}>`,
      replyTo: REPLY_TO_EMAIL,
      to: [to],
      subject: "🔐 تسجيل الدخول إلى نَسق | Magic Link",
      html: generateMagicLinkEmailHtml({ magicLink, expiresInMinutes }),
      text: generateMagicLinkEmailText({ magicLink, expiresInMinutes }),
      tags: [
        { name: "type", value: "magic-link" },
        { name: "app", value: "nasaq" },
        { name: "category", value: "transactional" },
      ],
    });
    
    if (error) {
      console.error("[Email] Failed to send Magic Link email:", error);
      return {
        success: false,
        error: error.message,
      };
    }
    
    console.log("[Email] Magic Link email sent successfully:", {
      messageId: data?.id,
      to,
      expiresInMinutes,
    });
    
    return {
      success: true,
      messageId: data?.id,
    };
  } catch (error) {
    console.error("[Email] Error sending Magic Link email:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Check if email service is configured
 */
export function isEmailServiceConfigured(): boolean {
  return !!process.env.RESEND_API_KEY;
}

/**
 * Test email service connection
 */
export async function testEmailService(): Promise<{
  configured: boolean;
  working: boolean;
  error?: string;
}> {
  if (!isEmailServiceConfigured()) {
    return {
      configured: false,
      working: false,
      error: "RESEND_API_KEY is not configured",
    };
  }
  
  try {
    const resend = getResendClient();
    // Try to get API key info to verify connection
    const { data, error } = await resend.apiKeys.list();
    
    if (error) {
      return {
        configured: true,
        working: false,
        error: error.message,
      };
    }
    
    return {
      configured: true,
      working: true,
    };
  } catch (error) {
    return {
      configured: true,
      working: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Send test email to verify configuration
 */
export async function sendTestEmail(to: string): Promise<SendEmailResult> {
  if (!process.env.RESEND_API_KEY) {
    return {
      success: false,
      error: "RESEND_API_KEY not configured",
    };
  }
  
  try {
    const resend = getResendClient();
    
    const { data, error } = await resend.emails.send({
      from: `${SENDER_NAME} <${SENDER_EMAIL}>`,
      replyTo: REPLY_TO_EMAIL,
      to: [to],
      subject: "✅ اختبار إعداد البريد الإلكتروني - نَسق",
      html: `
        <div dir="rtl" style="font-family: 'Tajawal', Arial, sans-serif; padding: 20px;">
          <h1 style="color: #722F37;">نَسق | Nasaq</h1>
          <p>تم إعداد خدمة البريد الإلكتروني بنجاح! ✅</p>
          <p>هذا إيميل اختباري للتأكد من عمل الإعدادات.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #888; font-size: 12px;">
            © ${new Date().getFullYear()} نَسق - جميع الحقوق محفوظة
          </p>
        </div>
      `,
      text: `نَسق | Nasaq\n\nتم إعداد خدمة البريد الإلكتروني بنجاح!\n\nهذا إيميل اختباري للتأكد من عمل الإعدادات.`,
      tags: [
        { name: "type", value: "test" },
        { name: "app", value: "nasaq" },
      ],
    });
    
    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }
    
    return {
      success: true,
      messageId: data?.id,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
