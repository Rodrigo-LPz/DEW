// Activa el modo estricto: obliga a declarar las variables y prohíbe malas prácticas.
"use strict";


// <========== Modelo de datos (el árbol) ==========>

/**
 * Crea un nodo del árbol: puede ser una carpeta o un archivo.
 *     "nombre"  Texto que lo identifica (los archivos llevan extensión; las carpetas no).
 *     "tipo"    "carpeta" o "archivo".
 *     "hijos"   Lista de nodos que contiene (solo las carpetas; en los archivos es "null").
 *     "visible" Estado del checkbox: "true" muestra su contenido, "false" lo oculta (solo carpetas).
 */
function crearNodo(nombre, tipo){
    return {
        nombre: nombre,
        tipo: tipo,
        hijos: (tipo === "carpeta") ? [] : null,
        visible: true
    };
}

// Decide el tipo según el nombre: si contiene un "." (tiene extensión) es un archivo; si no, una carpeta.
function tipoArchivoSegunNombre(nombre){ return nombre.includes(".") ? "archivo" : "carpeta"; }

// Objeto principal de la aplicación: guarda el usuario y la carpeta raíz "/".
const explorador = {
    usuario: "",
    raiz: crearNodo("/", "carpeta")
};


// <========== Mensajes ==========>

// Muestra un aviso al usuario (nombre vacío, elemento repetido, carpeta no vacía, etc.).
function avisar(texto){ document.querySelector("#mensaje").textContent = texto; }


// <========== Utilidades del árbol ==========>

// Comprueba si en una carpeta ya hay un hijo con ese nombre (ignorando mayúsculas/minúsculas).
function existeNombre(carpeta, nombre){
    for (const hijo of carpeta.hijos) if (hijo.nombre.toLowerCase() === nombre.toLowerCase()) return true;
    return false;
}

// Dice si un nodo coincide con el texto del filtro, o si alguno de sus descendientes coincide. Así, al filtrar, no se oculta una carpeta que contiene un resultado (se ve la ruta hasta él).
function coincide(nodo, texto){
    if (nodo.nombre.toLowerCase().includes(texto)) return true;

    if (nodo.tipo === "carpeta") for (const hijo of nodo.hijos) if (coincide(hijo, texto)) return true;

    return false;
}


// <========== Acciones (añadir, borrar, mostrar/ocultar) ==========>

/**
 * Añade un hijo (carpeta o archivo) dentro de una carpeta, usando el nombre escrito en el formulario.
 *     "carpeta" El nodo carpeta donde se añadirá el hijo. No crea nada si el nombre está vacío o si ya existe uno con ese nombre en esa carpeta.
 */
function anadirElemento(carpeta){
    const entrada = document.querySelector("#nombreElemento");
    const nombre = entrada.value.trim();

    if (nombre === "") return avisar("Escribe un nombre antes de añadir.");
    if (existeNombre(carpeta, nombre)) return avisar(`Ya existe "${nombre}" en esa carpeta.`);

    carpeta.hijos.push(crearNodo(nombre, tipoArchivoSegunNombre(nombre)));
    carpeta.visible = true; // asegura que se vea el nuevo elemento.
    entrada.value = "";
    avisar(`"${nombre}" creado correctamente.`);
    pintarArbol();
}

/**
 * Borra un nodo de su carpeta padre.
 *     "nodo"  El nodo a borrar.
 *     "padre" La carpeta que lo contiene.
 * Una carpeta no se puede borrar si no está vacía.
 */
function borrarElemento(nodo, padre){
    if (nodo.tipo === "carpeta" && nodo.hijos.length > 0) return avisar(`La carpeta "${nodo.nombre}" no está vacía: vacíala antes de borrarla.`);

    padre.hijos.splice(padre.hijos.indexOf(nodo), 1);
    avisar(`"${nodo.nombre}" borrado.`);
    pintarArbol();
}

// Muestra u oculta el contenido de una carpeta (estado del checkbox) y repinta.
function alternarVisible(nodo){
    nodo.visible = !nodo.visible;
    pintarArbol();
}


// <========== Pintar el árbol ==========>

/**
 * Crea un botón con un icono de Font Awesome y una clase propia (evita repetir el mismo código en cada botón).
 *     "claseIcono" Clase del icono ("fa-plus", "fa-xmark"...).
 *     "claseBoton" Clase del botón, para darle estilo con CSS ("anadir", "borrar").
 */
function crearBoton(claseIcono, claseBoton){
    const boton = document.createElement("button");
    boton.classList.add(claseBoton);

    const icono = document.createElement("i");
    icono.classList.add("fa-solid", claseIcono);
    boton.appendChild(icono);

    return boton;
}

/**
 * Pinta un nodo como un <li> y, si es una carpeta visible, pinta sus hijos dentro de un <ul>.
 *     "nodo"   El objeto del árbol a pintar.
 *     "padre"  La carpeta que lo contiene ("null" solo para la raíz, que no se puede borrar).
 *     "filtro" Texto del buscador (en minúsculas): si no está vacío, solo se pintan los hijos que coinciden.
 * Devuelve el <li> ya montado.
 */
function pintarNodo(nodo, padre, filtro){
    const elemento = document.createElement("li");
    elemento.classList.add(nodo.tipo); // "carpeta" o "archivo" (para el CSS).

    // "X" (borrar): lo llevan todos menos la raíz (que no tiene padre).
    if (padre !== null){
        const botonBorrar = crearBoton("fa-xmark", "borrar");
        botonBorrar.addEventListener("click", function(){ borrarElemento(nodo, padre); });
        elemento.appendChild(botonBorrar);
    }

    // Icono según el tipo (carpeta o archivo).
    const iconoTipo = document.createElement("i");
    iconoTipo.classList.add("fa-solid", (nodo.tipo === "carpeta") ? "fa-folder" : "fa-file");
    elemento.appendChild(iconoTipo);

    // Nombre del nodo.
    const nombre = document.createElement("span");
    nombre.textContent = nodo.nombre;
    elemento.appendChild(nombre);

    // Solo las carpetas llevan "+" (añadir) y la casilla (mostrar/ocultar su contenido).
    if (nodo.tipo === "carpeta"){
        const botonAnadir = crearBoton("fa-plus", "anadir");
        botonAnadir.addEventListener("click", function(){ anadirElemento(nodo); });
        elemento.appendChild(botonAnadir);

        const casilla = document.createElement("input");
        casilla.setAttribute("type", "checkbox");
        casilla.checked = nodo.visible; // marcada por defecto.
        casilla.addEventListener("change", function(){ alternarVisible(nodo); });
        elemento.appendChild(casilla);

        // Sublista con los hijos, solo si la carpeta está visible.
        if (nodo.visible){
            const sublista = document.createElement("ul");
            for (const hijo of nodo.hijos){
                if (filtro === "" || coincide(hijo, filtro)) sublista.appendChild(pintarNodo(hijo, nodo, filtro));
            }
            elemento.appendChild(sublista);
        }
    }

    return elemento;
}

// Repinta el árbol entero desde la raíz, aplicando el filtro del buscador.
function pintarArbol(){
    const filtro = document.querySelector("#filtroNombre").value.trim().toLowerCase();
    const contenedor = document.querySelector("#arbol");
    contenedor.replaceChildren();
    contenedor.appendChild(pintarNodo(explorador.raiz, null, filtro));
}


// <========== Montaje de la interfaz ==========>

// Crea el título y el subtítulo (con el nombre del usuario) en la cabecera.
function montarCabecera(){
    const titulo = document.createElement("h1");
    titulo.textContent = "Árbol de carpetas";

    const subtitulo = document.createElement("h2");
    subtitulo.textContent = `Explorador de ${explorador.usuario}`;

    const cabecera = document.querySelector("header");
    cabecera.appendChild(titulo);
    cabecera.appendChild(subtitulo);
}

// Crea el formulario con el cuadro del nombre (crear) y el cuadro del filtro (buscar).
function montarFormulario(){
    const formulario = document.createElement("form");
    formulario.setAttribute("id", "formulario");

    // Cuadro para el nombre del nuevo elemento.
    const entradaNombre = document.createElement("input");
    entradaNombre.setAttribute("type", "text");
    entradaNombre.setAttribute("id", "nombreElemento");
    entradaNombre.setAttribute("placeholder", "Nombre (carpeta o archivo.ext); pulsa + en una carpeta");

    // Cuadro para filtrar por nombre.
    const entradaFiltro = document.createElement("input");
    entradaFiltro.setAttribute("type", "text");
    entradaFiltro.setAttribute("id", "filtroNombre");
    entradaFiltro.setAttribute("placeholder", "Filtrar por nombre...");

    // Evento de TECLADO: al escribir en el filtro, se repinta mostrando solo las coincidencias.
    entradaFiltro.addEventListener("keyup", pintarArbol);

    formulario.appendChild(entradaNombre);
    formulario.appendChild(entradaFiltro);
    document.querySelector("header").appendChild(formulario);

    // Evita que el formulario recargue la página al pulsar Enter.
    formulario.addEventListener("submit", function(evento){ evento.preventDefault(); });
}


// <========== Montaje inicial ==========>

// Arranca la aplicación: pide el usuario, monta la interfaz y pinta el árbol inicial (solo la raíz "/").
function iniciar(){
    explorador.usuario = (prompt("Introduce tu nombre de usuario:") || "").trim() || "invitado";
    explorador.raiz.nombre = `C:\\Users\\${explorador.usuario}`;

    montarCabecera();
    montarFormulario();

    // Zona de mensajes.
    const mensaje = document.createElement("p");
    mensaje.setAttribute("id", "mensaje");
    document.querySelector("header").appendChild(mensaje);

    // Contenedor del árbol dentro de "main".
    const contenedor = document.createElement("ul");
    contenedor.setAttribute("id", "arbol");
    document.querySelector("main").appendChild(contenedor);

    pintarArbol();
}
iniciar();