let descuentoActual = Number(localStorage.getItem("becaFacultad")) || 0; 

const mapaBecas = new Map([   
  ["BECA10", 0.10],           
  ["PRONTOPAGO20", 0.20]      
]);

class Programa {  
  #pension;       

  constructor(id, nombre, pension, duracion, modalidad, imagen, descripcion) {
    this.id = id;
    this.nombre = nombre;
    this.#pension = pension;
    this.duracion = duracion;
    this.modalidad = modalidad;
    this.imagen = imagen;
    this.descripcion = descripcion;
  }

  getPension() {  
    return this.#pension;
  }

  calcularMatricula() { 
    return 0;
  }
}

Programa.prototype.mostrarTitulo = function () {
  return `${this.nombre} (${this.tipo})`;
};

class Pregrado extends Programa {  
  tipo = "Pregrado";
  calcularMatricula() {
    return 350;
  }
}

class Diplomado extends Programa { 
  tipo = "Diplomado";
  calcularMatricula() {
    return 150;
  }
}

const listaProgramas = [       
  new Pregrado("sociologia", "Sociología", 850, "10 ciclos", "Presencial",
    "programa-sociologia.jpg", "Analiza la sociedad y propone soluciones a sus problemas."),
  new Pregrado("trabajo-social", "Trabajo Social", 800, "10 ciclos", "Presencial",
    "programa-trabajo-social.jpg", "Acompaña a familias y comunidades en su desarrollo."),
  new Pregrado("psicologia", "Psicología Comunitaria", 900, "11 ciclos", "Semipresencial",
    "programa-psicologia.jpg", "Promueve la salud mental desde la comunidad."),
  new Pregrado("antropologia", "Antropología", 820, "10 ciclos", "Presencial",
    "programa-antropologia.jpg", "Estudia las culturas y la diversidad humana."),
  new Diplomado("proyectos-sociales", "Gestión de Proyectos Sociales", 450, "6 meses", "Virtual",
    "carrusel-comunidad.jpg", "Diseña y evalúa proyectos de impacto social."),
  new Diplomado("politicas-publicas", "Políticas Públicas", 480, "6 meses", "Virtual",
    "carrusel-aula.jpg", "Comprende cómo se crean y evalúan las políticas del Estado.")
];


let intereses = JSON.parse(localStorage.getItem("interesesFacultad")) || [];

const guardarDatos = () => {  
  localStorage.setItem("interesesFacultad", JSON.stringify(intereses));
  localStorage.setItem("becaFacultad", descuentoActual);
  actualizarContador();
};

function contarRecursivo(lista, i = 0) { 
  if (i >= lista.length) return 0;
  return 1 + contarRecursivo(lista, i + 1);
}

function crearSumador() {  
  let suma = 0;
  return function (valor) {
    suma += valor;
    return suma;
  };
}

function formatoSoles(monto) {   
  return monto.toLocaleString("es-PE", { style: "currency", currency: "PEN" });
}

function buscarPrograma(id) {    
  return listaProgramas.find(p => p.id === id);
}

function actualizarContador() {  
  const contador = document.getElementById("contador-nav");
  if (contador) {
    contador.textContent = contarRecursivo(intereses);
  }
}

function mostrarMensaje(id, texto) {   
  const caja = document.getElementById(id);
  if (caja) caja.textContent = texto;
}


function mostrarProgramas(textoFiltro = "") {   
  const contenedor = document.getElementById("grid-programas");
  if (!contenedor) return;

  contenedor.innerHTML = "";
  let encontrados = 0;

  for (let i = 0; i < listaProgramas.length; i++) {  
    const prog = listaProgramas[i];

    if (prog.nombre.toLowerCase().includes(textoFiltro.toLowerCase())) {
      encontrados++;
      const yaElegido = intereses.includes(prog.id);

      const columna = document.createElement("div");
      columna.className = "col-12 col-md-6 col-lg-4";   
      columna.innerHTML = `
        <article class="card h-100" id="${prog.id}">
          <img src="./imagenes/${prog.imagen}" class="card-img-top" alt="Ilustración del programa de ${prog.nombre}">
          <div class="card-body d-flex flex-column">
            <h2 class="card-title h5">${prog.mostrarTitulo()}</h2>
            <p class="card-text">${prog.descripcion}</p>
            <p class="dato-programa">Duración: ${prog.duracion}</p>
            <p class="dato-programa">Modalidad: ${prog.modalidad}</p>
            <p class="costo">${formatoSoles(prog.getPension())} <small class="fw-normal">/ mes</small></p>
            <p class="dato-programa">Matrícula: ${formatoSoles(prog.calcularMatricula())}</p>
            <button class="btn btn-interes mt-auto ${yaElegido ? "elegido" : ""}"
                    data-id="${prog.id}" aria-pressed="${yaElegido}">
              ${yaElegido ? "✓ Agregado" : "Me interesa"}
            </button>
          </div>
        </article>
      `;
      contenedor.appendChild(columna);
    }
  }

  if (encontrados === 0) {
    contenedor.innerHTML = `<p class="text-center">No encontramos programas con "${textoFiltro}".</p>`;
  }
}

function agregarInteres(id) {     
  const prog = buscarPrograma(id);
  if (!prog) return;

  if (intereses.includes(id)) {  
    mostrarMensaje("mensaje-estado", `"${prog.nombre}" ya está en tu lista.`);
    return;
  }

  intereses.push(id);
  guardarDatos();
  mostrarMensaje("mensaje-estado", `¡Agregaste "${prog.nombre}" a tus programas de interés!`);
  mostrarProgramas(document.getElementById("input-buscador")?.value || "");
}


function mostrarIntereses() {  
  const cajaLista = document.getElementById("lista-intereses");
  const textoCostos = document.getElementById("detalle-costos");
  if (!cajaLista || !textoCostos) return;

  cajaLista.innerHTML = "";

  if (intereses.length === 0) {
    cajaLista.innerHTML = `<p>Aún no eliges programas. <a href="programa.html">Ver programas</a></p>`;
    textoCostos.textContent = "";
    return;
  }

  const sumarPensiones = crearSumador();  
  const sumarMatriculas = crearSumador();
  let pensiones = 0;
  let matriculas = 0;

  for (let i = 0; i < intereses.length; i++) {
    const prog = buscarPrograma(intereses[i]);
    if (!prog) continue;

    pensiones = sumarPensiones(prog.getPension());
    matriculas = sumarMatriculas(prog.calcularMatricula());

    const fila = document.createElement("div");
    fila.className = "item-interes";  
    fila.innerHTML = `
      <span>${prog.mostrarTitulo()}</span>
      <span>
        <strong>${formatoSoles(prog.getPension())}</strong>
        <button class="btn btn-sm btn-outline-danger ms-2 btn-quitar" data-id="${prog.id}"
                aria-label="Quitar ${prog.nombre}">✕</button>
      </span>
    `;
    cajaLista.appendChild(fila);
  }

  const ahorro = pensiones * descuentoActual;
  const totalMensual = pensiones - ahorro;

  textoCostos.innerHTML = `
    Pensión mensual: ${formatoSoles(pensiones)}<br>
    Beca: -${formatoSoles(ahorro)}<br>
    Matrícula (una vez): ${formatoSoles(matriculas)}<br>
    <span class="fs-5">Total mensual: ${formatoSoles(totalMensual)}</span>
  `;

  const select = document.getElementById("programa");
  const primero = buscarPrograma(intereses[0]);
  if (select && primero && select.value === "") {
    select.value = primero.nombre;
  }
}

function quitarInteres(id) {   
  intereses = intereses.filter(item => item !== id);
  guardarDatos();
  mostrarIntereses();
}



window.addEventListener("load", () => {   
  actualizarContador();
  mostrarProgramas();
  mostrarIntereses();

  if (location.hash) {
    const destino = document.querySelector(location.hash);
    if (destino) destino.scrollIntoView({ behavior: "smooth", block: "center" });
  }
});

window.addEventListener("scroll", () => {   
  const barra = document.querySelector(".nav-facultad");
  if (barra) barra.classList.toggle("con-sombra", window.scrollY > 80);
});

const buscador = document.getElementById("input-buscador"); 
if (buscador) {
  buscador.addEventListener("keyup", (e) => {
    mostrarProgramas(e.target.value);
  });

  buscador.addEventListener("focus", () => {     
    mostrarMensaje("mensaje-estado", "Escribe el nombre de un programa para filtrar.");
  });

  buscador.addEventListener("blur", () => {     
    mostrarMensaje("mensaje-estado", "");
  });
}

const grid = document.getElementById("grid-programas");
if (grid) {
  grid.addEventListener("click", (e) => {
    const boton = e.target.closest(".btn-interes");
    if (boton) agregarInteres(boton.dataset.id);
  });
}

const listaIntereses = document.getElementById("lista-intereses");
if (listaIntereses) {
  listaIntereses.addEventListener("click", (e) => {
    const boton = e.target.closest(".btn-quitar");
    if (boton) quitarInteres(boton.dataset.id);
  });
}

const btnBeca = document.getElementById("btn-beca");  
if (btnBeca) {
  btnBeca.addEventListener("click", () => {
    const codigo = document.getElementById("input-beca").value.trim().toUpperCase();

    if (mapaBecas.has(codigo)) {      
      descuentoActual = mapaBecas.get(codigo);
      mostrarMensaje("detalle-costos", `Código ${codigo} aplicado: ${descuentoActual * 100}% de descuento.`);
    } else {
      descuentoActual = 0;
      mostrarMensaje("detalle-costos", "Código no válido. Prueba BECA10 o PRONTOPAGO20.");
    }
    guardarDatos();
    setTimeout(mostrarIntereses, 1500);        
  });
}

const btnVaciar = document.getElementById("btn-vaciar"); 
if (btnVaciar) {
  btnVaciar.addEventListener("click", () => {
    intereses = [];
    descuentoActual = 0;
    guardarDatos();
    mostrarIntereses();
  });
}

const formulario = document.getElementById("form-admision");
if (formulario) {
  formulario.addEventListener("submit", (e) => {
    e.preventDefault();                           

    if (!formulario.checkValidity()) {  
      formulario.classList.add("was-validated");
      formulario.querySelector(":invalid")?.focus(); 
      return;
    }

    document.getElementById("mensaje-exito").classList.remove("d-none");
    formulario.reset();
    formulario.classList.remove("was-validated");
    intereses = [];
    descuentoActual = 0;
    guardarDatos();
    mostrarIntereses();
  });
}