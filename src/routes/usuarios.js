const express = require("express");
const router = express.Router();
const UsuarioController = require("../controllers/usuarioController");

/**
 * Rotas de Usuários
 * Apenas definem os endpoints e delegam a lógica ao Controller
 */

// GET /api/usuarios - Listar todos
router.get("/", UsuarioController.listar);

// GET /api/usuarios/:id - Obter um
router.get("/:id", UsuarioController.obter);

// POST /api/usuarios - Criar
router.post("/", UsuarioController.criar);

// PUT /api/usuarios/:id - Atualizar
router.put("/:id", UsuarioController.atualizar);

// DELETE /api/usuarios/:id - Deletar
router.delete("/:id", UsuarioController.deletar);

module.exports = router;
