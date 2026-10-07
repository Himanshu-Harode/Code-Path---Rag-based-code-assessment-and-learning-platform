import { Router } from "express";
import { attachUser, requireClerkAuth } from "../middleware/auth.middleware.js";
import { queryCourseRag } from "../controllers/rag.controller.js";


const router = Router()

router.use(requireClerkAuth,attachUser)
router.post("/query",queryCourseRag)

export default router