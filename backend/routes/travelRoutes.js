import express from "express";
import { createTravel } from "../controllers/travelController.js";

const router = express.Router();

router.post("/", createTravel);

export default router;