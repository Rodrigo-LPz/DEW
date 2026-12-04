<?php
    /**
     * Este archivo, "bbdd.php", se encarga de guardar y recuperar los usuarios en MySQL (clave primaria: DNI).
     *     - "POST"          : recibe el objeto (cadena JSON), lo parsea e inserta/actualiza el registro.
     *     - "GET ?dni=XXXX" : devuelve el registro de ese DNI con las claves del enunciado (con tildes).
     * 
     * Las columnas de la tabla usan nombres sin tildes ("telefono", "movil", "contrasena") y el PHP hace la conversión a/desde las claves del objeto JSON ("teléfono", "móvil", "contraseña").
     */

    
    // <========== Cabeceras HTTP ==========>
    
    /**
     * La primera permite que la página pueda llamar a este ".php" aunque esté en otro origen (otro dominio/puerto).
     * La segunda avisa de que la respuesta es JSON en UTF-8 (para que las tildes de las claves lleguen bien).
     */
    header("Access-Control-Allow-Origin: *");
    header("Content-Type: application/json; charset=utf-8");


    // <========== Configuración de la conexión ==========> */
    $servidor   = "localhost";  // Nombre del servidor MySQL (localhost = mismo servidor que el PHP).
    $usuario    = "admin";      // Nombre del usuario de MySQL (el que tenga permisos para crear la base de datos y la tabla).
    $contrasena = "1234";       // Contraseña del usuario de MySQL (el que tenga permisos para crear la base de datos y la tabla).
    $baseDatos  = "shop";       // Nombre de la base de datos donde se guardarán los usuarios (si no existe, se crea automáticamente).


    // <========== Conexión y creación de la base de datos y su tabla si no existen ==========>
    
    // Crea un objeto con el que conectarse a MySQL con los datos de configuración.
    $conexion = new mysqli($servidor, $usuario, $contrasena);

    // Comprueba/Verifica si la conexión con MySQL ha fallado, en dicho caso, devuelve un error 500 y un mensaje JSON con la descripción del error.
    if($conexion->connect_error){
        http_response_code(500);
        echo json_encode(["error" => "No se pudo conectar con MySQL: " . $conexion->connect_error], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $conexion->set_charset("utf8mb4");                                                      // Establece el conjunto de caracteres a UTF-8 (para que las tildes lleguen bien).
    $conexion->query("CREATE DATABASE IF NOT EXISTS `$baseDatos` CHARACTER SET utf8mb4");   // Crea la sentencia SQL con la crear la base de datos si no existe (conjunto de caracteres UTF-8).
    $conexion->select_db($baseDatos);                                                       // Selecciona la base de datos para que las siguientes sentencias SQL se ejecuten en ella.
    $conexion->query(                                                                       // Crea la tabla de usuarios si no existe (conjunto de caracteres UTF-8).
        "CREATE TABLE IF NOT EXISTS usuarios (
            dni        VARCHAR(10) PRIMARY KEY,
            nombre     VARCHAR(100),
            apellido   VARCHAR(100),
            fecha      VARCHAR(10),
            cp         VARCHAR(5),
            correo     VARCHAR(150),
            telefono   VARCHAR(9),
            movil      VARCHAR(9),
            tarjeta    VARCHAR(19),
            iban       VARCHAR(34),
            contrasena VARCHAR(100)
        ) CHARACTER SET utf8mb4"
    );


    // <========== POST: inserción/actualización de un usuario ==========>
    
    // Comprueba/Verifica si la petición es de tipo "POST", en cuyo caso se espera un objeto de tipo "JSON" con los datos del usuario.
    if($_SERVER["REQUEST_METHOD"] === "POST"){
        // El objeto llega como cadena JSON (cuerpo o campo "x").
        $cuerpo = file_get_contents("php://input");

        // Comprueba/Verifica si el cuerpo está vacío y si existe el campo "x" en $_POST, en cuyo caso se asigna su valor a "$cuerpo".
        if($cuerpo === "" && isset($_POST["x"])) $cuerpo = $_POST["x"];

        // Convierte la cadena JSON en un array asociativo de PHP.
        $objeto = json_decode($cuerpo, true);

        // Comprueba/Verifica si el objeto es nulo, si no tiene la clave "dni" o si su valor es vacío, en cuyo caso devuelve un error 400, un mensaje JSON con la descripción del error y sale/termina la ejecución del script.
        if($objeto === null || !isset($objeto["dni"]) || $objeto["dni"] === ""){
            http_response_code(400);
            echo json_encode(["error" => "Objeto JSON no válido o sin DNI (clave primaria)."], JSON_UNESCAPED_UNICODE);
            exit;
        }

        // Pasamos a variables para poder enlazarlas por referencia en "bind_param".
        $dni        = $objeto["dni"];
        $nombre     = $objeto["nombre"];
        $apellido   = $objeto["apellido"];
        $fecha      = $objeto["fecha"];
        $cp         = $objeto["cp"];
        $correo     = $objeto["correo"];
        $telefono   = $objeto["teléfono"];
        $movil      = $objeto["móvil"];
        $tarjeta    = $objeto["tarjeta"];
        $iban       = $objeto["iban"];
        $contra     = $objeto["contraseña"];

        $sentencia = $conexion->prepare(                                                                                                    // Se crea una sentencia preparada para evitar inyecciones SQL y se enlazan los parámetros por referencia.
            "REPLACE INTO usuarios
            (dni, nombre, apellido, fecha, cp, correo, telefono, movil, tarjeta, iban, contrasena)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );
        $sentencia->bind_param("sssssssssss", $dni, $nombre, $apellido, $fecha, $cp, $correo, $telefono, $movil, $tarjeta, $iban, $contra); // Se crea una sentencia preparada para evitar inyecciones SQL y se enlazan los parámetros por referencia.
        $sentencia->execute();                                                                                                              // Ejecuta la sentencia preparada insertando o sustituyendo el registro actual de la tabla de la base de datos.
        $sentencia->close();                                                                                                                // Cierra/Finaliza la sentencia preparada.
        $conexion->close();                                                                                                                 // Cierra/Finaliza la conexión con MySQL.

        // Devuelve un mensaje JSON con la confirmación de que el usuario ha sido guardado en la base de datos y sale/termina la ejecución del script.
        echo json_encode(["ok" => "Usuario guardado en la base de datos (DNI " . $dni . ")."], JSON_UNESCAPED_UNICODE);
        exit;
    }


    // <========== GET: búsqueda por DNI ==========>

    // Comprueba/Verifica si la petición es de tipo "GET", en cuyo caso se espera un parámetro "dni" con el valor del DNI a buscar.
    $dni = isset($_GET["dni"]) ? $_GET["dni"] : ""; // A diferencia con la comprobación anterior, la del "POST", en esta no se utiliza un bloque "if" porque no es necesario. Si la petición era POST, el bloque de arriba termina en "exit" y nunca se llega aquí. Por tanto, el GET no necesita su propio "if", ya que se da por hecho que si algo le llega es porque no es "POST" y por tanto sí o sí es de tipo "GET".

    $sentencia = $conexion->prepare("SELECT * FROM usuarios WHERE dni = ?");    // Se crea una sentencia preparada para evitar inyecciones SQL y se enlaza el parámetro por referencia.
    $sentencia->bind_param("s", $dni);                                          // Se enlaza el parámetro por referencia.
    $sentencia->execute();                                                      // Ejecuta la sentencia preparada buscando el registro con ese DNI.
    $resultado = $sentencia->get_result();                                      // Obtiene el resultado de la sentencia preparada.
    $fila = $resultado->fetch_assoc();                                          // Obtiene la primera fila del resultado como un array asociativo (o "false" si no hay filas).
    $sentencia->close();                                                        // Cierra/Finaliza la sentencia preparada.
    $conexion->close();                                                         // Cierra/Finaliza la conexión con MySQL.

    // Comprueba/Verifica si no se ha encontrado ningún registro con ese DNI, en cuyo caso devuelve un mensaje JSON con la descripción del error y sale/termina la ejecución del script.
    if(!$fila){
        echo json_encode(["error" => "No existe ningún usuario con DNI " . $dni . "."], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // Devolvemos el objeto con las claves del enunciado (con tildes).
    echo json_encode([
        "nombre"     => $fila["nombre"],
        "apellido"   => $fila["apellido"],
        "dni"        => $fila["dni"],
        "fecha"      => $fila["fecha"],
        "cp"         => $fila["cp"],
        "correo"     => $fila["correo"],
        "teléfono"   => $fila["telefono"],
        "móvil"      => $fila["movil"],
        "tarjeta"    => $fila["tarjeta"],
        "iban"       => $fila["iban"],
        "contraseña" => $fila["contrasena"]
    ], JSON_UNESCAPED_UNICODE);