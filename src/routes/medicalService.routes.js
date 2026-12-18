const { Router } = require("express");
const {
    crearConsulta, getConsultas,
    getExpediente, guardarExpediente, getAllExpedientes, uploadExpedienteDocs, deleteExpedienteDoc, getExpedienteDocUrl,
    crearCronicoDegenerativo, getCronicoDegenerativo, updateCronicoDegenerativo, deleteCronicoDegenerativo, getDetectadosCronicos, uploadCronicoDocs, deleteCronicoDoc,
    crearSeguimientoGeneral, getSeguimientoGeneral, getDetectadosSeguimiento, updateSeguimientoGeneral, deleteSeguimientoGeneral,
    crearLactante, getLactantes, updateLactante, deleteLactante,
    crearPrenatal, getPrenatales, updatePrenatal, deletePrenatal, getAlertasCitas,
    seguimientoDocs, lactanteDocs, prenatalDocs, cronicoDocs
} = require("../controllers/medicalService.controller");

const { verifyToken, isAutorized, isEHS } = require("../middlewares/auth.Jwt");
const uploadMedicalFiles = require("../middlewares/uploadMedicalFile");
const router = Router();

// Consultas
router.post("/consultas/:CompanyId",
    verifyToken,
    isAutorized,
    isEHS,
    crearConsulta
);
router.get("/consultas/:CompanyId",
    verifyToken,
    isAutorized,
    isEHS,
    getConsultas
);

// Expediente
router.get("/expediente/:CompanyId/:employeeId",
    verifyToken,
    isAutorized,
    isEHS,
    getExpediente
);
router.put("/expediente/:CompanyId/:employeeId",
    verifyToken,
    isAutorized,
    isEHS,
    guardarExpediente
);
router.get("/expedientes/:CompanyId",
    verifyToken,
    isAutorized,
    isEHS,
    getAllExpedientes
);
// Documentos: Expediente
router.put("/expediente/:CompanyId/:employeeId/documentos",
    verifyToken,
    isAutorized,
    isEHS,
    uploadMedicalFiles,
    uploadExpedienteDocs
);
router.delete("/expediente/:CompanyId/:employeeId/documentos/:docId",
    verifyToken,
    isAutorized,
    isEHS,
    deleteExpedienteDoc
);
router.get("/expediente/:CompanyId/:employeeId/documentos/:docId/url",
    verifyToken, isAutorized, isEHS,
    getExpedienteDocUrl
);

// Crónico Degenerativo
router.post("/cronicos/:CompanyId",
    verifyToken,
    isAutorized,
    isEHS,
    crearCronicoDegenerativo
);
router.get("/cronicos/:CompanyId",
    verifyToken,
    isAutorized,
    isEHS,
    getCronicoDegenerativo
);
router.get("/cronicos/:CompanyId/detectados",
    verifyToken,
    isAutorized,
    isEHS,
    getDetectadosCronicos
);
router.put("/cronicos/:CompanyId/registro/:id",
    verifyToken,
    isAutorized,
    isEHS,
    updateCronicoDegenerativo
);
router.delete("/cronicos/:CompanyId/registro/:id",
    verifyToken,
    isAutorized,
    isEHS,
    deleteCronicoDegenerativo
);
// 1. Subir archivos
router.put("/cronicos/:CompanyId/registro/:id/documentos",
    verifyToken,
    isAutorized,
    isEHS,
    uploadMedicalFiles,
    uploadCronicoDocs
);
// 2. Eliminar archivo
router.delete("/cronicos/:CompanyId/registro/:id/documentos/:docId",
    verifyToken,
    isAutorized,
    isEHS,
    deleteCronicoDoc
);
router.get("/cronicos/:CompanyId/registro/:id/documentos/:docId/url",
    verifyToken, isAutorized, isEHS,
    cronicoDocs.getUrl
);
// Seguimiento Médico General
router.post("/seguimiento/:CompanyId",
    verifyToken,
    isAutorized,
    isEHS,
    crearSeguimientoGeneral
);
router.get("/seguimiento/:CompanyId",
    verifyToken,
    isAutorized,
    isEHS,
    getSeguimientoGeneral
);
router.get("/seguimiento/:CompanyId/detectados",
    verifyToken,
    isAutorized,
    isEHS,
    getDetectadosSeguimiento
);
router.put("/seguimiento/:CompanyId/registro/:id",
    verifyToken,
    isAutorized,
    isEHS,
    updateSeguimientoGeneral
);
router.delete("/seguimiento/:CompanyId/registro/:id",
    verifyToken,
    isAutorized,
    isEHS,
    deleteSeguimientoGeneral
);
// Documentos: Seguimiento general
router.put("/seguimiento/:CompanyId/registro/:id/documentos",
    verifyToken,
    isAutorized,
    isEHS,
    uploadMedicalFiles,
    seguimientoDocs.upload
);
router.delete("/seguimiento/:CompanyId/registro/:id/documentos/:docId",
    verifyToken,
    isAutorized,
    isEHS,
    seguimientoDocs.remove
);
router.get("/seguimiento/:CompanyId/registro/:id/documentos/:docId/url",
    verifyToken, isAutorized, isEHS,
    seguimientoDocs.getUrl
);
// Personal Lactante
router.post("/lactantes/:CompanyId",
    verifyToken,
    isAutorized,
    isEHS,
    crearLactante
);
router.get("/lactantes/:CompanyId",
    verifyToken,
    isAutorized,
    isEHS,
    getLactantes
);
router.put("/lactantes/:CompanyId/registro/:id",
    verifyToken,
    isAutorized,
    isEHS,
    updateLactante
);
router.delete("/lactantes/:CompanyId/registro/:id",
    verifyToken,
    isAutorized,
    isEHS,
    deleteLactante
);
// Documentos: Lactancia
router.put("/lactantes/:CompanyId/registro/:id/documentos",
    verifyToken,
    isAutorized,
    isEHS,
    uploadMedicalFiles,
    lactanteDocs.upload
);
router.delete("/lactantes/:CompanyId/registro/:id/documentos/:docId",
    verifyToken,
    isAutorized,
    isEHS,
    lactanteDocs.remove
);
router.get("/lactantes/:CompanyId/registro/:id/documentos/:docId/url",
    verifyToken, isAutorized, isEHS,
    lactanteDocs.getUrl
);
// Control Prenatal
router.post("/prenatales/:CompanyId",
    verifyToken,
    isAutorized,
    isEHS,
    crearPrenatal
);
router.get("/prenatales/:CompanyId",
    verifyToken,
    isAutorized,
    isEHS,
    getPrenatales
);
router.put("/prenatales/:CompanyId/registro/:id",
    verifyToken,
    isAutorized,
    isEHS,
    updatePrenatal
);
router.delete("/prenatales/:CompanyId/registro/:id",
    verifyToken,
    isAutorized,
    isEHS,
    deletePrenatal
);
// Documentos: Prenatal
router.put("/prenatales/:CompanyId/registro/:id/documentos",
    verifyToken,
    isAutorized,
    isEHS,
    uploadMedicalFiles,
    prenatalDocs.upload
);
router.delete("/prenatales/:CompanyId/registro/:id/documentos/:docId",
    verifyToken,
    isAutorized,
    isEHS,
    prenatalDocs.remove
);
router.get("/prenatales/:CompanyId/registro/:id/documentos/:docId/url",
    verifyToken, isAutorized, isEHS,
    prenatalDocs.getUrl
);
// Alertas
router.get("/alertas/:CompanyId",
    verifyToken,
    isAutorized,
    isEHS,
    getAlertasCitas
);

module.exports = router;