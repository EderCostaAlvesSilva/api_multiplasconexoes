-- Banco Master (centralizado)
-- Este banco armazena informações de acesso de todos os tenants

CREATE DATABASE IF NOT EXISTS master_db;

USE master_db;

-- Tabela de acesso dos clientes/tenants
CREATE TABLE IF NOT EXISTS tblclienteacesso (
  CodCliente varchar(50) NOT NULL,
  NomeCliente varchar(255) DEFAULT NULL,
  HostBd varchar(255) DEFAULT NULL,
  UserBd varchar(255) DEFAULT NULL,
  PswBD varchar(255) DEFAULT NULL,
  NomeBD varchar(255) DEFAULT NULL,
  Produto varchar(255) DEFAULT 'church14',
  TokenIDChurch varchar(255) DEFAULT NULL,
  personalizado char(1) DEFAULT 'S',
  route varchar(255) DEFAULT NULL,
  ativo char(1) DEFAULT 'S',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (CodCliente)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inserir dados de teste
INSERT INTO tblclienteacesso (CodCliente, NomeCliente, HostBd, UserBd, PswBD, NomeBD, Produto, personalizado, ativo) VALUES
('tenant1', 'Cliente Tenant 1', 'localhost', 'root', '', 'tenant1', 'church14', 'S', 'S'),
('tenant2', 'Cliente Tenant 2', 'localhost', 'root', '', 'tenant2', 'church14', 'S', 'S');

-- =====================================================
-- Dados de exemplo para cada tenant
-- =====================================================

-- TENANT 1
CREATE DATABASE IF NOT EXISTS tenant1;
USE tenant1;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO usuarios (nome, email) VALUES
  ('João Silva', 'joao@tenant1.com'),
  ('Maria Santos', 'maria@tenant1.com');

-- TENANT 2
CREATE DATABASE IF NOT EXISTS tenant2;
USE tenant2;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO usuarios (nome, email) VALUES
  ('Pedro Oliveira', 'pedro@tenant2.com'),
  ('Ana Costa', 'ana@tenant2.com');
