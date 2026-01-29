const { queryTenant, transactionTenant } = require("../utils/tenantConnection");

/**
 * Model: Usuario
 * Encapsula toda a lógica de dados de usuários
 */
class Usuario {
  /**
   * Lista todos os usuários de um tenant
   */
  static async findAll(codCliente) {
    return await queryTenant(
      codCliente,
      "SELECT id, nome, email, created_at FROM usuarios",
    );
  }

  /**
   * Busca um usuário específico por ID
   */
  static async findById(codCliente, id) {
    const usuarios = await queryTenant(
      codCliente,
      "SELECT id, nome, email, created_at FROM usuarios WHERE id = ?",
      [id],
    );
    return usuarios.length > 0 ? usuarios[0] : null;
  }

  /**
   * Busca um usuário por email
   */
  static async findByEmail(codCliente, email) {
    const usuarios = await queryTenant(
      codCliente,
      "SELECT id, nome, email, created_at FROM usuarios WHERE email = ?",
      [email],
    );
    return usuarios.length > 0 ? usuarios[0] : null;
  }

  /**
   * Cria um novo usuário
   */
  static async create(codCliente, { nome, email }) {
    // Valida se email já existe
    const usuarioExistente = await this.findByEmail(codCliente, email);
    if (usuarioExistente) {
      throw new Error("Email já cadastrado");
    }

    const result = await queryTenant(
      codCliente,
      "INSERT INTO usuarios (nome, email) VALUES (?, ?)",
      [nome, email],
    );

    return {
      id: result.insertId,
      nome,
      email,
    };
  }

  /**
   * Atualiza um usuário
   */
  static async update(codCliente, id, { nome, email }) {
    // Verifica se usuário existe
    const usuario = await this.findById(codCliente, id);
    if (!usuario) {
      throw new Error("Usuário não encontrado");
    }

    // Se alterando email, valida duplicidade
    if (email !== usuario.email) {
      const emailExistente = await this.findByEmail(codCliente, email);
      if (emailExistente) {
        throw new Error("Email já cadastrado");
      }
    }

    const result = await queryTenant(
      codCliente,
      "UPDATE usuarios SET nome = ?, email = ? WHERE id = ?",
      [nome, email, id],
    );

    if (result.affectedRows === 0) {
      throw new Error("Falha ao atualizar usuário");
    }

    return { id, nome, email };
  }

  /**
   * Deleta um usuário
   */
  static async delete(codCliente, id) {
    // Verifica se usuário existe
    const usuario = await this.findById(codCliente, id);
    if (!usuario) {
      throw new Error("Usuário não encontrado");
    }

    const result = await queryTenant(
      codCliente,
      "DELETE FROM usuarios WHERE id = ?",
      [id],
    );

    if (result.affectedRows === 0) {
      throw new Error("Falha ao deletar usuário");
    }

    return { deleted: true };
  }

  /**
   * Conta total de usuários
   */
  static async count(codCliente) {
    const result = await queryTenant(
      codCliente,
      "SELECT COUNT(*) as total FROM usuarios",
    );
    return result[0].total;
  }
}

module.exports = Usuario;
