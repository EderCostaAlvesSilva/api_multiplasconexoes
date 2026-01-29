const Usuario = require("../models/Usuario");

/**
 * Controller: UsuarioController
 * Encapsula a lógica de negócio e tratamento de requisições
 */
class UsuarioController {
  /**
   * GET /api/usuarios
   * Lista todos os usuários
   */
  static async listar(req, res) {
    try {
      const codCliente = req.tenant.codCliente;
      const usuarios = await Usuario.findAll(codCliente);
      const total = await Usuario.count(codCliente);

      res.json({
        success: true,
        codCliente,
        total,
        data: usuarios,
      });
    } catch (error) {
      console.error("Erro ao listar usuários:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * GET /api/usuarios/:id
   * Obtém um usuário específico
   */
  static async obter(req, res) {
    try {
      const codCliente = req.tenant.codCliente;
      const { id } = req.params;

      const usuario = await Usuario.findById(codCliente, id);

      if (!usuario) {
        return res.status(404).json({
          success: false,
          error: "Usuário não encontrado",
        });
      }

      res.json({
        success: true,
        codCliente,
        data: usuario,
      });
    } catch (error) {
      console.error("Erro ao obter usuário:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * POST /api/usuarios
   * Cria um novo usuário
   */
  static async criar(req, res) {
    try {
      const codCliente = req.tenant.codCliente;
      const { nome, email } = req.body;

      // Validações
      if (!nome || !email) {
        return res.status(400).json({
          success: false,
          error: "Nome e email são obrigatórios",
        });
      }

      const usuario = await Usuario.create(codCliente, { nome, email });

      res.status(201).json({
        success: true,
        codCliente,
        message: "Usuário criado com sucesso",
        data: usuario,
      });
    } catch (error) {
      console.error("Erro ao criar usuário:", error);

      // Tratamento específico de duplicidade
      if (error.message.includes("Email já cadastrado")) {
        return res.status(409).json({
          success: false,
          error: error.message,
        });
      }

      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * PUT /api/usuarios/:id
   * Atualiza um usuário
   */
  static async atualizar(req, res) {
    try {
      const codCliente = req.tenant.codCliente;
      const { id } = req.params;
      const { nome, email } = req.body;

      // Validações
      if (!nome || !email) {
        return res.status(400).json({
          success: false,
          error: "Nome e email são obrigatórios",
        });
      }

      const usuario = await Usuario.update(codCliente, id, { nome, email });

      res.json({
        success: true,
        codCliente,
        message: "Usuário atualizado com sucesso",
        data: usuario,
      });
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error);

      if (error.message.includes("não encontrado")) {
        return res.status(404).json({
          success: false,
          error: error.message,
        });
      }

      if (error.message.includes("Email já cadastrado")) {
        return res.status(409).json({
          success: false,
          error: error.message,
        });
      }

      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * DELETE /api/usuarios/:id
   * Deleta um usuário
   */
  static async deletar(req, res) {
    try {
      const codCliente = req.tenant.codCliente;
      const { id } = req.params;

      await Usuario.delete(codCliente, id);

      res.json({
        success: true,
        codCliente,
        message: "Usuário deletado com sucesso",
      });
    } catch (error) {
      console.error("Erro ao deletar usuário:", error);

      if (error.message.includes("não encontrado")) {
        return res.status(404).json({
          success: false,
          error: error.message,
        });
      }

      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }
}

module.exports = UsuarioController;
