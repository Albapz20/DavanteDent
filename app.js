class Cita {
  constructor(nombre, apellidos, dni, telefono, fechaNacimiento, fechaCita, observaciones) {
    this.id = Date.now();
    this.nombre = nombre;
    this.apellidos = apellidos;
    this.dni = dni;
    this.telefono = telefono;
    this.fechaNacimiento = fechaNacimiento;
    this.fechaCita = fechaCita;
    this.observaciones = observaciones;
  }
}
// Guardar una cookie con nombre, valor y días de caducidad
function setCookie(nombre, valor, dias) {
  let fecha = new Date();
  fecha.setTime(fecha.getTime() + (dias*24*60*60*1000));
  let expira = "expires=" + fecha.toUTCString();
  document.cookie = nombre + "=" + encodeURIComponent(valor) + ";" + expira + ";path=/";
}

// Leer una cookie por su nombre
function getCookie(nombre) {
  let name = nombre + "=";
  let decodedCookie = decodeURIComponent(document.cookie);
  let partes = decodedCookie.split(';');
  for(let i = 0; i < partes.length; i++) {
    let c = partes[i].trim();
    if (c.indexOf(name) === 0) {
      return c.substring(name.length, c.length);
    }
  }
  return "";
}
// Guardar todas las citas en cookies y también en LocalStorage
function guardarCitas(citas) {
  setCookie("citas", JSON.stringify(citas), 7); // guardamos por 7 días
  localStorage.setItem("citas", JSON.stringify(citas)); // también en LocalStorage
}

// Cargar citas desde LocalStorage
function cargarCitas() {
  let datos = getCookie("citas");
  let citas = datos ? JSON.parse(datos) : [];
  mostrarCitas(citas);
}
// Función para mostrar las citas en la tabla
function mostrarCitas(citas) {
  let tbody = document.querySelector("#tablaCitas tbody");
  tbody.innerHTML = ""; // Limpiar tabla
  if (citas.length === 0) { // Si no hay citas se muestra dato vacío
    tbody.innerHTML = '<tr><td colspan="7">Dato vacío</td></tr>';
    return;
  }
  // Rellenar tabla con citas
   citas.forEach((cita, index) => {
    let fila = document.createElement("tr");

    // campo oculto id para cada cita
    fila.innerHTML = `
     <td>${index + 1}</td>
     <td>${formatearFecha(cita.fechaCita)}</td>
     <td>${cita.nombre} ${cita.apellidos}</td>
     <td>${cita.dni}</td>
     <td>${cita.telefono}</td>
     <td>${cita.observaciones}</td>
     <td>
       <input type="hidden" class="idCita" value="${cita.id}">
       <button onclick="eliminarCita(${cita.id})">Eliminar</button>
       <button onclick="modificarCita(${cita.id})">Modificar</button>
      </td>
    `;
    tbody.appendChild(fila);
  });
}
// Guardar una cita nueva
function guardarCita(cita) {
  let datos = getCookie("citas");
  let citas = datos ? JSON.parse(datos) : [];
  citas.push(cita);
  guardarCitas(citas); // actualizamos cookies y LocalStorage
  cargarCitas();
}


function eliminarCita(id) {
  let citas = JSON.parse(localStorage.getItem("citas")) || [];
  citas = citas.filter(c => c.id !== id); // Eliminar cita por id
  guardarCitas(citas); // actualizamos cookies y LocalStorage
  cargarCitas();
}

function modificarCita(id) { // Cargar datos en el formulario para modificar
  let citas = JSON.parse(localStorage.getItem("citas")) || [];
  let cita = citas.find(c => c.id === id);
  if (cita) {
    document.getElementById("nombre").value = cita.nombre;
    document.getElementById("apellidos").value = cita.apellidos;
    document.getElementById("dni").value = cita.dni;
    document.getElementById("telefono").value = cita.telefono;
    document.getElementById("fechaNacimiento").value = cita.fechaNacimiento;
    document.getElementById("fechaCita").value = cita.fechaCita;
    document.getElementById("observaciones").value = cita.observaciones;
   
    eliminarCita(id); // se elimina para volver a guardar actualizado
  }
}
// Cuando se envía el formulario se ejecuta esta función
    document.getElementById("formCita").addEventListener("submit", function(e) {
    e.preventDefault();// Evitar envío por defecto
 
  // Obtener valores del formulario
  let nombre = document.getElementById("nombre");
  let apellidos = document.getElementById("apellidos");
  let dni = document.getElementById("dni");
  let telefono = document.getElementById("telefono");
  let fechaNacimiento = document.getElementById("fechaNacimiento");
  let fechaCita = document.getElementById("fechaCita");
  let observaciones = document.getElementById("observaciones");

  // Validación básica
  let valido = true;
  [nombre, apellidos, dni, telefono, fechaNacimiento, fechaCita].forEach(campo => {
    campo.classList.remove("error");
    if (!campo.value) {
      campo.classList.add("error");
      valido = false;
    }
  });
  if (isNaN(telefono.value)) { // Validar que el teléfono es numérico
    telefono.classList.add("error");
    alert("El teléfono debe ser numérico");
    return;
  }
  if (!valido) {
    alert("Por favor, completa todos los campos obligatorios");
    return;
  }
// Crear nueva cita y guardarla
  let cita = new Cita(nombre.value, apellidos.value, dni.value, telefono.value, fechaNacimiento.value, fechaCita.value, observaciones.value);
  guardarCita(cita);
  this.reset();
});

cargarCitas();



// Función para formatear fecha en formato DD/MM/YYYY HH:MM, ya que sino sale en formato ISO
function formatearFecha(fechaISO) {
  let fecha = new Date(fechaISO);
  let dia = fecha.getDate().toString().padStart(2, '0');
  let mes = (fecha.getMonth() + 1).toString().padStart(2, '0');
  let año = fecha.getFullYear();
  let horas = fecha.getHours().toString().padStart(2, '0');
  let minutos = fecha.getMinutes().toString().padStart(2, '0');
  return `${dia}/${mes}/${año} ${horas}:${minutos}`;
}

