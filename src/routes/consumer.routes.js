import { Router } from "express";
import { getProviderslist, getServices } from "../controllers/consumer.controller.js";


const consumerRoutes = Router();

consumerRoutes.route("/getServices").get(getServices); // owerRouterName.routeName("/routeName").methodName(controller)
consumerRoutes.route("/getProvidersList").get(getProviderslist);
export default consumerRoutes;
