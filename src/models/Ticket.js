import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
  ticketId: { type: String, required: true, unique: true },
  sender: { type: String, required: true },
  subject: { type: String },
  body: { type: String },
  status: { type: String, default: 'open' },
  assignedTo: { type: String },
  notes: [{
    text: String,
    addedBy: String,
    createdAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now },
});

export const Ticket = mongoose.model('Ticket', ticketSchema);
