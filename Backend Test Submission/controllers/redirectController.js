const Url = require("../models/UrlModel");

const BASE_URL = process.env.BASE_URL;

module.exports.redirect =  async (req, res) => {
  const { shortcode } = req.params;
  const shortLink = `${BASE_URL}/${shortcode}`;

  try {
    const urlEntry = await Url.findOne({ shortLink });

    if (!urlEntry) {
      return res.status(404).json({ error: "Short link not found." });
    }

    if (new Date() > urlEntry.expiryDate) {
      return res.status(410).json({ error: "This link has expired." });
    }

    Url.incrementClicks(urlEntry);

    Url.pushClickData(urlEntry, {
      timestamp: new Date(),
      referrer: req.get("Referrer") || "direct",
      location: req.ip || "unknown"
    });

    await Url.save(urlEntry);
    return res.redirect(urlEntry.originalUrl);

  } catch (err) {
    console.error("Error in redirect route:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
}
