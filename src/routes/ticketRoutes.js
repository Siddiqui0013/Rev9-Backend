import express from 'express';
import { Ticket } from '../models/Ticket.js';
import { authenticate, authorizeRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply authentication to all routes below
router.use(authenticate);

// =======================
// ADMIN ROUTES
// =======================

// View all tickets, with optional filter by status
router.get('/', authorizeRole(['admin']), async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) {
      filter.status = status;
    }
    
    const tickets = await Ticket.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: tickets.length, tickets });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching tickets', error });
  }
});

// View ticket details
router.get('/:id', authorizeRole(['admin', 'agent']), async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
    
    // If agent, ensure they can only view if assigned to them
    if (req.user.role === 'agent' && ticket.assignedTo !== req.user.email) {
       return res.status(403).json({ success: false, message: 'Forbidden: Ticket not assigned to you' });
    }

    res.json({ success: true, ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching ticket details', error });
  }
});

// Assign ticket to an agent
router.patch('/:id/assign', authorizeRole(['admin']), async (req, res) => {
  try {
    const { agentEmail } = req.body;
    if (!agentEmail) return res.status(400).json({ success: false, message: 'agentEmail is required' });

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id, 
      { assignedTo: agentEmail }, 
      { new: true }
    );
    
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
    res.json({ success: true, message: 'Ticket assigned successfully', ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error assigning ticket', error });
  }
});

// =======================
// AGENT ROUTES
// =======================

// See only assigned tickets
router.get('/agent/my-tickets', authorizeRole(['agent']), async (req, res) => {
  try {
    const tickets = await Ticket.find({ assignedTo: req.user.email }).sort({ createdAt: -1 });
    res.json({ success: true, count: tickets.length, tickets });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching assigned tickets', error });
  }
});

// Update ticket status
router.patch('/:id/status', authorizeRole(['agent']), async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ success: false, message: 'status is required' });

    // Ensure the ticket is assigned to this agent
    const ticket = await Ticket.findOneAndUpdate(
      { _id: req.params.id, assignedTo: req.user.email },
      { status },
      { new: true }
    );

    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found or not assigned to you' });
    res.json({ success: true, message: 'Ticket status updated', ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating status', error });
  }
});

// Add notes to the ticket
router.post('/:id/notes', authorizeRole(['agent']), async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ success: false, message: 'Note text is required' });

    const ticket = await Ticket.findOneAndUpdate(
      { _id: req.params.id, assignedTo: req.user.email },
      { $push: { notes: { text, addedBy: req.user.email } } },
      { new: true }
    );

    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found or not assigned to you' });
    res.json({ success: true, message: 'Note added successfully', ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding note', error });
  }
});

export default router;
