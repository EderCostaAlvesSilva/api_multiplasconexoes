# Script para configurar banco de dados MySQL

-- =====================================================
-- Criar bancos para tenants
-- =====================================================

CREATE DATABASE IF NOT EXISTS tenant1;
CREATE DATABASE IF NOT EXISTS tenant2;

-- =====================================================
-- Tabela de usuários para Tenant 1
-- =====================================================
USE tenant1;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inserir dados de teste
INSERT INTO usuarios (nome, email) VALUES
  ('João Silva', 'joao@tenant1.com'),
  ('Maria Santos', 'maria@tenant1.com');

-- =====================================================
-- Tabela de usuários para Tenant 2
-- =====================================================
USE tenant2;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inserir dados de teste
INSERT INTO usuarios (nome, email) VALUES
  ('Pedro Oliveira', 'pedro@tenant2.com'),
  ('Ana Costa', 'ana@tenant2.com');

-- =====================================================
-- Verificar criação
-- =====================================================
SHOW DATABASES;
