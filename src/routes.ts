import { Router } from "express";
//Controller
import { getUsers, createUser, patchUser, deleteUser } from "./controllers/userController";
import { getPosts, createPost, deletePost, patchPost } from "./controllers/postController";
//Middleware
import { validateCreateUser, validatePatchUser, validateDeleteUser } from "./middleware/validationUser"
import { validateCreatePost, validatePatchPost, validateDeletePost } from "./middleware/validationPost"

const router = Router();

//User
router.get("/users", getUsers);
router.post("/users", validateCreateUser, createUser);
router.patch("/users/:id", validatePatchUser, patchUser);
router.delete("/users/:id", validateDeleteUser, deleteUser);
//Post
router.get("/posts", getPosts);
router.post("/posts", validateCreatePost, createPost);
router.patch("/posts/:id", validatePatchPost, patchPost);
router.delete("/posts/:id", validateDeletePost, deletePost);



export default router;

