const Url = require("../models/UrlModel");

const BASE_URL = process.env.BASE_URL;

module.exports.urlStatistics = async (req, res) => {
  const { shortcode } = req.params;
  try {
    const shortLink = `${BASE_URL}/${shortcode}`;
    const urlData = await Url.findOne({ shortLink });
    if (!urlData) {
      return res.status(404).json({ error: "Shortcode not found" });
    }

    return res.status(200).json({
      shortLink: urlData.shortLink,
      originalUrl: urlData.originalUrl,
      creationDate: urlData.creationDate,
      expiryDate: urlData.expiryDate,
      totalClicks: urlData.totalClicks,
      clickDetails: urlData.clickData,
    });
  } catch (err) {
    return res.status(500).json(err);
  }
};
