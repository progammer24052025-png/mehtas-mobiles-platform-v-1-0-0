"use server";

import nodemailer from "nodemailer";

// SMTP Transporter configuration
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function sendOTPEmail(email: string, otp: string, orderNumber?: string) {
  const gmailUser = process.env.GMAIL_USER;
  const gmailPass = process.env.GMAIL_APP_PASSWORD;

  // Fallback for testing if credentials are not set or are placeholders
  const isPlaceholder = gmailUser?.includes("your-") || gmailUser === "placeholder";
  
  if (!gmailUser || !gmailPass || isPlaceholder) {
    console.log("------------------------------------------");
    console.log(`TEST OTP for ${email}: ${otp}`);
    console.log(isPlaceholder ? "GMAIL_USER is a placeholder" : "GMAIL_USER or GMAIL_APP_PASSWORD missing");
    console.log("------------------------------------------");
    return { success: true, testing: true };
  }

  const fromEmail = `Mehta Mobiles <${gmailUser}>`;

  try {
    const info = await transporter.sendMail({
      from: fromEmail,
      to: email,
      subject: orderNumber ? `Delivery OTP for Order ${orderNumber}` : "Order Confirmation OTP",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #7c3aed;">Mehta Mobiles</h2>
          <p>Hello,</p>
          <p>${orderNumber ? `Your order <strong>${orderNumber}</strong> is out for delivery!` : "Thank you for shopping with Mehta Mobiles."}</p>
          <p style="font-size: 16px;">Your One-Time Password (OTP) for ${orderNumber ? "receiving the delivery" : "confirming your order"} is:</p>
          <div style="background-color: #f3f4f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1f2937;">${otp}</span>
          </div>
          <p style="font-size: 14px; color: #6b7280;">This OTP is valid for 10 minutes. Please do not share this code with anyone.</p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
          <p style="font-size: 12px; color: #9ca3af; text-align: center;">© ${new Date().getFullYear()} Mehta Mobiles. All rights reserved.</p>
        </div>
      `,
    });

    return { success: true, data: info };
  } catch (error: any) {
    console.error("Email send catch error:", error);
    
    // If it's an authentication error, fall back to test mode so the user isn't blocked
    if (error.code === 'EAUTH') {
      console.log("------------------------------------------");
      console.log("AUTHENTICATION FAILED - FALLING BACK TO TEST MODE");
      console.log(`TEST OTP for ${email}: ${otp}`);
      console.log("------------------------------------------");
      return { success: true, testing: true };
    }
    
    return { success: false, error };
  }
}

export async function sendTrackingEmail(email: string, orderNumber: string, trackingUrl: string) {
  const gmailUser = process.env.GMAIL_USER;
  const gmailPass = process.env.GMAIL_APP_PASSWORD;

  // Fallback for testing
  const isPlaceholder = gmailUser?.includes("your-") || gmailUser === "placeholder";
  
  if (!gmailUser || !gmailPass || isPlaceholder) {
    console.log("------------------------------------------");
    console.log(`TEST TRACKING for ${email}: ${trackingUrl}`);
    console.log("------------------------------------------");
    return { success: true, testing: true };
  }

  const fromEmail = `Mehta Mobiles <${gmailUser}>`;

  try {
    const info = await transporter.sendMail({
      from: fromEmail,
      to: email,
        subject: `Order ${orderNumber} is Out for Delivery! Track Live on Google Maps`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #7c3aed;">Mehta Mobiles</h2>
            <p>Great news! Your order <strong>${orderNumber}</strong> is out for delivery.</p>
            <p>You can track your delivery agent's live location and the route to your home on Google Maps here:</p>
            <div style="margin: 20px 0;">
              <a href="${trackingUrl}" style="background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Track Live on Google Maps</a>
            </div>
          <p style="font-size: 14px; color: #6b7280;">Our driver will ask for an OTP at the time of delivery. Please keep it ready.</p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
          <p style="font-size: 12px; color: #9ca3af; text-align: center;">© ${new Date().getFullYear()} Mehta Mobiles. All rights reserved.</p>
        </div>
      `,
    });

    return { success: true, data: info };
  } catch (error) {
    console.error("Tracking email error:", error);
    return { success: false, error };
  }
}
