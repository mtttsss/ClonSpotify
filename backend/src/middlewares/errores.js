
export function manejarErrores(error, req, res, next) {
    console.error('Error del servidor:', error);

    // JSON malformado.
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'El JSON enviado no es válido.'
        });
    }

    // Errores de validación de consultas.
    if (error.status === 422) {
        return res.status(422).json({
            error: error.message
        });
    }

    // Cualquier otro error inesperado.
    return res.status(500).json({
        error: 'Ocurrió un error inesperado.'
    });
}
