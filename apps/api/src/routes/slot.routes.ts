import { Router } from "express";
import { slotSchema } from "@wellnest/shared";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { createSlot, deleteSlot, listMySlots, updateSlot } from "../controllers/slot.controller";

export const slotRouter = Router();

// Every route in this file is for logged-in doctors only.
slotRouter.use(authenticate, authorize("doctor"));

slotRouter.get("/mine", listMySlots);
slotRouter.post("/", validateBody(slotSchema), createSlot);
slotRouter.put("/:id", validateBody(slotSchema), updateSlot);
slotRouter.delete("/:id", deleteSlot);
