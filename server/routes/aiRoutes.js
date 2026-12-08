
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  genererBrouillon,
  resumerArticle
} from "../services/geminiService.js";

const router = express.Router();

// 1. POST /api/ai/draft
// Génération d'un brouillon protégée par JWT
router.post("/draft", protect, async (req, res) => {
  const { titre } = req.body;

  // Validation du titre
  if (!titre || typeof titre !== "string" || titre.trim().length < 3) {
    return res.status(400).json({
      message: "Titre requis (3 caractères minimum)."
    });
  }

  try {
    const brouillon = await genererBrouillon(titre.trim());

    return res.status(200).json({
      brouillon
    });
  } catch (err) {
    console.error("Erreur génération Gemini :", err);

    return res.status(502).json({
      message: "Erreur lors de la génération Gemini."
    });
  }
});

// 2. POST /api/ai/summarize
// Génération d'une synthèse JSON en 3 points clés
router.post("/summarize", protect, async (req, res) => {
  const { titre, contenu } = req.body;

  // Validation du contenu
  if (
    !contenu ||
    typeof contenu !== "string" ||
    contenu.trim().length < 30
  ) {
    return res.status(400).json({
      message: "Contenu trop court pour un résumé."
    });
  }

  try {
    const synthese = await resumerArticle(
      typeof titre === "string" && titre.trim()
        ? titre.trim()
        : "Article MERN",
      contenu.trim()
    );

    return res.status(200).json(synthese);
  } catch (err) {
    console.error("Erreur synthèse Gemini :", err);

    return res.status(502).json({
      message: "Erreur lors de la synthèse Gemini."
    });
  }
});

export default router;
