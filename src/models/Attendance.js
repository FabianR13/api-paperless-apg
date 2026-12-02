const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const attendanceSchema = new Schema(
  {
    company: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    employee: { type: Schema.Types.ObjectId, ref: "User", required: true },
    site: {
      type: Schema.Types.ObjectId,
      ref: "CompanySite",
      default: null,
    },
    siteName: {
      type: String,
      default: null,
    },
    siteOut: {
      type: Schema.Types.ObjectId,
      ref: "CompanySite",
      default: null,
    },
    siteNameOut: {
      type: String,
      default: null,
    },
    // Registro de Entrada (Check-In)
  checkIn: {
    timestamp: { type: Date, default: Date.now },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true } // Formato GeoJSON: [longitud, latitud]
    },
    accuracy: { type: Number },
    deviceInfo: {
      brand: { type: String, default: 'Desconocida' },
      model: { type: String, default: 'Desconocido' },
      os: { type: String, default: 'Desconocido' },
      fullDescription: { type: String }
    }
  },

  // Registro de Salida (Check-Out)
  checkOut: {
    timestamp: { type: Date },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number] } // [longitud, latitud]
    },
    accuracy: { type: Number },
    deviceInfo: {
      brand: { type: String },
      model: { type: String },
      os: { type: String },
      fullDescription: { type: String }
    }
  },
    status: {
      type: String,
      enum: ["IN", "OUT"],
      default: "IN",
    },
    active: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

attendanceSchema.index({ "checkIn.location": "2dsphere" });

module.exports = mongoose.model("Attendance", attendanceSchema);