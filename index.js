const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// ✅ ADD THIS HERE
app.get("/", (req, res) => {
  res.send("RAI Metals API is running 🚀");
});

// ✅ Titan SMTP (CORRECT)
const transporter = nodemailer.createTransport({
  host: "smtp.zoho.com",
  port: 465,
  secure: true, // use SSL
  auth: {
    user: process.env.ZOHO_USER,
    pass: process.env.ZOHO_PASS,
  },
});

// ✅ Debug (remove later)
console.log("ZOHO_USER:", process.env.ZOHO_USER);
console.log("ZOHO_PASS:", process.env.ZOHO_PASS ? "Loaded" : "Missing");

// Verify SMTP connection
transporter.verify((error, success) => {
  if (error) {
    console.error("SMTP ERROR:", error);
  } else {
    console.log("SMTP READY");
  }
});

app.post("/api/contact", async (req, res) => {
  const { name, email, subject, phone, message, captcha, captchaCode } = req.body;

  console.log("Received contact form submission:", { name, email, subject, phone, message, captcha, captchaCode });

  // Validation
  if (!name || name.length < 2 || !/^[a-zA-Z\s]+$/.test(name)) {
    return res.status(400).json({ message: "Invalid name" });
  }

  if (!email || !/\S+@\S+\.\S+/.test(email)) {
    return res.status(400).json({ message: "Invalid email" });
  }

  if (phone && !/^\d{10}$/.test(phone)) {
    return res.status(400).json({ message: "Invalid phone number" });
  }

  if (!subject || subject.length < 5) {
    return res.status(400).json({ message: "Subject must be at least 5 characters" });
  }

  if (!message || message.length < 10) {
    return res.status(400).json({ message: "Message must be at least 10 characters" });
  }

  if (!captcha || !captchaCode || captcha !== captchaCode) {
    return res.status(400).json({ message: "Invalid CAPTCHA code" });
  }

  const mailOptions = {
    from: `"Website Contact" <${process.env.ZOHO_USER}>`,
    to: process.env.ZOHO_USER, // ✅ YOU receive this
    subject: `New Contact Form Submission: ${subject}`,
    replyTo: email, // ✅ so you can reply directly to user
    html: `
     <head>
    <style>
      @media only screen and (max-width: 600px) {
        .container {
          width: 100% !important;
          padding: 20px !important;
        }
        .content {
          padding: 20px !important;
        }
        h2 {
          font-size: 22px !important;
        }
        a.button {
          font-size: 14px !important;
          padding: 10px 15px !important;
        }
      }
    </style>
  </head>
  <body style="font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f3f4f7;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f3f4f7; padding: 40px 0;">
      <tr>
        <td align="center">
          <table class="container" width="650" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 2px; overflow: hidden; max-width: 650px; width: 100%;">
            <!-- Header -->
            <tr>
              <td align="center" style="background-color: #2D87F0; padding: 20px; color: #ffffff; border-radius: 2px 2px 0 0;">
                <h2 style="margin: 0; font-size: 28px; font-weight: 600;">New Contact Form Submission</h2>
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td class="content" style="padding: 30px; font-size: 16px; line-height: 1.8; color: #444;">
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> <a href="mailto:${email}" style="color: #2D87F0; text-decoration: none;">${email}</a></p>
                <p><strong>Phone:</strong> ${phone || "Not provided"}</p>
                <p><strong>Subject:</strong> ${subject}</p>
                <p><strong>Message:</strong></p>
                <div style="background-color: #f7f7f7; border-left: 5px solid #2D87F0; padding: 20px; font-size: 14px; color: #555;">
        ${message.replace(/\n/g, "<br>")}
      </div>
                <div style="margin-top: 30px; text-align: center;">
                  <a href="mailto:${email}" class="button" style="background-color: #2D87F0; color: white; padding: 12px 20px; text-decoration: none; border-radius: 2px; font-size: 16px; font-weight: 600; display: inline-block;">
                    Reply to this message
                  </a>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="text-align: center; padding: 20px; background-color: #f4f4f4; font-size: 12px; color: #777; border-top: 2px solid #f0f0f0;">
                <p style="margin: 0;">You are receiving this email because someone has submitted a contact form on your website.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>

    `,
    replyTo: email,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent:", info.messageId);

    res.status(200).json({ message: "Message sent successfully" });
  } catch (error) {
    console.log("EMAIL ERROR:", error);
    res.status(500).json({ message: "Failed to send message" });
  }
});

const PORT = process.env.PORT || 7030;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
