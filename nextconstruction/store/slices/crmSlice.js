import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  leads: [
    { id: 1, name: "Ravi Kumar", source: "Facebook Ad" },
    { id: 2, name: "Sneha Verma", source: "Google Ads" },
    { id: 3, name: "Amit Shah", source: "Instagram" },
  ],
  notifications: {
    newLead: true,
    followUpReminder: false,
    ticketUpdates: true,
  },
  reminders: [
    { id: 1, task: "Call lead - Priya", time: "2:00 PM" },
    { id: 2, task: "Follow-up with Mohit", time: "5:30 PM" },
  ],
  tickets: [
    { id: 101, issue: "Payment failed", status: "Open" },
    { id: 102, issue: "Account blocked", status: "Resolved" },
  ],
  followUps: [
    { id: 1, name: "Sandeep", lastContact: "2 days ago" },
    { id: 2, name: "Kajal", lastContact: "1 day ago" },
  ],
  todos: [
    { id: 1, task: "Prepare client report", done: false },
    { id: 2, task: "Email invoice", done: true },
  ],
  pipeline: [
    { stage: "New Leads", count: 50 },
    { stage: "Contacted", count: 9 },
    { stage: "Proposal Sent", count: 5 },
    { stage: "Closed", count: 2 },
  ],
  feedback: [
    { id: 1, user: "Ankit", rating: 4 },
    { id: 2, user: "Divya", rating: 5 },
    { id: 3, user: "Manish", rating: 3 },
  ],
};

const crmSlice = createSlice({
  name: "crm",
  initialState,
  reducers: {
    addLead: (state, action) => {
      state.leads.unshift(action.payload);
    },
    removeLead: (state, action) => {
      state.leads = state.leads.filter((lead) => lead.id !== action.payload);
    },
    toggleNotification: (state, action) => {
      const key = action.payload;
      state.notifications[key] = !state.notifications[key];
    },
    addReminder: (state, action) => {
      state.reminders.push(action.payload);
    },
    removeReminder: (state, action) => {
      state.reminders = state.reminders.filter((r) => r.id !== action.payload);
    },
    addTicket: (state, action) => {
      state.tickets.push(action.payload);
    },
    updateTicketStatus: (state, action) => {
      const { id, status } = action.payload;
      const ticket = state.tickets.find((t) => t.id === id);
      if (ticket) ticket.status = status;
    },
    addFollowUp: (state, action) => {
      state.followUps.push(action.payload);
    },
    removeFollowUp: (state, action) => {
      state.followUps = state.followUps.filter((f) => f.id !== action.payload);
    },
    addTodo: (state, action) => {
      state.todos.unshift(action.payload);
    },
    toggleTodo: (state, action) => {
      const todo = state.todos.find((t) => t.id === action.payload);
      if (todo) todo.done = !todo.done;
    },
    removeTodo: (state, action) => {
      state.todos = state.todos.filter((t) => t.id !== action.payload);
    },
    updatePipeline: (state, action) => {
      state.pipeline = action.payload;
    },
    addFeedback: (state, action) => {
      state.feedback.push(action.payload);
    },
  },
});

export const {
  addLead,
  removeLead,
  toggleNotification,
  addReminder,
  removeReminder,
  addTicket,
  updateTicketStatus,
  addFollowUp,
  removeFollowUp,
  addTodo,
  toggleTodo,
  removeTodo,
  updatePipeline,
  addFeedback,
} = crmSlice.actions;

export default crmSlice.reducer;
