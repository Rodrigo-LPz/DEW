--  Este archivo es solo un guion de instrucciones SQL de prueba. "bbdd.php" es el archivo en cargado de la creación automática de la base de datos y la tabla de usuarios.

CREATE DATABASE IF NOT EXISTS shop CHARACTER SET utf8mb4;
USE shop;

CREATE TABLE IF NOT EXISTS usuarios (
    dni        VARCHAR(10) PRIMARY KEY,   -- clave primaria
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
) CHARACTER SET utf8mb4;