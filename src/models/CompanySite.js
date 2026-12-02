const { Schema, model } = require("mongoose");

const companySiteSchema = new Schema(
  {
    name: { type: String, required: true },
    company: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [Longitud, Latitud]
        required: true,
      },
    },
    radiusInMeters: { type: Number, default: 150 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

companySiteSchema.index({ location: "2dsphere" });

module.exports = model("CompanySite", companySiteSchema);