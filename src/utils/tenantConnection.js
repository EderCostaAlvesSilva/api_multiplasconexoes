const mysql = require("mysql2/promise");
const config = require("../config/database");

// Pool para banco master
let masterPool = null;

// Map para armazenar pools de conexão por tenant (cache)
const tenantPools = new Map();

// Cache para credenciais de tenants (reduz consultas ao master)
const tenantCredentialsCache = new Map();
const CACHE_TTL = 1000 * 60 * 60; // 1 hora

/**
 * Obtém o pool do banco master
 */
async function getMasterPool() {
  if (!masterPool) {
    masterPool = mysql.createPool(config.master);
  }
  return masterPool;
}

/**
 * Busca as credenciais de um tenant no banco master
 * Utiliza cache para reduzir consultas frequentes
 */
async function getTenantCredentials(codCliente) {
  // Verifica cache
  const cached = tenantCredentialsCache.get(codCliente);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  // Se não está em cache, consulta o banco master
  const pool = await getMasterPool();
  let connection;

  try {
    connection = await pool.getConnection();

    const [rows] = await connection.execute(
      `SELECT CodCliente, NomeCliente, HostBd, UserBd, PswBD, NomeBD, personalizado, route, ativo 
       FROM clienteacesso 
       WHERE CodCliente = ? AND ativo = 'S'`,
      [codCliente],
    );

    if (rows.length === 0) {
      throw new Error(`Tenant '${codCliente}' não encontrado ou inativo`);
    }

    const credentials = rows[0];

    // Armazena em cache
    tenantCredentialsCache.set(codCliente, {
      data: credentials,
      expiresAt: Date.now() + CACHE_TTL,
    });

    return credentials;
  } finally {
    if (connection) {
      await connection.release();
    }
  }
}

/**
 * Obtém ou cria um pool de conexão para um tenant específico
 * @param {string} codCliente - Código do cliente/tenant
 * @returns {Promise<mysql.Pool>} Pool de conexão
 */
async function getPoolForTenant(codCliente) {
  // Retorna pool em cache se já existe
  if (tenantPools.has(codCliente)) {
    return tenantPools.get(codCliente);
  }

  // Busca credenciais do tenant no banco master
  const credentials = await getTenantCredentials(codCliente);

  // Cria novo pool com as credenciais dinâmicas
  const poolConfig = {
    host: credentials.HostBd,
    user: credentials.UserBd,
    password: credentials.PswBD,
    database: credentials.NomeBD,
    ...config.poolConfig,
  };

  const pool = mysql.createPool(poolConfig);
  tenantPools.set(codCliente, pool);

  return pool;
}

/**
 * Obtém uma conexão para um tenant específico
 * @param {string} codCliente - Código do cliente/tenant
 * @returns {Promise<mysql.Connection>} Conexão com banco
 */
async function getConnectionForTenant(codCliente) {
  const pool = await getPoolForTenant(codCliente);
  return pool.getConnection();
}

/**
 * Executa query para um tenant
 * @param {string} codCliente - Código do cliente/tenant
 * @param {string} sql - Query SQL
 * @param {array} values - Valores para prepared statement
 * @returns {Promise<array>} Resultado da query
 */
async function queryTenant(codCliente, sql, values = []) {
  let connection;
  try {
    connection = await getConnectionForTenant(codCliente);
    const [results] = await connection.execute(sql, values);
    return results;
  } finally {
    if (connection) {
      await connection.release();
    }
  }
}

/**
 * Executa múltiplas queries em transação para um tenant
 * @param {string} codCliente - Código do cliente/tenant
 * @param {array} queries - Array de objetos {sql, values}
 * @returns {Promise<array>} Resultados das queries
 */
async function transactionTenant(codCliente, queries) {
  let connection;
  try {
    connection = await getConnectionForTenant(codCliente);
    await connection.beginTransaction();

    const results = [];
    for (const query of queries) {
      const [result] = await connection.execute(query.sql, query.values || []);
      results.push(result);
    }

    await connection.commit();
    return results;
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error;
  } finally {
    if (connection) {
      await connection.release();
    }
  }
}

/**
 * Limpa o cache de credenciais de um tenant
 * Útil quando as credenciais são alteradas
 */
function invalidateTenantCache(codCliente) {
  tenantCredentialsCache.delete(codCliente);
}

/**
 * Limpa o pool de um tenant
 * Útil quando as credenciais são alteradas
 */
async function invalidateTenantPool(codCliente) {
  if (tenantPools.has(codCliente)) {
    const pool = tenantPools.get(codCliente);
    await pool.end();
    tenantPools.delete(codCliente);
  }
}

module.exports = {
  getMasterPool,
  getTenantCredentials,
  getPoolForTenant,
  getConnectionForTenant,
  queryTenant,
  transactionTenant,
  invalidateTenantCache,
  invalidateTenantPool,
};
