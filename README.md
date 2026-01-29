# API Multi-Tenant Node.js com MySQL

API REST desenvolvida em Node.js com suporte a multi-tenancy dinâmica. Um banco "master" centralizado armazena as credenciais de cada tenant. Baseado no JWT decodificado, o sistema consulta o banco master e altera dinamicamente a conexão MySQL para o banco do tenant específico.

## Funcionalidades

- ✅ Banco Master centralizado com credenciais de tenants
- ✅ Adição de novos tenants sem alterar código
- ✅ Cache de credenciais (1 hora) para melhor performance
- ✅ Autenticação com JWT dinâmica
- ✅ Pool de conexões isolado por tenant
- ✅ Transações e isolamento de dados
- ✅ Tratamento de erros robusto

## Arquitetura Multi-Tenant

```
┌─────────────────────────────────────┐
│     Cliente com JWT (codCliente)    │
└──────────────┬──────────────────────┘
               │ POST /auth/login
               ▼
┌─────────────────────────────────────┐
│      Middleware autenticação        │
│   (decodifica JWT, extrai código)   │
└──────────────┬──────────────────────┘
               │ req.tenant.codCliente
               ▼
┌─────────────────────────────────────┐
│   Consulta Banco Master             │
│   tblclienteacesso (com cache)      │
└──────────────┬──────────────────────┘
               │ Obtém credenciais dinâmicas
               ▼
┌─────────────────────────────────────┐
│   Cria/Usa Pool de Conexão          │
│   (banco específico do tenant)       │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   Executa operações no banco        │
│   do tenant isolado                 │
└─────────────────────────────────────┘
```

## Instalação

```bash
npm install
```

## Configuração

Crie um arquivo `.env` na raiz do projeto:

```
JWT_SECRET=sua_chave_secreta_aqui
PORT=3000
MASTER_HOST=localhost
MASTER_USER=root
MASTER_PASSWORD=
MASTER_DB=master_db
```

## Estrutura do Banco Master

A tabela `tblclienteacesso` no banco `master_db` armazena as credenciais de todos os tenants:

```sql
CREATE TABLE clienteacesso (
  CodCliente varchar(50) PRIMARY KEY,
  NomeCliente varchar(255),
  HostBd varchar(255),
  UserBd varchar(255),
  PswBD varchar(255),
  NomeBD varchar(255),
  personalizado char(1),
  route varchar(255),
  ativo char(1)
);
```

### Para adicionar um novo tenant:

```sql
INSERT INTO master_db.clienteacesso 
(CodCliente, NomeCliente, HostBd, UserBd, PswBD, NomeBD, ativo) 
VALUES 
('tenant3', 'Novo Cliente', 'localhost', 'root', '', 'tenant3', 'S');
```

Sem precisar alterar código ou configuração!

## Fluxo de Requisição

1. **Login** - Cliente faz POST em `/auth/login` com `codCliente` e `userId`
2. **JWT Gerado** - Sistema retorna token com `codCliente` incluído
3. **Requisição Protegida** - Cliente envia token no header `Authorization: Bearer TOKEN`
4. **Autenticação** - Middleware valida JWT e extrai `codCliente`
5. **Consulta Master** - Sistema busca credenciais do tenant no banco master (com cache)
6. **Conexão Dinâmica** - Pool MySQL é criado/recuperado com credenciais do tenant
7. **Operação** - Query executada no banco isolado do tenant

## Executar

```bash
npm run dev      # Modo desenvolvimento com nodemon
npm start        # Modo produção
```

## Exemplo de Uso

### 1. Gerar JWT

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"codCliente": "tenant1", "userId": 1}'
```

Resposta:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": "24h"
}
```

### 2. Listar Usuários do Tenant

```bash
curl -H "Authorization: Bearer SEU_TOKEN" \
  http://localhost:3000/api/usuarios
```

### 3. Criar Usuário

```bash
curl -X POST http://localhost:3000/api/usuarios \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nome": "João", "email": "joao@example.com"}'
```

## Banco de Dados

Execute o script `database_setup_master.sql` para criar:
- Banco master com tabela `clienteacesso`
- Bancos tenant1 e tenant2 com dados de teste

## Performance

- **Cache de Credenciais**: 1 hora (configurável em `tenantConnection.js`)
- **Pool de Conexões**: 10 conexões por tenant (configurável)
- **Reuse de Pools**: Mantém pools em cache por tenant

## Troubleshooting

### Erro: "Tenant não encontrado ou inativo"
- Verifique se o `codCliente` existe em `master_db.clienteacesso`
- Verifique se o campo `ativo` é 'S'

### Erro de Conexão
- Verifique credenciais no banco master
- Teste conexão direta com o banco do tenant
