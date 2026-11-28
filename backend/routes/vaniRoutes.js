const express = require("express");
const router = express.Router();

const { chatWithVani } = require("../controllers/vaniController");

// VANI AI conversation
router.post("/chat", chatWithVani);

module.exports = router;
