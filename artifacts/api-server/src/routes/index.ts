import { Router, type IRouter } from "express";
import healthRouter from "./health";
import categoriesRouter from "./categories";
import menuRouter from "./menu";
import ordersRouter from "./orders";
import reservationsRouter from "./reservations";
import authRouter from "./auth";
import usersRouter from "./users";
import offersRouter from "./offers";
import galleryRouter from "./gallery";
import testimonialsRouter from "./testimonials";
import adminRouter from "./admin";
import newsletterRouter from "./newsletter";

const router: IRouter = Router();

router.use(healthRouter);
router.use(categoriesRouter);
router.use(menuRouter);
router.use(ordersRouter);
router.use(reservationsRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(offersRouter);
router.use(galleryRouter);
router.use(testimonialsRouter);
router.use(adminRouter);
router.use(newsletterRouter);

export default router;
