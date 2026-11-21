import { Router } from "express";
import { getProviderslist, getSerices } from "../controllers/consumer.controller.js";


const consumerRoutes = Router();

consumerRoutes.route("/getServices").get(getSerices); // owerRouterName.routeName("/routeName").methodName(controller)
consumerRoutes.route("/getProvidersList").get(getProviderslist);
export default consumerRoutes;
