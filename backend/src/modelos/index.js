
import Usuario from './Usuario.js';
import Album from './Album.js';
import Cancion from './Cancion.js';
import Playlist from './Playlist.js';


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


export { Usuario, Album, Cancion, Playlist };
