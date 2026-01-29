const express = require("express");
const router = express.Router();
const {
  getTenantRequestHistory,
  getLastRequest,
} = require("../middleware/requestTracking");

/**
 * GET /api/audit/ultima-requisicao
 * Retorna a última requisição feita por este tenant
 */
router.get("/ultima-requisicao", (req, res) => {
  try {
    const codCliente = req.tenant.codCliente;
    const lastRequest = getLastRequest(codCliente);

    if (!lastRequest) {
      return res.json({
        success: true,
        message: "Nenhuma requisição registrada ainda",
        data: null,
      });
    }

    res.json({
      success: true,
      codCliente,
      data: lastRequest,
    });
  } catch (error) {
    console.error("Erro ao obter última requisição:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/audit/historico
 * Retorna o histórico de requisições do tenant
 * Query param: ?limit=10 (padrão: 10)
 */
router.get("/historico", (req, res) => {
  try {
    const codCliente = req.tenant.codCliente;
    const limit = Math.min(parseInt(req.query.limit) || 10, 100); // Máx 100

    const history = getTenantRequestHistory(codCliente, limit);

    res.json({
      success: true,
      codCliente,
      total: history.length,
      data: history,
    });
  } catch (error) {
    console.error("Erro ao obter histórico:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

module.exports = router;
