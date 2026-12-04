<?php
    /**
     * Este archivo, "servidor.php", es el proceso que recibe el objeto (POST) y lo devuelve (GET).
     *     - "POST" : guarda el objeto recibido en "almacen.json" y lo rebota como respuesta.
     *     - "GET"  : devuelve el último objeto guardado (o un aviso si aún no hay ninguno).
     */
    // <========== Cabeceras HTTP ==========>
        /**
         * La primera permite que la página pueda llamar a este ".php" aunque esté en otro origen (otro dominio/puerto).
         * La segunda avisa de que la respuesta es JSON en UTF-8 (para que las tildes de las claves lleguen bien).
         */
    header("Access-Control-Allow-Origin: *");
    header("Content-Type: application/json; charset=utf-8");

    // <========== Configuración de la persistencia ==========>
    $almacen = __DIR__ . "/almacen.json"; // Nombre del archivo donde se guardará el último objeto recibido (si no existe, se crea automáticamente).

    // <========== POST: inserción/actualización de un usuario ==========>
        // Comprueba/Verifica si la petición es de tipo "POST", en cuyo caso se espera un objeto de tipo "JSON" con los datos del usuario.
    if($_SERVER["REQUEST_METHOD"] === "POST"){
        // El objeto puede llegar como cuerpo JSON o como campo "x" del formulario.
        $cuerpo = file_get_contents("php://input");

        // Comprueba/Verifica si el cuerpo está vacío y si existe el campo "x" en $_POST, en cuyo caso se asigna su valor a "$cuerpo".
        if($cuerpo === "" && isset($_POST["x"])) $cuerpo = $_POST["x"];

        // Convierte la cadena JSON en un array asociativo de PHP.
        $objeto = json_decode($cuerpo, true);

        // Comprueba/Verifica si la conversión ha fallado (si el objeto es nulo), en cuyo caso devuelve un error 400, un mensaje JSON con la descripción del error y sale/termina la ejecución del script.
        if($objeto === null){
            http_response_code(400);
            echo json_encode(["error" => "No se recibió un objeto JSON válido."], JSON_UNESCAPED_UNICODE);
            exit;
        }

        file_put_contents($almacen, json_encode($objeto, JSON_UNESCAPED_UNICODE));  // Guarda el objeto en el archivo de persistencia "almacen.json" (si no existe, se crea automáticamente).
        echo json_encode($objeto, JSON_UNESCAPED_UNICODE);                          // Rebota/Devuelve el objeto como respuesta (para que el cliente pueda comprobar que se ha recibido correctamente).
        exit;                                                                       // Sale/termina la ejecución del script para que no se ejecute el código de abajo (el GET).
    }

    // <========== GET: devolución del último usuario ==========>
        // Comprueba/Verifica si la petición es de tipo "GET", en cuyo caso se devuelve el último objeto guardado (o un aviso si aún no hay ninguno).
    if(file_exists($almacen)) echo file_get_contents($almacen);
    else echo json_encode(["error" => "Aún no se ha publicado ningún objeto en el servidor."], JSON_UNESCAPED_UNICODE);