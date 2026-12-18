import { releaseHoldController } from "../controllers/releaseHold.controller";
import { releaseHoldSchema, withValidation } from "../middlewares/validation.middleware";

export const POST = withValidation(releaseHoldSchema, releaseHoldController);
