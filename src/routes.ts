import { Router } from "express";
//Controller
import * as user from "./controllers/userController";
import * as post from "./controllers/postController";
import * as interaction from "./controllers/interactionController"
//Middleware
import * as validateUser from "./middleware/validationUser"
import * as validatePost from "./middleware/validationPost"
import * as validateInteractoin from "./middleware/validationInteraction"

const router = Router();

//User
router.get("/users", user.getUsers);
router.post("/users", validateUser.create, user.create);
router.patch("/users/:id", validateUser.patch, user.patch);
router.delete("/users/:id", validateUser.remove, user.remove);
//Post
router.get("/posts", post.getPosts);
router.get("/posts/stats", validatePost.getStats, post.getStats);
router.post("/posts", validatePost.create, post.create);
router.patch("/posts/:id", validatePost.patch, post.patch);
router.delete("/posts/:id", validatePost.remove, post.remove);
//Interaction
router.get("/interactions", interaction.getInteractions);
router.post("/interactions", validateInteractoin.create, interaction.create);
router.patch("/interactions/:id", validateInteractoin.patch, interaction.patch)
router.delete("/interactions/:id", validateInteractoin.remove, interaction.remove);

export default router;

