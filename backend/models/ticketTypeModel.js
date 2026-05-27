
const mongoose = require('mongoose');

const ticketTypeSchema = new mongoose.Schema(
  {
    name: {
      name: {
        type: String,
        required: true,
      },
      price: {
        type: Number,
        required: true,
        min: 0,
      },
      quantity: {
        type: Number,
        required: true,
        min: 0,
      },
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('TicketType' , ticketTypeSchema);