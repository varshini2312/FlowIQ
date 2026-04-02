import express from "express";
import { createLiving } from "../controllers/livingController.js";

const router = express.Router();

router.post("/", createLiving);

export default router;