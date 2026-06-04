import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import categoriesRouter from "./categories";
import listingsRouter from "./listings";
import messagesRouter from "./messages";
import favoritesRouter from "./favorites";
import statsRouter from "./stats";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(categoriesRouter);
router.use(listingsRouter);
router.use(messagesRouter);
router.use(favoritesRouter);
router.use(statsRouter);
router.use(adminRouter);

export default router;
