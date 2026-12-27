import { Router } from "express";
//Controller
import * as user from "./controllers/userController";
import * as post from "./controllers/postController";
import * as interaction from "./controllers/interactionController"
//Middleware
import * as validateUser from "./middleware/validationUser"
import * as validatePost from "./middleware/validationPost"
import * as validateInteraction from "./middleware/validationInteraction"
import * as validateStats from "./middleware/validationStats"




const router = Router();

//User
router.get("/users", user.getUsers);
router.post("/users", validateUser.create, user.create);
router.patch("/users/:id", validateUser.patch, user.patch);
router.delete("/users/:id", validateUser.remove, user.remove);
//Post
router.get("/posts", post.getPosts);
router.get("/posts/stats", validateStats.getStats, post.getStats);
router.post("/posts", validatePost.create, post.create);
router.patch("/posts/:id", validatePost.patch, post.patch);
router.delete("/posts/:id", validatePost.remove, post.remove);
//Interaction
router.get("/interactions", interaction.getInteractions);
router.post("/interactions", validateInteraction.create, interaction.create);
router.patch("/interactions/:id", validateInteraction.patch, interaction.patch)
router.delete("/interactions/:id", validateInteraction.remove, interaction.remove);

export default router;

