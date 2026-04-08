const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/app_tareas")
  .then(() => console.log("MongoDB conectado"))
  .catch(err => console.log(err));

  const Usuario = mongoose.model("Usuario", {
  email: String,
  password: String
});
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// usuarios
let usuarios = [];

// registro
const bcrypt = require("bcrypt");

app.post("/registro", async (req, res) => {
  const { email, password } = req.body;

  const existe = await Usuario.findOne({ email });
  if (existe) return res.status(400).json({ error: "Usuario ya existe" });

  const hash = await bcrypt.hash(password, 10);

  const nuevo = new Usuario({ email, password: hash });
  await nuevo.save();

  res.json({ mensaje: "Registrado" });
});
// login
const jwt = require("jsonwebtoken");

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const usuario = await Usuario.findOne({ email });
  if (!usuario)
    return res.status(401).json({ error: "Usuario no existe" });

  const valido = await bcrypt.compare(password, usuario.password);

  if (!valido)
    return res.status(401).json({ error: "Contraseña incorrecta" });

  const token = jwt.sign(
    { email: usuario.email },
    "secreto123",
    { expiresIn: "1h" }
  );

  res.json({ mensaje: "Login correcto", token });
});
function verificarToken(req, res, next) {
  const token = req.headers["authorization"];

  if (!token) return res.status(403).json({ error: "Token requerido" });

  try {
    const decoded = jwt.verify(token, "secreto123");
    req.usuario = decoded;
    next();
  } catch {
    return res.status(401).json({ error: "Token inválido" });
  }
}
app.get("/perfil", verificarToken, (req, res) => {
  res.json({ mensaje: "Acceso permitido", usuario: req.usuario });
});