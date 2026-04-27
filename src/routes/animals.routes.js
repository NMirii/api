const router = require("express").Router();
const ctrl = require("../controllers/animals.controller");
const auth = require("../middleware/auth.middleware");
const cache = require("../middleware/cache.middleware");

router.get("/", cache(30), ctrl.getAll);
router.get("/:id", cache(60), ctrl.getOne);
router.post("/", auth, ctrl.create);
router.put("/:id", auth, ctrl.update);
router.delete("/:id", auth, ctrl.remove);

module.exports = router;
