const express = require("express");
const mysql = require("mysql2");

const app = express();
const PORT = 3000;

// 1. Forzar UTF-8 en el navegador
app.use((req, res, next) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Configuración de conexión con Charset
const db = mysql.createConnection({
  host: process.env.DB_HOST || "mysql-peliculas",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "root",
  database: process.env.DB_NAME || "cine",
  port: process.env.DB_PORT || 3306,
  charset: "utf8mb4", 
});

db.connect((err) => {
  if (err) {
    console.error("Error al conectar a MySQL:", err);
    return;
  }
  // 3. Forzar UTF-8 en la sesión de la base de datos
  db.query("SET NAMES utf8mb4");
  console.log("Conectado correctamente a MySQL");
});

function layout(content) {
  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>POLICINE ESFOT</title>
      <style>
        :root { --netflix-red: #E50914; --netflix-black: #141414; --netflix-gray: #181818; }
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; }
        body { background-color: var(--netflix-black); color: white; padding-bottom: 50px; }
        .navbar { padding: 20px 4%; background: linear-gradient(to bottom, rgba(0,0,0,0.8), transparent); display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 100; }
        .logo { color: var(--netflix-red); font-size: 28px; font-weight: bold; text-decoration: none; letter-spacing: -1px; }
        .container { padding: 0 4%; }
        h2 { margin: 20px 0; font-size: 22px; color: #e5e5e5; }
        .movie-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; }
        .movie-card { background: var(--netflix-gray); border-radius: 8px; overflow: hidden; transition: transform 0.3s ease; position: relative; }
        .movie-card:hover { transform: scale(1.05); z-index: 10; box-shadow: 0 10px 20px rgba(0,0,0,0.6); }
        .movie-card img { width: 100%; aspect-ratio: 2/3; object-fit: cover; }
        .movie-info { padding: 12px; }
        .movie-title { font-size: 15px; font-weight: bold; margin-bottom: 5px; }
        .movie-details { font-size: 12px; color: #a3a3a3; margin-bottom: 10px; }
        .btn-add { background-color: var(--netflix-red); color: white; text-decoration: none; padding: 10px 20px; border-radius: 4px; font-weight: bold; }
        .actions { display: flex; gap: 8px; margin-top: 10px; }
        .btn-sm { font-size: 11px; padding: 5px 10px; text-decoration: none; color: white; border-radius: 3px; background: #333; transition: 0.2s; }
        .btn-sm:hover { background: #444; }
        .btn-del { background: #b91c1c; }
        .btn-del:hover { background: #e50914; }
        .form-card { max-width: 500px; margin: 40px auto; background: var(--netflix-gray); padding: 30px; border-radius: 8px; }
        input { width: 100%; padding: 12px; margin: 10px 0; background: #333; border: none; color: white; border-radius: 4px; }
        label { font-size: 14px; color: #aaa; display: block; margin-top: 10px; }
      </style>
    </head>
    <body>
      <nav class="navbar">
        <a href="/" class="logo">POLICINE ESFOT</a>
        <a href="/crear" class="btn-add">Añadir Película</a>
      </nav>
      <div class="container">${content}</div>
    </body>
    </html>
  `;
}

// 1. LISTAR (Home)
app.get("/", (req, res) => {
  db.query("SELECT * FROM peliculas", (err, results) => {
    if (err) return res.send(layout(`<h1>Error: ${err.message}</h1>`));
    let cards = "";
    results.forEach(p => {
      cards += `
        <div class="movie-card">
          <img src="${p.poster || 'https://via.placeholder.com/500x750?text=Sin+Poster'}" alt="${p.titulo}">
          <div class="movie-info">
            <div class="movie-title">${p.titulo}</div>
            <div class="movie-details">${p.anio} | ${p.genero}</div>
            <div style="font-size: 11px; color: #777;">Dir: ${p.director}</div>
            <div class="actions">
              <a href="/editar/${p.id}" class="btn-sm">Editar</a>
              <a href="/eliminar/${p.id}" class="btn-sm btn-del" onclick="return confirm('¿Borrar película?')">Eliminar</a>
            </div>
          </div>
        </div>`;
    });
    res.send(layout(`<h2>Películas populares</h2><div class="movie-grid">${cards}</div>`));
  });
});

// 2. CREAR
app.get("/crear", (req, res) => {
  res.send(layout(`
    <div class="form-card">
      <h2>Nueva Película</h2>
      <form action="/crear" method="POST">
        <input type="text" name="titulo" placeholder="Título" required>
        <input type="text" name="director" placeholder="Director" required>
        <input type="number" name="anio" placeholder="Año" required>
        <input type="text" name="genero" placeholder="Género" required>
        <input type="text" name="poster" placeholder="URL del Poster (Imagen)">
        <button type="submit" class="btn-add" style="width:100%; border:none; cursor:pointer; margin-top:10px;">Guardar</button>
      </form>
    </div>`));
});

app.post("/crear", (req, res) => {
  const { titulo, director, anio, genero, poster } = req.body;
  db.query("INSERT INTO peliculas (titulo, director, anio, genero, poster) VALUES (?,?,?,?,?)", 
  [titulo, director, anio, genero, poster], () => res.redirect("/"));
});

// 3. EDITAR
app.get("/editar/:id", (req, res) => {
  db.query("SELECT * FROM peliculas WHERE id = ?", [req.params.id], (err, results) => {
    if (err || results.length === 0) return res.redirect("/");
    const p = results[0];
    res.send(layout(`
      <div class="form-card">
        <h2>Editar: ${p.titulo}</h2>
        <form action="/editar/${p.id}" method="POST">
          <label>Título</label><input type="text" name="titulo" value="${p.titulo}" required>
          <label>Director</label><input type="text" name="director" value="${p.director}" required>
          <label>Año</label><input type="number" name="anio" value="${p.anio}" required>
          <label>Género</label><input type="text" name="genero" value="${p.genero}" required>
          <label>URL Poster</label><input type="text" name="poster" value="${p.poster || ''}">
          <button type="submit" class="btn-add" style="width:100%; border:none; cursor:pointer; margin-top:20px;">Actualizar</button>
          <a href="/" style="display:block; text-align:center; color:#aaa; margin-top:15px; text-decoration:none;">Cancelar</a>
        </form>
      </div>`));
  });
});

app.post("/editar/:id", (req, res) => {
  const { titulo, director, anio, genero, poster } = req.body;
  db.query("UPDATE peliculas SET titulo=?, director=?, anio=?, genero=?, poster=? WHERE id=?", 
  [titulo, director, anio, genero, poster, req.params.id], () => res.redirect("/"));
});

// 4. ELIMINAR
app.get("/eliminar/:id", (req, res) => {
  db.query("DELETE FROM peliculas WHERE id = ?", [req.params.id], () => res.redirect("/"));
});

app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));