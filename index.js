const express = require("express");
const mysql = require("mysql2");

const app = express();
const PORT = 3000;

app.use((req, res, next) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const db = mysql.createConnection({
  host: process.env.DB_HOST || "mysql-peliculas",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "root",
  database: process.env.DB_NAME || "cine",
  port: process.env.DB_PORT || 3307,
  charset: "utf8mb4"
});

db.connect((err) => {
  if (err) {
    console.error("Error al conectar a MySQL:", err);
    return;
  }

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
      <title>CRUD de Películas</title>

      <style>
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
          font-family: Arial, Helvetica, sans-serif;
        }

        body {
          background: linear-gradient(135deg, #101827, #1f2937);
          color: #111827;
          min-height: 100vh;
          padding: 40px 20px;
        }

        .container {
          max-width: 1100px;
          margin: auto;
          background: #ffffff;
          border-radius: 18px;
          padding: 30px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 25px;
          border-bottom: 2px solid #e5e7eb;
          padding-bottom: 20px;
        }

        .header h1 {
          color: #111827;
          font-size: 30px;
        }

        .header p {
          color: #6b7280;
          margin-top: 6px;
        }

        .btn {
          display: inline-block;
          text-decoration: none;
          border: none;
          cursor: pointer;
          padding: 11px 18px;
          border-radius: 10px;
          font-weight: bold;
          font-size: 14px;
          transition: 0.2s;
        }

        .btn-primary {
          background: #2563eb;
          color: white;
        }

        .btn-primary:hover {
          background: #1d4ed8;
        }

        .btn-warning {
          background: #f59e0b;
          color: white;
        }

        .btn-warning:hover {
          background: #d97706;
        }

        .btn-danger {
          background: #dc2626;
          color: white;
        }

        .btn-danger:hover {
          background: #b91c1c;
        }

        .btn-secondary {
          background: #6b7280;
          color: white;
        }

        .btn-secondary:hover {
          background: #4b5563;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
          overflow: hidden;
          border-radius: 12px;
        }

        thead {
          background: #111827;
          color: white;
        }

        th, td {
          padding: 15px;
          text-align: left;
          border-bottom: 1px solid #e5e7eb;
        }

        tbody tr:hover {
          background: #f3f4f6;
        }

        .actions {
          display: flex;
          gap: 8px;
        }

        .form-card {
          max-width: 550px;
          margin: auto;
          background: #f9fafb;
          padding: 25px;
          border-radius: 16px;
          border: 1px solid #e5e7eb;
        }

        .form-group {
          margin-bottom: 18px;
        }

        label {
          display: block;
          margin-bottom: 7px;
          font-weight: bold;
          color: #374151;
        }

        input {
          width: 100%;
          padding: 12px;
          border: 1px solid #d1d5db;
          border-radius: 10px;
          font-size: 15px;
        }

        input:focus {
          outline: none;
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
        }

        .form-actions {
          display: flex;
          gap: 10px;
          margin-top: 20px;
        }

        .empty {
          text-align: center;
          padding: 30px;
          color: #6b7280;
          background: #f9fafb;
          border-radius: 12px;
          margin-top: 20px;
        }

        .badge {
          background: #dbeafe;
          color: #1e40af;
          padding: 6px 10px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: bold;
        }

        @media (max-width: 768px) {
          .header {
            flex-direction: column;
            align-items: flex-start;
          }

          table {
            font-size: 14px;
          }

          th, td {
            padding: 10px;
          }

          .actions {
            flex-direction: column;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        ${content}
      </div>
    </body>
    </html>
  `;
}

app.get("/", (req, res) => {
  db.query("SELECT * FROM peliculas", (err, results) => {
    console.log("Genero:", results[0].genero);
    if (err) {
      return res.status(500).send(
        layout(`
          <h1>Error al obtener películas</h1>
          <p>${err.message}</p>
          <br>
          <a class="btn btn-secondary" href="/">Volver</a>
        `)
      );
    }

    let rows = "";

    if (results.length === 0) {
      rows = `
        <tr>
          <td colspan="5" class="empty">No existen películas registradas.</td>
        </tr>
      `;
    } else {
      results.forEach((pelicula) => {
        rows += `
          <tr>
            <td>${pelicula.id}</td>
            <td><strong>${pelicula.titulo}</strong></td>
            <td>${pelicula.genero}</td>
            <td>${pelicula.anio}</td>
            <td>
              <div class="actions">
                <a class="btn btn-warning" href="/editar/${pelicula.id}">Editar</a>
                <a class="btn btn-danger" href="/eliminar/${pelicula.id}" onclick="return confirm('¿Seguro que deseas eliminar esta película?')">Eliminar</a>
              </div>
            </td>
          </tr>
        `;
      });
    }

    const content = `
      <div class="header">
        <div>
          <h1>CRUD de Películas</h1>
          <p>Aplicación Node.js conectada a MySQL con Docker</p>
        </div>

        <div>
          <span class="badge">${results.length} películas</span>
          <a class="btn btn-primary" href="/crear">+ Crear película</a>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Título</th>
            <th>Género</th>
            <th>Año</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    `;

    res.send(layout(content));
  });
});

app.get("/crear", (req, res) => {
  const content = `
    <div class="header">
      <div>
        <h1>Crear Película</h1>
        <p>Registra una nueva película en la base de datos.</p>
      </div>
    </div>

    <div class="form-card">
      <form action="/crear" method="POST">
        <div class="form-group">
          <label>Título</label>
          <input type="text" name="titulo" placeholder="Ejemplo: Avatar" required>
        </div>

        <div class="form-group">
          <label>Género</label>
          <input type="text" name="genero" placeholder="Ejemplo: Ciencia ficción" required>
        </div>

        <div class="form-group">
          <label>Año</label>
          <input type="number" name="anio" placeholder="Ejemplo: 2009" required>
        </div>

        <div class="form-actions">
          <button class="btn btn-primary" type="submit">Guardar</button>
          <a class="btn btn-secondary" href="/">Cancelar</a>
        </div>
      </form>
    </div>
  `;

  res.send(layout(content));
});

app.post("/crear", (req, res) => {
  const { titulo, genero, anio } = req.body;

  db.query(
    "INSERT INTO peliculas (titulo, genero, anio) VALUES (?, ?, ?)",
    [titulo, genero, anio],
    (err) => {
      if (err) {
        return res.status(500).send(
          layout(`
            <h1>Error al crear película</h1>
            <p>${err.message}</p>
            <br>
            <a class="btn btn-secondary" href="/">Volver</a>
          `)
        );
      }

      res.redirect("/");
    }
  );
});

app.get("/editar/:id", (req, res) => {
  const { id } = req.params;

  db.query("SELECT * FROM peliculas WHERE id = ?", [id], (err, results) => {
    if (err) {
      return res.status(500).send(
        layout(`
          <h1>Error al buscar película</h1>
          <p>${err.message}</p>
          <br>
          <a class="btn btn-secondary" href="/">Volver</a>
        `)
      );
    }

    if (results.length === 0) {
      return res.send(
        layout(`
          <h1>Película no encontrada</h1>
          <p>No existe una película con el ID solicitado.</p>
          <br>
          <a class="btn btn-secondary" href="/">Volver</a>
        `)
      );
    }

    const pelicula = results[0];

    const content = `
      <div class="header">
        <div>
          <h1>Editar Película</h1>
          <p>Modifica los datos de la película seleccionada.</p>
        </div>
      </div>

      <div class="form-card">
        <form action="/editar/${pelicula.id}" method="POST">
          <div class="form-group">
            <label>Título</label>
            <input type="text" name="titulo" value="${pelicula.titulo}" required>
          </div>

          <div class="form-group">
            <label>Género</label>
            <input type="text" name="genero" value="${pelicula.genero}" required>
          </div>

          <div class="form-group">
            <label>Año</label>
            <input type="number" name="anio" value="${pelicula.anio}" required>
          </div>

          <div class="form-actions">
            <button class="btn btn-primary" type="submit">Actualizar</button>
            <a class="btn btn-secondary" href="/">Cancelar</a>
          </div>
        </form>
      </div>
    `;

    res.send(layout(content));
  });
});

app.post("/editar/:id", (req, res) => {
  const { id } = req.params;
  const { titulo, genero, anio } = req.body;

  db.query(
    "UPDATE peliculas SET titulo = ?, genero = ?, anio = ? WHERE id = ?",
    [titulo, genero, anio, id],
    (err) => {
      if (err) {
        return res.status(500).send(
          layout(`
            <h1>Error al actualizar película</h1>
            <p>${err.message}</p>
            <br>
            <a class="btn btn-secondary" href="/">Volver</a>
          `)
        );
      }

      res.redirect("/");
    }
  );
});

app.get("/eliminar/:id", (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM peliculas WHERE id = ?", [id], (err) => {
    if (err) {
      return res.status(500).send(
        layout(`
          <h1>Error al eliminar película</h1>
          <p>${err.message}</p>
          <br>
          <a class="btn btn-secondary" href="/">Volver</a>
        `)
      );
    }

    res.redirect("/");
  });
});

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});