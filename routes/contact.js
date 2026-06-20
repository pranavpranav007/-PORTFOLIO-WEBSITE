const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');
const Contact = require('../models/Contact');

// Helper to get current time in IST
const getISTTimestamp = () => {
  return new Date().toLocaleString('en-US', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'full',
    timeStyle: 'long'
  });
};

// Nodemailer Transporter configuration
const getTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// @route   POST /api/contact
// @desc    Submit a contact form message, save to db, send notification and auto-reply emails
// @access  Public
router.post(
  '/',
  [
    body('name').notEmpty().withMessage('Name is required').isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters').trim(),
    body('email').isEmail().withMessage('Please enter a valid email address').normalizeEmail().trim(),
    body('subject').optional().isLength({ max: 200 }).withMessage('Subject cannot exceed 200 characters').trim(),
    body('message').notEmpty().withMessage('Message is required').isLength({ min: 10, max: 2000 }).withMessage('Message must be between 10 and 2000 characters')
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database offline. Please email pranav2007atwork@gmail.com directly.' });
    }

    const { name, email, subject, message } = req.body;
    const ipAddress = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    try {
      // Save contact to database
      const newContact = await Contact.create({
        name,
        email,
        subject: subject || 'Portfolio Contact',
        message,
        ipAddress
      });

      // Send emails in a try-catch so failure doesn't block the API response
      try {
        const transporter = getTransporter();
        const istTime = getISTTimestamp();

        // 1. Email to Sripranav (Owner)
        const ownerMailOptions = {
          from: `"sripranav Portfolio" <${process.env.EMAIL_USER}>`,
          to: process.env.EMAIL_TO || 'pranav2007atwork@gmail.com',
          subject: `💼 Portfolio: "${subject || 'New Contact'}" from ${name}`,
          html: `
            <div style="background-color: #050505; color: #e5e5e5; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 30px; border-radius: 8px; max-width: 600px; margin: auto; border: 1px solid #10b981;">
              <h2 style="color: #ffffff; border-bottom: 2px solid #222222; padding-bottom: 15px; margin-top: 0; font-weight: 800; letter-spacing: -0.02em;">New Portfolio Message</h2>
              
              <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                <tr>
                  <td style="padding: 8px 0; color: #888888; width: 120px; font-weight: 600;">Sender Name:</td>
                  <td style="padding: 8px 0; color: #ffffff; font-weight: bold;">${name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #888888; font-weight: 600;">Email Address:</td>
                  <td style="padding: 8px 0; color: #10b981;"><a href="mailto:${email}" style="color: #10b981; text-decoration: none;">${email}</a></td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #888888; font-weight: 600;">Subject:</td>
                  <td style="padding: 8px 0; color: #ffffff;">${subject || 'Portfolio Contact'}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #888888; font-weight: 600;">Timestamp:</td>
                  <td style="padding: 8px 0; color: #888888; font-size: 0.9em;">${istTime}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #888888; font-weight: 600;">IP Address:</td>
                  <td style="padding: 8px 0; color: #888888; font-size: 0.9em;">${ipAddress}</td>
                </tr>
              </table>
              
              <div style="margin-top: 25px; background-color: #111111; padding: 20px; border-left: 4px solid #10b981; border-radius: 4px;">
                <p style="margin: 0; color: #e5e5e5; white-space: pre-wrap; font-size: 1.1em; line-height: 1.6;">${message}</p>
              </div>
              
              <div style="margin-top: 30px; border-top: 1px solid #222222; padding-top: 15px; text-align: center; font-size: 0.8em; color: #555555;">
                This message was sent securely from sripranav portfolio website.
              </div>
            </div>
          `
        };

        // 2. Auto-reply to Visitor
        const visitorMailOptions = {
          from: `"SRIPRANAV S" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: `Re: ${subject || 'Thank you for reaching out!'}`,
          html: `
            <div style="background-color: #000000; color: #e5e5e5; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px 30px; border-radius: 12px; max-width: 600px; margin: auto; border: 1px solid #222222;">
              <div style="text-align: center; border-bottom: 1px solid #222222; padding-bottom: 25px; margin-bottom: 25px;">
                <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.03em;">sripranav</h1>
                <p style="color: #10b981; margin: 5px 0 0 0; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 600;">Full Stack Developer</p>
              </div>
              
              <p style="font-size: 16px; line-height: 1.6; color: #ffffff;">Hi <strong>${name}</strong>,</p>
              
              <p style="font-size: 15px; line-height: 1.6; color: #e5e5e5;">
                Thank you for getting in touch! I have successfully received your message and will review it as soon as possible.
              </p>
              
              <div style="margin: 25px 0; background-color: #0a0a0a; padding: 20px; border-radius: 6px; border: 1px solid #222222;">
                <p style="margin: 0 0 10px 0; font-size: 12px; color: #555555; text-transform: uppercase; font-weight: bold; letter-spacing: 0.05em;">A copy of your message:</p>
                <p style="margin: 0; color: #888888; font-style: italic; white-space: pre-wrap; font-size: 14px;">"${message}"</p>
              </div>
              
              <p style="font-size: 15px; line-height: 1.6; color: #e5e5e5;">
                In the meantime, feel free to check out my latest updates and projects on my social handles:
              </p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://github.com/SRIPRANAVS" target="_blank" style="background-color: #111111; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold; margin: 0 8px; border: 1px solid #222222; font-size: 14px; display: inline-block;">GitHub</a>
                <a href="https://linkedin.com/in/sri-pranav-s" target="_blank" style="background-color: #10b981; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold; margin: 0 8px; font-size: 14px; display: inline-block;">LinkedIn</a>
              </div>
              
              <p style="font-size: 14px; color: #888888; line-height: 1.5;">
                Best Regards,<br />
                <strong>SRIPRANAV S</strong><br />
                <span style="font-size: 12px; color: #555555;">Chennai, Tamil Nadu, India | pranav2007atwork@gmail.com</span>
              </p>
              
              <div style="margin-top: 40px; border-top: 1px solid #222222; padding-top: 15px; text-align: center; font-size: 11px; color: #555555;">
                This is an automated auto-reply message. Please do not reply directly to this email.
              </div>
            </div>
          `
        };

        // Execute sends
        await Promise.all([
          transporter.sendMail(ownerMailOptions),
          transporter.sendMail(visitorMailOptions)
        ]);
      } catch (emailErr) {
        console.warn('Email dispatch failed, but message was saved successfully:', emailErr.message);
      }

      res.status(201).json({
        success: true,
        message: 'Message received!',
        id: newContact._id
      });
    } catch (dbErr) {
      next(dbErr);
    }
  }
);

// @route   GET /api/contact
// @desc    Retrieve all messages in order of newest first, excluding IP addresses
// @access  Private/Administrative (For internal management)
router.get('/', async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ success: false, message: 'Database offline' });
  }
  try {
    const contacts = await Contact.find({}, '-ipAddress').sort({ createdAt: -1 });
    res.json(contacts);
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/contact/:id
// @desc    Update the read status of a specific contact form submission
// @access  Private/Administrative
router.patch('/:id', async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ success: false, message: 'Database offline' });
  }
  try {
    const { status } = req.body;
    if (!['unread', 'read', 'replied'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const updated = await Contact.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).select('-ipAddress');

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Contact message not found' });
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/contact/:id
// @desc    Permanently delete a specific message
// @access  Private/Administrative
router.delete('/:id', async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ success: false, message: 'Database offline' });
  }
  try {
    const deleted = await Contact.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Contact message not found' });
    }
    res.json({ success: true, message: 'Message deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
