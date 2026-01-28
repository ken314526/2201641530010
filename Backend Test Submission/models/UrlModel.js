const pool = require("../config/db");

class UrlModel {
  static async create(data) {
    try {
      const connection = await pool.getConnection();
      const { shortLink, originalUrl, expiryDate, totalClicks, clickData } = data;

      const [result] = await connection.execute(
        "INSERT INTO urls (shortLink, originalUrl, totalClicks, expiryDate) VALUES (?, ?, ?, ?)",
        [shortLink, originalUrl, totalClicks || 0, expiryDate]
      );

      if (clickData && clickData.length > 0) {
        for (const click of clickData) {
          await connection.execute(
            "INSERT INTO click_data (url_id, timestamp, referrer, location) VALUES (?, ?, ?, ?)",
            [result.insertId, click.timestamp, click.referrer, click.location]
          );
        }
      }

      connection.release();
      return { id: result.insertId, shortLink, originalUrl, expiryDate, totalClicks: totalClicks || 0 };
    } catch (err) {
      throw err;
    }
  }

  static async findOne(query) {
    try {
      const connection = await pool.getConnection();
      const { shortLink } = query;

      const [rows] = await connection.execute(
        "SELECT * FROM urls WHERE shortLink = ?",
        [shortLink]
      );

      if (rows.length === 0) {
        connection.release();
        return null;
      }

      const urlEntry = rows[0];

      const [clickRows] = await connection.execute(
        "SELECT timestamp, referrer, location FROM click_data WHERE url_id = ? ORDER BY timestamp DESC",
        [urlEntry.id]
      );

      urlEntry.clickData = clickRows;
      urlEntry.createdAt = urlEntry.creationDate;

      connection.release();
      return urlEntry;
    } catch (err) {
      throw err;
    }
  }

  static async save(urlEntry) {
    try {
      const connection = await pool.getConnection();

      await connection.execute(
        "UPDATE urls SET originalUrl = ?, totalClicks = ?, expiryDate = ? WHERE id = ?",
        [urlEntry.originalUrl, urlEntry.totalClicks, urlEntry.expiryDate, urlEntry.id]
      );

      await connection.execute("DELETE FROM click_data WHERE url_id = ?", [urlEntry.id]);

      if (urlEntry.clickData && urlEntry.clickData.length > 0) {
        for (const click of urlEntry.clickData) {
          await connection.execute(
            "INSERT INTO click_data (url_id, timestamp, referrer, location) VALUES (?, ?, ?, ?)",
            [urlEntry.id, click.timestamp, click.referrer, click.location]
          );
        }
      }

      connection.release();
      return urlEntry;
    } catch (err) {
      throw err;
    }
  }

  static pushClickData(urlEntry, clickData) {
    if (!urlEntry.clickData) {
      urlEntry.clickData = [];
    }
    urlEntry.clickData.push(clickData);
  }

  static incrementClicks(urlEntry) {
    urlEntry.totalClicks += 1;
  }
}

module.exports = UrlModel;
