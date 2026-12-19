
import Usuario from './usuario.js';
import Album from './album.js';
import Cancion from './cancion.js';
import Playlist from './playlist.js';


Usuario.hasMany(Playlist, {
    foreignKey: 'usuarioId',
    as: 'playlists'
});

Playlist.belongsTo(Usuario, {
    foreignKey: 'usuarioId',
    as: 'usuario'
});

Playlist.belongsToMany(Cancion, {
    through: 'playlist_canciones',
    foreignKey: 'playlistId',
    otherKey: 'cancionId',
    as: 'canciones'
});

Cancion.belongsToMany(Playlist, {
    through: 'playlist_canciones',
    foreignKey: 'cancionId',
    otherKey: 'playlistId',
    as: 'playlists'
});


Usuario.belongsToMany(Cancion, {
    through: 'usuario_favoritos',
    foreignKey: 'usuarioId',
    otherKey: 'cancionId',
    as: 'favoritos'
});

Cancion.belongsToMany(Usuario, {
    through: 'usuario_favoritos',
    foreignKey: 'cancionId',
    otherKey: 'usuarioId',
    as: 'usuariosFavoritos'
});


export { Usuario, Album, Cancion, Playlist };
