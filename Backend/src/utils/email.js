const nodemailer = require('nodemailer');
const logger = require('./logger');

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER || process.env.EMAIL_USER,
        pass: process.env.SMTP_PASS || process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_FROM || '"TIMS Team" <no-reply@tims.com>',
      to,
      subject,
      text,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    logger.info(`Email dispatched successfully to ${to}: Message ID: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error(`Email dispatch failure to ${to}: ${error.message}`);
    // Safe fallback: do not throw to avoid crashing requests due to SMTP credentials being draft
    return null;
  }
};

module.exports = { sendEmail };
