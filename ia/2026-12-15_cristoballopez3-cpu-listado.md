Listado de canciones mediante Sequelize

Fecha: 2026-12-15
Integrante: Cristobal Lopez (@cristoballopez3-cpu)
Herramienta y modelo: ChatGPT (GPT-6.2)
Archivos afectados: filtrosCanciones.js

Objetivo

Implementar el listado de canciones desde la base de datos, incorporando el ordenamiento, la paginacion y la validacion de los parametros mediante Sequelize.



Prompt 1 

Ya tengo implementada la funcion construirFiltro en filtrosCanciones.js, pero necesito utilizarla para obtener las canciones directamente desde la base de datos. Como puedo hacer esto utilizando el modelo cancion.js que ya tenemos? Tambien necesito implementar el ordenamiento y la paginacion con Sequelize, teniendo en cuenta los parametros que ya utilizamos en api.js. 


Respuesta 1

Como ya tienes implementada la funcion `construirFiltro`, puedes reutilizarla para establecer las condiciones de la consulta a la base de datos. No es necesario modificar los modelos existentes ni volver a implementar la logica de los filtros.

Vamos a trabajar directamente sobre `filtrosCanciones.js`.

## 1. Importar el modelo de canciones

Lo primero que debes hacer es importar el modelo Cancion que ya se encuentra implementado en el backend.

```javascript
import Cancion from '../modelos/cancion.js';
```

Este modelo contiene los atributos de las canciones y permite realizar consultas mediante Sequelize sin necesidad de escribir directamente las consultas SQL.

## 2. Obtener los parametros de la consulta

Para mantener la compatibilidad con los parametros utilizados anteriormente en `api.js`, podemos recibirlos mediante un objeto llamado `query`.

```javascript
const busqueda = query.busqueda || '';
const genero = query.genero || '';
const orden = query.orden || query.ordenarPor || 'id';

const pagina = Number(query.pagina ?? 1);
const limite = Number(query.limite ?? 12);
```

Cada uno de estos parametros cumple una funcion diferente:

| Parametro | Funcion |
|---|---|
| busqueda | Buscar canciones por titulo o artista |
| genero | Filtrar canciones por genero musical |
| orden | Ordenar los resultados |
| pagina | Indicar la pagina solicitada |
| limite | Cantidad de canciones por pagina |

En caso de que no se reciban los parametros, se utilizan valores por defecto.

Se mantiene `ordenarPor` como alternativa a `orden`, debido a que este parametro ya se utilizaba en la implementacion anterior de `api.js`.

## 3. Reutilizar los filtros existentes

Como ya tienes una funcion encargada de construir los filtros, solamente necesitas llamarla pasando los parametros correspondientes.

```javascript
const filtro = construirFiltro(busqueda, genero);
```

La ventaja de mantener estas funciones separadas es que no necesitas repetir las condiciones de busqueda dentro de la consulta.

## 4. Implementar la paginacion

Para realizar la paginacion mediante Sequelize se utilizan principalmente dos parametros:

- `limit`: cantidad maxima de registros que se quieren obtener.
- `offset`: cantidad de registros que se deben saltar antes de comenzar a obtener los resultados.

El desplazamiento se puede calcular de la siguiente manera:

```javascript
const desplazamiento = (pagina - 1) * limite;
```

Por ejemplo, si tenemos 26 canciones y queremos mostrar 5 canciones por pagina:

| Pagina | Limit | Offset | Canciones |
|---|---|---|---|
| 1 | 5 | 0 | 1 a 5 |
| 2 | 5 | 5 | 6 a 10 |
| 3 | 5 | 10 | 11 a 15 |

De esta forma no es necesario obtener todas las canciones de la base de datos para despues dividirlas desde el frontend.

## 5. Realizar la consulta mediante Sequelize

Para este caso conviene utilizar el metodo `findAndCountAll`, ya que permite obtener los registros correspondientes a la consulta y la cantidad total de registros que cumplen los filtros.

```javascript
const resultado = await Cancion.findAndCountAll({
    where: filtro,
    order: [[orden, 'ASC'], ['id', 'ASC']],
    limit: limite,
    offset: desplazamiento
});
```

El metodo recibe los siguientes parametros:

- `where`: establece las condiciones de busqueda y filtrado.
- `order`: permite ordenar los resultados de manera ascendente.
- `limit`: establece la cantidad de canciones que se devolveran.
- `offset`: indica desde que posicion se comenzaran a obtener los registros.

El segundo ordenamiento por `id` permite mantener un orden consistente cuando dos canciones tienen el mismo valor en el atributo utilizado para ordenar.

El resultado de `findAndCountAll` contiene dos propiedades:

- `rows`: canciones obtenidas mediante la consulta.
- `count`: cantidad total de canciones que cumplen las condiciones.

Esto es util para la paginacion, ya que podemos conocer la cantidad total de resultados sin tener que obtener todos los registros.

## 6. Implementacion de listarCanciones

Juntando los elementos anteriores, puedes agregar la siguiente funcion dentro de `filtrosCanciones.js`:

```javascript
export async function listarCanciones(query = {}) {

    const busqueda = query.busqueda || '';
    const genero = query.genero || '';
    const orden = query.orden || query.ordenarPor || 'id';

    const pagina = Number(query.pagina ?? 1);
    const limite = Number(query.limite ?? 12);

    const filtro = construirFiltro(busqueda, genero);
    const desplazamiento = (pagina - 1) * limite;

    const resultado = await Cancion.findAndCountAll({
        where: filtro,
        order: [[orden, 'ASC'], ['id', 'ASC']],
        limit: limite,
        offset: desplazamiento
    });

    return {
        data: resultado.rows,
        meta: {
            pagina: pagina,
            limite: limite,
            total: resultado.count
        }
    };
}
```

La funcion debe ser asincrona debido a que realiza una consulta a la base de datos. Se utiliza `await` para obtener el resultado antes de construir el objeto que se devolvera.

## 7. Formato de respuesta

Segun la pauta, la respuesta debe contener `data` y `meta`.

Dentro de `data` se encuentran las canciones obtenidas, mientras que `meta` contiene la informacion correspondiente a la paginacion.

Por ejemplo, si realizamos una consulta sin resultados:

```json
{
    "data": [],
    "meta": {
        "pagina": 1,
        "limite": 12,
        "total": 0
    }
}
```

En caso de obtener resultados, el arreglo `data` contendra las canciones de la pagina solicitada.

El frontend podra utilizar el atributo `total` para conocer la cantidad de paginas disponibles dependiendo del limite establecido.

## 8. Integracion con el controlador de canciones

No es necesario modificar el controlador por ahora. Como la funcion utiliza `export`, posteriormente se podra importar desde el archivo correspondiente.

```javascript
import { listarCanciones } from '../utilidades/filtrosCanciones.js';
```

Dentro del controlador se podra realizar la consulta pasando los parametros recibidos mediante `req.query`.

```javascript
const resultado = await listarCanciones(req.query);
res.json(resultado);
```

De esta forma, el controlador solamente se encarga de recibir la peticion y devolver la respuesta, mientras que `filtrosCanciones.js` contiene la logica necesaria para realizar las consultas mediante Sequelize.

## Prompt 2
Ya esta incorporada la funcion listarCanciones y necesito validar los parametros antes de realizar las consultas. Como puedo evitar que se ingresen paginas negativas, limites demasiado grandes o atributos de ordenamiento que no existen en el modelo? Tambien quiero que el controlador pueda identificar estos errores con un estado 422, manteniendo el formato de respuesta que tenemos y sin modificar los archivos de Matias.



## Respuesta 2 

La funcion que implementamos anteriormente recibe los parametros de la consulta mediante `query`. Antes de utilizar esos parametros en Sequelize es necesario comprobar que tengan valores validos. No hace falta crear otra funcion `listarCanciones`, sino actualizar la que ya existe.

### 1. Manejo de errores

Podemos utilizar una funcion auxiliar que reciba un mensaje, cree un objeto de tipo Error y le asigne el estado 422.

```javascript
function errorConsulta(mensaje) {
    const error = new Error(mensaje);
    error.status = 422;
    throw error;
}
```

Esto permite detener la ejecucion de la funcion cuando se recibe un parametro incorrecto. El controlador debera capturar el error y utilizar `error.status` para devolver el codigo HTTP correspondiente.

### 2. Validar los parametros de busqueda

Para la busqueda y el genero conviene utilizar `??` en lugar de `||`, de manera que el valor por defecto solamente se utilice cuando el parametro sea nulo o no este definido.

```javascript
const busqueda = query.busqueda ?? '';
const genero = query.genero ?? '';
const orden = query.orden || query.ordenarPor || 'id';
```

En el caso del ordenamiento se conserva `||` para aceptar tambien una cadena vacia como ausencia de orden, manteniendo la compatibilidad con `ordenarPor`.

Antes de llamar a `construirFiltro` comprobamos que los parametros de busqueda y genero sean textos, ya que esa funcion utiliza `trim()`.

```javascript
if (typeof busqueda !== 'string' || typeof genero !== 'string') {
    errorConsulta('Busqueda o genero no valido');
}
```

### 3. Validar el ordenamiento

Para evitar consultas utilizando atributos que no existen, podemos definir un arreglo con las columnas que se permiten para ordenar.

```javascript
const ordenesValidos = ['id', 'titulo', 'artista', 'duracion'];
```

Mediante `includes` se comprueba si el valor recibido se encuentra dentro del arreglo.

```javascript
if (!ordenesValidos.includes(orden)) {
    errorConsulta('Ordenamiento no valido');
}
```

Por ejemplo, `orden=titulo` permite realizar la consulta, mientras que `orden=inventado` genera un error antes de acceder a la base de datos.

### 4. Validar la pagina y el limite

La pagina debe ser un numero entero positivo. El limite tambien debe ser un numero entero positivo y no puede superar los 100 registros por consulta.

```javascript
if (Array.isArray(query.pagina) ||
    !Number.isSafeInteger(pagina) || pagina < 1) {
    errorConsulta('Pagina no valida');
}

if (Array.isArray(query.limite) ||
    !Number.isSafeInteger(limite) || limite < 1 || limite > 100) {
    errorConsulta('Limite no valido');
}
```

`Array.isArray` permite rechazar los arreglos que pueden recibirse al repetir un parametro en la URL. `Number.isSafeInteger` comprueba que el numero sea entero y se encuentre dentro del rango de enteros que JavaScript puede representar con precision.

Tambien debemos comprobar el desplazamiento despues de calcularlo, ya que una pagina demasiado grande podria producir un numero fuera de ese rango.

```javascript
if (!Number.isSafeInteger(desplazamiento)) {
    errorConsulta('Pagina demasiado grande');
}
```

## Resultado

Se incorporo el codigo generado por la IA para implementar la funcion `listarCanciones` dentro de `filtrosCanciones.js` en el segundo commit. En el tercer commit se actualizo la funcion para agregar las validaciones y se incorporo este registro del aporte inicial y de sus modificaciones posteriores.

Se mantuvo la logica separada del controlador para facilitar su posterior integracion con el backend y evitar conflictos con los archivos desarrollados por los demas integrantes.

Queda pendiente la integracion con el controlador de canciones.
