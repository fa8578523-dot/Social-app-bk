import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

export const sendOTPEmail = async (
    email: string,
    otp: string,
    subject: string
): Promise<void> => {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject,
        html: `
      <h2>Social App</h2>
      <p>Your verification code is:</p>
      <h1>${otp}</h1>
      <p>This code expires in 10 minutes.</p>
    `
    });
};