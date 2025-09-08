const mongoose = require("mongoose");

const urlSchema = mongoose.Schema(
  {
    shortLink: { type: String, required: true, unique: true },
    originalUrl: { type: String, required: true },
    totalClicks: { type: Number, default: 0 },
    expiryDate: { type: Date, required: true },
    clickData: [
      {
        timestamp: { type: Date, default: Date.now },
        referrer: { type: String },
        location: { type: String },
      }
    ]
  },
  {
    timestamps: { createdAt: 'creationDate', updatedAt: false },
  }
);

module.exports = mongoose.model("Url", urlSchema);
