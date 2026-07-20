import { Router } from "express";
import { getSerices } from "../controllers/consumer.controller.js";

const consumerRoutes = Router();

consumerRoutes.route("/getServices").get(getSerices); // owerRouterName.routeName("/routeName").methodName(controller)
export default consumerRoutes;