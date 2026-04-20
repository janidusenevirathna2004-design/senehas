import { Router, type IRouter } from "express";
import nodemailer from "nodemailer";
import { logger } from "../lib/logger";

const router: IRouter = Router();

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function createTransporter() {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 587;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (smtpHost && smtpUser && smtpPass) {
    return nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
  }

  logger.warn("SMTP credentials not configured — emails will not be sent");
  return null;
}

router.post("/contact", async (req, res): Promise<void> => {
  const { name, email, subject, message, to } = req.body as {
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
    to?: string;
  };

  if (!name || !email || !subject || !message) {
    res.status(400).json({ error: "Missing required fields: name, email, subject, message" });
    return;
  }

  if (!isValidEmail(email)) {
    res.status(400).json({ error: "Invalid email address" });
    return;
  }

  const recipient = to && isValidEmail(to) ? to : "info@senehas.lk";

  const transporter = createTransporter();

  if (transporter) {
    try {
      await transporter.sendMail({
        from: `"SENEHAS Website" <${process.env.SMTP_USER}>`,
        to: recipient,
        replyTo: email,
        subject: `[SENEHAS Contact] ${subject}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0D0D0D; color: #F5F0E8; padding: 32px;">
            <div style="text-align: center; margin-bottom: 24px;">
              <h1 style="color: #B8965A; font-size: 28px; margin: 0; letter-spacing: 4px;">SENEHAS</h1>
              <p style="color: #6B6560; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; margin: 4px 0 0;">Contact Form Submission</p>
            </div>
            <div style="border: 1px solid rgba(184,150,90,0.2); padding: 24px; margin-bottom: 16px;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="color: #6B6560; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; padding: 8px 0; border-bottom: 1px solid rgba(184,150,90,0.1);">Name</td><td style="color: #F5F0E8; padding: 8px 0; border-bottom: 1px solid rgba(184,150,90,0.1);">${name}</td></tr>
                <tr><td style="color: #6B6560; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; padding: 8px 0; border-bottom: 1px solid rgba(184,150,90,0.1);">Email</td><td style="color: #F5F0E8; padding: 8px 0; border-bottom: 1px solid rgba(184,150,90,0.1);"><a href="mailto:${email}" style="color: #B8965A;">${email}</a></td></tr>
                <tr><td style="color: #6B6560; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; padding: 8px 0; border-bottom: 1px solid rgba(184,150,90,0.1);">Subject</td><td style="color: #F5F0E8; padding: 8px 0; border-bottom: 1px solid rgba(184,150,90,0.1);">${subject}</td></tr>
              </table>
            </div>
            <div style="border: 1px solid rgba(184,150,90,0.2); padding: 24px; margin-bottom: 16px;">
              <p style="color: #6B6560; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 0 0 12px;">Message</p>
              <p style="color: #F5F0E8; line-height: 1.7; margin: 0; white-space: pre-wrap;">${message}</p>
            </div>
            <p style="color: #6B6560; font-size: 11px; text-align: center; margin-top: 24px;">Sent from senehas.lk · info@senehas.lk · +94 71 765 2027</p>
          </div>
        `,
        text: `New contact form from SENEHAS website\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
      });
      req.log.info({ name, email, subject }, "Contact email sent successfully");
    } catch (err) {
      req.log.error({ err }, "Failed to send contact email");
      res.status(500).json({ error: "Failed to send email", fallback: "whatsapp" });
      return;
    }
  } else {
    req.log.info({ name, email, subject }, "Contact form received (no SMTP configured)");
  }

  res.status(200).json({ success: true, message: "Message received. We will respond within 24 hours." });
});

router.post("/order", async (req, res): Promise<void> => {
  const {
    productName,
    productType,
    price,
    color,
    size,
    quantity,
    customerName,
    customerPhone,
    customerEmail,
    deliveryAddress,
    notes,
  } = req.body as {
    productName?: string;
    productType?: string;
    price?: string;
    color?: string;
    size?: string;
    quantity?: number;
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
    deliveryAddress?: string;
    notes?: string;
  };

  if (!productName || !size || !color || !quantity || !customerName || !customerPhone || !deliveryAddress) {
    res.status(400).json({ error: "Missing required order fields" });
    return;
  }

  const unitPrice = price ? parseInt(price.replace(/\D/g, "")) : 0;
  const totalPrice = unitPrice * (quantity || 1);

  const transporter = createTransporter();

  if (transporter) {
    try {
      await transporter.sendMail({
        from: `"SENEHAS Website" <${process.env.SMTP_USER}>`,
        to: "info@senehas.lk",
        subject: `[NEW ORDER] ${productName} × ${quantity} — ${customerName}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0D0D0D; color: #F5F0E8; padding: 32px;">
            <div style="text-align: center; margin-bottom: 24px;">
              <h1 style="color: #B8965A; font-size: 28px; margin: 0; letter-spacing: 4px;">SENEHAS</h1>
              <p style="color: #6B6560; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; margin: 4px 0 0;">New Order Received</p>
            </div>
            <div style="background: rgba(184,150,90,0.1); border: 1px solid rgba(184,150,90,0.3); padding: 20px; margin-bottom: 16px; text-align: center;">
              <p style="color: #B8965A; font-size: 22px; margin: 0; font-weight: bold;">${productName}</p>
              <p style="color: #6B6560; font-size: 12px; margin: 4px 0 0; letter-spacing: 2px; text-transform: uppercase;">${productType ?? ""}</p>
              <p style="color: #F5F0E8; font-size: 18px; margin: 12px 0 0;">LKR ${totalPrice.toLocaleString()}</p>
            </div>
            <div style="border: 1px solid rgba(184,150,90,0.2); padding: 20px; margin-bottom: 16px;">
              <p style="color: #6B6560; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 0 0 12px; border-bottom: 1px solid rgba(184,150,90,0.1); padding-bottom: 8px;">Order Details</p>
              <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="color: #6B6560; font-size: 11px; padding: 6px 0;">Colour</td><td style="color: #F5F0E8;">${color}</td></tr>
                <tr><td style="color: #6B6560; font-size: 11px; padding: 6px 0;">Size</td><td style="color: #F5F0E8;">${size}</td></tr>
                <tr><td style="color: #6B6560; font-size: 11px; padding: 6px 0;">Quantity</td><td style="color: #F5F0E8;">${quantity}</td></tr>
                <tr><td style="color: #6B6560; font-size: 11px; padding: 6px 0;">Unit Price</td><td style="color: #F5F0E8;">${price ?? ""}</td></tr>
                <tr><td style="color: #B8965A; font-size: 12px; font-weight: bold; padding: 6px 0;">Total</td><td style="color: #B8965A; font-weight: bold;">LKR ${totalPrice.toLocaleString()}</td></tr>
              </table>
            </div>
            <div style="border: 1px solid rgba(184,150,90,0.2); padding: 20px; margin-bottom: 16px;">
              <p style="color: #6B6560; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 0 0 12px; border-bottom: 1px solid rgba(184,150,90,0.1); padding-bottom: 8px;">Customer Details</p>
              <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="color: #6B6560; font-size: 11px; padding: 6px 0;">Name</td><td style="color: #F5F0E8;">${customerName}</td></tr>
                <tr><td style="color: #6B6560; font-size: 11px; padding: 6px 0;">Phone</td><td style="color: #F5F0E8;"><a href="tel:${customerPhone}" style="color: #B8965A;">${customerPhone}</a></td></tr>
                ${customerEmail ? `<tr><td style="color: #6B6560; font-size: 11px; padding: 6px 0;">Email</td><td style="color: #F5F0E8;"><a href="mailto:${customerEmail}" style="color: #B8965A;">${customerEmail}</a></td></tr>` : ""}
                <tr><td style="color: #6B6560; font-size: 11px; padding: 6px 0;">Address</td><td style="color: #F5F0E8;">${deliveryAddress}</td></tr>
                ${notes ? `<tr><td style="color: #6B6560; font-size: 11px; padding: 6px 0;">Notes</td><td style="color: #F5F0E8;">${notes}</td></tr>` : ""}
              </table>
            </div>
            <div style="text-align: center; padding: 16px;">
              <a href="https://wa.me/94717652027" style="display: inline-block; background: #25D366; color: white; padding: 12px 24px; text-decoration: none; font-size: 13px; letter-spacing: 1px;">Reply via WhatsApp</a>
            </div>
            <p style="color: #6B6560; font-size: 11px; text-align: center; margin-top: 16px;">Order via senehas.lk · info@senehas.lk · +94 71 765 2027</p>
          </div>
        `,
        text: `NEW ORDER from SENEHAS\n\nProduct: ${productName}\nColour: ${color}\nSize: ${size}\nQty: ${quantity}\nTotal: LKR ${totalPrice}\n\nCustomer: ${customerName}\nPhone: ${customerPhone}\nAddress: ${deliveryAddress}\n${notes ? `Notes: ${notes}` : ""}`,
      });
      req.log.info({ customerName, product: productName }, "Order email sent");
    } catch (err) {
      req.log.error({ err }, "Failed to send order email");
      res.status(500).json({ error: "Failed to send order email", fallback: "whatsapp" });
      return;
    }
  } else {
    req.log.info({ customerName, product: productName }, "Order received (no SMTP configured)");
  }

  res.status(200).json({ success: true, message: "Order received! We will confirm via WhatsApp shortly." });
});

export default router;
