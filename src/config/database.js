require("dotenv").config();

module.exports = {
  jwt_secret: process.env.JWT_SECRET || "chave_secreta_padrao",
  port: process.env.PORT || 3000,

  // Configuração do banco master
  // Armazena as credenciais de acesso de todos os tenants
  master: {
    host: process.env.MASTER_HOST || "localhost",
    user: process.env.MASTER_USER || "root",
    password: process.env.MASTER_PASSWORD || "",
    database: process.env.MASTER_DB || "master_db",
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
  },

  // Pool config padrão para tenants
  poolConfig: {
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  },
};
