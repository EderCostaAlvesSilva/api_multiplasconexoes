const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const config = require("./config/database");
const { authenticateToken } = require("./middleware/auth");
const { setupRoutes } = require("./routes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Rota de health check
app.get("/health", (req, res) => {
  res.json({ status: "API rodando" });
});

/**
 * Rota para gerar JWT
 * POST /auth/login
 * Body: { codCliente: "tenant1" }
 */
app.post("/auth/login", (req, res) => {
  try {
    const { codCliente } = req.body;

    if (!codCliente) {
      return res.status(400).json({
        error: "codCliente é obrigatório",
      });
    }

    // Gera JWT com apenas codCliente
    // As credenciais do tenant serão consultadas do banco master no momento da requisição
    const token = jwt.sign({ codCliente }, config.jwt_secret, {
      expiresIn: "24h",
    });

    res.json({
      success: true,
      token,
      expiresIn: "24h",
      note: "Use este token no header: Authorization: Bearer TOKEN",
    });
  } catch (error) {
    console.error("Erro ao gerar token:", error);
    res.status(500).json({ error: error.message });
  }
});

// Configurar todas as rotas
setupRoutes(app, authenticateToken);

// Tratamento de erro 404
app.use((req, res) => {
  res.status(404).json({ error: "Rota não encontrada" });
});

// Tratamento global de erros
app.use((err, req, res, next) => {
  console.error("Erro não tratado:", err);
  res.status(500).json({
    error: "Erro interno do servidor",
    message: err.message,
  });
});

// Iniciar servidor
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║  API Multi-Tenant Node.js + MySQL      ║
║  Servidor rodando em porta ${PORT}     ║
╚════════════════════════════════════════╝
  `);

});

module.exports = app;
