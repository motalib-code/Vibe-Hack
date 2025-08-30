const nodemailer = require('nodemailer');
const User = require('../models/User');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendBlogStatusChange(userId, blogTitle, newStatus) {
    try {
      const user = await User.findById(userId);
      if (!user || !user.email) return;

      const mailOptions = {
        from: process.env.SMTP_FROM,
        to: user.email,
        subject: `Blog Status Update: ${blogTitle}`,
        html: `
          <h2>Blog Status Update</h2>
          <p>Your blog "${blogTitle}" has been ${newStatus}.</p>
          <p>Log in to your dashboard to view more details.</p>
        `,
      };

      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Email notification error:', error);
    }
  }

  async sendFollowerNotification(userId, followerName) {
    try {
      const user = await User.findById(userId);
      if (!user || !user.email) return;

      const mailOptions = {
        from: process.env.SMTP_FROM,
        to: user.email,
        subject: `New Follower: ${followerName}`,
        html: `
          <h2>New Follower</h2>
          <p>${followerName} is now following you!</p>
          <p>Log in to your profile to see your followers.</p>
        `,
      };

      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Email notification error:', error);
    }
  }

  async sendCommentNotification(userId, blogTitle, commenterName) {
    try {
      const user = await User.findById(userId);
      if (!user || !user.email) return;

      const mailOptions = {
        from: process.env.SMTP_FROM,
        to: user.email,
        subject: `New Comment on "${blogTitle}"`,
        html: `
          <h2>New Comment</h2>
          <p>${commenterName} commented on your blog "${blogTitle}"</p>
          <p>Log in to view and respond to the comment.</p>
        `,
      };

      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Email notification error:', error);
    }
  }
}

module.exports = new EmailService();
