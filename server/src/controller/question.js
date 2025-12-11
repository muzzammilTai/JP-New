import Question from "../models/question.js";
import Settings from "../models/settings.js";

const makeTransport = async () => {
  if (!process.env.SMTP_USER) return null;
  const nodemailer = await import("nodemailer");
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
};

export const askQuestion = async (req, res) => {
  try {
    const { name, email, question } = req.body || {};
    if (!name || !question) return res.status(400).json({ success: false, message: "name and question are required" });
    const created = await Question.create({ name, email: email || "", question, answered: false, visible: false });

    // Notify admin by email if SMTP is configured
    try {
      if (process.env.SMTP_USER && process.env.NOTIFY_EMAIL) {
        const transporter = await makeTransport();
        if (transporter) await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: process.env.NOTIFY_EMAIL,
          subject: `New FAQ question from ${name}`,
          text: `Question: ${question}\nFrom: ${name}${email ? ` <${email}>` : ''}`,
        });
      }
    } catch (_) {}
    res.status(201).json({ success: true, item: created });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const listPublicQuestions = async (req, res) => {
  try {
    const items = await Question.find({ answered: true, visible: true }).sort({ updatedAt: -1 }).lean();
    res.json({ success: true, items });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// Admin
export const listAllQuestions = async (req, res) => {
  try {
    const items = await Question.find({}).sort({ createdAt: -1 }).lean();
    res.json({ success: true, items });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const payload = req.body || {};
    const updated = await Question.findByIdAndUpdate(id, { $set: payload }, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: "Not found" });

    // If answered and has email, notify the user
    try {
      if (updated?.answered && updated?.email && process.env.SMTP_USER) {
        const transporter = await makeTransport();
        if (transporter) await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: updated.email,
          subject: `Your question has been answered`,
          text: `Q: ${updated.question}\nA: ${updated.answer || '—'}`,
        });
      }
    } catch (_) {}

    // If answered and marked visible, add/update in Settings FAQs
    try {
      if (updated?.answered && updated?.visible && updated?.question) {
        const settings = (await Settings.findOne({})) || (await Settings.create({}));
        const faqs = Array.isArray(settings.faqs) ? settings.faqs : [];
        // Upsert by exact question match
        const idx = faqs.findIndex((f) => f.question === updated.question);
        const newItem = { question: updated.question, answer: updated.answer || "", order: faqs.length };
        if (idx >= 0) faqs[idx] = { ...faqs[idx], ...newItem };
        else faqs.push(newItem);
        settings.faqs = faqs;
        await settings.save();
      }
    } catch (_) {}

    res.json({ success: true, item: updated });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    await Question.findByIdAndDelete(id);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

