const STORAGE_KEY = "ss_api_base";

const Api = {
  getBase() {
    return localStorage.getItem(STORAGE_KEY) || "http://localhost:9090/appInicial";
  },

  setBase(url) {
    const clean = url.replace(/\/+$/, "");
    localStorage.setItem(STORAGE_KEY, clean);
    return clean;
  },

  async request(path, options = {}) {
    const url = this.getBase() + path;
    const config = {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    };

    const response = await fetch(url, config);
    const text = await response.text();
    let data = null;

    if (text) {
      try {
        data = JSON.parse(text);
      } catch (_) {
        data = text;
      }
    }

    if (!response.ok) {
      const message = typeof data === "string" && data ? data : `Error ${response.status}`;
      const error = new Error(message);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  },

  get(path) {
    return this.request(path);
  },

  post(path, body) {
    return this.request(path, { method: "POST", body: JSON.stringify(body) });
  },

  put(path, body) {
    return this.request(path, { method: "PUT", body: JSON.stringify(body) });
  },

  del(path) {
    return this.request(path, { method: "DELETE" });
  },
};

const resources = {
  municipios: {
    list: () => Api.get("/municipios/listar"),
    create: (data) => Api.post("/municipios/insertar", data),
    update: (data) => Api.put("/municipios/actualizar", data),
    remove: (id) => Api.del(`/municipios/eliminar/${id}`),
  },
  entidades: {
    list: () => Api.get("/entidades/listar"),
    create: (data) => Api.post("/entidades/insertar", data),
    update: (data) => Api.put("/entidades/actualizar", data),
    remove: (id) => Api.del(`/entidades/eliminar/${id}`),
  },
  usuarios: {
    list: () => Api.get("/usuarios/listar"),
    create: (data) => Api.post("/usuarios/insertar", data),
    update: (data) => Api.put("/usuarios/actualizar", data),
    remove: (id) => Api.del(`/usuarios/eliminar/${id}`),
  },
  estudiantes: {
    list: () => Api.get("/estudiantes/listar"),
    create: (data) => Api.post("/estudiantes/insertar", data),
    update: (data) => Api.put("/estudiantes/actualizar", data),
    remove: (id) => Api.del(`/estudiantes/eliminar/${id}`),
  },
  convocatorias: {
    list: () => Api.get("/convocatorias/listar"),
    create: (data) => Api.post("/convocatorias/insertar", data),
    update: (data) => Api.put("/convocatorias/actualizar", data),
    remove: (id) => Api.del(`/convocatorias/eliminar/${id}`),
  },
  ofertas: {
    list: () => Api.get("/api/ofertas"),
    create: (data) => Api.post("/api/ofertas", data),
    update: (data) => Api.put("/api/ofertas", data),
    remove: (id) => Api.del(`/api/ofertas/${id}`),
  },
  postulacionesConvocatoria: {
    list: () => Api.get("/postulaciones-convocatoria/listar"),
    create: (data) => Api.post("/postulaciones-convocatoria/insertar", data),
    update: (data) => Api.put("/postulaciones-convocatoria/actualizar", data),
    remove: (id) => Api.del(`/postulaciones-convocatoria/eliminar/${id}`),
  },
  postulacionesOferta: {
    list: () => Api.get("/postulaciones-oferta"),
    create: (data) => Api.post("/postulaciones-oferta", data),
  },
  horas: {
    list: () => Api.get("/registros-horas"),
    create: (data) => Api.post("/registros-horas", data),
  },
  certificados: {
    list: () => Api.get("/certificados"),
    create: (data) => Api.post("/certificados", data),
  },
};
