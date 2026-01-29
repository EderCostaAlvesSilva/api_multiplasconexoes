/**
 * Middleware de Rastreamento de Requisições
 * Registra todas as requisições feitas (rota, método, tenant, timestamp)
 */

// Armazenamento em memória (últimas 100 requisições por tenant)
const requestHistory = new Map();
const MAX_HISTORY = 100;

/**
 * Registra uma nova requisição
 */
function logRequest(codCliente, method, path, statusCode) {
  if (!codCliente) return;

  // Inicializa histórico do tenant se não existir
  if (!requestHistory.has(codCliente)) {
    requestHistory.set(codCliente, []);
  }

  const history = requestHistory.get(codCliente);

  // Adiciona nova requisição
  history.push({
    timestamp: new Date().toISOString(),
    method,
    path,
    statusCode,
  });

  // Limita a 100 últimas requisições
  if (history.length > MAX_HISTORY) {
    history.shift();
  }
}

/**
 * Middleware para rastrear requisições
 * Deve ser aplicado DEPOIS do middleware de autenticação
 */
function trackRequest(req, res, next) {
  // Captura o status code original do response
  const originalSend = res.send;

  res.send = function (data) {
    // Registra a requisição com o status code (usa originalUrl para capturar rota completa)
    logRequest(
      req.tenant.codCliente,
      req.method,
      req.originalUrl,
      res.statusCode,
    );

    // Chama o send original
    return originalSend.call(this, data);
  };

  next();
}

/**
 * Obtém o histórico de requisições de um tenant
 */
function getTenantRequestHistory(codCliente, limit = 10) {
  if (!requestHistory.has(codCliente)) {
    return [];
  }

  const history = requestHistory.get(codCliente);
  return history.slice(-limit);
}

/**
 * Obtém a última requisição de um tenant
 */
function getLastRequest(codCliente) {
  if (!requestHistory.has(codCliente)) {
    return null;
  }

  const history = requestHistory.get(codCliente);
  return history[history.length - 1] || null;
}

/**
 * Limpa o histórico de um tenant (útil para testes)
 */
function clearTenantHistory(codCliente) {
  requestHistory.delete(codCliente);
}

/**
 * Limpa todo o histórico
 */
function clearAllHistory() {
  requestHistory.clear();
}

module.exports = {
  trackRequest,
  getTenantRequestHistory,
  getLastRequest,
  clearTenantHistory,
  clearAllHistory,
};
