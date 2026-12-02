const { Router } = require("express");
const router = Router();
const {
  verifyToken,
  isAutorized,
} = require("../middlewares/auth.Jwt.js");
const {
  checkIn,
  checkOut,
  getAttendancesByCompany,
  getAttendancesByDateRange,
  getSitesByCompany,
  getAdminAttendanceReport,
} = require("../controllers/attendance.controller.js");

// RUTA PARA OBTENER REGISTROS DE ASISTENCIA POR EMPRESA ///
router.get(
  "/Attendances/:CompanyId",
  verifyToken,
  isAutorized,
  getAttendancesByCompany
);

// RUTA PARA REGISTRAR ENTRADA (CHECK-IN) ///
router.post(
  "/CheckIn/:CompanyId",
  verifyToken,
  isAutorized,
  checkIn
);

// RUTA PARA REGISTRAR SALIDA (CHECK-OUT) ///
router.post(
  "/CheckOut/:CompanyId",
  verifyToken,
  isAutorized,
  checkOut
);

// Ruta para reporte por rango de fechas
router.get(
  "/ReportByDate/:CompanyId",
  verifyToken,
  isAutorized,
  getAttendancesByDateRange
)

// Ruta para obtener los sitios
router.get(
  "/Sites/:CompanyId",
  verifyToken,
  isAutorized,
  getSitesByCompany
)

// Ruta para Generar el reporte con los Filtros desde el Buscador
router.get(
  "/AdminReport/:CompanyId",
  verifyToken,
  isAutorized,
  getAdminAttendanceReport
)

module.exports = router;