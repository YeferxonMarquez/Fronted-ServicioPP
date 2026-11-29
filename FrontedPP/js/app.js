const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const state = {
  municipios: [],
  entidades: [],
  usuarios: [],
  estudiantes: [],
  convocatorias: [],
  ofertas: [],
  postulacionesConvocatoria: [],
  postulacionesOferta: [],
  horas: [],
  certificados: [],
};

function showToast(message, isError = false) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.className = "toast show" + (isError ? " error" : "");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.className = "toast" + (isError ? " error" : "");
  }, 3200);
}

function setStatus(text, type = "idle") {
  const badge = $("#statusBadge");
  badge.textContent = text;
  badge.className = `status-badge status-${type}`;
}

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.data)) return data.data;
  return [];
}

function toPayload(form, numericFields = [], dateFields = []) {
  const data = new FormData(form);
  const payload = {};
  for (const [key, raw] of data.entries()) {
    const value = raw.trim();
    if (value === "") {
      payload[key] = null;
      continue;
    }
    if (numericFields.includes(key)) {
      const num = Number(value);
      payload[key] = Number.isNaN(num) ? null : num;
    } else {
      payload[key] = value;
    }
  }
  for (const field of dateFields) {
    if (!payload[field]) payload[field] = null;
  }
  return payload;
}

function fillForm(form, item) {
  Object.entries(item).forEach(([key, value]) => {
    const field = form.querySelector(`[name="${key}"]`);
    if (!field) return;
    if (value === null || value === undefined) {
      field.value = "";
      return;
    }
    field.value = String(value).slice(0, 10) === String(value) && /^\d{4}-\d{2}-\d{2}/.test(String(value))
      ? String(value).slice(0, 10)
      : value;
  });
}

function renderRows(tbodyId, items, columns, actions = "") {
  const tbody = document.getElementById(tbodyId);
  if (!items.length) {
    const colSpan = columns.length + (actions ? 1 : 0);
    tbody.innerHTML = `<tr><td class="empty-row" colspan="${colSpan}">No hay registros para mostrar</td></tr>`;
    return;
  }

  tbody.innerHTML = items.map((item) => {
    const cells = columns.map((col) => `<td>${escapeHtml(col(item))}</td>`).join("");
    const actionCell = actions ? `<td class="actions">${actions(item)}</td>` : "";
    return `<tr>${cells}${actionCell}</tr>`;
  }).join("");
}

async function loadResource(key, loader, render) {
  try {
    setStatus("Cargando...", "idle");
    const data = await loader();
    state[key] = normalizeList(data);
    render(state[key]);
    setStatus("Datos actualizados", "ok");
  } catch (error) {
    state[key] = [];
    render([]);
    setStatus("Error de conexión", "error");
    showToast(error.message || "No se pudo cargar la información", true);
  }
}

function fillDatalist(id, items, labelFn) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = items.map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(labelFn(item))}</option>`).join("");
}

function renderMunicipios(items) {
  fillDatalist("municipiosDatalist", items, (i) => `${i.nombre || ""} (${i.codigoDane || ""})`.trim());
  renderRows("tablaMunicipios", items,
    [(i) => i.id, (i) => i.nombre, (i) => i.codigoDane],
    (i) => `<button class="btn btn-edit" data-edit="municipio" data-id="${i.id}">Editar</button>
            <button class="btn btn-danger" data-delete="municipio" data-id="${i.id}">Eliminar</button>`
  );
  $("#statMunicipios").textContent = items.length;
}

function renderEntidades(items) {
  fillDatalist("entidadesDatalist", items, (i) => `${i.nombre || ""} - ${i.nit || ""}`.trim());
  renderRows("tablaEntidades", items,
    [(i) => i.id, (i) => i.nombre, (i) => i.nit, (i) => i.sector, (i) => i.idMunicipio, (i) => i.estadoValidacion],
    (i) => `<button class="btn btn-edit" data-edit="entidad" data-id="${i.id}">Editar</button>
            <button class="btn btn-danger" data-delete="entidad" data-id="${i.id}">Eliminar</button>`
  );
  $("#statEntidades").textContent = items.length;
}

function renderUsuarios(items) {
  renderRows("tablaUsuarios", items,
    [
      (i) => i.id,
      (i) => `${i.nombres || ""} ${i.apellidos || ""}`.trim(),
      (i) => i.correo,
      (i) => i.rol,
      (i) => i.estado,
    ],
    (i) => `<button class="btn btn-edit" data-edit="usuario" data-id="${i.id}">Editar</button>
            <button class="btn btn-danger" data-delete="usuario" data-id="${i.id}">Eliminar</button>`
  );
  $("#statUsuarios").textContent = items.length;
}

function renderEstudiantes(items) {
  renderRows("tablaEstudiantes", items,
    [
      (i) => i.id,
      (i) => i.idUsuario,
      (i) => i.documentoIdentidad,
      (i) => i.idMunicipio,
      (i) => i.universidad,
    ],
    (i) => `<button class="btn btn-edit" data-edit="estudiante" data-id="${i.id}">Editar</button>
            <button class="btn btn-danger" data-delete="estudiante" data-id="${i.id}">Eliminar</button>`
  );
  $("#statEstudiantes").textContent = items.length;
}

function renderConvocatorias(items) {
  renderRows("tablaConvocatorias", items,
    [
      (i) => i.id,
      (i) => i.nombre,
      (i) => i.idMunicipio,
      (i) => i.fechaApertura,
      (i) => i.fechaCierre,
      (i) => i.cupos,
      (i) => i.estado,
    ],
    (i) => `<button class="btn btn-edit" data-edit="convocatoria" data-id="${i.id}">Editar</button>
            <button class="btn btn-danger" data-delete="convocatoria" data-id="${i.id}">Eliminar</button>`
  );
  $("#statConvocatorias").textContent = items.length;
}

function renderOfertas(items) {
  renderRows("tablaOfertas", items,
    [
      (i) => i.id,
      (i) => i.titulo,
      (i) => i.idEntidad,
      (i) => i.cuposDisponibles,
      (i) => i.horasOfrecidas,
      (i) => i.estado,
    ],
    (i) => `<button class="btn btn-edit" data-edit="oferta" data-id="${i.id}">Editar</button>
            <button class="btn btn-danger" data-delete="oferta" data-id="${i.id}">Eliminar</button>`
  );
  $("#statOfertas").textContent = items.length;
}

function renderPostConv(items) {
  renderRows("tablaPostConv", items,
    [
      (i) => i.id,
      (i) => i.idEstudiante,
      (i) => i.idConvocatoria,
      (i) => i.fechaPostulacion,
      (i) => i.estado,
    ],
    (i) => `<button class="btn btn-edit" data-edit="postconv" data-id="${i.id}">Editar</button>
            <button class="btn btn-danger" data-delete="postconv" data-id="${i.id}">Eliminar</button>`
  );
}

function renderPostOferta(items) {
  renderRows("tablaPostOferta", items, [
    (i) => i.id,
    (i) => i.idEstudiante,
    (i) => i.idOferta,
    (i) => i.fechaPostulacion,
    (i) => i.estado,
  ]);
}

function renderHoras(items) {
  renderRows("tablaHoras", items, [
    (i) => i.id,
    (i) => i.idPostulacionOferta,
    (i) => i.fecha,
    (i) => i.horaInicio,
    (i) => i.horaFin,
    (i) => i.horasTrabajadas,
    (i) => i.estadoValidacion,
  ]);
}

function renderCertificados(items) {
  renderRows("tablaCertificados", items, [
    (i) => i.id,
    (i) => i.idEstudiante,
    (i) => i.fechaEmision,
    (i) => i.horasTotales,
    (i) => i.codigoVerificacion,
  ]);
}

async function refreshAll() {
  await Promise.allSettled([
    loadResource("municipios", resources.municipios.list, renderMunicipios),
    loadResource("entidades", resources.entidades.list, renderEntidades),
    loadResource("usuarios", resources.usuarios.list, renderUsuarios),
    loadResource("estudiantes", resources.estudiantes.list, renderEstudiantes),
    loadResource("convocatorias", resources.convocatorias.list, renderConvocatorias),
    loadResource("ofertas", resources.ofertas.list, renderOfertas),
  ]);
}

function setupNavigation() {
  const titles = {
    dashboard: ["Resumen", "Inicio"],
    municipios: ["Catálogos", "Municipios"],
    entidades: ["Catálogos", "Entidades receptoras"],
    usuarios: ["Administración", "Usuarios"],
    estudiantes: ["Administración", "Estudiantes"],
    convocatorias: ["Gestión", "Convocatorias"],
    ofertas: ["Gestión", "Ofertas de labor social"],
    postulaciones: ["Gestión", "Postulaciones"],
    horas: ["Seguimiento", "Registro de horas"],
    certificados: ["Seguimiento", "Certificados"],
  };

  $$(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".nav-item").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const section = btn.dataset.section;
      $$(".section").forEach((s) => s.classList.remove("active"));
      $(`#section-${section}`).classList.add("active");
      const [eyebrow, title] = titles[section] || ["", ""];
      $("#sectionEyebrow").textContent = eyebrow;
      $("#sectionTitle").textContent = title;
    });
  });
}

function bindForm(formId, resource, options, onDone) {
  const form = document.getElementById(formId);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = toPayload(form, options.numeric || [], options.date || []);
    if (options.idField && !payload[options.idField]) delete payload[options.idField];

    try {
      setStatus("Guardando...", "idle");
      if (payload.id) {
        await resource.update(payload);
        showToast("Registro actualizado");
      } else {
        delete payload.id;
        await resource.create(payload);
        showToast("Registro guardado");
      }
      form.reset();
      if (options.hiddenId) document.getElementById(options.hiddenId).value = "";
      await onDone();
    } catch (error) {
      setStatus("Error al guardar", "error");
      showToast(error.message || "No se pudo guardar", true);
    }
  });
}

function bindReset(buttonId, formId, hiddenId) {
  document.getElementById(buttonId).addEventListener("click", () => {
    document.getElementById(formId).reset();
    if (hiddenId) document.getElementById(hiddenId).value = "";
  });
}

function bindEdits() {
  document.addEventListener("click", async (event) => {
    const editBtn = event.target.closest("[data-edit]");
    const deleteBtn = event.target.closest("[data-delete]");

    if (editBtn) {
      const { edit, id } = editBtn.dataset;
      const map = {
        municipio: [state.municipios, "formMunicipio", "municipioId"],
        entidad: [state.entidades, "formEntidad", "entidadId"],
        usuario: [state.usuarios, "formUsuario", "usuarioId"],
        estudiante: [state.estudiantes, "formEstudiante", "estudianteId"],
        convocatoria: [state.convocatorias, "formConvocatoria", "convocatoriaId"],
        oferta: [state.ofertas, "formOferta", "ofertaId"],
        postconv: [state.postulacionesConvocatoria, "formPostConv", "postConvId"],
      };
      const config = map[edit];
      if (!config) return;
      const [list, formId, hiddenId] = config;
      const item = list.find((x) => String(x.id) === String(id));
      if (!item) return;
      const form = document.getElementById(formId);
      form.reset();
      fillForm(form, item);
      document.getElementById(hiddenId).value = item.id;
      form.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    if (deleteBtn) {
      const { delete: type, id } = deleteBtn.dataset;
      const confirmed = window.confirm("¿Deseas eliminar este registro?");
      if (!confirmed) return;
      try {
        setStatus("Eliminando...", "idle");
        if (type === "municipio") await resources.municipios.remove(id);
        if (type === "entidad") await resources.entidades.remove(id);
        if (type === "usuario") await resources.usuarios.remove(id);
        if (type === "estudiante") await resources.estudiantes.remove(id);
        if (type === "convocatoria") await resources.convocatorias.remove(id);
        if (type === "oferta") await resources.ofertas.remove(id);
        if (type === "postconv") await resources.postulacionesConvocatoria.remove(id);
        showToast("Registro eliminado");
        await reloadByType(type);
      } catch (error) {
        setStatus("Error al eliminar", "error");
        showToast(error.message || "No se pudo eliminar", true);
      }
    }
  });
}

async function reloadByType(type) {
  if (type === "municipio") return loadResource("municipios", resources.municipios.list, renderMunicipios);
  if (type === "entidad") return loadResource("entidades", resources.entidades.list, renderEntidades);
  if (type === "usuario") return loadResource("usuarios", resources.usuarios.list, renderUsuarios);
  if (type === "estudiante") return loadResource("estudiantes", resources.estudiantes.list, renderEstudiantes);
  if (type === "convocatoria") return loadResource("convocatorias", resources.convocatorias.list, renderConvocatorias);
  if (type === "oferta") return loadResource("ofertas", resources.ofertas.list, renderOfertas);
  if (type === "postconv") return loadResource("postulacionesConvocatoria", resources.postulacionesConvocatoria.list, renderPostConv);
}

function bindRefreshButtons() {
  $("#refreshMunicipios").addEventListener("click", () => loadResource("municipios", resources.municipios.list, renderMunicipios));
  $("#refreshEntidades").addEventListener("click", () => loadResource("entidades", resources.entidades.list, renderEntidades));
  $("#refreshUsuarios").addEventListener("click", () => loadResource("usuarios", resources.usuarios.list, renderUsuarios));
  $("#refreshEstudiantes").addEventListener("click", () => loadResource("estudiantes", resources.estudiantes.list, renderEstudiantes));
  $("#refreshConvocatorias").addEventListener("click", () => loadResource("convocatorias", resources.convocatorias.list, renderConvocatorias));
  $("#refreshOfertas").addEventListener("click", () => loadResource("ofertas", resources.ofertas.list, renderOfertas));
  $("#refreshPostConv").addEventListener("click", () => loadResource("postulacionesConvocatoria", resources.postulacionesConvocatoria.list, renderPostConv));
  $("#refreshPostOferta").addEventListener("click", () => loadResource("postulacionesOferta", resources.postulacionesOferta.list, renderPostOferta));
  $("#refreshHoras").addEventListener("click", () => loadResource("horas", resources.horas.list, renderHoras));
  $("#refreshCertificados").addEventListener("click", () => loadResource("certificados", resources.certificados.list, renderCertificados));
}

function setupApiBase() {
  const input = $("#apiBase");
  input.value = Api.getBase();
  $("#saveApiBase").addEventListener("click", async () => {
    const value = input.value.trim();
    if (!value) return;
    input.value = Api.setBase(value);
    showToast("URL base actualizada");
    await refreshAll();
  });
}

function initForms() {
  bindForm("formMunicipio", resources.municipios, { idField: "id", hiddenId: "municipioId", numeric: ["id"] }, () => loadResource("municipios", resources.municipios.list, renderMunicipios));
  bindForm("formEntidad", resources.entidades, { idField: "id", hiddenId: "entidadId", numeric: ["id", "idMunicipio"] }, () => loadResource("entidades", resources.entidades.list, renderEntidades));
  bindForm("formUsuario", resources.usuarios, { idField: "id", hiddenId: "usuarioId", numeric: ["id"] }, () => loadResource("usuarios", resources.usuarios.list, renderUsuarios));
  bindForm("formEstudiante", resources.estudiantes, { idField: "id", hiddenId: "estudianteId", numeric: ["id", "idUsuario", "idMunicipio"] }, () => loadResource("estudiantes", resources.estudiantes.list, renderEstudiantes));
  bindForm("formConvocatoria", resources.convocatorias, { idField: "id", hiddenId: "convocatoriaId", numeric: ["id", "idMunicipio", "cupos"], date: ["fechaApertura", "fechaCierre"] }, () => loadResource("convocatorias", resources.convocatorias.list, renderConvocatorias));
  bindForm("formOferta", resources.ofertas, { idField: "id", hiddenId: "ofertaId", numeric: ["id", "idEntidad", "cuposDisponibles", "horasOfrecidas"], date: ["fechaInicio", "fechaFin"] }, () => loadResource("ofertas", resources.ofertas.list, renderOfertas));
  bindForm("formPostConv", resources.postulacionesConvocatoria, { idField: "id", hiddenId: "postConvId", numeric: ["id", "idEstudiante", "idConvocatoria"], date: ["fechaPostulacion"] }, () => loadResource("postulacionesConvocatoria", resources.postulacionesConvocatoria.list, renderPostConv));
  bindForm("formPostOferta", resources.postulacionesOferta, { numeric: ["idEstudiante", "idOferta"], date: ["fechaPostulacion"] }, () => loadResource("postulacionesOferta", resources.postulacionesOferta.list, renderPostOferta));
  bindForm("formHoras", resources.horas, { numeric: ["idPostulacionOferta", "horasTrabajadas"], date: ["fecha"] }, () => loadResource("horas", resources.horas.list, renderHoras));
  bindForm("formCertificado", resources.certificados, { numeric: ["idEstudiante", "horasTotales"], date: ["fechaEmision"] }, () => loadResource("certificados", resources.certificados.list, renderCertificados));

  bindReset("resetMunicipio", "formMunicipio", "municipioId");
  bindReset("resetEntidad", "formEntidad", "entidadId");
  bindReset("resetUsuario", "formUsuario", "usuarioId");
  bindReset("resetEstudiante", "formEstudiante", "estudianteId");
  bindReset("resetConvocatoria", "formConvocatoria", "convocatoriaId");
  bindReset("resetOferta", "formOferta", "ofertaId");
  bindReset("resetPostConv", "formPostConv", "postConvId");
  bindReset("resetPostOferta", "formPostOferta");
  bindReset("resetHoras", "formHoras");
  bindReset("resetCertificado", "formCertificado");
}

async function init() {
  setupNavigation();
  setupApiBase();
  bindEdits();
  bindRefreshButtons();
  initForms();
  await refreshAll();
  await Promise.allSettled([
    loadResource("postulacionesConvocatoria", resources.postulacionesConvocatoria.list, renderPostConv),
    loadResource("postulacionesOferta", resources.postulacionesOferta.list, renderPostOferta),
    loadResource("horas", resources.horas.list, renderHoras),
    loadResource("certificados", resources.certificados.list, renderCertificados),
  ]);
}

document.addEventListener("DOMContentLoaded", init);
