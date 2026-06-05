import axios from 'axios';

const API_URL = 'https://prolonged-grower-revocable.ngrok-free.dev/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

// Interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// --- LOCAL MOCK DATABASE FOR RESILIENT / OFFLINE FALLBACK ---
const MOCK_USERS = [
  { id: 1, rut: '11.111.111-1', nombre_apellidos: 'Tomás Valenzuela', rol: 'Corredor', correo: 'tomas@oficina.cl', telefono: '+56 9 1234 5678' },
  { id: 2, rut: '22.222.222-2', nombre_apellidos: 'Diego Silva (Comprador)', rol: 'Comprador', correo: 'comprador@gmail.com', telefono: '+56 9 8765 4321' },
  { id: 3, rut: '33.333.333-3', nombre_apellidos: 'Sandra Peña (Vendedor)', rol: 'Vendedor', correo: 'vendedor@gmail.com', telefono: '+56 9 5555 4444' },
  { id: 4, rut: '44.444.444-4', nombre_apellidos: 'Esteban Muñoz (Abg Comprador)', rol: 'Abogado Comprador', correo: 'abogado_comprador@gmail.com', telefono: '+56 9 6666 7777' },
  { id: 5, rut: '55.555.555-5', nombre_apellidos: 'Marta Rivas (Abg Vendedor)', rol: 'Abogado Vendedor', correo: 'abogado_vendedor@gmail.com', telefono: '+56 9 8888 9999' }
];

const MOCK_HITOS_ESTANDAR = [
  { id: 1, num_etapa: 1, nombre_etapa: 'Preparación y Captación', nombre_paso: 'Título de dominio vigente', orden_secuencial: 1, rol_responsable: 'Vendedor / Abogado Vendedor' },
  { id: 2, num_etapa: 1, nombre_etapa: 'Preparación y Captación', nombre_paso: 'Certificado de Gravámenes y Prohibiciones', orden_secuencial: 2, rol_responsable: 'Vendedor / Abogado Vendedor' },
  { id: 3, num_etapa: 1, nombre_etapa: 'Preparación y Captación', nombre_paso: 'Escritura de compraventa anterior', orden_secuencial: 3, rol_responsable: 'Vendedor / Abogado Vendedor' },
  { id: 4, num_etapa: 2, nombre_etapa: 'Publicación y Cierre de Negocio', nombre_paso: 'Publicación del inmueble', orden_secuencial: 4, rol_responsable: 'Corredor' },
  { id: 5, num_etapa: 2, nombre_etapa: 'Publicación y Cierre de Negocio', nombre_paso: 'Cédulas de identidad de ambas partes', orden_secuencial: 5, rol_responsable: 'Todos' },
  { id: 6, num_etapa: 2, nombre_etapa: 'Publicación y Cierre de Negocio', nombre_paso: 'Oferta de Compra', orden_secuencial: 6, rol_responsable: 'Comprador / Abogado Comprador' },
  { id: 7, num_etapa: 3, nombre_etapa: 'Promesa de Compraventa', nombre_paso: 'Promesa de compraventa', orden_secuencial: 7, rol_responsable: 'Abogados' },
  { id: 8, num_etapa: 3, nombre_etapa: 'Promesa de Compraventa', nombre_paso: 'Firma ante notaría', orden_secuencial: 8, rol_responsable: 'Todos' },
  { id: 9, num_etapa: 4, nombre_etapa: 'Estudio de Títulos y Tasación', nombre_paso: 'Tasación (para otorgación de crédito)', orden_secuencial: 9, rol_responsable: 'Comprador / Abogado Comprador' },
  { id: 10, num_etapa: 4, nombre_etapa: 'Estudio de Títulos y Tasación', nombre_paso: 'Certificado de número', orden_secuencial: 10, rol_responsable: 'Abogado Vendedor' },
  { id: 11, num_etapa: 4, nombre_etapa: 'Estudio de Títulos y Tasación', nombre_paso: 'Certificado de No Expropiación', orden_secuencial: 11, rol_responsable: 'Abogado Vendedor' },
  { id: 12, num_etapa: 4, nombre_etapa: 'Estudio de Títulos y Tasación', nombre_paso: 'Certificado Avalúo Fiscal', orden_secuencial: 12, rol_responsable: 'Abogado Vendedor' },
  { id: 13, num_etapa: 4, nombre_etapa: 'Estudio de Títulos y Tasación', nombre_paso: 'Certificado de Deuda', orden_secuencial: 13, rol_responsable: 'Abogado Vendedor' },
  { id: 14, num_etapa: 4, nombre_etapa: 'Estudio de Títulos y Tasación', nombre_paso: 'Certificado de Matrimonio/Viudez', orden_secuencial: 14, rol_responsable: 'Abogado Vendedor' },
  { id: 15, num_etapa: 5, nombre_etapa: 'Escritura Pública y Firma', nombre_paso: 'Redacción de escritura', orden_secuencial: 15, rol_responsable: 'Abogados' },
  { id: 16, num_etapa: 5, nombre_etapa: 'Escritura Pública y Firma', nombre_paso: 'Firma ante notaría', orden_secuencial: 16, rol_responsable: 'Todos' },
  { id: 17, num_etapa: 5, nombre_etapa: 'Escritura Pública y Firma', nombre_paso: 'Pago gastos de escritura', orden_secuencial: 17, rol_responsable: 'Comprador / Abogado Comprador' },
  { id: 18, num_etapa: 6, nombre_etapa: 'Inscripción en el CBRS y Entrega', nombre_paso: 'Inscripción en el CBRS', orden_secuencial: 18, rol_responsable: 'Abogado Comprador' },
  { id: 19, num_etapa: 6, nombre_etapa: 'Inscripción en el CBRS y Entrega', nombre_paso: 'Liberación de fondos y entrega de llaves', orden_secuencial: 19, rol_responsable: 'Corredor' }
];

let mockCasos = [
  {
    id: 101,
    direccion_propiedad: 'Av. Vitacura 4500, depto 602',
    comuna_propiedad: 'Vitacura',
    corredor: MOCK_USERS[0],
    comprador: MOCK_USERS[1],
    vendedor: MOCK_USERS[2],
    abogado_comprador: MOCK_USERS[3],
    abogado_vendedor: MOCK_USERS[4],
    porcentaje_avance: 42,
    estado_actual: 'Etapa 4: Estudio de Títulos y Tasación',
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const getMockDescripcion = (seq) => {
  switch(seq) {
    case 1: return "Documento que acredita que el vendedor es el actual propietario exclusivo del inmueble.";
    case 2: return "Verifica que la propiedad esté libre de embargos, hipotecas o prohibiciones de venta.";
    case 3: return "Copia del documento con el cual el vendedor adquirió originalmente la propiedad (ideal para rastrear los últimos 10 años).";
    case 4: return "Difusión comercial de la propiedad para encontrar compradores.";
    case 5: return "Validación básica de la identidad de quienes van a firmar los contratos.";
    case 6: return "Documento donde se formalizan las condiciones comerciales pactadas, precio y forma de pago.";
    case 7: return "Contrato preparatorio que amarra la operación jurídica, fija los plazos de escrituración y define las multas por desistimiento.";
    case 8: return "Firma física del contrato de promesa y custodia de los vales vista o cheques de garantía en la caja fuerte del notario.";
    case 9: return "Evaluación del valor comercial del inmueble que exige el banco para aprobar el crédito hipotecario.";
    case 10: return "Ratifica legalmente la dirección oficial de la propiedad para que coincida con el registro y las escrituras.";
    case 11: return "Documento que asegura que la propiedad no está sujeta a planes de expropiación por ensanches viales u obras públicas.";
    case 12: return "Señala el avalúo del terreno y construcciones, e indica si la propiedad paga contribuciones.";
    case 13: return "Acredita que el inmueble se encuentra al día con el pago del impuesto territorial (contribuciones).";
    case 14: return "Acredita el estado civil del vendedor (o Informe de No Matrimonio) para determinar si requiere autorizaciones especiales para vender.";
    case 15: return "Elaboración legal de la minuta de la escritura definitiva de compraventa una vez que los títulos son aprobados.";
    case 16: return "Se firma la escritura definitiva, se emite el Formulario 2890 y se establecen las \"Instrucciones Notariales\" para el pago.";
    case 17: return "Pago en la caja de la notaría por los derechos de escrituración e impuestos notariales.";
    case 18: return "Hito legal donde el comprador se convierte jurídicamente en el dueño al registrarse la escritura en el Registro de Propiedad.";
    case 19: return "Al estar la propiedad inscrita a nombre del comprador, el banco (o el notario en operaciones al contado) libera el dinero al vendedor y se firma el Acta de Entrega en el inmueble.";
    default: return "";
  }
};

const getMockInstitucion = (seq) => {
  switch(seq) {
    case 1: return "Conservador de Bienes Raíces (CBRS). Se obtiene 100% en línea.";
    case 2: return "CBRS. Trámite digital.";
    case 3: return "CBRS o Archivo Judicial. Puede obtenerse en versión digitalizada.";
    case 4: return "Portales inmobiliarios y sitio web del corredor (Digital).";
    case 5: return "Registro Civil (emisor original). Se envían en formato PDF (Digital).";
    case 6: return "Plataforma de la corredora. Puede ser un documento digital con firma electrónica simple.";
    case 7: return "Despachos de los abogados. El borrador es digital.";
    case 8: return "Notaría Pública. Trámite presencial.";
    case 9: return "Tasador externo designado por el Banco. Emite un informe digital tras visita física.";
    case 10: return "Dirección de Obras Municipales (DOM). Generalmente disponible online.";
    case 11: return "Municipalidad (DOM) y SERVIU. Muchos municipios lo emiten digitalmente.";
    case 12: return "Servicio de Impuestos Internos (SII). Se descarga digitalmente.";
    case 13: return "Tesorería General de la República (TGR). Se obtiene digitalmente.";
    case 14: return "Registro Civil. Trámite 100% en línea mediante ClaveÚnica.";
    case 15: return "Despachos de los abogados. Archivo digital.";
    case 16: return "Notaría. Trámite presencial.";
    case 17: return "Notaría. Se puede pagar físicamente o por transferencia.";
    case 18: return "Conservador de Bienes Raíces (CBRS). Se puede ingresar digitalmente si la notaría provee firma electrónica avanzada.";
    case 19: return "Transferencia bancaria o retiro de vales vista en notaría; el acta de entrega puede ser digital, pero la recepción es in situ.";
    default: return "";
  }
};

const getMockCosto = (seq) => {
  switch(seq) {
    case 1: return "Se puede pedir dentro de la \"Carpeta de estudio de títulos de 10 años\", que cuesta aprox. $13.500 CLP.";
    case 2: return "Entre $5.000 y $8.000 CLP.";
    case 3: return "Si se pide junto a la Carpeta de Títulos en el CBRS, el costo está incluido en los $13.500 CLP.";
    case 4: return "No tiene costo legal asociado; los gastos de marketing son absorbidos por la comisión del corredor.";
    case 5: return "Sin costo, salvo que el documento esté vencido y requiera renovación.";
    case 6: return "Gratuito (aunque suele acompañarse del depósito de una seña o garantía).";
    case 7: return "Honorarios de mercado: $100.000 a $150.000 CLP por revisión.";
    case 8: return "Arancel notarial estándar por autorización de firmas e instrumento privado.";
    case 9: return "Arancel de tasación cobrado por la institución financiera (variable según el banco).";
    case 10: return "Está dentro del paquete de aranceles municipales (que acumulan en total unos $10.000 a $30.000 CLP).";
    case 11: return "Incluido en la estimación de aranceles municipales/fiscales ($10.000 a $30.000 CLP).";
    case 12: return "Gratuito.";
    case 13: return "Gratuito en el portal web.";
    case 14: return "Gratuito en línea.";
    case 15: return "Cubierto en los honorarios pactados en la Etapa 3.";
    case 16: return "Los aranceles por protocolizar y firmar la escritura van de $15.000 a $80.000 CLP.";
    case 17: return "Ya contemplado en el rango de $15.000 a $80.000 CLP de la etapa anterior.";
    case 18: return "Equivalente al 0,8% del precio de venta del inmueble.";
    case 19: return "En esta etapa se suelen pagar los honorarios del corredor, que generalmente corresponden al 2% + IVA del valor de la propiedad por cada parte involucrada.";
    default: return "";
  }
};

let mockHitosCaso = MOCK_HITOS_ESTANDAR.map(h => ({
  id: h.id,
  caso_id: 101,
  hito_estandar_id: h.id,
  nombre_paso: h.nombre_paso,
  nombre_etapa: h.nombre_etapa,
  num_etapa: h.num_etapa,
  orden_secuencial: h.orden_secuencial,
  rol_responsable: h.rol_responsable,
  descripcion: getMockDescripcion(h.orden_secuencial),
  institucion_digital: getMockInstitucion(h.orden_secuencial),
  costo: getMockCosto(h.orden_secuencial),
  completado: h.orden_secuencial <= 8,
  fecha_completado: h.orden_secuencial <= 8 ? new Date(Date.now() - (9 - h.orden_secuencial) * 24 * 60 * 60 * 1000).toISOString() : null,
  actualizado_por: h.orden_secuencial <= 8 ? 1 : null,
  comentarios: []
}));

let mockDocumentos = [
  { id: 1, caso_id: 101, hito_caso_id: 1, url_archivo: '#', subido_por: MOCK_USERS[0], nombre_archivo: 'dominio_vigente.pdf', fecha_subida: new Date().toISOString() },
  { id: 2, caso_id: 101, hito_caso_id: 2, url_archivo: '#', subido_por: MOCK_USERS[0], nombre_archivo: 'gp_certificado.pdf', fecha_subida: new Date().toISOString() },
  { id: 3, caso_id: 101, hito_caso_id: 3, url_archivo: '#', subido_por: MOCK_USERS[0], nombre_archivo: 'escritura_compraventa_2016.pdf', fecha_subida: new Date().toISOString() }
];

let mockBorradorContrato = [
  {
    id: 1,
    caso_id: 101,
    tipo_contrato: 'Promesa',
    contenido_texto: `CONTRATO DE PROMESA DE COMPRAVENTA
En Santiago de Chile, a [FECHA_HOY], comparecen: por una parte como prometiente vendedor Don/Doña Sandra Peña (Vendedor), RUT 33.333.333-3, domiciliado para estos efectos en Av. Vitacura 4500, depto 602, comuna de Vitacura; y por otra parte como prometiente comprador Don/Doña Diego Silva (Comprador), RUT 22.222.222-2, ambos mayores de edad.
Las partes acuerdan celebrar una promesa de compraventa sobre la propiedad ubicada en Av. Vitacura 4500, depto 602, Vitacura, bajo las siguientes condiciones:
PRIMERA: Precio de compraventa asciende a la suma de 8.000 Unidades de Fomento (UF)...
SEGUNDA: La escritura definitiva de compraventa se otorgará a más tardar el 30 de Julio de 2026.
TERCERA: En caso de incumplimiento de la firma, la parte infractora deberá pagar a la otra una multa equivalente al 10% del precio total de venta.`,
    contenido_previo: `CONTRATO DE PROMESA DE COMPRAVENTA
En Santiago de Chile, a [FECHA_HOY], comparecen: por una parte como prometiente vendedor Don/Doña Sandra Peña (Vendedor), RUT 33.333.333-3, domiciliado para estos efectos en Av. Vitacura 4500, depto 602, comuna de Vitacura; y por otra parte como prometiente comprador Don/Doña Diego Silva (Comprador), RUT 22.222.222-2, ambos mayores de edad.
Las partes acuerdan celebrar una promesa de compraventa sobre la propiedad ubicada en Av. Vitacura 4500, depto 602, Vitacura, bajo las siguientes condiciones:
PRIMERA: Precio de compraventa asciende a la suma de 7.500 Unidades de Fomento (UF)...
SEGUNDA: La escritura definitiva de compraventa se otorgará a más tardar el 30 de Julio de 2026.
TERCERA: En caso de incumplimiento de la firma, la parte infractora deberá pagar a la otra una multa equivalente al 5% del precio total de venta.`,
    visado_abogado_comprador: true,
    visado_abogado_vendedor: true,
    ultima_modificacion_por: 4
  },
  {
    id: 2,
    caso_id: 101,
    tipo_contrato: 'Escritura',
    contenido_texto: '',
    contenido_previo: null,
    visado_abogado_comprador: false,
    visado_abogado_vendedor: false,
    ultima_modificacion_por: null
  }
];

let mockNotificaciones = [];

// Helper to update case stats dynamically in mock
const recalculateMockCase = (casoId) => {
  const caseHitos = mockHitosCaso.filter(h => h.caso_id === casoId);
  const completed = caseHitos.filter(h => h.completado).length;
  const pct = Math.round((completed / caseHitos.length) * 100);
  
  const targetCase = mockCasos.find(c => c.id === casoId);
  if (targetCase) {
    targetCase.porcentaje_avance = pct;
    const firstPending = caseHitos.find(h => !h.completado);
    if (firstPending) {
      targetCase.estado_actual = `Etapa ${firstPending.num_etapa}: ${firstPending.nombre_etapa}`;
    } else {
      targetCase.estado_actual = 'Transacción Completada';
    }
  }
};

// --- API METHODS WITH TRANSPARENT BACKEND FALLBACK ---

export const authService = {
  login: async (correo, password) => {
    try {
      const res = await api.post('/auth/login', { correo, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      return res.data;
    } catch (e) {
      if (e.response) {
        throw new Error(e.response.data?.error || 'Credenciales inválidas');
      }
      console.warn("API login failed, falling back to mock", e);
      const user = MOCK_USERS.find(u => u.correo === correo);
      if (user) {
        const data = { token: 'mock-jwt-token', user };
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        return data;
      }
      throw new Error('Credenciales inválidas');
    }
  },
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

export const casoService = {
  getCasos: async () => {
    try {
      const res = await api.get('/casos');
      return res.data;
    } catch (e) {
      if (e.response) throw e;
      console.warn("API getCasos failed, falling back to mock", e);
      const user = authService.getCurrentUser();
      if (!user) return [];
      if (user.rol === 'Corredor') return mockCasos;
      // Abogados o clientes ven solo su caso
      return mockCasos.filter(c => 
        c.comprador.id === user.id || 
        c.vendedor.id === user.id || 
        c.abogado_comprador.id === user.id || 
        c.abogado_vendedor.id === user.id
      );
    }
  },
  getCaso: async (id) => {
    try {
      const res = await api.get(`/casos/${id}`);
      return res.data;
    } catch (e) {
      if (e.response) throw e;
      console.warn("API getCaso failed, falling back to mock", e);
      return mockCasos.find(c => c.id === Number(id));
    }
  },
  createCaso: async (casoData) => {
    try {
      const res = await api.post('/casos', casoData);
      return res.data;
    } catch (e) {
      // If the server responded with an HTTP error (e.g. 422, 500), propagate it.
      // Do NOT silently fall back to mock - that would hide real backend failures.
      if (e.response) {
        throw e;
      }

      // Server is offline / unreachable: fall back to mock so the app stays usable.
      console.warn("API createCaso offline, falling back to mock", e);
      const user = authService.getCurrentUser();
      const comprador = MOCK_USERS.find(u => u.rut === casoData.comprador_rut) || { id: 99, nombre_apellidos: 'Comprador Nuevo', rol: 'Comprador', correo: casoData.comprador_correo, telefono: '+56 9 0000 1111' };
      const vendedor = MOCK_USERS.find(u => u.rut === casoData.vendedor_rut) || { id: 98, nombre_apellidos: 'Vendedor Nuevo', rol: 'Vendedor', correo: casoData.vendedor_correo, telefono: '+56 9 0000 2222' };
      const abgComprador = MOCK_USERS.find(u => u.rut === casoData.abogado_comprador_rut) || MOCK_USERS[3];
      const abgVendedor = MOCK_USERS.find(u => u.rut === casoData.abogado_vendedor_rut) || MOCK_USERS[4];
      
      const newId = mockCasos.length + 101;
      const newCaso = {
        id: newId,
        direccion_propiedad: casoData.direccion_propiedad,
        comuna_propiedad: casoData.comuna_propiedad,
        corredor: user,
        comprador,
        vendedor,
        abogado_comprador: abgComprador,
        abogado_vendedor: abgVendedor,
        porcentaje_avance: 0,
        estado_actual: 'Etapa 1: Preparación y Captación',
        created_at: new Date().toISOString()
      };
      
      mockCasos.push(newCaso);
      
      // Initialize hitos for this new case
      const caseHitos = MOCK_HITOS_ESTANDAR.map(h => ({
        id: mockHitosCaso.length + h.id,
        caso_id: newId,
        hito_estandar_id: h.id,
        nombre_paso: h.nombre_paso,
        nombre_etapa: h.nombre_etapa,
        num_etapa: h.num_etapa,
        orden_secuencial: h.orden_secuencial,
        rol_responsable: h.rol_responsable,
        completado: false,
        fecha_completado: null,
        actualizado_por: null,
        comentarios: []
      }));
      mockHitosCaso.push(...caseHitos);
      
      // Create blank draft contracts for new case
      mockBorradorContrato.push(
        { id: mockBorradorContrato.length + 1, caso_id: newId, tipo_contrato: 'Promesa', contenido_texto: '', contenido_previo: null, visado_abogado_comprador: false, visado_abogado_vendedor: false, ultima_modificacion_por: null },
        { id: mockBorradorContrato.length + 2, caso_id: newId, tipo_contrato: 'Escritura', contenido_texto: '', contenido_previo: null, visado_abogado_comprador: false, visado_abogado_vendedor: false, ultima_modificacion_por: null }
      );
      
      return newCaso;
    }
  },

  clearAllCasos: async () => {
    try {
      const res = await api.post('/casos/clear_all');
      return res.data;
    } catch (e) {
      console.warn("API clearAllCasos failed, falling back to mock", e);
      mockCasos = [];
      mockHitosCaso = [];
      mockDocumentos = [];
      mockBorradorContrato = [];
      return { success: true, message: 'Todos los casos y documentos locales (mock) fueron eliminados correctamente.' };
    }
  }

};

export const hitoService = {
  getHitos: async (casoId) => {
    try {
      const res = await api.get(`/casos/${casoId}/hitos`);
      return res.data;
    } catch (e) {
      if (e.response) throw e;
      console.warn("API getHitos failed, falling back to mock", e);
      return mockHitosCaso.filter(h => h.caso_id === Number(casoId));
    }
  },
  completeHito: async (hitoId, completado) => {
    try {
      const res = await api.patch(`/hitos_caso/${hitoId}`, { completado });
      return res.data;
    } catch (e) {
      if (e.response) throw e;
      console.warn("API completeHito failed, falling back to mock", e);
      const user = authService.getCurrentUser();
      const hito = mockHitosCaso.find(h => h.id === Number(hitoId));
      if (hito) {
        hito.completado = completado;
        hito.fecha_completado = completado ? new Date().toISOString() : null;
        hito.actualizado_por = completado ? (user ? user.id : 1) : null;
        recalculateMockCase(hito.caso_id);
      }
      return hito;
    }
  },
  addComentario: async (hitoId, comentarioTexto) => {
    try {
      const res = await api.post(`/hitos_caso/${hitoId}/comentarios`, { texto: comentarioTexto });
      return res.data;
    } catch (e) {
      if (e.response) throw e;
      console.warn("API addComentario failed, falling back to mock", e);
      const user = authService.getCurrentUser();
      const hito = mockHitosCaso.find(h => h.id === Number(hitoId));
      if (hito) {
        const newComentario = {
          id: Math.random(),
          texto: comentarioTexto,
          autor: user ? user.nombre_apellidos : 'Sistema',
          fecha: new Date().toISOString()
        };
        hito.comentarios = hito.comentarios || [];
        hito.comentarios.push(newComentario);
      }
      return hito;
    }
  }
};

export const documentoService = {
  getDocumentos: async (casoId) => {
    try {
      const res = await api.get(`/casos/${casoId}/documentos`);
      return res.data;
    } catch (e) {
      if (e.response) throw e;
      console.warn("API getDocumentos failed, falling back to mock", e);
      return mockDocumentos.filter(d => d.caso_id === Number(casoId));
    }
  },
  subirDocumento: async (casoId, hitoCasoId, nombreArchivo) => {
    try {
      // En producción esto usaría FormData
      const res = await api.post(`/casos/${casoId}/documentos`, { hito_caso_id: hitoCasoId, nombre: nombreArchivo });
      return res.data;
    } catch (e) {
      if (e.response) throw e;
      console.warn("API subirDocumento failed, falling back to mock", e);
      const user = authService.getCurrentUser();
      const newDoc = {
        id: mockDocumentos.length + 1,
        caso_id: Number(casoId),
        hito_caso_id: Number(hitoCasoId),
        url_archivo: '#',
        subido_por: user || MOCK_USERS[0],
        nombre_archivo: nombreArchivo,
        fecha_subida: new Date().toISOString()
      };
      mockDocumentos.push(newDoc);
      
      // Auto complete the hito when a document is uploaded!
      const hito = mockHitosCaso.find(h => h.id === Number(hitoCasoId));
      if (hito) {
        hito.completado = true;
        hito.fecha_completado = new Date().toISOString();
        hito.actualizado_por = user ? user.id : 1;
        recalculateMockCase(Number(casoId));
      }
      
      return newDoc;
    }
  },
  eliminarDocumento: async (docId) => {
    try {
      const res = await api.delete(`/documentos/${docId}`);
      return res.data;
    } catch (e) {
      console.warn("API eliminarDocumento failed", e);
      
      // If the server responded with an error code (403, 401, 404, etc.),
      // the backend is online but rejected the request. Do not silence it.
      if (e.response) {
        throw e;
      }

      // Otherwise, the server is offline or unreachable. Fall back to mock.
      const docIndex = mockDocumentos.findIndex(d => d.id === Number(docId));
      if (docIndex !== -1) {
        const doc = mockDocumentos[docIndex];
        mockDocumentos.splice(docIndex, 1);
        
        // Check if there are other documents for this milestone
        const otherDocs = mockDocumentos.filter(d => d.hito_caso_id === doc.hito_caso_id);
        if (otherDocs.length === 0) {
          const hito = mockHitosCaso.find(h => h.id === doc.hito_caso_id);
          if (hito) {
            hito.completado = false;
            hito.fecha_completado = null;
            hito.actualizado_por = null;
            recalculateMockCase(doc.caso_id);
          }
        }
        return { success: true };
      }
      throw e;
    }
  }
};

export const contratoService = {
  getContratos: async (casoId) => {
    try {
      const res = await api.get(`/casos/${casoId}/contratos`);
      return res.data;
    } catch (e) {
      if (e.response) throw e;
      console.warn("API getContratos failed, falling back to mock", e);
      return mockBorradorContrato.filter(c => c.caso_id === Number(casoId));
    }
  },
  guardarContrato: async (contratoId, contenido) => {
    try {
      const res = await api.patch(`/contratos/${contratoId}`, { contenido_texto: contenido });
      return res.data;
    } catch (e) {
      if (e.response) throw e;
      console.warn("API guardarContrato failed, falling back to mock", e);
      const user = authService.getCurrentUser();
      const contrato = mockBorradorContrato.find(c => c.id === Number(contratoId));
      if (contrato) {
        const textoCambiado = contrato.contenido_texto !== contenido;
        
        if (textoCambiado) {
          contrato.contenido_previo = contrato.contenido_texto;
          contrato.contenido_texto = contenido;
          contrato.visado_abogado_comprador = false;
          contrato.visado_abogado_vendedor = false;
          
          const hitoPaso = contrato.tipo_contrato === 'Promesa' ? 7 : 15;
          const hito = mockHitosCaso.find(h => h.caso_id === contrato.caso_id && h.orden_secuencial === hitoPaso);
          if (hito) {
            // Eliminar documento mock generado
            mockDocumentos = mockDocumentos.filter(d => !(d.caso_id === contrato.caso_id && d.hito_caso_id === hito.id));

            if (hito.completado) {
              hito.completado = false;
              hito.fecha_completado = null;
            }
          }
          recalculateMockCase(contrato.caso_id);
        } else {
          contrato.contenido_texto = contenido;
        }
        contrato.ultima_modificacion_por = user ? user.id : 4;
      }
      return contrato;
    }
  },
  visarContrato: async (contratoId, esComprador) => {
    try {
      const res = await api.post(`/contratos/${contratoId}/visar`, { es_comprador: esComprador });
      return res.data;
    } catch (e) {
      if (e.response) throw e;
      console.warn("API visarContrato failed, falling back to mock", e);
      const contrato = mockBorradorContrato.find(c => c.id === Number(contratoId));
      const caso = mockCasos.find(c => c.id === contrato?.caso_id);
      if (contrato) {
        if (esComprador) {
          contrato.visado_abogado_comprador = true;
          if (!contrato.visado_abogado_vendedor) {
            mockNotificaciones.push({
              id: Math.random(),
              user_id: 5,
              mensaje: `El Abogado Comprador ha visado el borrador de ${contrato.tipo_contrato} del caso ${caso ? caso.direccion_propiedad : 'Vitacura'}. Es tu turno de revisarlo.`,
              leida: false,
              created_at: new Date().toISOString()
            });
          }
        } else {
          contrato.visado_abogado_vendedor = true;
          if (!contrato.visado_abogado_comprador) {
            mockNotificaciones.push({
              id: Math.random(),
              user_id: 4,
              mensaje: `El Abogado Vendedor ha visado el borrador de ${contrato.tipo_contrato} del caso ${caso ? caso.direccion_propiedad : 'Vitacura'}. Es tu turno de revisarlo.`,
              leida: false,
              created_at: new Date().toISOString()
            });
          }
        }
        
        // If both visas are true, complete the corresponding hito (7 for Promesa, 15 for Escritura)
        if (contrato.visado_abogado_comprador && contrato.visado_abogado_vendedor) {
          const hitoPaso = contrato.tipo_contrato === 'Promesa' ? 7 : 15;
          const hito = mockHitosCaso.find(h => h.caso_id === contrato.caso_id && h.orden_secuencial === hitoPaso);
          if (hito) {
            hito.completado = true;
            hito.fecha_completado = new Date().toISOString();
            recalculateMockCase(contrato.caso_id);
          }
        }
      }
      return contrato;
    }
  },
  generarConIA: async (casoId, tipoContrato) => {
    try {
      const res = await api.post(`/casos/${casoId}/contratos/generar_ia`, { tipo_contrato: tipoContrato });
      return res.data;
    } catch (e) {
      if (e.response) throw e;
      console.warn("API generarConIA failed, falling back to mock", e);
      const caso = mockCasos.find(c => c.id === Number(casoId));
      const contrato = mockBorradorContrato.find(c => c.caso_id === Number(casoId) && c.tipo_contrato === tipoContrato);
      
      if (contrato && caso) {
        const fecha = new Date().toLocaleDateString('es-CL');
        const schemaText = tipoContrato === 'Promesa' 
          ? `CONTRATO DE PROMESA DE COMPRAVENTA
En Santiago de Chile, a ${fecha}, comparecen:
PROMETIENTE VENDEDOR: Don/Doña ${caso.vendedor.nombre_apellidos}, RUT ${caso.vendedor.rut}, domiciliado en ${caso.direccion_propiedad}, comuna de ${caso.comuna_propiedad}.
PROMETIENTE COMPRADOR: Don/Doña ${caso.comprador.nombre_apellidos}, RUT ${caso.comprador.rut}, de profesión u oficio y estado civil según registros.

Las partes convienen en celebrar la siguiente promesa de compraventa de acuerdo a las estipulaciones que siguen:
PRIMERO: Objeto. Don/Doña ${caso.vendedor.nombre_apellidos} promete vender, ceder y transferir a Don/Doña ${caso.comprador.nombre_apellidos}, quien promete comprar, aceptar y adquirir para sí, el inmueble ubicado en ${caso.direccion_propiedad}, comuna de ${caso.comuna_propiedad}.
SEGUNDO: Precio. El precio de venta será de 8.000 Unidades de Fomento (UF) a pagarse mediante Vale Vista a la firma de la escritura definitiva de compraventa.
TERCERO: Plazo. La escritura de compraventa prometida se otorgará dentro de un plazo de 60 días contados desde la firma de este instrumento.
CUARTO: Multas e Incumplimiento. En caso de que alguna de las partes no comparezca a firmar la escritura de compraventa definitiva dentro del plazo, pagará a título de indemnización de perjuicios compensatorios pre-evaluados a la otra parte la cantidad equivalente al 10% del valor de venta acordado.`
          : `ESCRITURA PÚBLICA DE COMPRAVENTA
En Santiago de Chile, a ${fecha}, ante mí, Notario Público de la comuna de ${caso.comuna_propiedad}, comparecen:
VENDEDOR: Don/Doña ${caso.vendedor.nombre_apellidos}, RUT ${caso.vendedor.rut}.
COMPRADOR: Don/Doña ${caso.comprador.nombre_apellidos}, RUT ${caso.comprador.rut}.
Los comparecientes, mayores de edad, exponen:
Que por el presente instrumento Don/Doña ${caso.vendedor.nombre_apellidos} vende a Don/Doña ${caso.comprador.nombre_apellidos}, quien compra el inmueble ubicado en ${caso.direccion_propiedad}, de la comuna de ${caso.comuna_propiedad}.
El precio de la compraventa es la suma equivalente en pesos chilenos a 8.000 Unidades de Fomento, el cual se paga mediante vale vista bancario que queda en custodia notarial con instrucciones específicas de entrega tras inscripción de dominio en el Conservador de Bienes Raíces de Santiago.`;

        contrato.contenido_texto = schemaText;
        contrato.visado_abogado_comprador = false;
        contrato.visado_abogado_vendedor = false;
      }
      return contrato;
    }
  }
};

export const notificacionService = {
  getNotificaciones: async () => {
    try {
      const res = await api.get('/notificaciones');
      return res.data;
    } catch (e) {
      if (e.response) throw e;
      console.warn("API getNotificaciones failed, falling back to mock", e);
      const user = authService.getCurrentUser();
      if (!user) return [];
      return mockNotificaciones.filter(n => n.user_id === user.id && !n.leida);
    }
  },
  leerNotificacion: async (id) => {
    try {
      const res = await api.post(`/notificaciones/${id}/leer`);
      return res.data;
    } catch (e) {
      if (e.response) throw e;
      console.warn("API leerNotificacion failed, falling back to mock", e);
      const notif = mockNotificaciones.find(n => n.id === Number(id) || n.id === id);
      if (notif) {
        notif.leida = true;
      }
      return { success: true };
    }
  }
};
