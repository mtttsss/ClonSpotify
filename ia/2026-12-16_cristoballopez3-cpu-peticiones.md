Peticiones HTTP para comprobar el funcionamiento de la API

Fecha: 2026-12-16
Integrante: Cristobal Lopez (@cristoballopez3-cpu)
Herramienta y modelo: ChatGPT (GPT-6.2)
Archivos afectados: backend/peticiones.http

Objetivo

Preparar un archivo de peticiones HTTP para comprobar el funcionamiento de la API y la configuracion de CORS, dejando identificadas las consultas de canciones que se podran probar cuando se integre el controlador.


Prompt 1 

Ya tenemos funcionando el backend y la ruta /api/salud, pero todavia falta que se integre el controlador de canciones. Como puedo preparar el archivo peticiones.http que pide la pauta para comprobar el funcionamiento de la API y el CORS? Tambien quiero dejar preparadas las consultas de busqueda, filtros, ordenamiento y paginacion que implementamos anteriormente, sin modificar los archivos que estan desarrollando los demas integrantes.

Respuesta 1 

Puedes utilizar un archivo con extension `.http` para organizar las peticiones al backend y ejecutarlas desde Visual Studio Code mediante la extension REST Client. No es necesario modificar el servidor ni el frontend para preparar este archivo.

Como la unica ruta HTTP disponible en la version actual del backend es `/api/salud`, comenzaremos con esa ruta y dejaremos comentadas las peticiones de canciones hasta que se complete su integracion.

## 1. Definir la direccion de la API

Dentro de `backend/peticiones.http` puedes declarar una variable con la direccion del servidor.

```http
@baseUrl = http://localhost:3000
```

De esta manera no es necesario repetir la direccion completa en todas las peticiones. Para utilizar la variable dentro de una consulta se escribe `{{baseUrl}}`.

Si posteriormente se modifica el puerto del servidor, solamente sera necesario actualizar esta variable.

## 2. Comprobar el funcionamiento del servidor

Para comprobar que el backend esta funcionando podemos realizar una peticion GET a la ruta de salud que ya tenemos implementada en `app.js`.

```http
### Comprobar funcionamiento de la API
GET {{baseUrl}}/api/salud
```

Los caracteres `###` permiten separar las peticiones para ejecutarlas de manera independiente desde REST Client.

Si el servidor se encuentra funcionando correctamente, esta peticion deberia devolver un estado HTTP 200 y una respuesta como la siguiente:

```json
{
    "data": {
        "mensaje": "API funcionando"
    }
}
```

Esta peticion permite comprobar que el servidor responde antes de realizar otras consultas.

## 3. Comprobar la configuracion de CORS

Para comprobar CORS podemos utilizar la cabecera `Origin`, que indica el origen desde el cual se realiza la peticion.

En el proyecto se utiliza `http://127.0.0.1:5500` como origen del frontend ejecutado mediante Live Server.

```http
### Comprobar origen permitido
GET {{baseUrl}}/api/salud
Origin: http://127.0.0.1:5500

### Comprobar origen no permitido
GET {{baseUrl}}/api/salud
Origin: http://ejemplo.com
```

Para interpretar las respuestas debemos revisar la cabecera `Access-Control-Allow-Origin`.

| Origen enviado | Resultado esperado |
|---|---|
| http://127.0.0.1:5500 | La cabecera autoriza el origen configurado |
| http://ejemplo.com | La cabecera no autoriza el origen enviado |

En la segunda peticion el servidor puede devolver igualmente un estado 200. Esto no significa que CORS este permitiendo el segundo origen, ya que el navegador compara el origen de la peticion con el indicado en `Access-Control-Allow-Origin` antes de permitir que JavaScript lea la respuesta.

REST Client permite inspeccionar las cabeceras, pero no aplica las restricciones de CORS de la misma manera que un navegador. CORS tampoco reemplaza las validaciones de autenticacion y permisos del backend.

## 4. Preparar las consultas de canciones

Como ya se implemento la funcion `listarCanciones` en `filtrosCanciones.js`, podemos dejar preparadas las consultas que permitan comprobar sus funcionalidades cuando el controlador este disponible.

Por ahora conviene mantenerlas como comentarios, ya que todavia no podemos comprobar sus respuestas mediante HTTP.

```http
# Pendiente de integracion del controlador de canciones:
#
# GET /api/canciones
# GET /api/canciones?busqueda=Easykid
# GET /api/canciones?genero=rock
# GET /api/canciones?orden=titulo
# GET /api/canciones?pagina=2&limite=5
# GET /api/canciones?pagina=-1
# GET /api/canciones?limite=101
# GET /api/canciones?orden=inventado
```

Las consultas propuestas permiten comprobar los siguientes casos:

| Parametro | Funcion que se quiere comprobar |
|---|---|
| busqueda=Easykid | Busqueda de canciones por titulo o artista |
| genero=rock | Filtro por genero |
| orden=titulo | Ordenamiento ascendente por titulo |
| pagina=2&limite=5 | Obtener la segunda pagina con un maximo de cinco canciones |
| pagina=-1 | Rechazar una pagina negativa |
| limite=101 | Rechazar un limite superior a 100 |
| orden=inventado | Rechazar un atributo de ordenamiento no valido |

Cuando el controlador este integrado, las consultas validas deberian devolver `data` y `meta`. Las consultas invalidas deberian devolver un estado 422 si el controlador maneja el estado de error generado por `listarCanciones`.

Estos resultados son los esperados segun la implementacion del modulo, no respuestas HTTP verificadas todavia.

## 5. Implementacion del archivo peticiones.http

Juntando las peticiones de salud, las comprobaciones de CORS y las consultas pendientes, el archivo puede quedar de la siguiente manera:

```http
@baseUrl = http://localhost:3000

### Comprobar funcionamiento de la API
GET {{baseUrl}}/api/salud

### Comprobar origen permitido
GET {{baseUrl}}/api/salud
Origin: http://127.0.0.1:5500

### Comprobar origen no permitido
GET {{baseUrl}}/api/salud
Origin: http://ejemplo.com


# Pendiente de integracion del controlador de canciones:
#
# GET /api/canciones
# GET /api/canciones?busqueda=Easykid
# GET /api/canciones?genero=rock
# GET /api/canciones?orden=titulo
# GET /api/canciones?pagina=2&limite=5
# GET /api/canciones?pagina=-1
# GET /api/canciones?limite=101
# GET /api/canciones?orden=inventado
```

No es necesario agregar dependencias al backend, ya que este archivo se utiliza de manera independiente para enviar peticiones al servidor.


## Prompt 2 

Ya cree peticiones.http dentro de backend y deje comentadas las consultas del controlador de canciones. Esta bien la estructura del archivo? Como puedo ejecutar las peticiones desde Visual Studio Code?

## Respuesta 2 

### 1. Ejecutar el backend

Desde la carpeta principal del proyecto puedes iniciar el servidor con los siguientes comandos:

```powershell
cd backend
npm.cmd run dev
```

En PowerShell utilizamos `npm.cmd` debido a la configuracion de ejecucion de scripts de Windows. En otras terminales se puede utilizar `npm run dev`.

### 2. Ejecutar las peticiones

Con la extension REST Client instalada en Visual Studio Code, abre `backend/peticiones.http`. Sobre cada peticion habilitada deberia aparecer la opcion `Send Request`.

Al seleccionarla se puede revisar el codigo HTTP, las cabeceras y el contenido de la respuesta sin necesidad de abrir la interfaz de TENJI.

Las peticiones comentadas no se ejecutan. Cuando exista el controlador de canciones se podran habilitar utilizando la direccion `{{baseUrl}}` y separando cada consulta con `###`.

### 3. Incorporar el archivo al repositorio

El archivo `.http` no cambia la logica del proyecto ni se ejecuta automaticamente al iniciar el backend. Su objetivo es permitir que los integrantes puedan comprobar las respuestas de la API de manera independiente.

Se puede incorporar al repositorio junto con la documentacion correspondiente al uso de IA, sin modificar los controladores ni las vistas.


## Resultado

Se incorporo el contenido propuesto por la IA al archivo `backend/peticiones.http`, incluyendo las peticiones para comprobar la ruta de salud y los dos casos de CORS. Se dejaron comentadas las consultas de canciones hasta que se complete la integracion del controlador.

La ruta de salud y las cabeceras de CORS se comprobaron previamente mediante curl. Queda pendiente ejecutar las peticiones desde REST Client y completar las pruebas HTTP del CRUD, los filtros, la autenticacion y los permisos cuando las rutas correspondientes esten disponibles.

