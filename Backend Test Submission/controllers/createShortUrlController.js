const Url = require("../models/UrlModel");

const BASE_URL = process.env.BASE_URL;

module.exports.createShortUrl = async (req, res) => {
  const { url, validity = 30, shortcode } = req.body;

  try {
    if (!url) {
      return res.status(400).json({ error: "URL is required." });
    }

    let finalShortcode = shortcode;

    if (shortcode) {
      const exists = await Url.findOne({
        shortLink: `${BASE_URL}/${shortcode}`,
      });
      if (exists) {
        if (exists.expiryDate && exists.expiryDate > new Date()) {
          return res.status(409).json({ error: "Shortcode already in use." });
        } else {
          const expiryDate = new Date(Date.now() + Number(validity) * 60000);

          exists.originalUrl = url;
          exists.expiryDate = expiryDate;
          exists.totalClicks = 0;
          exists.clickData = [];

          await Url.save(exists);

          return res.status(200).json({
            shortLink: exists.shortLink,
            expiry: expiryDate,
            message: "Shortcode updated successfully.",
          });
        }
      }
    } else {
      let unique = false;
      while (!unique) {
        finalShortcode = Math.random().toString(36).substring(2, 8);
        const exists = await Url.findOne({
          shortLink: `${BASE_URL}/${finalShortcode}`,
        });
        if (!exists) unique = true;
      }
    }

    const shortLink = `${BASE_URL}/${finalShortcode}`;
    const expiryDate = new Date(Date.now() + Number(validity) * 60000);

    await Url.create({
      shortLink,
      originalUrl: url,
      expiryDate,
      totalClicks: 0,
      clickData: [],
    });

    return res.status(201).json({
      shortLink,
      expiry: expiryDate,
    });
  } catch (err) {
    console.error("Error in createShortUrl:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
};
