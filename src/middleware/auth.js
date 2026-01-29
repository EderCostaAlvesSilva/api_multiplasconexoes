const jwt = require("jsonwebtoken");
const config = require("../config/database");

/**
 * Middleware para validar JWT e extrair CodCliente (tenant)
 * JWT deve conter: { codCliente: "tenant1" }
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: "Token não fornecido" });
  }

  jwt.verify(token, config.jwt_secret, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: "Token inválido ou expirado" });
    }

    // Valida se codCliente está presente no token
    if (!decoded.codCliente) {
      return res
        .status(403)
        .json({ error: "codCliente não encontrado no token" });
    }

    // Atribui as informações do token ao objeto request
    req.tenant = {
      codCliente: decoded.codCliente,
    };

    next();
  });
}

module.exports = { authenticateToken };
