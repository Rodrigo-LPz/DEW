"use strict";


// <========== Expresiones regulares ==========>

/**
 * Objeto con las expresiones regulares (un atributo por campo) y un método "comprobar" que prueba un valor contra la regex del campo indicado.
 *     - "password2" no tiene regex: se compara con la contraseña en "validarCampo".
 */
const validador = {
    nombre:        /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+( [A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)*$/,
    apellidos:     /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+( [A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?$/,
    dni:           /^([0-9]{8}[A-Za-z]|[XYZxyz][0-9]{7}[A-Za-z])$/,
    fecha:         /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
    codigoPostal:  /^(0[1-9]|[1-4][0-9]|5[0-2])[0-9]{3}$/,
    email:         /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/,
    telefonoFijo:  /^[89][0-9]{8}$/,
    telefonoMovil: /^[67][0-9]{8}$/,
    iban:          /^ES[0-9]{22}$/,
    tarjeta:       /^[0-9]{16}$/,
    password:      /^(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{12,}$/,

    // Prueba "valor" con la regex guardada en "campo". Devuelve "true" o "false".
    comprobar(campo, valor){ return this[campo].test(valor); }
};


// <========== Datos de los campos ==========>

const datosUsuario = {};    // Objeto donde se vuelcan los datos del formulario antes de llevarlos a "sessionStorage".


// <========== Definición de los campos ==========>

/**
 * Cada campo describe: su "name", la etiqueta visible, el tipo de input, qué regex de "validador" lo comprueba, el aviso con el formato correcto y la "clave" con la que viaja dentro del objeto JSON del servidor (la del enunciado, con tildes).
 *     - "password2" lleva regex a null (se valida comparándolo con la contraseña) y clave null (no forma parte del objeto JSON).
 */
const campos = [
     { name: "nombre",        etiqueta: "Nombre",               tipo: "text",       regex: "nombre",        clave: "nombre",     ejemplo: "Jaime",                       aviso: "Uno o más nombres, cada uno empezando por mayúscula." }
    ,{ name: "apellidos",     etiqueta: "Apellidos",            tipo: "text",       regex: "apellidos",     clave: "apellido",   ejemplo: "García González",             aviso: "Uno o dos apellidos, cada uno con mayúscula inicial." }
    ,{ name: "dni",           etiqueta: "DNI / NIE",            tipo: "text",       regex: "dni",           clave: "dni",        ejemplo: "12345678Z / X12345678Z",      aviso: "8 dígitos y letra (DNI) o X/Y/Z, 7 dígitos y letra (NIE)." }
    ,{ name: "fecha",         etiqueta: "Fecha de nacimiento",  tipo: "text",       regex: "fecha",         clave: "fecha",      ejemplo: "DD/MM/AAAA",                  aviso: "Formato DD/MM/AAAA." }
    ,{ name: "codigoPostal",  etiqueta: "Código postal",        tipo: "text",       regex: "codigoPostal",  clave: "cp",         ejemplo: "35500",                       aviso: "5 dígitos de una provincia española (01xxx a 52xxx)." }
    ,{ name: "email",         etiqueta: "E-mail",               tipo: "text",       regex: "email",         clave: "correo",     ejemplo: "nombre@dominio.com",          aviso: "Formato nombre@dominio.com." }
    ,{ name: "telefonoFijo",  etiqueta: "Teléfono fijo",        tipo: "text",       regex: "telefonoFijo",  clave: "teléfono",   ejemplo: "928123456",                   aviso: "9 dígitos empezando por 8 o 9." }
    ,{ name: "telefonoMovil", etiqueta: "Teléfono móvil",       tipo: "text",       regex: "telefonoMovil", clave: "móvil",      ejemplo: "612345678",                   aviso: "9 dígitos empezando por 6 o 7." }
    ,{ name: "iban",          etiqueta: "IBAN",                 tipo: "text",       regex: "iban",          clave: "iban",       ejemplo: "ES9121000418450200051332",    aviso: "ES seguido de 22 dígitos." }
    ,{ name: "tarjeta",       etiqueta: "Tarjeta de crédito",   tipo: "text",       regex: "tarjeta",       clave: "tarjeta",    ejemplo: "1234567812345678",            aviso: "16 dígitos." }
    ,{ name: "password",      etiqueta: "Contraseña",           tipo: "password",   regex: "password",      clave: "contraseña", ejemplo: "Mínimo 12 caracteres",        aviso: "Mínimo 12 caracteres con letra, número y un símbolo." }
    ,{ name: "password2",     etiqueta: "Repetir contraseña",   tipo: "password",   regex: null,            clave: null,         ejemplo: "Repite la contraseña",        aviso: "Debe coincidir con la contraseña." }
];


// <========== Rutas del servidor ==========>

// Rutas relativas (sin "localhost" ni IP fijos) para que funcione desde cualquier servidor donde se despliegue la carpeta.
const rutas = {
    json:     "datos.json",     // Archivo ".json" estático con el objeto de ejemplo.
    php:      "servidor.php",   // Proceso ".php" que rebota/almacena el objeto.
    baseDatos:"BBDD/bbdd.php"   // Proceso ".php" que guarda/recupera en MySQL.
};


// <========== Construcción del formulario ==========>

// Crea el formulario entero desde JS y lo cuelga de <main>. Por cada campo un contenedor con su etiqueta, su input y su aviso (oculto). Al final los dos botones locales (GUARDAR/RECUPERAR), los cinco botones AJAX y una zona de mensajes.
function montarFormulario(){
    const main = document.querySelector("main");    // Busca en la página web la etiqueta "<main>" y la guarda en la variable contenedor.

    const formulario = document.createElement("form");  // Crea una etiqueta HTML de tipo formulario "<form>".

    const titulo = document.createElement("h1");    // Crea una etiqueta HTML de tipo encabezado "<h1>".
    titulo.textContent = "Alta en la tienda";       // Le pone/Añade un texto como contenido al encabezado.
    formulario.appendChild(titulo);                 // Añade el encabezado al formulario.

    // Crea un contenedor (un bloque) para cada campo, con su etiqueta, su input y su aviso.
    for(const campo of campos){
        const contenedor = document.createElement("div");   // Crea un contenedor "<div>" para cada campo.
        contenedor.className = "campo";                     // Le pone la clase "campo" al contenedor (para poderlo localizar y darle estilo).

        const etiqueta = document.createElement("label");   // Crea una etiqueta "<label>" para el campo.
        etiqueta.textContent = campo.etiqueta;              // Le pone/Añade el texto de la etiqueta (el visible en la web).
        etiqueta.setAttribute("for", campo.name + "ID");    // Le pone el atributo "for" a la etiqueta, que apunta al id del input correspondiente.

        const entrada = document.createElement("input");    // Crea un input "<input>" para el campo.
        entrada.setAttribute("type", campo.tipo);           // Le pone el atributo "type" al input (text, password...).
        entrada.setAttribute("name", campo.name);           // Le pone el atributo "name" al input (para poderlo localizar y leer su valor).
        entrada.setAttribute("id", campo.name + "ID");      // Le pone el atributo "id" al input (para que la etiqueta apunte a él con "for").
        entrada.setAttribute("placeholder", campo.ejemplo); // Le pone el atributo "placeholder" al input (el texto de ejemplo que aparece dentro del campo).

        const aviso = document.createElement("span");   // Crea un aviso "<span>" para el campo (el texto que explica el formato correcto).
        aviso.className = "aviso";                      // Le pone la clase "aviso" al aviso (para poderlo localizar y darle estilo).
        aviso.textContent = campo.aviso;                // Le pone/Añade el texto del aviso (el visible en la web).

        contenedor.appendChild(etiqueta);   // Añade la etiqueta al contenedor del campo.
        contenedor.appendChild(entrada);    // Añade el input al contenedor del campo.
        contenedor.appendChild(aviso);      // Añade el aviso al contenedor del campo.

        formulario.appendChild(contenedor); // Añade el contenedor del campo al formulario.
    }

    // Crea un contenedor para los dos botones locales (GUARDAR y RECUPERAR).
    const zonaBotones = document.createElement("div");  // Crea un contenedor "<div>" para los botones.
    zonaBotones.className = "botones";                  // Le pone la clase "botones" al contenedor (para poderlo localizar y darle estilo).

    // Botón "GUARDAR": clase "guardar" (para el color y para engancharlo luego).
    const botonGuardar = document.createElement("button");                      // Crea un botón "<button>".
    botonGuardar.setAttribute("type", "button");                                // Le pone el atributo "type" al botón (para que no haga submit al pulsarlo).
    botonGuardar.className = "guardar";                                         // Le pone la clase "guardar" al botón (para poderlo localizar y darle estilo).
    botonGuardar.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> GUARDAR'; // Le pone un icono y un texto al botón (el visible en la web).

    // Botón "RECUPERAR": clase "recuperar" (para el color y para engancharlo luego).
    const botonRecuperar = document.createElement("button");                        // Crea un botón "<button>".
    botonRecuperar.setAttribute("type", "button");                                  // Le pone el atributo "type" al botón (para que no haga submit al pulsarlo).
    botonRecuperar.className = "recuperar";                                         // Le pone la clase "recuperar" al botón (para poderlo localizar y darle estilo).
    botonRecuperar.innerHTML = '<i class="fa-solid fa-rotate-left"></i> RECUPERAR'; // Le pone un icono y un texto al botón (el visible en la web).

    zonaBotones.appendChild(botonGuardar);      // Añade el botón "GUARDAR" al contenedor de los botones.
    zonaBotones.appendChild(botonRecuperar);    // Añade el botón "RECUPERAR" al contenedor de los botones.
    formulario.appendChild(zonaBotones);        // Añade el contenedor de los botones al formulario.

    // Crea un contenedor para los cinco botones AJAX (GET/POST .json, GET/POST .php, GET/POST BBDD).
    const zonaAjax = document.createElement("div"); // Crea un contenedor "<div>" para los botones AJAX.
    zonaAjax.className = "botones-ajax";            // Le pone la clase "botones-ajax" al contenedor (para poderlo localizar y darle estilo).

    // Array con los cinco botones AJAX: clase, icono y texto.
    const botonesAjax = [
         { clase: "get-json", icono: "fa-file-code",        texto: "Obtener .json" }
        ,{ clase: "post-php", icono: "fa-upload",           texto: "Publicar .php" }
        ,{ clase: "get-php",  icono: "fa-download",         texto: "Obtener .php" }
        ,{ clase: "post-sql", icono: "fa-database",         texto: "Guardar en BBDD" }
        ,{ clase: "get-sql",  icono: "fa-magnifying-glass", texto: "Obtener de BBDD (por DNI)" }
    ];

    // Crea cada botón AJAX y lo añade al contenedor.
    for(const boton of botonesAjax){
        const elemento = document.createElement("button");                              // Crea un botón "<button>".
        elemento.setAttribute("type", "button");                                        // Le pone el atributo "type" al botón (para que no haga submit al pulsarlo).
        elemento.className = boton.clase;                                               // Le pone la clase del botón (para poderlo localizar y darle estilo).
        elemento.innerHTML = `<i class="fa-solid ${boton.icono}"></i> ${boton.texto}`;  // Le pone un icono y un texto al botón (el visible en la web).
        zonaAjax.appendChild(elemento);                                                 // Añade el botón al contenedor de los botones AJAX.
    }

    formulario.appendChild(zonaAjax);   // Añade el contenedor de los botones AJAX al formulario.

    // Crea una zona donde se escriben todos los mensajes.
    const mensaje = document.createElement("p");    // Crea un párrafo "<p>" para los mensajes.
    mensaje.className = "mensaje";                  // Le pone la clase "mensaje" al párrafo (para poderlo localizar y darle estilo).
    formulario.appendChild(mensaje);                // Añade la zona de mensajes al formulario.

    main.appendChild(formulario);   // Añade el formulario completo al contenedor principal de la página web.
}


// <========== Validación ==========>

/**
 * Valida un campo: le pone la clase "error" (rojo) si está mal o se la quita si está bien.
 * Devuelve true/false. El verde NO se pone aquí: solo cuando TODOS son correctos.
 */
function validarCampo(campo){
    // Busca en la página web el input con el atributo "name" correspondiente al campo (igual al del campo) y lee su valor y lo guarda en la variable entrada.
    const entrada = document.querySelector(`input[name="${campo.name}"]`);
    const valor   = entrada.value;

    // Variable booleana que indica si el campo es correcto o no.
    let correcto;

    /**
     * Comprueba/Valida si el valor del campo es correcto según la regex del validador.
     *     - "password2" no tiene regex: es válido si no está vacío y coincide con la contraseña.
     */
    if(campo.regex === null){
        const passwordValor = document.querySelector(`input[name="password"]`).value;   // Valor de la contraseña para comparar con "repetir".
        correcto = valor !== "" && valor === passwordValor;                             // "repetir" es correcto si no está vacío y coincide con la contraseña.
    } else correcto = validador.comprobar(campo.regex, valor);

    entrada.classList.remove("valido");

    if(correcto) entrada.classList.remove("error");
    else         entrada.classList.add("error");

    return correcto;
}


/**
 * Valida TODOS los campos. Si todos son correctos, los pinta de verde ("valido").
 * Devuelve true solo cuando no queda ningún campo mal.
 */
function validarTodo(){
    let todoCorrecto = true;

    for(const campo of campos) if(!validarCampo(campo)) todoCorrecto = false;

    if(todoCorrecto) for(const campo of campos) document.querySelector(`input[name="${campo.name}"]`).classList.add("valido");

    return todoCorrecto;
}


// <========== Utilidades del objeto y del formulario ==========>

/**
 * Construye el objeto JSON del enunciado leyendo el valor de cada input (usa "clave", con tildes). "password2" se ignora porque su clave es null.
 */
function construirObjeto(){
    const objeto = {};

    for(const campo of campos) if(campo.clave !== null) objeto[campo.clave] = document.querySelector(`input[name="${campo.name}"]`).value;

    return objeto;
}


/**
 * Vuelca un objeto recibido del servidor en los inputs y revalida (así los datos erróneos quedan en rojo, igual que en la 6.1). "password2" se rellena con la contraseña para que coincida.
 */
function volcarObjeto(objeto){
    for(const campo of campos) if(campo.clave !== null) document.querySelector(`input[name="${campo.name}"]`).value = objeto[campo.clave] ?? "";

    document.querySelector(`input[name="password2"]`).value = objeto["contraseña"] ?? "";

    validarTodo();
}


// Vacía todos los inputs y les quita las clases de estado (se usa tras publicar).
function limpiarFormulario(){
    for(const campo of campos){
        const entrada = document.querySelector(`input[name="${campo.name}"]`);
        entrada.value = "";
        entrada.classList.remove("valido", "error");
    }
}


// Escribe un mensaje en la zona de resultado del DOM (tipo: "exito" o "error").
function mostrarMensaje(texto, tipo){
    const mensaje = document.querySelector(".mensaje");
    mensaje.textContent = texto;
    mensaje.className = "mensaje " + tipo;
}


// <========== Guardar y recuperar (sessionStorage) ==========>

// GUARDAR: valida todo. Si está correcto, vuelca los valores en "datosUsuario", lo pasa a JSON y lo guarda en sessionStorage.
function guardar(){
    if(!validarTodo()){
        mostrarMensaje("Hay campos incorrectos. Corrígelos antes de guardar.", "error");

        return;
    }

    // Volcamos cada campo al objeto de datos.
    for(const campo of campos) datosUsuario[campo.name] = document.querySelector(`input[name="${campo.name}"]`).value;

    sessionStorage.setItem("datosUsuario", JSON.stringify(datosUsuario));

    mostrarMensaje("Datos guardados en sessionStorage. Pulsa RECUPERAR para traerlos.", "exito");
}


// RECUPERAR: lee el JSON de sessionStorage. Si no hay datos, avisa del error. Si los hay, rellena cada input y vuelve a validar para mostrar su estado.
function recuperar(){
    const guardado = sessionStorage.getItem("datosUsuario");

    // Detección de error al recuperar: no hay nada guardado.
    if(guardado === null){
        mostrarMensaje("No hay datos guardados en sessionStorage.", "error");

        return;
    }

    const datos = JSON.parse(guardado);

    // Rellenamos los campos con lo recuperado.
    for(const campo of campos) document.querySelector(`input[name="${campo.name}"]`).value = datos[campo.name] ?? "";

    // Revalidamos: si algún dato recuperado fuera incorrecto, se marcaría en rojo.
    validarTodo();

    mostrarMensaje("Datos recuperados del sessionStorage.", "exito");
}


// <========== AJAX (Fetch API) ==========>

/**
 * OBTENER DESDE .json : lee el archivo estático "datos.json" y rellena el formulario con su contenido.
 */
async function obtenerJson(){
    try{
        const respuesta = await fetch(rutas.json);
        if(!respuesta.ok) throw new Error("HTTP " + respuesta.status);

        const objeto = await respuesta.json();
        volcarObjeto(objeto);

        mostrarMensaje("Datos cargados desde datos.json (los erróneos se marcan en rojo).", "exito");
    }catch(error){
        mostrarMensaje("No se pudo leer datos.json: " + error.message, "error");
    }
}


/**
 * PUBLICAR EN .php : envía el objeto completado al proceso .php (que lo almacena y lo rebota). Tras enviarlo, vacía el formulario.
 */
async function publicarPhp(){
    const objeto = construirObjeto();

    try{
        const respuesta = await fetch(rutas.php, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify(objeto)
        });
        if(!respuesta.ok) throw new Error("HTTP " + respuesta.status);

        await respuesta.json();   // El .php rebota el objeto; confirmamos que la respuesta es válida.
        limpiarFormulario();

        mostrarMensaje("Objeto publicado en servidor.php. Pulsa «Obtener .php» para recuperarlo.", "exito");
    }catch(error){
        mostrarMensaje("No se pudo publicar en servidor.php: " + error.message, "error");
    }
}


/**
 * OBTENER DESDE .php : recupera del proceso .php el objeto publicado y rellena el formulario (marcando en rojo lo erróneo).
 */
async function obtenerPhp(){
    try{
        const respuesta = await fetch(rutas.php);
        if(!respuesta.ok) throw new Error("HTTP " + respuesta.status);

        const objeto = await respuesta.json();
        if(objeto.error){
            mostrarMensaje(objeto.error, "error");

            return;
        }

        volcarObjeto(objeto);
        mostrarMensaje("Objeto recuperado desde servidor.php.", "exito");
    }catch(error){
        mostrarMensaje("No se pudo obtener de servidor.php: " + error.message, "error");
    }
}


/**
 * GUARDAR EN BBDD : envía el objeto (como cadena JSON) al proceso .php, que lo parsea y lo inserta en MySQL usando el DNI como clave primaria.
 */
async function guardarBaseDatos(){
    const objeto = construirObjeto();

    if(objeto.dni === ""){
        mostrarMensaje("Escribe un DNI: es la clave primaria del registro.", "error");

        return;
    }

    try{
        const respuesta = await fetch(rutas.baseDatos, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify(objeto)
        });
        if(!respuesta.ok) throw new Error("HTTP " + respuesta.status);

        const resultado = await respuesta.json();
        if(resultado.error){
            mostrarMensaje(resultado.error, "error");

            return;
        }

        mostrarMensaje(resultado.ok, "exito");
    }catch(error){
        mostrarMensaje("No se pudo guardar en la base de datos: " + error.message, "error");
    }
}


/**
 * OBTENER DE BBDD : toma el DNI escrito en el formulario, pide a MySQL ese registro y sobrescribe los campos con lo recuperado.
 */
async function obtenerBaseDatos(){
    const dni = document.querySelector(`input[name="dni"]`).value;

    if(dni === ""){
        mostrarMensaje("Escribe un DNI en su campo para buscar el registro.", "error");

        return;
    }

    try{
        const respuesta = await fetch(rutas.baseDatos + "?dni=" + encodeURIComponent(dni));
        if(!respuesta.ok) throw new Error("HTTP " + respuesta.status);

        const objeto = await respuesta.json();
        if(objeto.error){
            mostrarMensaje(objeto.error, "error");

            return;
        }

        volcarObjeto(objeto);
        mostrarMensaje("Registro recuperado de la base de datos (DNI " + dni + ").", "exito");
    }catch(error){
        mostrarMensaje("No se pudo obtener de la base de datos: " + error.message, "error");
    }
}


// <========== Eventos e inicio ==========>

/**
 * Monta el formulario y engancha los eventos (solo con addEventListener):
 *     - teclado: "keyup" en cada input para validar mientras se escribe.
 *     - ratón: "click" en los siete botones.
 *     - "submit" del formulario anulado con preventDefault (sin comportamiento por defecto).
 */
function iniciar(){
    montarFormulario();

    // Evento de teclado: validar cada campo al escribir.
    for(const campo of campos){
        const entrada = document.querySelector(`input[name="${campo.name}"]`);

        entrada.addEventListener("keyup", function(){
            validarCampo(campo);

            // Si cambia la contraseña y ya hay algo escrito en "repetir", lo revalidamos.
            if(campo.name === "password"){
                const repetir = document.querySelector(`input[name="password2"]`);
                if(repetir.value !== "") validarCampo(campos[campos.length - 1]);
            }
        });
    }

    // Eventos de ratón: los dos botones locales.
    document.querySelector(".guardar").addEventListener("click", guardar);
    document.querySelector(".recuperar").addEventListener("click", recuperar);

    // Eventos de ratón: los cinco botones AJAX.
    document.querySelector(".get-json").addEventListener("click", obtenerJson);
    document.querySelector(".post-php").addEventListener("click", publicarPhp);
    document.querySelector(".get-php").addEventListener("click", obtenerPhp);
    document.querySelector(".post-sql").addEventListener("click", guardarBaseDatos);
    document.querySelector(".get-sql").addEventListener("click", obtenerBaseDatos);

    // Evitamos el comportamiento por defecto del formulario (envío con Enter, recarga...).
    document.querySelector("form").addEventListener("submit", function(evento){ evento.preventDefault(); });
}


iniciar();
