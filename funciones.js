import promptsync from 'prompt-sync';
const prompt = promptsync();

import tareas, { Tarea } from './Tarea.js';

const estados = { 1: "Pendiente", 2: "En curso", 3: "Terminada", 4: "Cancelada" };
const dificultades = { 1: "Fácil", 2: "Medio", 3: "Difícil" };

export function pedirTarea() {
  const titulo = prompt("Título de la tarea: ");
  const descripcion = prompt("Descripción (opcional): ");
  const estadoNumStr = prompt("Estado [1=pendiente, 2=en curso, 3=terminada, 4=cancelada] (Enter para dejar por defecto): ");
  const estadoNum = parseInt(estadoNumStr) || 1;
  const vencimientoStr = prompt("Fecha de vencimiento (YYYY-MM-DD, opcional): ");
  const dificultadNumStr = prompt("Dificultad [1=fácil, 2=medio, 3=difícil] (Enter para dejar por defecto): ");
  const dificultadNum = parseInt(dificultadNumStr) || 1;

  let nuevaTarea = null;
  try {
    nuevaTarea = new Tarea({
      titulo,
      descripcion,
      estado: estadoNum,
      vencimiento: vencimientoStr || null,
      dificultad: dificultadNum
    });
  } catch (e) {
    console.log("❌ Error al crear la tarea:", e.message);
    return;
  }

  tareas.push(nuevaTarea);
  console.log("✅ Tarea agregada exitosamente.\n");

  const respuesta = prompt("¿Desea agregar otra tarea? (s/n): ");
  if (respuesta.toLowerCase() === "s") {
    pedirTarea();
  } else {
    mostrarTodasTareas();
  }
}

export function verTareas() {
  let salir = false;
  while (!salir) {
    console.log('\n¿Qué tareas deseas ver?');
    console.log('1. Todas las tareas');
    console.log('2. Tareas pendientes');
    console.log('3. Tareas en curso');
    console.log('4. Tareas terminadas');
    console.log('0. Volver al menú principal');

    const opcion = prompt('Seleccione una opción: ');
    switch (opcion) {
      case '1':
        mostrarTodasTareas();
        break;
      case '2':
        mostrarFiltradas(1);
        break;
      case '3':
        mostrarFiltradas(2);
        break;
      case '4':
        mostrarFiltradas(3);
        break;
      case '0':
        salir = true;
        break;
      default:
        console.log('Opción no válida. Intente de nuevo.');
    }
  }
}

function mostrarFiltradas(estadoNum) {
  const filtradas = tareas.filter(t => t.estado === estadoNum);
  if (filtradas.length === 0) {
    console.log("\nNo hay tareas para mostrar con ese estado.\n");
    return;
  }
  console.log(`\n=== Tareas (${estados[estadoNum]}) ===`);
  filtradas.forEach((tarea, index) => {
    console.log(`${index + 1}. ${tarea.titulo} [${estados[tarea.estado]}]`);
  });

  const verDetalle = prompt("\n¿Deseas ver los detalles de alguna tarea? (s/n): ").toLowerCase();
  if (verDetalle === 's') {
    const num = parseInt(prompt("Ingrese el número de la tarea que desea ver: "));
    if (isNaN(num) || num < 1 || num > filtradas.length) {
      console.log("❌ Número de tarea inválido.");
      return;
    }
    const tarea = filtradas[num - 1];
    mostrarDetallesTarea(tarea);
  }
}

export function mostrarTodasTareas() {
  if (tareas.length === 0) {
    console.log("\nNo hay tareas registradas.\n");
    return;
  }

  console.log("\n=== Tareas Cargadas ===");
  tareas.forEach((tarea, index) => {
    console.log(`${index + 1}. ${tarea.titulo} [${estados[tarea.estado]}]`);
  });

  const verDetalle = prompt("\n¿Deseas ver los detalles de alguna tarea? (s/n): ").toLowerCase();
  if (verDetalle === 's') {
    const num = parseInt(prompt("Ingrese el número de la tarea que desea ver: "));
    if (isNaN(num) || num < 1 || num > tareas.length) {
      console.log("❌ Número de tarea inválido.");
      return;
    }
    const tarea = tareas[num - 1];
    mostrarDetallesTarea(tarea);
  }
}

export function mostrarDetallesTarea(tarea) {
  console.log(`\n=== Detalles de la tarea ===`);
  console.log(`Título: ${tarea.titulo}`);
  console.log(`Descripción: ${tarea.descripcion || "(sin descripción)"}`);
  console.log(`Estado: ${estados[tarea.estado]}`);
  console.log(`Creación: ${tarea.creacion.toLocaleString()}`);
  console.log(`Última edición: ${tarea.ultimaEdicion ? tarea.ultimaEdicion.toLocaleString() : "(nunca editada)"}`);
  console.log(`Vencimiento: ${tarea.vencimiento ? tarea.vencimiento.toLocaleDateString() : "(sin vencimiento)"}`);
    let estrellas = '';
  switch (tarea.dificultad) {
    case 1:
      estrellas = '⭐';
      break;
    case 2:
      estrellas = '⭐⭐';
      break;
    case 3:
      estrellas = '⭐⭐⭐';
      break;
    default:
      estrellas = '';
  }
  console.log(`Dificultad: ${dificultades[tarea.dificultad]} ${estrellas}`);

  const editar = prompt("\n¿Deseas editar esta tarea? (s/n): ").toLowerCase();
  if (editar === 's') {
    editarTarea(tarea);
  }
}

export function editarTarea(tarea) {
  console.log("\n📝 Editar tarea (presiona ENTER para mantener el valor actual):\n");

  const nuevoTitulo = prompt(`Título [${tarea.titulo}]: `);
  if (nuevoTitulo.trim() !== '') {
    if (nuevoTitulo.length > 100) {
      console.log("❌ Título demasiado largo (máx 100 caracteres).");
      return;
    }
    tarea.titulo = nuevoTitulo.trim();
  }

  const nuevaDescripcion = prompt(`Descripción [${tarea.descripcion || "sin descripción"}]: `);
  if (nuevaDescripcion.trim() !== '') {
    if (nuevaDescripcion.length > 500) {
      console.log("❌ Descripción demasiado larga (máx 500 caracteres).");
      return;
    }
    tarea.descripcion = nuevaDescripcion.trim();
  }

  const nuevoEstado = prompt(`Estado [${estados[tarea.estado]}] (1=pendiente, 2=en curso, 3=terminada, 4=cancelada): `);
  if (nuevoEstado.trim() !== '' && estados[parseInt(nuevoEstado)]) {
    tarea.estado = parseInt(nuevoEstado);
  }

  const vencimientoActual = tarea.vencimiento
    ? tarea.vencimiento.toLocaleDateString()
    : "sin vencimiento";
  const nuevoVencimiento = prompt(`Vencimiento [${vencimientoActual}] (YYYY-MM-DD): `);
  if (nuevoVencimiento.trim() !== '') {
    const fecha = new Date(nuevoVencimiento);
    if (!isNaN(fecha.getTime())) {
      tarea.vencimiento = fecha;
    } else {
      console.log("❌ Fecha inválida. No se cambió.");
    }
  }

  const nuevaDificultad = prompt(`Dificultad [${dificultades[tarea.dificultad]}] (1=fácil, 2=medio, 3=difícil): `);
  if (nuevaDificultad.trim() !== '' && dificultades[parseInt(nuevaDificultad)]) {
    tarea.dificultad = parseInt(nuevaDificultad);
  }

  tarea.ultimaEdicion = new Date();

  console.log("\n✅ Tarea actualizada correctamente.\n");
}

export function buscarTarea() {
  const busqueda = prompt("Introduce el título de una Tarea para buscarla:\n> ").trim().toLowerCase();

  const resultados = tareas.filter(t => t.titulo.toLowerCase().includes(busqueda));

  if (resultados.length === 0) {
    console.log("\nNo hay tareas relacionadas con la búsqueda.");
    prompt("Presiona cualquier tecla para continuar...");
    return;
  }

  console.log("\nEstas son las tareas relacionadas:\n");
  resultados.forEach((tarea, idx) => {
    console.log(`[${idx + 1}] ${tarea.titulo}`);
  });

  while (true) {
    const opcion = prompt("\n¿Deseas ver los detalles de alguna?\nIntroduce el número para verla o 0 para volver.\n> ");
    const num = parseInt(opcion);

    if (num === 0) {
      return;
    }
    if (!isNaN(num) && num > 0 && num <= resultados.length) {
      mostrarDetallesTarea(resultados[num - 1]);
      break;
    } else {
      console.log("Opción no válida. Intente de nuevo.");
    }
  }
}

