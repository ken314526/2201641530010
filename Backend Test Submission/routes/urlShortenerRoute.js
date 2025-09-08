const router = require("express").Router();
const { createShortUrl } = require("../controllers/createShortUrlController");
const { redirect } = require("../controllers/redirectController");
const { urlStatistics } = require("../controllers/urlStatisticsController");

router.post("/shorturls", createShortUrl);
router.get("/shorturls/:shortcode", urlStatistics);
router.get("/:shortcode", redirect);

module.exports = router;
