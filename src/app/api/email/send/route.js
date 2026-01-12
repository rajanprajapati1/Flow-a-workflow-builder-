import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

// Create reusable transporter
const transporter = nodemailer.createTransport({
 service: 'gmail',
 auth: {
  user: process.env.GMAIL_USER,
  pass: process.env.GMAIL_APP_PASSWORD,
 },
});

export async function POST(request) {
 try {
  const { to, subject, body, isHtml = false, attachments = [] } = await request.json();

  if (!to || !subject || !body) {
   return NextResponse.json(
    { success: false, message: 'To, subject, and body are required' },
    { status: 400 }
   );
  }

  const mailOptions = {
   from: process.env.GMAIL_USER,
   to,
   subject,
   [isHtml ? 'html' : 'text']: body,
  };

  if (attachments.length > 0) {
   mailOptions.attachments = attachments;
  }

  const info = await transporter.sendMail(mailOptions);

  return NextResponse.json({
   success: true,
   messageId: info.messageId,
   response: info.response,
  });
 } catch (error) {
  console.error('Email send error:', error);
  return NextResponse.json(
   { success: false, message: error.message || 'Failed to send email' },
   { status: 500 }
  );
 }
}
