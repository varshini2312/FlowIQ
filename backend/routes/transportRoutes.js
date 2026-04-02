import express from "express";
import { createTransport } from "../controllers/transportController.js";

const router = express.Router();

router.post("/", createTransport);

export default router;