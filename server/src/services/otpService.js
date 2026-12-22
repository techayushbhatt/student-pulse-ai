const crypto = require('crypto');
const https = require('https');
const nodemailer = require('nodemailer');

const generateOtpCode = () => {
  return crypto.randomInt(100000, 999999).toString();
};

const hashOtpCode = (otp) => {
  const secret = process.env.JWT_SECRET || 'studentpulse_otp_secret';
  return crypto.createHmac('sha256', secret).update(String(otp).trim()).digest('hex');
};

const maskEmail = (email = '') => {
  const [local, domain] = email.split('@');
  if (!domain) return '***';
  const visible = local.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(2, local.length - 2))}@${domain}`;
};

const buildOtpEmailContent = ({ otp, userName, purpose = 'login' }) => {
  const purposeLabel =
    purpose === 'register'
      ? 'Account Verification'
      : purpose === 'reset'
        ? 'Password Reset Verification'
        : 'Login Verification';

  const actionText =
    purpose === 'register'
      ? 'complete your StudentPulse AI registration'
      : purpose === 'reset'
        ? 'reset your StudentPulse AI account password'
        : 'verify your StudentPulse AI login';

  const subject = `${otp} is your StudentPulse AI ${purposeLabel} OTP`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
      <h2 style="color: #0369a1; margin-top: 0;">StudentPulse AI — ${purposeLabel}</h2>
      <p style="color: #334155; font-size: 14px;">Hi ${userName || 'Student'},</p>
      <p style="color: #334155; font-size: 14px;">Use the 6-digit One-Time Password (OTP) below to ${actionText}. It expires in <strong>5 minutes</strong>.</p>
      <div style="background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 12px; padding: 16px; text-align: center; margin: 20px 0;">
        <span style="font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #0f172a;">${otp}</span>
      </div>
      <p style="color: #64748b; font-size: 12px;">If you did not request this verification code, please ignore this email.</p>
    </div>
  `;

  return { subject, html };
};

/**
 * Primary: Send Email OTP via Brevo Transactional Email API v3 (https://api.brevo.com/v3/smtp/email)
 */
const sendEmailOtpViaBrevoApi = async ({ toEmail, otp, userName, purpose }) => {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    return { sent: false, reason: 'BREVO_API_KEY not configured' };
  }

  const senderEmail = process.env.BREVO_SENDER_EMAIL || process.env.SMTP_USER;
  if (!senderEmail) {
    return {
      sent: false,
      reason: 'BREVO_SENDER_EMAIL (verified sender in Brevo) is not configured in server/.env',
    };
  }

  const senderName = process.env.BREVO_SENDER_NAME || 'StudentPulse AI';
  const { subject, html } = buildOtpEmailContent({ otp, userName, purpose });

  const payload = JSON.stringify({
    sender: { name: senderName, email: senderEmail },
    to: [{ email: toEmail, name: userName || 'Student' }],
    subject,
    htmlContent: html,
  });

  await new Promise((resolve, reject) => {
    const req = https.request(
      'https://api.brevo.com/v3/smtp/email',
      {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'api-key': apiKey,
          'content-type': 'application/json',
          'content-length': Buffer.byteLength(payload),
        },
        timeout: 12000,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            return resolve();
          }
          let errDetail = data.slice(0, 350);
          try {
            const parsed = JSON.parse(data);
            if (parsed?.message) errDetail = parsed.message;
          } catch {}
          reject(new Error(`Brevo API HTTP ${res.statusCode}: ${errDetail}`));
        });
      }
    );

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Brevo API request timeout'));
    });
    req.write(payload);
    req.end();
  });

  return { sent: true, mode: 'live-brevo-api' };
};

/**
 * Secondary: Send Email OTP via Brevo SMTP Relay (smtp-relay.brevo.com:587) or custom SMTP via Nodemailer
 */
const sendEmailOtpViaSmtp = async ({ toEmail, otp, userName, purpose }) => {
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (!smtpUser || !smtpPass) {
    return { sent: false, reason: 'SMTP_USER / SMTP_PASS not configured' };
  }

  const smtpHost = process.env.SMTP_HOST || 'smtp-relay.brevo.com';
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const fromEmail = process.env.BREVO_SENDER_EMAIL || smtpUser;
  const fromName = process.env.BREVO_SENDER_NAME || 'StudentPulse AI Security';

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const { subject, html } = buildOtpEmailContent({ otp, userName, purpose });

  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: toEmail,
    subject,
    html,
  });

  return { sent: true, mode: smtpHost.includes('brevo') ? 'live-brevo-smtp' : 'live-smtp' };
};

const isAcademicDemoAddress = (email = '') => {
  const clean = String(email).trim().toLowerCase();
  return (
    clean === 'harsh.shukla@mca.edu' ||
    clean === 'admin@studentpulse.edu' ||
    /^e2e_.*@mca\.edu$/i.test(clean)
  );
};

/**
 * Deliver Email OTP via Brevo API / Brevo SMTP Relay, with honest fallback reporting if unconfigured
 */
const dispatchOtp = async ({ destination, otp, userName, purpose = 'login' }) => {
  try {
    if (isAcademicDemoAddress(destination)) {
      console.log(`🎓 [DEMO ACCOUNT SANDBOX OTP] To ${destination}: ${otp}`);
      return {
        deliveryMode: 'dev-sandbox',
        maskedDestination: maskEmail(destination),
        notice:
          'Built-in academic demo address (non-routable mailbox). Sandbox OTP shown below so Brevo sender reputation stays clean.',
        devOtpPreview: process.env.NODE_ENV !== 'production' ? otp : null,
      };
    }

    const brevoRes = await sendEmailOtpViaBrevoApi({ toEmail: destination, otp, userName, purpose });
    if (brevoRes.sent) {
      return {
        deliveryMode: 'live-brevo',
        maskedDestination: maskEmail(destination),
        notice: `OTP sent via Brevo to your email (${maskEmail(destination)}). Check Inbox/Spam.`,
        devOtpPreview: null,
      };
    }

    const smtpRes = await sendEmailOtpViaSmtp({ toEmail: destination, otp, userName, purpose });
    if (smtpRes.sent) {
      return {
        deliveryMode: 'live-email',
        maskedDestination: maskEmail(destination),
        notice: `OTP sent to your email (${maskEmail(destination)}). Check Inbox/Spam.`,
        devOtpPreview: null,
      };
    }

    console.log(`📧 [DEV SANDBOX EMAIL OTP] To ${destination}: ${otp}`);
    return {
      deliveryMode: 'dev-sandbox',
      maskedDestination: maskEmail(destination),
      notice:
        'Brevo Email credentials (BREVO_API_KEY + BREVO_SENDER_EMAIL, or SMTP_USER + SMTP_PASS) are not configured in server/.env. Local Dev Sandbox OTP shown below.',
      devOtpPreview: process.env.NODE_ENV !== 'production' ? otp : null,
    };
  } catch (err) {
    console.warn('⚠️ Brevo Email OTP delivery error:', err.message);
    return {
      deliveryMode: 'dev-sandbox',
      maskedDestination: maskEmail(destination),
      notice: `Brevo email delivery failed (${err.message}). Local Dev Sandbox OTP shown below.`,
      devOtpPreview: process.env.NODE_ENV !== 'production' ? otp : null,
    };
  }
};

module.exports = {
  generateOtpCode,
  hashOtpCode,
  maskEmail,
  dispatchOtp,
};
