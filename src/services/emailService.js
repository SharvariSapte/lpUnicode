import nodemailer from "nodemailer"
import 'dotenv/config'
import transporter from "../../config/mailer.js"
export async function sendRegiMail(user){
    try {
  const info = await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: user.email, 
    subject: "Successful Registration",
    text: "Dear user, Welcome onboard! You have been successfully registered.",
  })

  console.log("Message sent:", info.messageId)
} catch (err) {
  console.log("Error while sending mail:", err)
}
}

export async function sendLoginMail(user){
    try {
  const info = await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: user.email, 
    subject: "Successful Login",
    text: "Dear user, You have logged in successfully!",
  })
  console.log("Message sent:", info.messageId)
} catch (err) {
  console.log("Error while sending mail:", err)
}
}