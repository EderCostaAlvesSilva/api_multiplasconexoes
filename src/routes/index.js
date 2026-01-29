const usuariosRouter = require("./usuarios");
const auditRouter = require("./audit");
const { trackRequest } = require("../middleware/requestTracking");

/**
 * Arquivo central de rotas
 * Importe todas as rotas aqui e exporte como um objeto
 */
const routes = {
  usuarios: usuariosRouter,
  audit: auditRouter,
};

/**
 * Aplica todas as rotas ao app
 * @param {Express.Application} app - Aplicação Express
 * @param {Function} authenticateToken - Middleware de autenticação
 */
function setupRoutes(app, authenticateToken) {
  // Rotas protegidas (requer autenticação)
  // O middleware trackRequest registra todas as requisições
  app.use("/api/usuarios", authenticateToken, trackRequest, routes.usuarios);
  app.use("/api/audit", authenticateToken, trackRequest, routes.audit);

  // Adicione mais rotas protegidas aqui:
  // app.use('/api/outras', authenticateToken, trackRequest, routes.outras);
}

module.exports = { setupRoutes, routes };
