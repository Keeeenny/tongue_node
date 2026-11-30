import { Router } from "express";
//Controller
import * as userController from "./controllers/userController";
import * as postController from "./controllers/postController";
import * as interactionController from "./controllers/interactionController"
//Middleware
import * as validationUser from "./middleware/validationUser"
import * as validationPost from "./middleware/validationPost"
import * as validationInteraction from "./middleware/validationInteraction"

const router = Router();

//User
router.get("/users", userController.getUsers);
router.post("/users", validationUser.validateCreateUser, userController.createUser);
router.patch("/users/:id", validationUser.validatePatchUser, userController.patchUser);
router.delete("/users/:id", validationUser.validateDeleteUser, userController.deleteUser);
//Post
router.get("/posts", postController.getPosts);
router.post("/posts", validationPost.validateCreatePost, postController.createPost);
router.patch("/posts/:id", validationPost.validatePatchPost, postController.patchPost);
router.delete("/posts/:id", validationPost.validateDeletePost, postController.deletePost);
//Interaction
router.get("/interactions", interactionController.getInteractions);
router.post("/interactions", validationInteraction.validateCreateInteraction, interactionController.createInteraction);
router.patch("/interactions/:id", validationInteraction.validatePatchInteraction, interactionController.patchInteraction)
router.delete("/interactions/:id", validationInteraction.validateDeleteInteraction, interactionController.deleteInteraction);

export default router;

