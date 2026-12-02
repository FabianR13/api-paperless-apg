const Attendance = require("../models/Attendance");
const Company = require("../models/Company");
const User = require("../models/User");
const CompanySite = require("../models/CompanySite");
const { getDistanceInMeters } = require("../utils/geofence");

// Registrar Entrada (Check-In)
const checkIn = async (req, res) => {
  try {
    const { CompanyId } = req.params;
    const { location, deviceInfo } = req.body;

    if (!CompanyId || CompanyId.length !== 24) {
      return res.status(400).json({ status: "400", message: "CompanyId no válido" });
    }

    if (!location?.latitude || !location?.longitude) {
      return res.status(400).json({ status: "400", message: "Faltan datos de ubicación" });
    }

    const company = await Company.findById(CompanyId);
    if (!company) {
      return res.status(404).json({ status: "404", message: "Empresa no encontrada" });
    }

    // Obtenemos el usuario autenticado del token
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ status: "404", message: "Usuario no encontrado" });
    }

    // --- VALIDACIÓN DE GEOCERCA (Múltiples Sitios) ---
const sites = await CompanySite.find({ company: CompanyId, active: true });

let matchedSite = null;
const siteDistances = [];

for (const site of sites) {
  const [siteLon, siteLat] = site.location.coordinates;
  const distance = getDistanceInMeters(
    location.latitude,
    location.longitude,
    siteLat,
    siteLon
  );

  const roundedDistance = Math.round(distance);

  // Guardamos la distancia a cada sitio
  siteDistances.push({
    name: site.name,
    distance: roundedDistance,
    radius: site.radiusInMeters
  });

  if (distance <= site.radiusInMeters) {
    matchedSite = site;
    break; // Encontró la planta correspondiente dentro del radio
  }
}

// Si existen sitios y el usuario está fuera de todos ellos
if (sites.length > 0 && !matchedSite) {
  // Ordenamos la lista de sitios del más cercano al más lejano
  siteDistances.sort((a, b) => a.distance - b.distance);

  // Formateamos el texto con el desglose de cada sitio
  const distancesListText = siteDistances
    .map(s => `• ${s.name}: a ${s.distance}m (Radio permitido: ${s.radius}m)`)
    .join("\n");

  return res.status(400).json({
    status: "400",
    message: `Te encuentras fuera del radio permitido para fichar.\n\nDistancia a tus sitios:\n${distancesListText}`,
  });
}
// ----------------------------------------------------

    const activePunch = await Attendance.findOne({
      employee: user._id,
      company: CompanyId,
      status: "IN",
    });

    if (activePunch) {
      return res.status(400).json({
        status: "400",
        message: "Ya tienes una entrada registrada sin salida.",
      });
    }

    const newAttendance = new Attendance({
      employee: user._id,
      company: CompanyId,
      site: matchedSite ? matchedSite._id : null,
      siteName: matchedSite ? matchedSite.name : "Ubicación Externa / Genérica",
      checkIn: {
        timestamp: new Date(),
        location: {
          type: "Point",
          coordinates: [location.longitude, location.latitude],
        },
        accuracy: location.accuracy || 0,
        deviceInfo: deviceInfo,
      },
      status: "IN",
    });

    await newAttendance.save();

    return res.status(200).json({
      status: "200",
      message: matchedSite
        ? `Entrada registrada exitosamente en ${matchedSite.name}`
        : "Entrada registrada exitosamente",
      body: newAttendance,
    });
  } catch (error) {
    console.error("Error en checkIn:", error);
    return res.status(500).json({
      status: "error",
      message: "Error interno al registrar entrada",
      error: error.message,
    });
  }
};

// Registrar Salida (Check-Out)
const checkOut = async (req, res) => {
  try {
    const { CompanyId } = req.params;
    const { location, deviceInfo } = req.body;

    if (!CompanyId || CompanyId.length !== 24) {
      return res.status(400).json({ status: "400", message: "CompanyId no válido" });
    }

    if (!location?.latitude || !location?.longitude) {
      return res.status(400).json({ status: "400", message: "Faltan datos de ubicación" });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ status: "404", message: "Usuario no encontrado" });
    }

    // --- VALIDACIÓN DE GEOCERCA (Múltiples Sitios) ---
const sites = await CompanySite.find({ company: CompanyId, active: true });

let matchedSite = null;
const siteDistances = [];

for (const site of sites) {
  const [siteLon, siteLat] = site.location.coordinates;
  const distance = getDistanceInMeters(
    location.latitude,
    location.longitude,
    siteLat,
    siteLon
  );

  const roundedDistance = Math.round(distance);

  // Guardamos la distancia a cada sitio
  siteDistances.push({
    name: site.name,
    distance: roundedDistance,
    radius: site.radiusInMeters
  });

  if (distance <= site.radiusInMeters) {
    matchedSite = site;
    break; // Encontró la planta correspondiente dentro del radio
  }
}

// Si existen sitios y el usuario está fuera de todos ellos
if (sites.length > 0 && !matchedSite) {
  // Ordenamos la lista de sitios del más cercano al más lejano
  siteDistances.sort((a, b) => a.distance - b.distance);

  // Formateamos el texto con el desglose de cada sitio
  const distancesListText = siteDistances
    .map(s => `• ${s.name}: a ${s.distance}m (Radio permitido: ${s.radius}m)`)
    .join("\n");

  return res.status(400).json({
    status: "400",
    message: `Te encuentras fuera del radio permitido para fichar.\n\nDistancia a tus sitios:\n${distancesListText}`,
  });
}
// ----------------------------------------------------

    const activePunch = await Attendance.findOne({
      employee: user._id,
      company: CompanyId,
      status: "IN",
    }).sort({ "checkIn.timestamp": -1 });

    if (!activePunch) {
      return res.status(404).json({
        status: "404",
        message: "No se encontró un registro de entrada activo para cerrar.",
      });
    }

    // Estructuramos explícitamente el objeto checkOut
    const checkOutData = {
      timestamp: new Date(),
      location: {
        type: "Point",
        coordinates: [location.longitude, location.latitude],
      },
      accuracy: location.accuracy || 0,
      deviceInfo: deviceInfo || {
        brand: "Desconocida",
        model: "Desconocido",
        os: "Desconocido",
        fullDescription: "No enviado"
      }
    };

    activePunch.checkOut = checkOutData;
    activePunch.status = "OUT";
    
    if (matchedSite) {
      activePunch.siteOut = matchedSite._id;
      activePunch.siteNameOut = matchedSite.name;
    }

    // Forzamos a Mongoose a detectar la modificación en el subdocumento anidado
    activePunch.markModified('checkOut');

    await activePunch.save();

    return res.status(200).json({
      status: "200",
      message: "Salida registrada exitosamente",
      body: activePunch,
    });
  } catch (error) {
    console.error("Error en checkOut:", error);
    return res.status(500).json({
      status: "error",
      message: "Error interno al registrar salida",
      error: error.message,
    });
  }
};

// Obtener historial de asistencias de los últimos 7 días para el usuario logueado
const getAttendancesByCompany = async (req, res) => {
  try {
    const { CompanyId } = req.params;

    if (!CompanyId || CompanyId.length !== 24) {
      return res.status(400).json({ status: "400", message: "CompanyId no válido" });
    }

    // Calcular la fecha límite (hace exactamente 7 días a las 00:00:00)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    // FILTRO: Empresa + Usuario logueado + Registro dentro de los últimos 7 días
    const attendances = await Attendance.find({
      company: CompanyId,
      employee: req.userId,
      "checkIn.timestamp": { $gte: sevenDaysAgo },
    })
      .sort({ "checkIn.timestamp": -1 })
      .populate("site", "name")
      .populate("siteOut", "name")
      .populate({
        path: "employee",
        select: "username employee",
        populate: {
          path: "employee",
          select: "name lastName department",
        },
      });

    return res.status(200).json({
      status: "200",
      message: "Asistencias de los últimos 7 días cargadas exitosamente",
      count: attendances.length,
      body: attendances,
    });
  } catch (error) {
    console.error("Error en getAttendancesByCompany:", error);
    return res.status(500).json({
      status: "error",
      message: "Error al obtener asistencias",
      error: error.message,
    });
  }
};

// Obtener asistencias por rango de fechas (del usuario o específico)
const getAttendancesByDateRange = async (req, res) => {
  try {
    const { CompanyId } = req.params;
    const { startDate, endDate, employeeId } = req.query;

    if (!CompanyId || CompanyId.length !== 24) {
      return res.status(400).json({ status: "400", message: "CompanyId no válido" });
    }

    if (!startDate || !endDate) {
      return res.status(400).json({
        status: "400",
        message: "Debe proporcionar startDate y endDate (formato YYYY-MM-DD)",
      });
    }

    const start = new Date(`${startDate}T00:00:00.000Z`);
    const end = new Date(`${endDate}T23:59:59.999Z`);

    // FILTRO BASE: Empresa + Rango de Fechas + Usuario Logueado (req.userId)
    const filter = {
      company: CompanyId,
      employee: employeeId && employeeId.length === 24 ? employeeId : req.userId,
      "checkIn.timestamp": {
        $gte: start,
        $lte: end,
      },
    };

    const attendances = await Attendance.find(filter)
      .sort({ "checkIn.timestamp": -1 })
      .populate("site", "name")
      .populate("siteOut", "name")
      .populate({
        path: "employee",
        select: "username employee",
        populate: {
          path: "employee",
          select: "name lastName department",
        },
      });

    return res.status(200).json({
      status: "200",
      message: "Reporte generado exitosamente",
      count: attendances.length,
      body: attendances,
    });
  } catch (error) {
    console.error("Error en getAttendancesByDateRange:", error);
    return res.status(500).json({
      status: "error",
      message: "Error al generar reporte por rango de fechas",
      error: error.message,
    });
  }
};

// Obtener todos los sitios activos de una compañía
const getSitesByCompany = async (req, res) => {
  try {
    const { CompanyId } = req.params;

    if (!CompanyId || CompanyId.length !== 24) {
      return res.status(400).json({ status: "400", message: "CompanyId no válido" });
    }

    // Buscamos en la colección companysites los que pertenezcan a la empresa y estén activos
    const sites = await CompanySite.find({ 
      company: CompanyId, 
      active: true 
    })
    .select('_id name') // Solo traemos el ID y el nombre para que el payload sea ligero
    .sort({ name: 1 });

    return res.status(200).json({
      status: "200",
      message: "Sitios obtenidos exitosamente",
      count: sites.length,
      body: sites
    });
  } catch (error) {
    console.error("Error en getSitesByCompany:", error);
    return res.status(500).json({
      status: "error",
      message: "Error al obtener los sitios de la compañía",
      error: error.message
    });
  }
};

const getAdminAttendanceReport = async (req, res) => {
  try {
    const { CompanyId } = req.params;
    const { startDate, endDate, site, employeeId } = req.query;

    if (!CompanyId || CompanyId.length !== 24) {
      return res.status(400).json({ status: "400", message: "CompanyId no válido" });
    }

    if (!startDate || !endDate) {
      return res.status(400).json({
        status: "400",
        message: "Debe proporcionar startDate y endDate (formato YYYY-MM-DD)",
      });
    }

    // Normalizar fechas para cubrir el día completo en UTC
    const start = new Date(`${startDate}T00:00:00.000Z`);
    const end = new Date(`${endDate}T23:59:59.999Z`);

    // 1. Filtro base: Empresa + Rango de Fechas
    const filter = {
      company: CompanyId,
      "checkIn.timestamp": {
        $gte: start,
        $lte: end,
      },
    };

    // 2. Filtro dinámico de Sitio (Ignorar si es 'ALL' o viene vacío)
    if (site && site !== "ALL" && site.length === 24) {
      filter.site = site;
    }

    // 3. Filtro dinámico de Empleado (Ignorar si es 'ALL' o viene vacío)
    if (employeeId && employeeId !== "ALL" && employeeId.length === 24) {
      filter.employee = employeeId;
    }

    // Ejecutar consulta con el filtro construido
    const attendances = await Attendance.find(filter)
      .sort({ "checkIn.timestamp": -1 }) // Orden descendente (más recientes primero)
      .populate("site", "name")
      .populate("siteOut", "name")
      .populate({
        path: "employee",
        select: "username employee",
        populate: {
          path: "employee",
          select: "name lastName department",
        },
      });

    return res.status(200).json({
      status: "200",
      message: "Reporte generado exitosamente",
      count: attendances.length,
      body: attendances,
    });
  } catch (error) {
    console.error("Error en getAdminAttendanceReport:", error);
    return res.status(500).json({
      status: "error",
      message: "Error al generar reporte de administrador",
      error: error.message,
    });
  }
};

module.exports = {
  checkIn,
  checkOut,
  getAttendancesByCompany,
  getAttendancesByDateRange,
  getSitesByCompany,
  getAdminAttendanceReport
};